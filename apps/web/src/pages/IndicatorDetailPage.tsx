import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { ErrorState } from '../components/ErrorState';
import { FavoriteButton } from '../components/FavoriteButton';
import { LoadingState } from '../components/LoadingState';
import { ObservationTable } from '../components/ObservationTable';
import { SimpleLineChart } from '../components/SimpleLineChart';
import { api } from '../services/api';
import type { IndicatorSummary, ObservationsResponse } from '../types';
import styles from './IndicatorDetailPage.module.css';

export function IndicatorDetailPage() {
  const { id = '' } = useParams();
  const [indicator, setIndicator] = useState<IndicatorSummary | null>(null);
  const [observations, setObservations] = useState<ObservationsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);

      try {
        const [indicatorData, observationsData] = await Promise.all([
          api.getIndicator(id),
          api.getObservations(id, '1y'),
        ]);

        setIndicator(indicatorData);
        setObservations(observationsData);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Não foi possível carregar o indicador.',
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      void load();
    }
  }, [id]);

  const handleToggleFavorite = async () => {
    if (!indicator) {
      return;
    }

    setFavoriteLoading(true);

    try {
      if (indicator.isFavorite) {
        await api.removeFavorite(indicator.id);
      } else {
        await api.addFavorite(indicator.id);
      }

      setIndicator({ ...indicator, isFavorite: !indicator.isFavorite });
    } catch (favoriteError) {
      setError(
        favoriteError instanceof Error
          ? favoriteError.message
          : 'Não foi possível atualizar favorito.',
      );
    } finally {
      setFavoriteLoading(false);
    }
  };

  if (loading) {
    return <LoadingState message="Carregando detalhe do indicador..." />;
  }

  if (error || !indicator) {
    return <ErrorState message={error ?? 'Indicador não encontrado.'} />;
  }

  return (
    <div className={styles.page}>
      <Link className={styles.back} to="/">
        ← Voltar ao dashboard
      </Link>

      <header className={styles.header}>
        <div>
          <p className={styles.meta}>
            {indicator.source} · {indicator.frequency}
          </p>
          <h1>{indicator.name}</h1>
        </div>
        <FavoriteButton
          isFavorite={indicator.isFavorite}
          onToggle={handleToggleFavorite}
          disabled={favoriteLoading}
        />
      </header>

      <DisclaimerBanner />

      <section className={styles.summary}>
        <div>
          <span>Último valor</span>
          <strong>
            {indicator.lastValue?.toLocaleString('pt-BR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 4,
            }) ?? '—'}
          </strong>
        </div>
        <div>
          <span>Data de referência</span>
          <strong>{indicator.referenceDate ?? '—'}</strong>
        </div>
        <div>
          <span>Variação</span>
          <strong>
            {indicator.variationPercent === null
              ? 'Sem histórico suficiente'
              : `${indicator.variationPercent.toFixed(2)}%`}
          </strong>
        </div>
      </section>

      <section className={styles.section}>
        <h2>Descrição</h2>
        <p>{indicator.description}</p>
      </section>

      <section className={styles.section}>
        <h2>Justificativa</h2>
        <p>{indicator.justification}</p>
      </section>

      <section className={styles.section}>
        <h2>Série histórica (1 ano)</h2>
        <SimpleLineChart observations={observations?.observations ?? []} />
        <ObservationTable observations={observations?.observations ?? []} />
      </section>

      <section className={styles.section}>
        <h2>Limitações dos dados</h2>
        <p>
          Os valores refletem apenas observações já sincronizadas e persistidas.
          Fins de semana, feriados e lacunas das fontes oficiais não são
          interpolados — exibimos o último dado válido conhecido.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Regra de cálculo</h2>
        <p>
          A variação percentual compara o último valor com{' '}
          {indicator.comparisonPeriods} observações válidas anteriores (
          {indicator.frequency === 'daily' ? 'série diária' : 'série mensal'}).
          Fórmula: ((valor atual − valor base) / valor base) × 100.
        </p>
      </section>
    </div>
  );
}
