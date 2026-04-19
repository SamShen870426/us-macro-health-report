import type { Observation } from "@/types/report";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function round(value: number, digits = 2): number {
  if (!Number.isFinite(value)) {
    return value;
  }

  return Number(value.toFixed(digits));
}

export function average(values: number[]): number {
  if (!values.length) {
    return Number.NaN;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function last<T>(items: T[], offset = 0): T {
  return items[items.length - 1 - offset];
}

export function ensureEnoughData(series: Observation[], minimumPoints: number, label: string): void {
  if (series.length < minimumPoints) {
    throw new Error(`Not enough observations for ${label}. Need ${minimumPoints}, got ${series.length}.`);
  }
}

export function pctChange(current: number, prior: number): number {
  if (!Number.isFinite(current) || !Number.isFinite(prior) || prior === 0) {
    return Number.NaN;
  }

  return ((current - prior) / prior) * 100;
}

export function yoyFromLevels(series: Observation[]): number {
  ensureEnoughData(series, 13, "YoY calculation");
  return pctChange(last(series).value, last(series, 12).value);
}

export function movingAveragePercentChange(series: Observation[], windowSize: number): number {
  ensureEnoughData(series, windowSize * 2, `${windowSize}-window percent change`);

  const currentAverage = average(series.slice(-windowSize).map((point) => point.value));
  const priorAverage = average(series.slice(-(windowSize * 2), -windowSize).map((point) => point.value));

  return pctChange(currentAverage, priorAverage);
}

export function latestValue(series: Observation[], label: string): number {
  ensureEnoughData(series, 1, label);
  return last(series).value;
}

export function latestDate(series: Observation[], label: string): string {
  ensureEnoughData(series, 1, label);
  return last(series).date;
}

export function difference(current: number, prior: number): number {
  if (!Number.isFinite(current) || !Number.isFinite(prior)) {
    return Number.NaN;
  }

  return current - prior;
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
