import scoringRulesJson from "@/lib/config/scoring-rules.json";
import { bandForScore, clamp, evaluateCondition, getPath, round, trendForDelta } from "@/lib/scoring/helpers";
import type { MacroHealthScoringConfig, RangeCase } from "@/types/scoring";
import type { DimensionScoreResult, MacroHealthInput, MacroHealthOutput, TriggeredRuleResult } from "@/types/report";

const scoringRules = scoringRulesJson as MacroHealthScoringConfig;

type ScalarInputMap = Record<string, string | number>;

function matchesRange(value: unknown, range: RangeCase): boolean {
  const numericValue = Number(value);

  if (range.gt !== undefined && !(numericValue > Number(range.gt))) {
    return false;
  }

  if (range.gte !== undefined && !(numericValue >= Number(range.gte))) {
    return false;
  }

  if (range.lt !== undefined && !(numericValue < Number(range.lt))) {
    return false;
  }

  if (range.lte !== undefined && !(numericValue <= Number(range.lte))) {
    return false;
  }

  return true;
}

function evaluateRule(rule: MacroHealthScoringConfig["dimensions"][number]["rules"][number], dimensionInput: ScalarInputMap): TriggeredRuleResult | null {
  const matchedValue = getPath(dimensionInput, rule.indicator_id);

  if (rule.type === "range") {
    const matchedRange = rule.ranges.find((range) => matchesRange(matchedValue, range));
    if (!matchedRange) {
      return null;
    }

    return {
      id: rule.id,
      indicator_id: rule.indicator_id,
      score_delta: matchedRange.score_delta,
      reason: matchedRange.reason,
      matched_value: typeof matchedValue === "number" || typeof matchedValue === "string" ? matchedValue : undefined,
      kind: "rule"
    };
  }

  const matchedCase = rule.cases.find((caseConfig) => caseConfig.value === matchedValue);
  if (!matchedCase) {
    return null;
  }

  return {
    id: rule.id,
    indicator_id: rule.indicator_id,
    score_delta: matchedCase.score_delta,
    reason: matchedCase.reason,
    matched_value: typeof matchedValue === "number" || typeof matchedValue === "string" ? matchedValue : undefined,
    kind: "rule"
  };
}

function scoreDimension(
  dimensionConfig: MacroHealthScoringConfig["dimensions"][number],
  input: ScalarInputMap,
  previousDimensionScore?: { final_score: number }
): DimensionScoreResult {
  const ruleResults = dimensionConfig.rules
    .map((rule) => evaluateRule(rule, input))
    .filter((result): result is TriggeredRuleResult => result !== null);

  const overlayResults = dimensionConfig.overlays
    .filter((overlay) => evaluateCondition(overlay.condition, input))
    .map<TriggeredRuleResult>((overlay) => ({
      id: overlay.id,
      score_delta: overlay.score_delta,
      reason: overlay.reason,
      kind: "overlay"
    }));

  const rawScore =
    dimensionConfig.base_score +
    ruleResults.reduce((sum, result) => sum + result.score_delta, 0) +
    overlayResults.reduce((sum, result) => sum + result.score_delta, 0);

  const finalScore = clamp(rawScore, scoringRules.implementation_notes.score_clamp.min, scoringRules.implementation_notes.score_clamp.max);
  const previousScore = previousDimensionScore?.final_score ?? Number.NaN;
  const trendDelta = Number.isFinite(previousScore) ? finalScore - previousScore : 0;

  return {
    id: dimensionConfig.id,
    label: dimensionConfig.label,
    goal: dimensionConfig.goal,
    base_score: dimensionConfig.base_score,
    input_snapshot: input,
    triggered_rules: ruleResults,
    overlay_adjustments: overlayResults,
    raw_score: round(rawScore),
    final_score: round(finalScore),
    band: bandForScore(finalScore, scoringRules.scoring_scale.bands),
    trend_vs_previous: trendForDelta(trendDelta, scoringRules.scoring_scale.trend_rules)
  };
}

export function scoreMacroHealthReport(input: MacroHealthInput, previousReport?: MacroHealthOutput): MacroHealthOutput {
  const dimensionScores: Record<string, DimensionScoreResult> = Object.fromEntries(
    scoringRules.dimensions.map((dimensionConfig) => [
      dimensionConfig.id,
      scoreDimension(
        dimensionConfig,
        input[dimensionConfig.id as keyof MacroHealthInput] as unknown as ScalarInputMap,
        previousReport?.dimension_scores?.[dimensionConfig.id]
      )
    ])
  );

  const weightedScoreBeforeAdjustments = Object.entries(scoringRules.overall_score.weights).reduce((sum, [dimensionId, weight]) => {
    const score = dimensionScores[dimensionId as keyof typeof dimensionScores].final_score;
    return sum + score * weight;
  }, 0);

  const overallConditionContext = {
    ...input,
    dimension_scores: Object.fromEntries(
      Object.entries(dimensionScores).map(([dimensionId, score]) => [dimensionId, score.final_score])
    )
  };

  const overallAdjustments = scoringRules.overall_score.warning_adjustments
    .filter((adjustment) => evaluateCondition(adjustment.condition, overallConditionContext))
    .map<TriggeredRuleResult>((adjustment) => ({
      id: adjustment.id,
      score_delta: adjustment.score_delta,
      reason: adjustment.reason,
      kind: "overall_adjustment"
    }));

  const overallRaw = weightedScoreBeforeAdjustments + overallAdjustments.reduce((sum, result) => sum + result.score_delta, 0);
  const overallFinal = clamp(overallRaw, scoringRules.implementation_notes.score_clamp.min, scoringRules.implementation_notes.score_clamp.max);
  const previousOverallScore = previousReport?.overall.final_score ?? Number.NaN;
  const overallDelta = Number.isFinite(previousOverallScore) ? overallFinal - previousOverallScore : 0;

  const alerts = scoringRules.alerts
    .filter((alert) => evaluateCondition(alert.condition, input))
    .sort((left, right) => left.priority - right.priority)
    .map((alert) => ({
      id: alert.id,
      label: alert.label,
      priority: alert.priority,
      category: "scoring" as const
    }));

  return {
    version: scoringRules.version,
    dimension_scores: dimensionScores,
    overall: {
      weighted_score_before_adjustments: round(weightedScoreBeforeAdjustments),
      overall_adjustments: overallAdjustments,
      final_score: round(overallFinal),
      band: bandForScore(overallFinal, scoringRules.scoring_scale.bands),
      trend_vs_previous: trendForDelta(overallDelta, scoringRules.scoring_scale.trend_rules)
    },
    alerts
  };
}
