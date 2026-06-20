import { useSimulation } from "@/context/SimulationContext";
import { factoryImageUrl } from "@/api/client";
import * as LucideIcons from "lucide-react";

function StatusPill({ status, color }) {
  const map = {
    online: { label: "ACTIF", c: "#00FF41" },
    waiting: { label: "EN ATTENTE", c: "#FFB200" },
    error: { label: "ERREUR", c: "#FF003C" },
    offline: { label: "OFFLINE", c: "#4A5670" },
  };
  const s = map[status] || map.online;
  const accent = color || s.c;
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

function PixelPlaceholder({ factory, size }) {
  const Icon = LucideIcons[factory.icon] || LucideIcons.Cpu;
  return (
    <div
      className="flex items-center justify-center pixel-img"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle, ${factory.color}22 0%, transparent 70%)`,
      }}
    >
      <Icon size={size * 0.45} style={{ color: factory.color, filter: `drop-shadow(0 0 12px ${factory.color})` }} />
    </div>
  );
}

function FactoryOverlay({ id, size }) {
  if (id === "debug") {
    return (
      <div
        className="absolute pointer-events-none anim-error font-pixel text-[10px] font-bold px-1 border border-[#FF003C]"
        style={{
          background: "rgba(10, 0, 1, 0.85)",
          color: "#FF003C",
          bottom: size * 0.18,
          left: "50%",
          transform: "translateX(-50%)",
        }}
      >
        ERROR
      </div>
    );
  }
  if (id === "analyse") {
    return (
      <div
        className="absolute pointer-events-none"
        style={{ top: 4, right: 6, width: 18, height: 18 }}
      >
        <div className="absolute inset-0 border border-[#00FF41]/50 rounded-full" />
        <div
          className="absolute top-1/2 left-1/2 h-[1px] bg-[#00FF41] origin-left anim-radar"
          style={{ width: 9, boxShadow: "0 0 6px #00FF41" }}
        />
      </div>
    );
  }
  if (id === "followup") {
    return (
      <div
        className="absolute pointer-events-none"
        style={{ top: 4, right: 6, width: 22, height: 22 }}
      >
        <div className="absolute inset-1 border border-[#00E0FF]/40 rounded-full anim-signal" />
        <div className="absolute inset-2 border border-[#00E0FF]/60 rounded-full anim-signal" style={{ animationDelay: "0.5s" }} />
      </div>
    );
  }
  return null;
}

export default function FactoryCard({ factory, variant = "default" }) {
  const { selectedFactoryId, setSelectedFactoryId, state, images } = useSimulation();
  const isSelected = selectedFactoryId === factory.id;
  const fs = state?.factory_status?.[factory.id];
  const status = fs?.status || factory.default_status || "online";

  const imgSize = variant === "hq" ? 200 : 120;
  const labelTextSize = variant === "hq" ? "text-[11px]" : "text-[9px]";
  const subTextSize = variant === "hq" ? "text-[9px]" : "text-[8px]";

  const imgInfo = images[factory.id];
  const hasImage = imgInfo?.available;

  return (
    <button
      onClick={() => setSelectedFactoryId(factory.id)}
      data-testid={`factory-${factory.id}`}
      className="group relative flex flex-col items-center transition-transform duration-300"
      style={{
        transform: isSelected ? "translateY(-2px) scale(1.04)" : undefined,
      }}
    >
      {/* The building itself - no frame, sits directly on the map */}
      <div
        className="relative"
        style={{ width: imgSize, height: imgSize }}
      >
        {/* Ground glow underneath - gives the impression of sitting on the floor */}
        <div
          className="absolute pointer-events-none"
          style={{
            left: "10%",
            right: "10%",
            bottom: -10,
            height: 24,
            borderRadius: "50%",
            background: `radial-gradient(ellipse, ${factory.color}99 0%, transparent 70%)`,
            filter: "blur(8px)",
            opacity: isSelected ? 1 : 0.55,
            transition: "opacity 240ms",
            zIndex: 0,
          }}
        />

        {/* Selection ring - subtle, only on selected */}
        {isSelected && (
          <div
            className="absolute pointer-events-none anim-glow"
            style={{
              inset: -6,
              border: `1px dashed ${factory.color}aa`,
              borderRadius: 4,
              boxShadow: `0 0 20px ${factory.color}66`,
              zIndex: 0,
            }}
          />
        )}

        {/* Image */}
        <div className="relative w-full h-full" style={{ zIndex: 1 }}>
          {hasImage ? (
            <img
              src={factoryImageUrl(factory.id)}
              alt={factory.name}
              className="w-full h-full object-contain pixel-img"
              style={{
                filter: `saturate(1.2) contrast(1.08) drop-shadow(0 6px 14px ${factory.color}55)`,
              }}
            />
          ) : (
            <PixelPlaceholder factory={factory} size={imgSize} />
          )}

          <FactoryOverlay id={factory.id} size={imgSize} />

          {/* Hover scan line */}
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

      {/* Compact neon label + status badge below - looks like a small ground sign */}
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
        <StatusPill status={status} color={factory.color} />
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
    </button>
  );
}
