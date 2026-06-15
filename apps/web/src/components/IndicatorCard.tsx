import { Link } from 'react-router-dom';
import type { IndicatorSummary } from '../types';
import { FavoriteButton } from './FavoriteButton';
import styles from './IndicatorCard.module.css';

interface IndicatorCardProps {
  indicator: IndicatorSummary;
  onToggleFavorite: (indicatorId: string, isFavorite: boolean) => void;
  favoriteLoading?: boolean;
}

function formatValue(value: number | null) {
  if (value === null) {
    return '—';
  }

  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

function formatVariation(value: number | null) {
  if (value === null) {
    return 'Sem histórico suficiente';
  }

  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

export function IndicatorCard({
  indicator,
  onToggleFavorite,
  favoriteLoading = false,
}: IndicatorCardProps) {
  const variationClass =
    indicator.variationPercent === null
      ? styles.neutral
      : indicator.variationPercent >= 0
        ? styles.positive
        : styles.negative;

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>{indicator.name}</h2>
          <p className={styles.meta}>
            {indicator.source} · {indicator.frequency}
          </p>
        </div>
        <FavoriteButton
          isFavorite={indicator.isFavorite}
          onToggle={() => onToggleFavorite(indicator.id, indicator.isFavorite)}
          disabled={favoriteLoading}
        />
      </div>

      <div className={styles.valueBlock}>
        <span className={styles.label}>Último valor</span>
        <strong className={styles.value}>{formatValue(indicator.lastValue)}</strong>
        <span className={styles.date}>
          Ref.: {indicator.referenceDate ?? '—'}
        </span>
      </div>

      <p className={`${styles.variation} ${variationClass}`}>
        Variação: {formatVariation(indicator.variationPercent)}
      </p>

      <Link className={styles.link} to={`/indicators/${indicator.id}`}>
        Ver detalhes
      </Link>
    </article>
  );
}
