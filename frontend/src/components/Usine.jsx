// Composant Usine réutilisable.
// Affiche un BÂTIMENT détouré (pas de carré), à une taille harmonisée,
// avec son nom, son statut et son modèle. Cliquable, réutilisable partout.

export const Usine = ({ usine, onClick, height = 200 }) => {
  const isActif = usine.status === "ACTIF";
  const statusColor = isActif ? usine.accent : "#FFB300";

  return (
    <button
      type="button"
      onClick={() => onClick?.(usine)}
      data-testid={`usine-${usine.id}`}
      className="usine"
      style={{ ["--accent"]: usine.accent }}
      aria-label={usine.name}
    >
      {/* zone bâtiment : hauteur commune, base alignée -> tailles harmonisées */}
      <span className="usine-stage" style={{ height }}>
        <img
          src={usine.image}
          alt={usine.name}
          loading="lazy"
          draggable="false"
          data-testid={`usine-${usine.id}-image`}
          style={{ height: `${(usine.scale ?? 1) * 100}%` }}
        />
      </span>

      <span className="usine-name" style={{ color: usine.accent }}>
        {usine.name}
      </span>

      <span
        className="usine-status"
        style={{ color: statusColor, borderColor: `${statusColor}66` }}
        data-testid={`usine-${usine.id}-status`}
      >
        <i style={{ background: statusColor, boxShadow: `0 0 6px ${statusColor}` }} />
        {usine.status}
      </span>

      <span className="usine-model">MODÈLE&nbsp;: {usine.model}</span>
    </button>
  );
};
