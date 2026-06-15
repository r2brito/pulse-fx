import { normalizeFredObservations } from './fred.normalizer';

describe('FRED normalizer', () => {
  it('normalizes valid observations and sorts by date', () => {
    const result = normalizeFredObservations([
      { date: '2024-02-01', value: '5.33' },
      { date: '2024-01-01', value: '5.25' },
    ]);

    expect(result).toHaveLength(2);
    expect(result[0].value).toBeCloseTo(5.25);
    expect(result[1].value).toBeCloseTo(5.33);
  });

  it('filters missing values represented by dots', () => {
    const result = normalizeFredObservations([
      { date: '2024-01-01', value: '.' },
      { date: '2024-02-01', value: '301.5' },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0].value).toBeCloseTo(301.5);
  });
});
