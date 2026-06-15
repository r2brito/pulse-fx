import styles from './IndicatorViewTabs.module.css';

export type IndicatorView = 'all' | 'favorites';

interface IndicatorViewTabsProps {
  activeView: IndicatorView;
  favoritesCount: number;
  onViewChange: (view: IndicatorView) => void;
}

export function IndicatorViewTabs({
  activeView,
  favoritesCount,
  onViewChange,
}: IndicatorViewTabsProps) {
  return (
    <div className={styles.tabs} role="tablist" aria-label="Visualização de indicadores">
      <button
        type="button"
        role="tab"
        id="tab-all"
        aria-selected={activeView === 'all'}
        aria-controls="panel-indicators"
        className={activeView === 'all' ? styles.active : styles.tab}
        onClick={() => onViewChange('all')}
      >
        Todos os indicadores
      </button>
      <button
        type="button"
        role="tab"
        id="tab-favorites"
        aria-selected={activeView === 'favorites'}
        aria-controls="panel-indicators"
        className={activeView === 'favorites' ? styles.active : styles.tab}
        onClick={() => onViewChange('favorites')}
      >
        Meus indicadores
        {favoritesCount > 0 && (
          <span className={styles.badge} aria-label={`${favoritesCount} favoritos`}>
            {favoritesCount}
          </span>
        )}
      </button>
    </div>
  );
}
