import styles from './DisclaimerBanner.module.css';

export function DisclaimerBanner() {
  return (
    <div className={styles.banner} role="note">
      <strong>Aviso educacional:</strong> o Pulse FX exibe dados públicos para
      acompanhamento informativo. Não constitui recomendação de investimento,
      consultoria financeira ou orientação para operações.
    </div>
  );
}
