import type { ScoreBandConfig, TrendRulesConfig } from "@/types/scoring";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function round(value: number, digits = 2): number {
  if (!Number.isFinite(value)) {
    return value;
  }

  return Number(value.toFixed(digits));
}

export function getPath(target: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((accumulator, key) => {
    if (accumulator === undefined || accumulator === null || typeof accumulator !== "object") {
      return undefined;
    }

    return (accumulator as Record<string, unknown>)[key];
  }, target);
}

export function evaluateCondition(expression: string, context: unknown): boolean {
  const placeholders: string[] = [];
  const protectedExpression = expression.replace(/'[^']*'|"[^"]*"/g, (match) => {
    const placeholder = `__STR_${placeholders.length}__`;
    placeholders.push(match);
    return placeholder;
  });

  const transformed = protectedExpression.replace(/\b[a-zA-Z_][a-zA-Z0-9_.]*\b/g, (token) => {
    if (["true", "false", "null", "undefined", "NaN"].includes(token) || token.startsWith("__STR_")) {
      return token;
    }

    return `getPath(context, "${token}")`;
  });

  const restored = placeholders.reduce((accumulator, value, index) => {
    return accumulator.replace(`__STR_${index}__`, value);
  }, transformed);

  return Function("context", "getPath", `return (${restored});`)(context, getPath) as boolean;
}

export function bandForScore(score: number, bands: ScoreBandConfig[]) {
  return bands.find((band) => score >= band.min && score <= band.max)?.label ?? "fragile";
}

export function trendForDelta(delta: number, trendRules: TrendRulesConfig) {
  if (!Number.isFinite(delta)) {
    return "stable";
  }

  if (delta >= trendRules.improving.delta_gte) {
    return "improving";
  }

  if (delta <= trendRules.deteriorating.delta_lte) {
    return "deteriorating";
  }

  return "stable";
}
