// Composant Usine réutilisable.
// Affiche un modèle d'usine (visuel d'origine) et le rend exploitable :
// cliquable, statut, glow d'accent. Réutilisable partout dans une app.

export const Usine = ({ usine, onClick, size = 260 }) => {
  const isActif = usine.status === "ACTIF";
  const statusColor = isActif ? usine.accent : "#FFB300";

  return (
    <button
      type="button"
      onClick={() => onClick?.(usine)}
      data-testid={`usine-${usine.id}`}
      className="usine group"
      style={{ width: size, ["--accent"]: usine.accent }}
      aria-label={usine.name}
    >
      <div className="usine-frame">
        <img
          src={usine.image}
          alt={usine.name}
          loading="lazy"
          draggable="false"
          data-testid={`usine-${usine.id}-image`}
        />
      </div>

      <div className="usine-meta">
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
      </div>
    </button>
  );
};
