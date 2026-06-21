import { ACCENTS } from "../data/factories";

export const Cables = ({ factories, connections, width, height, selectedId }) => {
  const byId = Object.fromEntries(factories.map((f) => [f.id, f]));

  return (
    <svg
      className="absolute top-0 left-0 pointer-events-none"
      width={width}
      height={height}
      style={{ zIndex: 1 }}
    >
      <defs>
        <filter id="cableGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {connections.map(([from, to]) => {
        const a = byId[from];
        const b = byId[to];
        if (!a || !b) return null;
        const accent = ACCENTS[a.accent];
        const x1 = a.x;
        const y1 = a.y + 30;
        const x2 = b.x;
        const y2 = b.y + 30;
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2 + 38;
        const path = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;
        const highlight = selectedId === from || selectedId === to;

        return (
          <g key={`${from}-${to}`} filter="url(#cableGlow)">
            {/* base conduit */}
            <path
              d={path}
              fill="none"
              stroke={accent.hex}
              strokeOpacity={highlight ? 0.4 : 0.22}
              strokeWidth={highlight ? 7 : 5}
              strokeLinecap="round"
            />
            {/* flowing data */}
            <path
              className="cable-flow"
              d={path}
              fill="none"
              stroke={accent.hex}
              strokeOpacity={highlight ? 1 : 0.85}
              strokeWidth={highlight ? 3 : 2.4}
              strokeLinecap="round"
            />
            <circle className="cable-node" cx={x2} cy={y2} r={4} fill={accent.hex} />
          </g>
        );
      })}
    </svg>
  );
};
