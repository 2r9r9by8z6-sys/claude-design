import { ACCENTS } from "../data/factories";

export const Building = ({ factory, selected, onSelect, baseWidth = 230 }) => {
  const accent = ACCENTS[factory.accent];
  const width = baseWidth * (factory.scale || 1);
  const isActive = factory.status === "ACTIF";

  return (
    <div
      className={`building ${selected ? "selected" : ""}`}
      style={{ left: factory.x, top: factory.y, width, zIndex: Math.round(factory.y) }}
      onClick={() => onSelect(factory.id)}
      data-testid={`building-${factory.id}`}
    >
      <div className="relative">
        {/* ground contact glow — plants the building on the terrain */}
        <div
          className="ground-glow"
          style={{
            background: `radial-gradient(ellipse at center, ${accent.soft} 0%, ${accent.dim} 38%, transparent 70%)`,
            opacity: selected ? 0.9 : 0.55,
          }}
        />
        <div
          className="building-bob"
          style={{
            filter: selected
              ? `drop-shadow(0 0 26px ${accent.soft}) drop-shadow(0 18px 16px rgba(0,0,0,0.55))`
              : `drop-shadow(0 14px 14px rgba(0,0,0,0.5))`,
            transition: "filter 0.3s ease",
          }}
        >
          <img src={factory.sprite} alt={factory.name} draggable="false" />
        </div>
      </div>

      {/* nameplate */}
      <div className="flex flex-col items-center -mt-1 select-none relative" style={{ zIndex: 2 }}>
        <div
          className="plate px-3 py-1 rounded-md text-[11px] sm:text-xs font-semibold uppercase whitespace-nowrap backdrop-blur-sm"
          style={{
            color: accent.hex,
            background: "rgba(8,8,16,0.7)",
            border: `1px solid ${selected ? accent.soft : accent.dim}`,
            boxShadow: selected ? `0 0 16px ${accent.dim}` : "none",
            textShadow: `0 0 10px ${accent.dim}`,
          }}
        >
          {factory.name}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-[9px] tracking-[0.18em] font-mono uppercase">
          <span
            className={isActive ? "blink" : ""}
            style={{
              width: 6,
              height: 6,
              borderRadius: 999,
              background: isActive ? accent.hex : "#FFB300",
              boxShadow: `0 0 8px ${isActive ? accent.hex : "#FFB300"}`,
            }}
          />
          <span style={{ color: isActive ? accent.hex : "#FFB300" }}>
            {factory.status}
          </span>
        </div>
      </div>
    </div>
  );
};
