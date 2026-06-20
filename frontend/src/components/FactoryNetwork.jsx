import { useMemo, useRef, useState, useEffect } from "react";
import FactoryCard from "@/components/FactoryCard";
import { useSimulation } from "@/context/SimulationContext";

// Logical (0..1) positions of each module on the map.
const LAYOUT = {
  hq: { x: 0.5, y: 0.18 },
  prospection: { x: 0.1, y: 0.55 },
  analyse: { x: 0.3, y: 0.55 },
  scoring: { x: 0.5, y: 0.55 },
  mail: { x: 0.7, y: 0.55 },
  validation: { x: 0.9, y: 0.55 },
  followup: { x: 0.18, y: 0.88 },
  code: { x: 0.4, y: 0.88 },
  debug: { x: 0.62, y: 0.88 },
  memoire: { x: 0.84, y: 0.88 },
};

// Pairs of (from, to) factory ids defining the cable network.
const CABLES = [
  { from: "hq", to: "prospection", color: "#00FF41" },
  { from: "hq", to: "analyse", color: "#00FF41" },
  { from: "hq", to: "scoring", color: "#00FF41" },
  { from: "hq", to: "mail", color: "#00FF41" },
  { from: "hq", to: "validation", color: "#FFB200" },
  { from: "prospection", to: "analyse", color: "#00FF41" },
  { from: "analyse", to: "scoring", color: "#00FF41" },
  { from: "scoring", to: "mail", color: "#00FF41" },
  { from: "mail", to: "validation", color: "#FFB200" },
  { from: "prospection", to: "followup", color: "#00E0FF" },
  { from: "analyse", to: "code", color: "#7CFF00" },
  { from: "scoring", to: "debug", color: "#FF003C" },
  { from: "mail", to: "memoire", color: "#C77DFF" },
  { from: "followup", to: "code", color: "#00FF41" },
  { from: "code", to: "debug", color: "#00FF41" },
  { from: "debug", to: "memoire", color: "#00FF41" },
];

// Build an L-shaped pipe path with rounded corners for nicer visuals.
function cablePath(a, b, w, h) {
  const x1 = a.x * w;
  const y1 = a.y * h;
  const x2 = b.x * w;
  const y2 = b.y * h;
  const dx = Math.abs(x1 - x2);
  const dy = Math.abs(y1 - y2);
  if (dy < 14 || dx < 14) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }
  const midY = (y1 + y2) / 2;
  const r = 14;
  const sgnX = x2 > x1 ? 1 : -1;
  const sgnY = midY > y1 ? 1 : -1;
  return [
    `M ${x1} ${y1}`,
    `L ${x1} ${midY - sgnY * r}`,
    `Q ${x1} ${midY} ${x1 + sgnX * r} ${midY}`,
    `L ${x2 - sgnX * r} ${midY}`,
    `Q ${x2} ${midY} ${x2} ${midY + sgnY * r}`,
    `L ${x2} ${y2}`,
  ].join(" ");
}

