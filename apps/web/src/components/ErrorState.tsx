import styles from './ErrorState.module.css';

export function ErrorState({ message }: { message: string }) {
  return <div className={styles.state}>{message}</div>;
}
