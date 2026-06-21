import { useMemo, useRef, useState, useEffect } from "react";
import FactoryCard from "@/components/FactoryCard";
import { useSimulation } from "@/context/SimulationContext";

// ----- Constants ------------------------------------------------------------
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

const CABLES = [
  { id: "hq-prospection", from: "hq", to: "prospection", color: "#00FF41" },
  { id: "hq-analyse", from: "hq", to: "analyse", color: "#00FF41" },
  { id: "hq-scoring", from: "hq", to: "scoring", color: "#00FF41" },
  { id: "hq-mail", from: "hq", to: "mail", color: "#00FF41" },
  { id: "hq-validation", from: "hq", to: "validation", color: "#FFB200" },
  { id: "prospection-analyse", from: "prospection", to: "analyse", color: "#00FF41" },
  { id: "analyse-scoring", from: "analyse", to: "scoring", color: "#00FF41" },
  { id: "scoring-mail", from: "scoring", to: "mail", color: "#00FF41" },
  { id: "mail-validation", from: "mail", to: "validation", color: "#FFB200" },
  { id: "prospection-followup", from: "prospection", to: "followup", color: "#00E0FF" },
  { id: "analyse-code", from: "analyse", to: "code", color: "#7CFF00" },
  { id: "scoring-debug", from: "scoring", to: "debug", color: "#FF003C" },
  { id: "mail-memoire", from: "mail", to: "memoire", color: "#C77DFF" },
  { id: "followup-code", from: "followup", to: "code", color: "#00FF41" },
  { id: "code-debug", from: "code", to: "debug", color: "#00FF41" },
  { id: "debug-memoire", from: "debug", to: "memoire", color: "#00FF41" },
];

