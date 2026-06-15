import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { IndicatorCard } from './IndicatorCard';

const indicator = {
  id: 'ind-1',
  code: 'USD_BRL_PTAX',
  name: 'USD/BRL PTAX',
  source: 'BCB',
  frequency: 'daily' as const,
  description: 'desc',
  justification: 'just',
  externalUrl: 'https://example.com',
  lastValue: 5.2,
  referenceDate: '2024-06-15',
  variationPercent: 1.25,
  comparisonPeriods: 5,
  isFavorite: false,
};

describe('IndicatorCard', () => {
  it('renders indicator summary and triggers favorite toggle', async () => {
    const user = userEvent.setup();
    const onToggleFavorite = vi.fn();

    render(
      <MemoryRouter>
        <IndicatorCard
          indicator={indicator}
          onToggleFavorite={onToggleFavorite}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('USD/BRL PTAX')).toBeInTheDocument();
    expect(screen.getByText(/Variação: \+1\.25%/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Adicionar aos favoritos' }));
    expect(onToggleFavorite).toHaveBeenCalledWith('ind-1', false);
  });
});
