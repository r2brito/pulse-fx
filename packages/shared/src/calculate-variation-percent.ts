import type { IndicatorFrequency, ObservationInput } from './types';

const COMPARISON_PERIODS: Record<IndicatorFrequency, number> = {
  daily: 5,
  monthly: 12,
};

function toDate(value: Date | string): Date {
  if (value instanceof Date) {
    return value;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid reference date: ${value}`);
  }
  return parsed;
}

function isValidObservation(observation: ObservationInput): boolean {
  return Number.isFinite(observation.value);
}

/**
 * Calculates percentage variation using persisted observations only.
 * Daily series: compare with 5 prior valid observations.
 * Monthly series: compare with 12 prior valid observations.
 */
export function calculateVariationPercent(
  observations: ObservationInput[],
  frequency: IndicatorFrequency,
): number | null {
  const valid = observations
    .filter(isValidObservation)
    .map((observation) => ({
      referenceDate: toDate(observation.referenceDate),
      value: observation.value,
    }))
    .sort((a, b) => a.referenceDate.getTime() - b.referenceDate.getTime());

  const periods = COMPARISON_PERIODS[frequency];
  if (valid.length <= periods) {
    return null;
  }

  const current = valid[valid.length - 1];
  const base = valid[valid.length - 1 - periods];

  if (base.value === 0) {
    return null;
  }

  return ((current.value - base.value) / base.value) * 100;
}

export function getComparisonPeriods(frequency: IndicatorFrequency): number {
  return COMPARISON_PERIODS[frequency];
}
