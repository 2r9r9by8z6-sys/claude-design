import { useMemo } from "react";
import { useSimulation } from "@/context/SimulationContext";
import { factoryImageUrl } from "@/api/client";
import * as LucideIcons from "lucide-react";

function StatusPill({ status }) {
  const map = {
    online: { label: "ACTIF", color: "#00FF41" },
    waiting: { label: "EN ATTENTE", color: "#FFE600" },
    error: { label: "ERREUR", color: "#FF003C" },
    offline: { label: "HORS LIGNE", color: "#4A5670" },
  };
  const s = map[status] || map.online;
  return (
    <div
      className="absolute -top-2 right-2 px-1.5 py-0.5 text-[8px] font-display tracking-widest font-bold bg-[#030508] border z-10"
      style={{ color: s.color, borderColor: s.color, boxShadow: `0 0 8px ${s.color}66` }}
    >
      <span className={status === "error" ? "anim-error" : ""}>{s.label}</span>
    </div>
  );
}

function PixelPlaceholder({ factory }) {
  const Icon = LucideIcons[factory.icon] || LucideIcons.Cpu;
  return (
    <div
      className="w-full h-full flex items-center justify-center relative"
      style={{ background: `radial-gradient(circle, ${factory.color}22 0%, #030508 70%)` }}
    >
      <Icon size={42} style={{ color: factory.color, filter: `drop-shadow(0 0 12px ${factory.color})` }} />
      <div className="absolute bottom-1 left-1 text-[7px] font-pixel text-[#4A5670]">GEN...</div>
    </div>
  );
}

function FactoryOverlay({ id }) {
  // Specific animated overlays per factory id
  if (id === "debug") {
    return (
      <div className="absolute inset-0 flex items-end justify-start p-1 pointer-events-none">
        <div className="anim-error font-pixel text-[9px] font-bold bg-[#0a0001]/80 px-1 border border-[#FF003C]">
          ERROR
        </div>
      </div>
    );
  }
  if (id === "analyse") {
    return (
      <div className="absolute top-1 right-1 w-6 h-6 pointer-events-none">
        <div className="absolute inset-0 border border-[#00FF41]/50 rounded-full" />
        <div
          className="absolute top-1/2 left-1/2 w-3 h-[1px] bg-[#00FF41] origin-left anim-radar"
          style={{ boxShadow: "0 0 6px #00FF41" }}
        />
      </div>
    );
  }
  if (id === "followup") {
    return (
      <div className="absolute top-1 right-1 w-6 h-6 pointer-events-none">
        <div className="absolute inset-1 border border-[#00E0FF]/40 rounded-full anim-signal" />
        <div className="absolute inset-2 border border-[#00E0FF]/60 rounded-full anim-signal" style={{ animationDelay: "0.5s" }} />
      </div>
    );
  }
  if (id === "hq") {
    return (
      <div className="absolute inset-x-2 top-2 flex gap-[2px] pointer-events-none">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="flex-1 h-1 anim-flicker"
            style={{
              background: i % 3 === 0 ? "#00E0FF" : "#00FF41",
              animationDelay: `${i * 0.18}s`,
              boxShadow: `0 0 4px ${i % 3 === 0 ? "#00E0FF" : "#00FF41"}`,
            }}
          />
        ))}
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

  const sizeClass = variant === "hq" ? "w-52 h-52" : "w-32 h-32";
  const labelSize = variant === "hq" ? "text-[11px]" : "text-[9px]";
  const subSize = variant === "hq" ? "text-[9px]" : "text-[8px]";

  const imgInfo = images[factory.id];
  const hasImage = imgInfo?.available;

  return (
    <button
      onClick={() => setSelectedFactoryId(factory.id)}
      data-testid={`factory-${factory.id}`}
      className={`group relative flex flex-col items-center transition-all ${
        isSelected ? "scale-105" : "hover:scale-105"
      }`}
      style={{ filter: isSelected ? `drop-shadow(0 0 12px ${factory.color}88)` : "none" }}
    >
      <div
        className={`relative ${sizeClass} bg-[#030508] border-2 overflow-hidden transition-all ${
          variant === "hq" ? "anim-glow" : ""
        }`}
        style={{
          borderColor: isSelected ? factory.color : `${factory.color}55`,
          boxShadow: isSelected
            ? `0 0 24px ${factory.color}88, inset 0 0 18px ${factory.color}22`
            : `0 0 8px ${factory.color}22`,
        }}
      >
        {/* Corner markers */}
        <span
          className="absolute -top-[3px] -left-[3px] w-2 h-2 border-t-2 border-l-2"
          style={{ borderColor: factory.color }}
        />
        <span
          className="absolute -top-[3px] -right-[3px] w-2 h-2 border-t-2 border-r-2"
          style={{ borderColor: factory.color }}
        />
        <span
          className="absolute -bottom-[3px] -left-[3px] w-2 h-2 border-b-2 border-l-2"
          style={{ borderColor: factory.color }}
        />
        <span
          className="absolute -bottom-[3px] -right-[3px] w-2 h-2 border-b-2 border-r-2"
          style={{ borderColor: factory.color }}
        />

        <StatusPill status={status} />

        {hasImage ? (
          <img
            src={factoryImageUrl(factory.id)}
            alt={factory.name}
            className="w-full h-full object-cover pixel-img"
            style={{ filter: `saturate(1.2) contrast(1.05)` }}
          />
        ) : (
          <PixelPlaceholder factory={factory} />
        )}

        <FactoryOverlay id={factory.id} />

        {/* Hover scan line */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-0 group-hover:opacity-100">
          <div
            className="absolute left-0 right-0 h-px anim-scan"
            style={{ background: `linear-gradient(90deg, transparent, ${factory.color}, transparent)`, boxShadow: `0 0 8px ${factory.color}` }}
          />
        </div>
      </div>

      {/* Label box */}
      <div
        className={`mt-2 px-2 py-1 bg-[#0A0E17] border ${labelSize} font-display font-bold tracking-widest uppercase whitespace-nowrap`}
        style={{ borderColor: `${factory.color}77`, color: factory.color }}
      >
        {factory.name}
      </div>
      {variant === "hq" ? (
        <div className={`mt-1 ${subSize} text-[#6B7A99] font-mono tracking-widest`}>{factory.subtitle}</div>
      ) : (
        <div className={`mt-1 ${subSize} text-[#4A5670] font-mono tracking-widest`}>
          {fs?.module || factory.module}
        </div>
      )}
    </button>
  );
}
