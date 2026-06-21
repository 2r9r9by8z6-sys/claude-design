// Composant Usine réutilisable.
// Affiche le BÂTIMENT détouré ENTIER (le nom + le statut font partie du design).
// Aucun texte ajouté. Cliquable, taille harmonisée via `width` + `scale`.

export const Usine = ({ usine, onClick, width = 220 }) => {
  return (
    <button
      type="button"
      onClick={() => onClick?.(usine)}
      data-testid={`usine-${usine.id}`}
      className="usine"
      style={{ ["--accent"]: usine.accent, width: width * (usine.scale ?? 1) }}
      aria-label={`${usine.name} — ${usine.status}`}
    >
      <img
        src={usine.image}
        alt={usine.name}
        loading="lazy"
        draggable="false"
        data-testid={`usine-${usine.id}-image`}
      />
    </button>
  );
};
