import type { ObservationPoint } from '../types';
import styles from './SimpleLineChart.module.css';

interface SimpleLineChartProps {
  observations: ObservationPoint[];
}

export function SimpleLineChart({ observations }: SimpleLineChartProps) {
  if (observations.length < 2) {
    return <p className={styles.empty}>Histórico insuficiente para gráfico.</p>;
  }

  const width = 640;
  const height = 220;
  const padding = 24;
  const values = observations.map((item) => item.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  const points = observations.map((observation, index) => {
    const x =
      padding +
      (index / (observations.length - 1)) * (width - padding * 2);
    const y =
      height -
      padding -
      ((observation.value - min) / range) * (height - padding * 2);
    return `${x},${y}`;
  });

  return (
    <div className={styles.wrapper}>
      <svg viewBox={`0 0 ${width} ${height}`} className={styles.chart}>
        <polyline fill="none" stroke="#2563eb" strokeWidth="2" points={points.join(' ')} />
      </svg>
    </div>
  );
}
