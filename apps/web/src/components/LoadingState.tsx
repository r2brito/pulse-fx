import styles from './LoadingState.module.css';

export function LoadingState({ message = 'Carregando...' }: { message?: string }) {
  return <div className={styles.state}>{message}</div>;
}
