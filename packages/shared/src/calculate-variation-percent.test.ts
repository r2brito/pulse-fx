import { describe, expect, it } from 'vitest';
import { calculateVariationPercent } from './calculate-variation-percent';

describe('calculateVariationPercent', () => {
  const dailyObservations = Array.from({ length: 7 }, (_, index) => ({
    referenceDate: new Date(2024, 0, index + 1),
    value: 100 + index,
  }));

  it('calculates daily variation against 5 prior valid observations', () => {
    const result = calculateVariationPercent(dailyObservations, 'daily');
    // latest = 106, base (5 obs back) = 101 => ((106 - 101) / 101) * 100
    expect(result).toBeCloseTo(4.950495, 5);
  });

  it('calculates monthly variation against 12 prior valid observations', () => {
    const monthlyObservations = Array.from({ length: 14 }, (_, index) => ({
      referenceDate: new Date(2023, index, 1),
      value: 200 + index * 2,
    }));

    const result = calculateVariationPercent(monthlyObservations, 'monthly');
    // latest = 226, base (12 obs back) = 202 => ((226 - 202) / 202) * 100
    expect(result).toBeCloseTo(11.881188, 5);
  });

  it('returns null when there is not enough history', () => {
    const insufficient = [
      { referenceDate: new Date('2024-01-01'), value: 10 },
      { referenceDate: new Date('2024-01-02'), value: 11 },
    ];

    expect(calculateVariationPercent(insufficient, 'daily')).toBeNull();
    expect(calculateVariationPercent(insufficient, 'monthly')).toBeNull();
  });

  it('ignores invalid values and still requires enough valid observations', () => {
    const observations = [
      { referenceDate: new Date('2024-01-01'), value: Number.NaN },
      { referenceDate: new Date('2024-01-02'), value: 10 },
      { referenceDate: new Date('2024-01-03'), value: 11 },
      { referenceDate: new Date('2024-01-04'), value: 12 },
    ];

    expect(calculateVariationPercent(observations, 'daily')).toBeNull();
  });

  it('returns null when base value is zero', () => {
    const observations = Array.from({ length: 7 }, (_, index) => ({
      referenceDate: new Date(2024, 0, index + 1),
      value: index === 1 ? 0 : 100 + index,
    }));

    expect(calculateVariationPercent(observations, 'daily')).toBeNull();
  });
});
