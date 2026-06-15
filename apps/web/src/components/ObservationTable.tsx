import type { ObservationPoint } from '../types';
import styles from './ObservationTable.module.css';

interface ObservationTableProps {
  observations: ObservationPoint[];
}

export function ObservationTable({ observations }: ObservationTableProps) {
  if (!observations.length) {
    return <p className={styles.empty}>Nenhuma observação disponível para o período.</p>;
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Data de referência</th>
            <th>Valor</th>
          </tr>
        </thead>
        <tbody>
          {observations
            .slice()
            .reverse()
            .map((observation) => (
              <tr key={observation.referenceDate}>
                <td>{observation.referenceDate}</td>
                <td>
                  {observation.value.toLocaleString('pt-BR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 4,
                  })}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