// --------------------------------------------------------------------------
// Rich pixel-art background: distant towers, trees, roads, lamps, debris.
// All positions are deterministic so the scene stays stable across rerenders.
// --------------------------------------------------------------------------
function BackgroundDecor({ width, height }) {
  const items = useMemo(() => {
    const rnd = (seed) => {
      let s = seed;
      return () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
      };
    };
    const r = rnd(42);

    const buildings = [];
    // Distant tower silhouettes - placed in negative space around the factories
    const towerZones = [
      { xMin: 0.0, xMax: 0.12, yMin: 0.18, yMax: 0.32 },
      { xMin: 0.88, xMax: 1.0, yMin: 0.18, yMax: 0.32 },
      { xMin: 0.0, xMax: 0.1, yMin: 0.66, yMax: 0.78 },
      { xMin: 0.9, xMax: 1.0, yMin: 0.66, yMax: 0.78 },
      { xMin: 0.0, xMax: 1.0, yMin: 0.0, yMax: 0.08 },
      { xMin: 0.0, xMax: 1.0, yMin: 0.36, yMax: 0.42 },
      { xMin: 0.0, xMax: 1.0, yMin: 0.7, yMax: 0.76 },
      { xMin: 0.0, xMax: 1.0, yMin: 0.96, yMax: 1.0 },
    ];
    towerZones.forEach((z, zi) => {
      const count = 6 + Math.floor(r() * 4);
      for (let i = 0; i < count; i++) {
        buildings.push({
          x: (z.xMin + r() * (z.xMax - z.xMin)) * width,
          y: (z.yMin + r() * (z.yMax - z.yMin)) * height,
          w: 10 + Math.floor(r() * 18),
          h: 14 + Math.floor(r() * 30),
          litWindows: Math.floor(r() * 6),
          accent: r() > 0.85 ? "#00E0FF" : r() > 0.7 ? "#FFE600" : "#00FF41",
          zi,
        });
      }
    });

    const trees = [];
    for (let i = 0; i < 38; i++) {
      trees.push({
        x: r() * width,
        y: 0.12 * height + r() * 0.78 * height,
        s: 3 + Math.floor(r() * 4),
      });
    }

    const lamps = [];
    for (let i = 0; i < 22; i++) {
      lamps.push({
        x: r() * width,
        y: 0.1 * height + r() * 0.85 * height,
        color: r() > 0.5 ? "#FFD37A" : "#00FF41",
      });
    }

    const debris = [];
    for (let i = 0; i < 60; i++) {
      debris.push({
        x: r() * width,
        y: r() * height,
        s: 1 + Math.floor(r() * 2),
        a: 0.04 + r() * 0.12,
      });
    }

    const roads = [];
    // Horizontal floor lines
    for (let i = 0; i < 6; i++) {
      const y = (0.35 + i * 0.1) * height;
      roads.push({ x1: 0, y1: y, x2: width, y2: y, w: 1, a: 0.04 });
    }

    return { buildings, trees, lamps, debris, roads };
  }, [width, height]);

  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      width={width}
      height={height}
      style={{ overflow: "visible" }}
    >
      <defs>
        <pattern id="floor-grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(0,255,65,0.06)" strokeWidth="1" />
        </pattern>
        <radialGradient id="floor-vignette" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="rgba(0,40,20,0.15)" />
          <stop offset="60%" stopColor="rgba(3,5,8,0)" />
          <stop offset="100%" stopColor="rgba(3,5,8,0.9)" />
        </radialGradient>
        <filter id="bg-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
      </defs>

      {/* Ground texture */}
      <rect width={width} height={height} fill="url(#floor-grid)" />
      <rect width={width} height={height} fill="url(#floor-vignette)" />

      {/* Floor perspective lines */}
      {items.roads.map((r, i) => (
        <line
          key={i}
          x1={r.x1}
          y1={r.y1}
          x2={r.x2}
          y2={r.y2}
          stroke="#00FF41"
          strokeOpacity={r.a}
          strokeWidth={r.w}
          strokeDasharray="3 6"
        />
      ))}

      {/* Static pixel debris */}
      {items.debris.map((d, i) => (
        <rect
          key={i}
          x={d.x}
          y={d.y}
          width={d.s}
          height={d.s}
          fill="#00FF41"
          opacity={d.a}
        />
      ))}

      {/* Distant towers with lit windows */}
      {items.buildings.map((b, i) => {
        const rows = Math.floor(b.h / 4);
        const cols = Math.floor(b.w / 4);
        const wins = [];
        for (let n = 0; n < b.litWindows; n++) {
          const wx = b.x + 1 + Math.floor((n * 7) % (cols - 1)) * 3;
          const wy = b.y + 2 + Math.floor((n * 11) % (rows - 1)) * 3;
          wins.push(
            <rect key={n} x={wx} y={wy} width={2} height={2} fill={b.accent} opacity={0.85} />
          );
        }
        return (
          <g key={i}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="#070b15" opacity="0.95" />
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="none" stroke="#0f1730" strokeWidth="1" />
            <rect x={b.x + b.w / 2 - 1} y={b.y - 4} width={2} height={4} fill="#0f1730" />
            <rect x={b.x + b.w / 2} y={b.y - 6} width={1} height={2} fill={b.accent} opacity="0.6" />
            {wins}
          </g>
        );
      })}

      {/* Tiny trees */}
      {items.trees.map((t, i) => (
        <g key={i} opacity="0.55">
          <polygon
            points={`${t.x},${t.y - t.s * 1.5} ${t.x - t.s},${t.y} ${t.x + t.s},${t.y}`}
            fill="#0a3a1a"
          />
          <rect x={t.x - 0.5} y={t.y} width={1} height={t.s * 0.6} fill="#1a0e05" />
        </g>
      ))}

      {/* Lamp posts (tiny pulsing dots) */}
      {items.lamps.map((l, i) => (
        <g key={i} filter="url(#bg-glow)">
          <circle cx={l.x} cy={l.y} r={1.6} fill={l.color} opacity="0.9">
            <animate attributeName="opacity" values="0.4;1;0.4" dur="3s" repeatCount="indefinite" begin={`${(i % 5) * 0.3}s`} />
          </circle>
          <rect x={l.x - 0.4} y={l.y + 1} width={0.8} height={6} fill="#1a2240" opacity="0.6" />
        </g>
      ))}
    </svg>
  );
}