// ----- Helpers --------------------------------------------------------------
function cablePath(a, b, w, h) {
  const x1 = a.x * w;
  const y1 = a.y * h;
  const x2 = b.x * w;
  const y2 = b.y * h;
  const dx = Math.abs(x1 - x2);
  const dy = Math.abs(y1 - y2);
  if (dy < 14 || dx < 14) return `M ${x1} ${y1} L ${x2} ${y2}`;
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

function mulberry32(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

// ----- Background sub-builders ---------------------------------------------
const TOWER_ZONES = [
  { xMin: 0.0, xMax: 0.12, yMin: 0.18, yMax: 0.32 },
  { xMin: 0.88, xMax: 1.0, yMin: 0.18, yMax: 0.32 },
  { xMin: 0.0, xMax: 0.1, yMin: 0.66, yMax: 0.78 },
  { xMin: 0.9, xMax: 1.0, yMin: 0.66, yMax: 0.78 },
  { xMin: 0.0, xMax: 1.0, yMin: 0.0, yMax: 0.08 },
  { xMin: 0.0, xMax: 1.0, yMin: 0.36, yMax: 0.42 },
  { xMin: 0.0, xMax: 1.0, yMin: 0.7, yMax: 0.76 },
  { xMin: 0.0, xMax: 1.0, yMin: 0.96, yMax: 1.0 },
];

function buildTowers(rnd, width, height) {
  const out = [];
  TOWER_ZONES.forEach((z, zi) => {
    const count = 6 + Math.floor(rnd() * 4);
    for (let i = 0; i < count; i++) {
      const accentRoll = rnd();
      out.push({
        key: `tower-${zi}-${i}`,
        x: (z.xMin + rnd() * (z.xMax - z.xMin)) * width,
        y: (z.yMin + rnd() * (z.yMax - z.yMin)) * height,
        w: 10 + Math.floor(rnd() * 18),
        h: 14 + Math.floor(rnd() * 30),
        litWindows: Math.floor(rnd() * 6),
        accent: accentRoll > 0.85 ? "#00E0FF" : accentRoll > 0.7 ? "#FFE600" : "#00FF41",
      });
    }
  });
  return out;
}

function buildTrees(rnd, width, height) {
  return Array.from({ length: 38 }, (_, i) => ({
    key: `tree-${i}`,
    x: rnd() * width,
    y: 0.12 * height + rnd() * 0.78 * height,
    s: 3 + Math.floor(rnd() * 4),
  }));
}

function buildLamps(rnd, width, height) {
  return Array.from({ length: 22 }, (_, i) => ({
    key: `lamp-${i}`,
    x: rnd() * width,
    y: 0.1 * height + rnd() * 0.85 * height,
    color: rnd() > 0.5 ? "#FFD37A" : "#00FF41",
    delay: (i % 5) * 0.3,
  }));
}

function buildDebris(rnd, width, height) {
  return Array.from({ length: 60 }, (_, i) => ({
    key: `debris-${i}`,
    x: rnd() * width,
    y: rnd() * height,
    s: 1 + Math.floor(rnd() * 2),
    a: 0.04 + rnd() * 0.12,
  }));
}

function buildRoads(width, height) {
  return Array.from({ length: 6 }, (_, i) => ({
    key: `road-${i}`,
    x1: 0,
    y1: (0.35 + i * 0.1) * height,
    x2: width,
    y2: (0.35 + i * 0.1) * height,
  }));
}

// ----- Background sub-components -------------------------------------------
function TowerSprite({ t }) {
  const rows = Math.floor(t.h / 4);
  const cols = Math.floor(t.w / 4);
  const wins = [];
  for (let n = 0; n < t.litWindows; n++) {
    const wx = t.x + 1 + Math.floor((n * 7) % (cols - 1)) * 3;
    const wy = t.y + 2 + Math.floor((n * 11) % (rows - 1)) * 3;
    wins.push(<rect key={`w-${n}`} x={wx} y={wy} width={2} height={2} fill={t.accent} opacity={0.85} />);
  }
  return (
    <g>
      <rect x={t.x} y={t.y} width={t.w} height={t.h} fill="#070b15" opacity="0.95" />
      <rect x={t.x} y={t.y} width={t.w} height={t.h} fill="none" stroke="#0f1730" strokeWidth="1" />
      <rect x={t.x + t.w / 2 - 1} y={t.y - 4} width={2} height={4} fill="#0f1730" />
      <rect x={t.x + t.w / 2} y={t.y - 6} width={1} height={2} fill={t.accent} opacity="0.6" />
      {wins}
    </g>
  );
}

function TreeSprite({ t }) {
  return (
    <g opacity="0.55">
      <polygon
        points={`${t.x},${t.y - t.s * 1.5} ${t.x - t.s},${t.y} ${t.x + t.s},${t.y}`}
        fill="#0a3a1a"
      />
      <rect x={t.x - 0.5} y={t.y} width={1} height={t.s * 0.6} fill="#1a0e05" />
    </g>
  );
}

function LampSprite({ l }) {
  return (
    <g filter="url(#bg-glow)">
      <circle cx={l.x} cy={l.y} r={1.6} fill={l.color} opacity="0.9">
        <animate
          attributeName="opacity"
          values="0.4;1;0.4"
          dur="3s"
          repeatCount="indefinite"
          begin={`${l.delay}s`}
        />
      </circle>
      <rect x={l.x - 0.4} y={l.y + 1} width={0.8} height={6} fill="#1a2240" opacity="0.6" />
    </g>
  );
}

function BackgroundDecor({ width, height }) {
  const items = useMemo(() => {
    const rnd = mulberry32(42);
    return {
      towers: buildTowers(rnd, width, height),
      trees: buildTrees(rnd, width, height),
      lamps: buildLamps(rnd, width, height),
      debris: buildDebris(rnd, width, height),
      roads: buildRoads(width, height),
    };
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

      <rect width={width} height={height} fill="url(#floor-grid)" />
      <rect width={width} height={height} fill="url(#floor-vignette)" />

      {items.roads.map((r) => (
        <line key={r.key} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke="#00FF41" strokeOpacity="0.04" strokeWidth="1" strokeDasharray="3 6" />
      ))}

      {items.debris.map((d) => (
        <rect key={d.key} x={d.x} y={d.y} width={d.s} height={d.s} fill="#00FF41" opacity={d.a} />
      ))}

      {items.towers.map((t) => (
        <TowerSprite key={t.key} t={t} />
      ))}

      {items.trees.map((t) => (
        <TreeSprite key={t.key} t={t} />
      ))}

      {items.lamps.map((l) => (
        <LampSprite key={l.key} l={l} />
      ))}
    </svg>
  );
}

// ----- Cable sub-components -------------------------------------------------
function CableCasing({ paths }) {
  return paths.map((p) => (
    <path
      key={`case-${p.id}`}
      d={p.d}
      stroke="#021606"
      strokeWidth="9"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      opacity="0.95"
    />
  ));
}

function CableGlow({ paths, width, filter, opacity }) {
  return paths.map((p) => (
    <path
      key={`glow-${width}-${p.id}`}
      d={p.d}
      stroke={p.color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      opacity={opacity}
      filter={filter}
    />
  ));
}

function CableCore({ paths }) {
  return paths.map((p) => (
    <path
      key={`core-${p.id}`}
      d={p.d}
      stroke={p.color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  ));
}

function CablePulse({ paths }) {
  return paths.map((p, i) => (
    <path
      key={`pulse-${p.id}`}
      d={p.d}
      stroke="#E8FFE8"
      strokeWidth="1.5"
      strokeLinecap="round"
      fill="none"
      strokeDasharray="2 28"
      className="anim-dash-fast"
      style={{ animationDelay: `${(i % 5) * 0.25}s` }}
    />
  ));
}

function CablePacket({ p, dur }) {
  return (
    <g>
      <circle r="3.5" fill="#FFFFFF" filter="url(#cable-glow)">
        <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={p.d} />
      </circle>
      <circle r="1.8" fill={p.color}>
        <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={p.d} />
      </circle>
    </g>
  );
}

// Building footprints used to mask out cables behind each factory so cables
// never appear to pass *through* the buildings. Tuned to match the actual
// rendered artwork (HQ is much larger than the others).
const BUILDING_FOOTPRINTS = {
  hq: { w: 200, h: 200 },
  prospection: { w: 130, h: 130 },
  analyse: { w: 130, h: 130 },
  scoring: { w: 130, h: 130 },
  mail: { w: 130, h: 130 },
  validation: { w: 130, h: 130 },
  followup: { w: 130, h: 130 },
  code: { w: 130, h: 130 },
  debug: { w: 130, h: 130 },
  memoire: { w: 130, h: 130 },
};

function CableLayer({ width, height }) {
  const paths = useMemo(
    () =>
      CABLES.map((c) => {
        const a = LAYOUT[c.from];
        const b = LAYOUT[c.to];
        return { ...c, d: cablePath(a, b, width, height) };
      }),
    [width, height]
  );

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
        {/* Mask: white everywhere = visible, black squares where buildings sit
            so cables never appear to pass through their bodies. */}
        <mask id="cable-mask">
          <rect x="0" y="0" width={width} height={height} fill="white" />
          {Object.entries(LAYOUT).map(([id, pos]) => {
            const fp = BUILDING_FOOTPRINTS[id] || { w: 130, h: 130 };
            return (
              <rect
                key={`mask-${id}`}
                x={pos.x * width - fp.w / 2}
                y={pos.y * height - fp.h / 2}
                width={fp.w}
                height={fp.h}
                fill="black"
              />
            );
          })}
        </mask>
      </defs>

      {/* All cable layers + animated packets clipped to the mask so they
          never bleed inside building footprints. */}
      <g mask="url(#cable-mask)">
        <CableCasing paths={paths} />
        <CableGlow paths={paths} width={9} filter="url(#cable-glow-strong)" opacity={0.35} />
        <CableGlow paths={paths} width={5} filter="url(#cable-glow)" opacity={0.7} />
        <CableCore paths={paths} />
        <CablePulse paths={paths} />

        {paths.map((p, i) => (
          <CablePacket key={`packet-${p.id}`} p={p} dur={2.4 + (i % 3) * 0.5} />
        ))}
      </g>

      {/* Node dots are intentionally NOT masked - they're small enough to sit
          behind the building sprite naturally. */}
      {Object.entries(LAYOUT).map(([id, pos]) => (
        <g key={`node-${id}`}>
          <circle cx={pos.x * width} cy={pos.y * height} r={7} fill="#021606" stroke="#00FF41" strokeWidth="1" />
          <circle cx={pos.x * width} cy={pos.y * height} r={3} fill="#00FF41" filter="url(#cable-glow)" />
        </g>
      ))}
    </svg>
  );
}

// ----- Main component ------------------------------------------------------
function useContainerSize(ref) {
  const [dims, setDims] = useState({ width: 1000, height: 600 });
  useEffect(() => {
    const update = () => {
      const node = ref.current;
      if (!node) return;
      const r = node.getBoundingClientRect();
      setDims({ width: r.width, height: r.height });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [ref]);
  return dims;
}

export default function FactoryNetwork() {
  const { factories } = useSimulation();
  const containerRef = useRef(null);
  const { width, height } = useContainerSize(containerRef);

  const sortedFactories = useMemo(
    () => [...factories].sort((f) => (f.id === "hq" ? -1 : 0)),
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
      <BackgroundDecor width={width} height={height} />
      <CableLayer width={width} height={height} />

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

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 110%, rgba(0,255,65,0.10) 0%, transparent 55%), radial-gradient(ellipse at 50% -10%, rgba(0,224,255,0.08) 0%, transparent 50%)",
        }}
      />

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
