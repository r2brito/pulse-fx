import { useCallback, useEffect, useMemo, useState } from 'react';
import { DisclaimerBanner } from '../components/DisclaimerBanner';
import { ErrorState } from '../components/ErrorState';
import { IndicatorCard } from '../components/IndicatorCard';
import { IndicatorViewTabs, type IndicatorView } from '../components/IndicatorViewTabs';
import { LoadingState } from '../components/LoadingState';
import { api } from '../services/api';
import type { IndicatorSummary } from '../types';
import styles from './DashboardPage.module.css';

export function DashboardPage() {
  const [indicators, setIndicators] = useState<IndicatorSummary[]>([]);
  const [activeView, setActiveView] = useState<IndicatorView>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favoriteLoadingId, setFavoriteLoadingId] = useState<string | null>(null);

  const loadIndicators = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await api.getIndicators();
      setIndicators(data);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Não foi possível carregar os indicadores.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadIndicators();
  }, [loadIndicators]);

  const favoritesCount = useMemo(
    () => indicators.filter((indicator) => indicator.isFavorite).length,
    [indicators],
  );

  const visibleIndicators = useMemo(
    () =>
      activeView === 'favorites'
        ? indicators.filter((indicator) => indicator.isFavorite)
        : indicators,
    [activeView, indicators],
  );

  const handleToggleFavorite = async (indicatorId: string, isFavorite: boolean) => {
    setFavoriteLoadingId(indicatorId);

    try {
      if (isFavorite) {
        await api.removeFavorite(indicatorId);
      } else {
        await api.addFavorite(indicatorId);
      }

      setIndicators((current) =>
        current.map((indicator) =>
          indicator.id === indicatorId
            ? { ...indicator, isFavorite: !isFavorite }
            : indicator,
        ),
      );
    } catch (favoriteError) {
      setError(
        favoriteError instanceof Error
          ? favoriteError.message
          : 'Não foi possível atualizar favorito.',
      );
    } finally {
      setFavoriteLoadingId(null);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Pulse FX</p>
          <h1>Dashboard macro</h1>
          <p className={styles.subtitle}>
            Acompanhe câmbio e indicadores com dados persistidos e sincronizados.
          </p>
        </div>
      </header>

      <DisclaimerBanner />

      {!loading && !error && (
        <IndicatorViewTabs
          activeView={activeView}
          favoritesCount={favoritesCount}
          onViewChange={setActiveView}
        />
      )}

      {loading && <LoadingState message="Carregando indicadores..." />}
      {error && <ErrorState message={error} />}

      {!loading && !error && indicators.length === 0 && (
        <p className={styles.empty}>
          Nenhum indicador disponível. Execute a sincronização administrativa.
        </p>
      )}

      {!loading && !error && indicators.length > 0 && activeView === 'favorites' && visibleIndicators.length === 0 && (
        <p className={styles.empty}>
          Nenhum favorito ainda. Marque indicadores com ☆ na aba &quot;Todos os indicadores&quot;.
        </p>
      )}

      <section
        id="panel-indicators"
        role="tabpanel"
        aria-labelledby={activeView === 'favorites' ? 'tab-favorites' : 'tab-all'}
        className={styles.grid}
      >
        {visibleIndicators.map((indicator) => (
          <IndicatorCard
            key={indicator.id}
            indicator={indicator}
            onToggleFavorite={handleToggleFavorite}
            favoriteLoading={favoriteLoadingId === indicator.id}
          />
        ))}
      </section>
    </div>
  );
}
