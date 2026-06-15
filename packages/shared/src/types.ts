export type IndicatorFrequency = 'daily' | 'monthly';

export interface ObservationInput {
  referenceDate: Date | string;
  value: number;
}

export interface NormalizedObservation {
  referenceDate: Date;
  value: number;
}

export interface VariationResult {
  currentValue: number;
  referenceDate: Date;
  variationPercent: number | null;
  comparisonPeriods: number;
}
