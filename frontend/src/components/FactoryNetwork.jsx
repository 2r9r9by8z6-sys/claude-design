import { useMemo, useRef, useState, useEffect } from "react";
import FactoryCard from "@/components/FactoryCard";
import { useSimulation } from "@/context/SimulationContext";

// Defines the abstract grid layout positions for the factory network.
// Each entry is a fractional (x, y) coordinate in [0..1] used for both
// placing factory cards and drawing SVG connections.
const LAYOUT = {
  hq: { x: 0.5, y: 0.2 },
  prospection: { x: 0.1, y: 0.55 },
  analyse: { x: 0.3, y: 0.55 },
  scoring: { x: 0.5, y: 0.55 },
  mail: { x: 0.7, y: 0.55 },
  validation: { x: 0.9, y: 0.55 },
  followup: { x: 0.2, y: 0.88 },
  code: { x: 0.4, y: 0.88 },
  debug: { x: 0.6, y: 0.88 },
  memoire: { x: 0.8, y: 0.88 },
};

const CONNECTIONS = [
  // HQ → row 1
  ["hq", "prospection"],
  ["hq", "analyse"],
  ["hq", "scoring"],
  ["hq", "mail"],
  ["hq", "validation"],
  // row 1 horizontal chain
  ["prospection", "analyse"],
  ["analyse", "scoring"],
  ["scoring", "mail"],
  ["mail", "validation"],
  // row 1 → row 2
  ["prospection", "followup"],
  ["analyse", "code"],
  ["scoring", "debug"],
  ["mail", "memoire"],
  // row 2 horizontal
  ["followup", "code"],
  ["code", "debug"],
  ["debug", "memoire"],
];

function ConnectionLayer({ width, height }) {
  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ overflow: "visible" }}
    >
      <defs>
        <filter id="neon-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {CONNECTIONS.map(([a, b], i) => {
        const pa = LAYOUT[a];
        const pb = LAYOUT[b];
        if (!pa || !pb) return null;
        const x1 = pa.x * width;
        const y1 = pa.y * height;
        const x2 = pb.x * width;
        const y2 = pb.y * height;
        // L-shaped path for cleaner look on vertical connections
        const midY = (y1 + y2) / 2;
        const isVertical = Math.abs(x1 - x2) > 30 && Math.abs(y1 - y2) > 30;
        const d = isVertical ? `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}` : `M ${x1} ${y1} L ${x2} ${y2}`;
        return (
          <g key={i}>
            <path d={d} stroke="rgba(0,255,65,0.15)" strokeWidth="3" fill="none" />
            <path
              d={d}
              stroke="#00FF41"
              strokeWidth="1.5"
              fill="none"
              strokeDasharray="6 8"
              filter="url(#neon-blur)"
              className="anim-dash"
            />
          </g>
        );
      })}
      {/* Endpoint dots */}
      {Object.entries(LAYOUT).map(([id, p]) => (
        <circle
          key={id}
          cx={p.x * width}
          cy={p.y * height}
          r={3}
          fill="#00FF41"
          style={{ filter: "drop-shadow(0 0 6px #00FF41)" }}
        />
      ))}
    </svg>
  );
}

export default function FactoryNetwork() {
  const { factories } = useSimulation();
  const containerRef = useRef(null);
  const [dims, setDims] = useState({ width: 1000, height: 600 });

  useEffect(() => {
    const update = () => {
      if (!containerRef.current) return;
      const r = containerRef.current.getBoundingClientRect();
      setDims({ width: r.width, height: r.height });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const sortedFactories = useMemo(
    () =>
      [...factories].sort((a, b) => {
        if (a.id === "hq") return -1;
        if (b.id === "hq") return 1;
        return 0;
      }),
    [factories]
  );

  return (
    <div
      ref={containerRef}
      className="flex-1 relative overflow-hidden grid-bg scanlines"
      data-testid="factory-network"
      style={{ minHeight: 0 }}
    >
      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 30%, rgba(0,255,65,0.06) 0%, transparent 50%), radial-gradient(ellipse at 50% 100%, rgba(176,38,255,0.05) 0%, transparent 50%)",
        }}
      />

      <ConnectionLayer width={dims.width} height={dims.height} />

      {/* Factories positioned absolutely */}
      {sortedFactories.map((f) => {
        const pos = LAYOUT[f.id];
        if (!pos) return null;
        const isHQ = f.id === "hq";
        return (
          <div
            key={f.id}
            className="absolute"
            style={{
              left: `${pos.x * 100}%`,
              top: `${pos.y * 100}%`,
              transform: "translate(-50%, -50%)",
              zIndex: isHQ ? 20 : 10,
            }}
          >
            <FactoryCard factory={f} variant={isHQ ? "hq" : "default"} />
          </div>
        );
      })}

      {/* Corner decorations */}
      <div className="absolute top-2 left-2 text-[9px] font-display text-[#4A5670] tracking-[0.3em] z-30">
        ◢ RÉSEAU.OPS
      </div>
      <div className="absolute top-2 right-2 text-[9px] font-display text-[#4A5670] tracking-[0.3em] z-30">
        SECTEUR 7G ◣
      </div>
      <div className="absolute bottom-2 left-2 text-[9px] font-display text-[#4A5670] tracking-[0.3em] z-30">
        ◤ SYNC.LIVE
      </div>
      <div className="absolute bottom-2 right-2 text-[9px] font-display text-[#4A5670] tracking-[0.3em] z-30">
        v3.1.42 ◥
      </div>
    </div>
  );
}
