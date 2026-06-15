import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { DashboardPage } from './DashboardPage';
import { api } from '../services/api';
import type { IndicatorSummary } from '../types';

vi.mock('../services/api', () => ({
  api: {
    getIndicators: vi.fn(),
    addFavorite: vi.fn(),
    removeFavorite: vi.fn(),
  },
}));

const baseIndicator: Omit<IndicatorSummary, 'id' | 'code' | 'name' | 'isFavorite'> = {
  source: 'BCB',
  frequency: 'daily',
  description: 'desc',
  justification: 'just',
  externalUrl: 'https://example.com',
  lastValue: 5.2,
  referenceDate: '2024-06-15',
  variationPercent: 1.25,
  comparisonPeriods: 5,
};

const indicators: IndicatorSummary[] = [
  {
    ...baseIndicator,
    id: 'ind-1',
    code: 'USD_BRL_PTAX',
    name: 'USD/BRL PTAX',
    isFavorite: true,
  },
  {
    ...baseIndicator,
    id: 'ind-2',
    code: 'SELIC',
    name: 'Selic',
    isFavorite: false,
  },
];

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.mocked(api.getIndicators).mockResolvedValue(indicators);
    vi.mocked(api.addFavorite).mockResolvedValue(undefined);
    vi.mocked(api.removeFavorite).mockResolvedValue({ success: true });
  });

  it('shows only favorites in Meus indicadores tab', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('USD/BRL PTAX')).toBeInTheDocument();
    });

    expect(screen.getByText('Selic')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Meus indicadores/i }));

    expect(screen.getByText('USD/BRL PTAX')).toBeInTheDocument();
    expect(screen.queryByText('Selic')).not.toBeInTheDocument();
  });

  it('shows empty state when no favorites exist', async () => {
    vi.mocked(api.getIndicators).mockResolvedValue(
      indicators.map((indicator) => ({ ...indicator, isFavorite: false })),
    );

    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Selic')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('tab', { name: /Meus indicadores/i }));

    expect(
      screen.getByText(/Nenhum favorito ainda/i),
    ).toBeInTheDocument();
  });
});
