import styles from './FavoriteButton.module.css';

interface FavoriteButtonProps {
  isFavorite: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export function FavoriteButton({
  isFavorite,
  onToggle,
  disabled = false,
}: FavoriteButtonProps) {
  return (
    <button
      type="button"
      className={isFavorite ? styles.active : styles.button}
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
    >
      {isFavorite ? '★ Favorito' : '☆ Favoritar'}
    </button>
  );
}