// --------------------------------------------------------------------------
// Cable network: thick, glowing, layered SVG paths with animated energy.
// --------------------------------------------------------------------------
function CableLayer({ width, height }) {
  const paths = useMemo(() => {
    return CABLES.map((c) => {
      const a = LAYOUT[c.from];
      const b = LAYOUT[c.to];
      const d = cablePath(a, b, width, height);
      return { ...c, d };
    });
  }, [width, height]);

  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      width={width}
      height={height}
      style={{ overflow: "visible" }}
    >
      <defs>
        <filter id="cable-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id="cable-glow-strong" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* ---- Layer 1: dark casing ---- */}
      {paths.map((p, i) => (
        <path
          key={`case-${i}`}
          d={p.d}
          stroke="#021606"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.95"
        />
      ))}

      {/* ---- Layer 2: outer glow (heavy blur) ---- */}
      {paths.map((p, i) => (
        <path
          key={`glow2-${i}`}
          d={p.d}
          stroke={p.color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.35"
          filter="url(#cable-glow-strong)"
        />
      ))}

      {/* ---- Layer 3: inner glow ---- */}
      {paths.map((p, i) => (
        <path
          key={`glow1-${i}`}
          d={p.d}
          stroke={p.color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.7"
          filter="url(#cable-glow)"
        />
      ))}

      {/* ---- Layer 4: solid neon core ---- */}
      {paths.map((p, i) => (
        <path
          key={`core-${i}`}
          d={p.d}
          stroke={p.color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ))}

      {/* ---- Layer 5: bright moving pulse (dashes) ---- */}
      {paths.map((p, i) => (
        <path
          key={`pulse-${i}`}
          d={p.d}
          stroke="#E8FFE8"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="2 28"
          className="anim-dash-fast"
          style={{ animationDelay: `${(i % 5) * 0.25}s` }}
        />
      ))}

      {/* ---- Layer 6: animated energy packets traveling along path ---- */}
      {paths.map((p, i) => (
        <g key={`packet-${i}`}>
          <circle r="3.5" fill="#FFFFFF" filter="url(#cable-glow)">
            <animateMotion dur={`${2.4 + (i % 3) * 0.5}s`} repeatCount="indefinite" path={p.d} />
          </circle>
          <circle r="1.8" fill={p.color}>
            <animateMotion dur={`${2.4 + (i % 3) * 0.5}s`} repeatCount="indefinite" path={p.d} />
          </circle>
        </g>
      ))}

      {/* ---- Node connectors ---- */}
      {Object.entries(LAYOUT).map(([id, pos]) => (
        <g key={id}>
          <circle
            cx={pos.x * width}
            cy={pos.y * height}
            r={7}
            fill="#021606"
            stroke="#00FF41"
            strokeWidth="1"
          />
          <circle
            cx={pos.x * width}
            cy={pos.y * height}
            r={3}
            fill="#00FF41"
            filter="url(#cable-glow)"
          />
        </g>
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
    () => [...factories].sort((a) => (a.id === "hq" ? -1 : 0)),
    [factories]
  );

  return (
    <div
      ref={containerRef}
      className="flex-1 relative overflow-hidden scanlines"
      data-testid="factory-network"
      style={{
        minHeight: 0,
        background:
          "radial-gradient(ellipse at 50% 35%, #051a0d 0%, #030a05 40%, #020306 100%)",
      }}
    >
      <BackgroundDecor width={dims.width} height={dims.height} />
      <CableLayer width={dims.width} height={dims.height} />

      {/* Factory buildings sit directly on the map - no frame */}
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
              zIndex: isHQ ? 25 : 15,
            }}
          >
            <FactoryCard factory={f} variant={isHQ ? "hq" : "default"} />
          </div>
        );
      })}

      {/* Atmospheric overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 110%, rgba(0,255,65,0.10) 0%, transparent 55%), radial-gradient(ellipse at 50% -10%, rgba(0,224,255,0.08) 0%, transparent 50%)",
        }}
      />

      {/* Corner HUD labels */}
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
