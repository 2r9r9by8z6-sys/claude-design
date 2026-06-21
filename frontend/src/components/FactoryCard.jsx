import { useSimulation } from "@/context/SimulationContext";
import FactoryArt, { SPRITE_BY_ID } from "@/components/FactoryArt";

function StatusPill({ status }) {
  const map = {
    online: { label: "ACTIF", c: "#00FF41" },
    waiting: { label: "EN ATTENTE", c: "#FFB200" },
    error: { label: "ERREUR", c: "#FF003C" },
    offline: { label: "OFFLINE", c: "#4A5670" },
  };
  const s = map[status] || map.online;
  return (
    <div
      className="px-1.5 py-[1px] text-[8px] font-display tracking-widest font-bold whitespace-nowrap"
      style={{
        color: s.c,
        background: "rgba(3, 8, 5, 0.85)",
        border: `1px solid ${s.c}`,
        boxShadow: `0 0 6px ${s.c}77`,
      }}
    >
      <span className={status === "error" ? "anim-error" : ""}>● {s.label}</span>
    </div>
  );
}

export default function FactoryCard({ factory, variant = "default" }) {
  const { selectedFactoryId, setSelectedFactoryId, state } = useSimulation();
  const isSelected = selectedFactoryId === factory.id;
  const fs = state?.factory_status?.[factory.id];
  const status = fs?.status || factory.default_status || "online";

  const artSize = variant === "hq" ? 220 : 130;
  const labelTextSize = variant === "hq" ? "text-[11px]" : "text-[9px]";
  const subTextSize = variant === "hq" ? "text-[9px]" : "text-[8px]";

  // Sprite-based factories already bake the factory name + ACTIF pill into
  // their image. Skip the label/badge block for those to avoid duplication.
  const hasBuiltInLabel = !!SPRITE_BY_ID[factory.id];
  const isSprite = hasBuiltInLabel;

  return (
    <button
      onClick={() => setSelectedFactoryId(factory.id)}
      data-testid={`factory-${factory.id}`}
      className="group relative flex flex-col items-center transition-transform duration-300"
      style={{ transform: isSelected ? "translateY(-2px) scale(1.04)" : undefined }}
    >
      {/* The building - sits directly on the map */}
      <div className="relative" style={{ width: artSize, height: artSize }}>
        {/* Ground glow underneath */}
        <div
          className="absolute pointer-events-none"
          style={{
            left: "12%",
            right: "12%",
            bottom: 6,
            height: 22,
            borderRadius: "50%",
            background: `radial-gradient(ellipse, ${factory.color}aa 0%, transparent 70%)`,
            filter: "blur(10px)",
            opacity: isSelected ? 1 : 0.6,
            transition: "opacity 240ms",
            zIndex: 0,
          }}
        />

        {/* Opaque dark "shadow" behind the sprite, MASKED by the sprite shape
            itself so it perfectly follows the building silhouette. This hides
            any cable inside the building's body while keeping the transparent
            map background visible everywhere else. No visible rectangular
            patch around the building. */}
        {isSprite && (
          <div
            className="absolute pointer-events-none"
            style={{
              inset: 0,
              background: "#020306",
              WebkitMaskImage: `url(${SPRITE_BY_ID[factory.id]})`,
              maskImage: `url(${SPRITE_BY_ID[factory.id]})`,
              WebkitMaskSize: "contain",
              maskSize: "contain",
              WebkitMaskPosition: "center",
              maskPosition: "center",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              zIndex: 0,
            }}
          />
        )}

        {/* Selection halo */}
        {isSelected && (
          <div
            className="absolute pointer-events-none anim-glow"
            style={{
              inset: -8,
              border: `1px dashed ${factory.color}aa`,
              boxShadow: `0 0 22px ${factory.color}77`,
              zIndex: 0,
            }}
          />
        )}

        {/* Building art */}
        <div className="relative w-full h-full" style={{ zIndex: 1 }}>
          <FactoryArt id={factory.id} accent={factory.color} />

          {/* Hover scan line overlay */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-0 group-hover:opacity-100">
            <div
              className="absolute left-0 right-0 h-px anim-scan"
              style={{
                background: `linear-gradient(90deg, transparent, ${factory.color}, transparent)`,
                boxShadow: `0 0 8px ${factory.color}`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Label + status badge — ONLY for SVG-only factories that don't have
          their name baked into the sprite. */}
      {!hasBuiltInLabel && (
        <div className="mt-1 flex flex-col items-center gap-1" style={{ zIndex: 2 }}>
          <div
            className={`px-2 py-[2px] font-display font-bold tracking-widest uppercase whitespace-nowrap ${labelTextSize}`}
            style={{
              color: factory.color,
              background: "rgba(3, 8, 5, 0.92)",
              border: `1px solid ${isSelected ? factory.color : factory.color + "66"}`,
              boxShadow: isSelected ? `0 0 12px ${factory.color}aa` : `0 0 4px ${factory.color}44`,
              textShadow: `0 0 6px ${factory.color}99`,
            }}
          >
            {factory.name}
          </div>
          <StatusPill status={status} />
          {variant === "hq" ? (
            <div className={`${subTextSize} text-[#6B7A99] font-mono tracking-widest`}>
              {factory.subtitle}
            </div>
          ) : (
            <div className={`${subTextSize} text-[#4A5670] font-mono tracking-widest`}>
              {fs?.module || factory.module}
            </div>
          )}
        </div>
      )}
    </button>
  );
}
