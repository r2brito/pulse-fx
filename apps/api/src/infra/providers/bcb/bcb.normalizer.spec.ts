import { normalizeBcbPtaxRows, normalizeBcbSgsRows } from './bcb.normalizer';

describe('BCB normalizers', () => {
  it('normalizes PTAX rows using average of buy and sell rates', () => {
    const result = normalizeBcbPtaxRows([
      {
        cotacaoCompra: 5.1,
        cotacaoVenda: 5.3,
        dataHoraCotacao: '06/15/2024 10:00:00.000',
      },
      {
        cotacaoCompra: 5.2,
        cotacaoVenda: 5.4,
        dataHoraCotacao: '06/16/2024 10:00:00.000',
      },
    ]);

    expect(result).toHaveLength(2);
    expect(result[0].value).toBeCloseTo(5.2);
    expect(result[0].referenceDate.toISOString()).toContain('2024-06-15');
    expect(result[1].value).toBeCloseTo(5.3);
  });

  it('normalizes SGS rows with Brazilian date format', () => {
    const result = normalizeBcbSgsRows([
      { data: '01/01/2024', valor: '11,75' },
      { data: '02/01/2024', valor: '11,80' },
    ]);

    expect(result).toHaveLength(2);
    expect(result[0].value).toBeCloseTo(11.75);
    expect(result[1].value).toBeCloseTo(11.8);
  });

  it('filters invalid SGS values', () => {
    const result = normalizeBcbSgsRows([
      { data: '01/01/2024', valor: 'invalid' },
      { data: '02/01/2024', valor: '10,5' },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0].value).toBeCloseTo(10.5);
  });
});
