/**
 * FactoryArt.jsx — All 10 factories rendered as pure SVG React components.
 * No PNG/JPG assets. Each factory is hand-coded with isometric perspective,
 * neon accents, lit windows and signature details matching the reference.
 *
 * Every art piece is drawn in a 100x100 viewBox so cards can scale freely.
 */
import React from "react";

// --------------------------------------------------------------------------
// Reusable primitives
// --------------------------------------------------------------------------

/** Hexagonal platform with neon outline. Used as the ground for every factory. */
function Platform({ color = "#00FF41", glow = 0.4 }) {
  return (
    <g>
      <polygon
        points="20,80 30,72 70,72 80,80 80,86 70,94 30,94 20,86"
        fill="#03150a"
        stroke={color}
        strokeWidth="0.6"
        opacity="0.9"
        style={{ filter: `drop-shadow(0 0 3px ${color})` }}
      />
      <polygon
        points="22,80 30,74 70,74 78,80"
        fill="#061f10"
        stroke={color}
        strokeWidth="0.3"
        opacity={glow}
      />
      <line x1="30" y1="74" x2="70" y2="74" stroke={color} strokeWidth="0.3" opacity="0.6" />
    </g>
  );
}

/** Small lit window. */
function Win({ x, y, w = 1.6, h = 1.6, color = "#00FF41", flicker = false, delay = 0 }) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill={color}
      className={flicker ? "anim-flicker" : undefined}
      style={{
        filter: `drop-shadow(0 0 1.5px ${color})`,
        animationDelay: `${delay}s`,
      }}
    />
  );
}

/** Render an array of windows in a grid. */
function WinGrid({ x, y, cols, rows, gap = 2.6, color, randomLit = 0.6 }) {
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const seed = (c * 7 + r * 13) % 10;
      if (seed / 10 < randomLit) {
        cells.push(
          <Win
            key={`${r}-${c}`}
            x={x + c * gap}
            y={y + r * gap}
            w={1.4}
            h={1.4}
            color={color}
            flicker={seed > 7}
            delay={seed * 0.3}
          />
        );
      }
    }
  }
  return <>{cells}</>;
}

// --------------------------------------------------------------------------
// 1. HQ — Agent Manager (stepped fortress with spires and big arched door)
// --------------------------------------------------------------------------
function HQArt({ accent = "#00FF41" }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      {/* Base outer octagon platform */}
      <polygon
        points="8,78 18,68 82,68 92,78 92,88 82,98 18,98 8,88"
        fill="#04180c"
        stroke={accent}
        strokeWidth="0.7"
        style={{ filter: `drop-shadow(0 0 4px ${accent})` }}
      />
      <polygon
        points="14,76 22,68 78,68 86,76"
        fill="#072210"
        stroke={accent}
        strokeWidth="0.3"
        opacity="0.7"
      />

      {/* Lower fortress body */}
      <polygon points="20,72 80,72 80,68 20,68" fill="#0b1c14" stroke={accent} strokeWidth="0.3" />
      <polygon points="20,72 80,72 84,76 16,76" fill="#03150a" stroke={accent} strokeWidth="0.3" />

      {/* Stairs */}
      <polygon points="42,68 58,68 60,72 40,72" fill="#0a2014" stroke={accent} strokeWidth="0.3" />
      <line x1="42" y1="69.5" x2="58" y2="69.5" stroke={accent} strokeWidth="0.25" opacity="0.6" />
      <line x1="41" y1="70.5" x2="59" y2="70.5" stroke={accent} strokeWidth="0.25" opacity="0.6" />

      {/* Central main building */}
      <rect x="35" y="36" width="30" height="32" fill="#0d2418" stroke={accent} strokeWidth="0.4" />
      <rect x="35" y="36" width="30" height="3" fill="#163a25" />
      {/* Stepped roof */}
      <polygon points="33,38 67,38 65,33 35,33" fill="#1a3826" stroke={accent} strokeWidth="0.3" />
      <polygon points="38,33 62,33 60,28 40,28" fill="#23472f" stroke={accent} strokeWidth="0.3" />
      <polygon points="42,28 58,28 56,23 44,23" fill="#2b5538" stroke={accent} strokeWidth="0.3" />

      {/* Crown on top */}
      <polygon points="50,23 47,18 53,18" fill="#FFC940" style={{ filter: "drop-shadow(0 0 2px #FFC940)" }} />
      <circle cx="50" cy="18" r="0.8" fill="#FFE600" />

      {/* Big arched glowing door */}
      <rect x="46" y="50" width="8" height="18" fill="#021008" stroke={accent} strokeWidth="0.4" />
      <rect x="47" y="52" width="6" height="14" fill={accent} opacity="0.25" className="anim-flicker" />
      <rect x="49.3" y="54" width="1.4" height="12" fill={accent} style={{ filter: `drop-shadow(0 0 2px ${accent})` }} />

      {/* Torches at door */}
      <rect x="42" y="60" width="0.6" height="5" fill="#3a2410" />
      <circle cx="42.3" cy="60" r="0.9" fill="#FF9500" className="anim-flicker" />
      <rect x="57.4" y="60" width="0.6" height="5" fill="#3a2410" />
      <circle cx="57.7" cy="60" r="0.9" fill="#FF9500" className="anim-flicker" style={{ animationDelay: "0.5s" }} />

      {/* Side towers */}
      <rect x="24" y="40" width="9" height="28" fill="#0c2016" stroke={accent} strokeWidth="0.4" />
      <polygon points="24,40 33,40 31,35 26,35" fill="#163a25" stroke={accent} strokeWidth="0.3" />
      <polygon points="26,35 31,35 30,31 27,31" fill="#23472f" stroke={accent} strokeWidth="0.3" />
      {/* Satellite dish on left tower */}
      <ellipse cx="28.5" cy="29" rx="3" ry="1" fill="none" stroke="#E4FBFF" strokeWidth="0.5" />
      <line x1="28.5" y1="28" x2="28.5" y2="31" stroke="#E4FBFF" strokeWidth="0.4" />
      <circle cx="28.5" cy="28.5" r="0.5" fill={accent} />

      <rect x="67" y="40" width="9" height="28" fill="#0c2016" stroke={accent} strokeWidth="0.4" />
      <polygon points="67,40 76,40 74,35 69,35" fill="#163a25" stroke={accent} strokeWidth="0.3" />
      <polygon points="69,35 74,35 73,31 70,31" fill="#23472f" stroke={accent} strokeWidth="0.3" />
      {/* Crystal/orb on right tower */}
      <polygon points="71.5,29 73.5,29 72.5,31" fill="#00E0FF" style={{ filter: "drop-shadow(0 0 2px #00E0FF)" }} />
      <circle cx="72.5" cy="30" r="1" fill="#00E0FF" opacity="0.6" className="anim-pulse-glow" />

      {/* Windows pattern on main body */}
      <WinGrid x={37} y={43} cols={4} rows={5} gap={2.2} color={accent} randomLit={0.7} />
      <WinGrid x={56} y={43} cols={4} rows={5} gap={2.2} color={accent} randomLit={0.7} />

      {/* Side tower windows */}
      <WinGrid x={26} y={43} cols={2} rows={6} gap={2.2} color="#00E0FF" randomLit={0.7} />
      <WinGrid x={69} y={43} cols={2} rows={6} gap={2.2} color="#00E0FF" randomLit={0.7} />

      {/* Antenna lights */}
      <circle cx="50" cy="22" r="0.6" fill={accent} className="anim-pulse-glow" />
    </svg>
  );
}

// --------------------------------------------------------------------------
// 2. Prospection — blue tanks + chimneys
// --------------------------------------------------------------------------
function ProspectionArt({ accent = "#00C8FF" }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <Platform color={accent} />

      {/* Main building base */}
      <rect x="28" y="55" width="44" height="17" fill="#0a1a2c" stroke={accent} strokeWidth="0.4" />
      <polygon points="28,55 72,55 75,52 25,52" fill="#11293f" stroke={accent} strokeWidth="0.3" />

      {/* Three cylindrical tanks */}
      {[
        { id: "left", cx: 36, h: 18 },
        { id: "center", cx: 50, h: 24 },
        { id: "right", cx: 64, h: 18 },
      ].map((t, i) => (
        <g key={t.id}>
          {/* Tank body */}
          <rect x={t.cx - 4} y={52 - t.h} width="8" height={t.h} fill="#1a4a7a" stroke={accent} strokeWidth="0.4" />
          {/* Top cap */}
          <ellipse cx={t.cx} cy={52 - t.h} rx="4" ry="1.2" fill={accent} opacity="0.85" style={{ filter: `drop-shadow(0 0 2px ${accent})` }} />
          {/* Bottom cap */}
          <ellipse cx={t.cx} cy="52" rx="4" ry="1" fill="#0a1f3a" />
          {/* Liquid level shimmer */}
          <rect x={t.cx - 3.4} y={52 - t.h + 3} width="6.8" height="2" fill={accent} opacity="0.4" className="anim-flicker" style={{ animationDelay: `${i * 0.4}s` }} />
          {/* Side pipe */}
          <rect x={t.cx - 0.5} y="52" width="1" height="3" fill="#0a2238" />
        </g>
      ))}

      {/* Two chimneys */}
      <rect x="32" y="40" width="2.4" height="14" fill="#1d2d50" stroke={accent} strokeWidth="0.25" />
      <rect x="31.4" y="39" width="3.6" height="1.5" fill="#2a3d6a" />
      <rect x="65.6" y="36" width="2.4" height="18" fill="#1d2d50" stroke={accent} strokeWidth="0.25" />
      <rect x="65" y="35" width="3.6" height="1.5" fill="#2a3d6a" />

      {/* Smoke wisps */}
      <circle cx="33.2" cy="36" r="1.2" fill={accent} opacity="0.25" className="anim-flicker" />
      <circle cx="33.5" cy="32" r="1.6" fill={accent} opacity="0.18" />
      <circle cx="66.8" cy="32" r="1.2" fill={accent} opacity="0.25" className="anim-flicker" style={{ animationDelay: "0.7s" }} />
      <circle cx="67.2" cy="28" r="1.6" fill={accent} opacity="0.18" />

      {/* Connection pipes between tanks */}
      <line x1="40" y1="48" x2="46" y2="42" stroke={accent} strokeWidth="0.6" opacity="0.7" />
      <line x1="54" y1="42" x2="60" y2="48" stroke={accent} strokeWidth="0.6" opacity="0.7" />

      {/* Windows on base */}
      <WinGrid x={30} y={58} cols={5} rows={3} gap={2.4} color={accent} randomLit={0.7} />
      <WinGrid x={56} y={58} cols={6} rows={3} gap={2.4} color={accent} randomLit={0.7} />

      {/* Antenna with light */}
      <line x1="50" y1="28" x2="50" y2="22" stroke="#E4FBFF" strokeWidth="0.5" />
      <circle cx="50" cy="22" r="0.8" fill={accent} className="anim-pulse-glow" />
    </svg>
  );
}

// --------------------------------------------------------------------------
// 3. Analyse Site — radar + green CRT screen
// --------------------------------------------------------------------------
function AnalyseArt({ accent = "#00FF85" }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <Platform color={accent} />

      {/* Main tower */}
      <rect x="28" y="48" width="44" height="24" fill="#0c1f17" stroke={accent} strokeWidth="0.4" />
      <polygon points="28,48 72,48 75,45 25,45" fill="#142f24" stroke={accent} strokeWidth="0.3" />

      {/* Big green CRT screen on facade */}
      <rect x="34" y="52" width="20" height="14" fill="#021608" stroke={accent} strokeWidth="0.5" />
      <rect x="35" y="53" width="18" height="12" fill={accent} opacity="0.18" />
      {/* Waveform on screen */}
      <polyline
        points="35,60 38,57 41,62 44,55 47,63 50,58 53,61"
        fill="none"
        stroke={accent}
        strokeWidth="0.6"
        style={{ filter: `drop-shadow(0 0 2px ${accent})` }}
      />
      {/* Scan line */}
      <rect x="35" y="55" width="18" height="0.4" fill={accent} opacity="0.6" className="anim-scan" />

      {/* Side panel windows */}
      <WinGrid x={58} y={53} cols={4} rows={5} gap={2.2} color={accent} randomLit={0.75} />

      {/* Radar mast */}
      <rect x="48" y="34" width="2" height="14" fill="#0f2a1f" stroke={accent} strokeWidth="0.3" />

      {/* Big radar dish on top - the parabolic plate */}
      <g style={{ transformOrigin: "50px 32px" }} className="anim-radar">
        <ellipse cx="50" cy="32" rx="11" ry="3" fill="none" stroke="#E4FBFF" strokeWidth="0.6" />
        <ellipse cx="50" cy="32" rx="7" ry="2" fill={accent} opacity="0.25" />
        <line x1="50" y1="30" x2="50" y2="34" stroke="#E4FBFF" strokeWidth="0.4" />
        <line x1="44" y1="32" x2="56" y2="32" stroke="#E4FBFF" strokeWidth="0.3" opacity="0.7" />
        {/* Sweep arm */}
        <line x1="50" y1="32" x2="60" y2="32" stroke={accent} strokeWidth="0.6" style={{ filter: `drop-shadow(0 0 2px ${accent})` }} />
        <circle cx="60" cy="32" r="0.8" fill={accent} />
      </g>

      {/* Status light */}
      <circle cx="50" cy="40" r="0.8" fill={accent} className="anim-pulse-glow" />
    </svg>
  );
}

// --------------------------------------------------------------------------
// 4. Scoring — yellow gauges and bars
// --------------------------------------------------------------------------
function ScoringArt({ accent = "#FFE600" }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <Platform color={accent} />

      {/* Main tower body */}
      <rect x="33" y="42" width="34" height="30" fill="#1a1605" stroke={accent} strokeWidth="0.4" />
      <polygon points="33,42 67,42 70,39 30,39" fill="#2a2208" stroke={accent} strokeWidth="0.3" />

      {/* Big yellow LED bars on the facade (gauges) */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const w = 22 - i * 1.4; // taller bars shorter at top to look like a histogram
        return (
          <rect
            key={`gauge-${i}`}
            x={50 - w / 2}
            y={47 + i * 3}
            width={w}
            height="1.6"
            fill={accent}
            opacity={0.45 + i * 0.08}
            className="anim-flicker"
            style={{ animationDelay: `${i * 0.25}s`, filter: `drop-shadow(0 0 2px ${accent})` }}
          />
        );
      })}

      {/* "X73" pixel score readout */}
      <rect x="36" y="65" width="9" height="5" fill="#000" stroke={accent} strokeWidth="0.3" />
      <text x="40.5" y="69" textAnchor="middle" fontSize="3.4" fontFamily="VT323, monospace" fill={accent}>
        X73
      </text>

      {/* Big star icon */}
      <polygon
        points="58,65 59.2,67.3 61.6,67.6 59.8,69.3 60.2,71.7 58,70.6 55.8,71.7 56.2,69.3 54.4,67.6 56.8,67.3"
        fill={accent}
        style={{ filter: `drop-shadow(0 0 2px ${accent})` }}
      />

      {/* Top antenna with score arrow */}
      <rect x="49" y="32" width="2" height="10" fill="#3a3010" stroke={accent} strokeWidth="0.3" />
      <circle cx="50" cy="30" r="2.5" fill="#021008" stroke={accent} strokeWidth="0.4" />
      <polygon
        points="50,28 51.5,31.5 50,30.5 48.5,31.5"
        fill={accent}
        style={{ filter: `drop-shadow(0 0 2px ${accent})` }}
      />
    </svg>
  );
}

// --------------------------------------------------------------------------
// 5. Mail — purple envelope + antenna
// --------------------------------------------------------------------------
function MailArt({ accent = "#B026FF" }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <Platform color={accent} />

      {/* Main building */}
      <rect x="28" y="46" width="44" height="26" fill="#1a0a2c" stroke={accent} strokeWidth="0.4" />
      <polygon points="28,46 72,46 75,43 25,43" fill="#28104a" stroke={accent} strokeWidth="0.3" />

      {/* Big envelope shape on facade */}
      <rect x="36" y="51" width="20" height="14" fill="#0a0418" stroke={accent} strokeWidth="0.5" />
      <polyline points="36,51 46,60 56,51" fill="none" stroke={accent} strokeWidth="0.7" style={{ filter: `drop-shadow(0 0 2px ${accent})` }} />
      <line x1="36" y1="65" x2="42" y2="58" stroke={accent} strokeWidth="0.3" opacity="0.7" />
      <line x1="56" y1="65" x2="50" y2="58" stroke={accent} strokeWidth="0.3" opacity="0.7" />
      <circle cx="46" cy="56" r="0.6" fill={accent} className="anim-pulse-glow" />

      {/* Side windows */}
      <WinGrid x={59} y={49} cols={4} rows={6} gap={2.2} color={accent} randomLit={0.7} />

      {/* Tall antenna emitting signal */}
      <rect x="49.4" y="22" width="1.2" height="20" fill="#3a1a4a" stroke={accent} strokeWidth="0.3" />
      <circle cx="50" cy="22" r="1.4" fill={accent} className="anim-pulse-glow" />

      {/* Signal waves around antenna */}
      <ellipse cx="50" cy="22" rx="4" ry="2" fill="none" stroke={accent} strokeWidth="0.4" opacity="0.7" className="anim-signal" />
      <ellipse cx="50" cy="22" rx="7" ry="3.5" fill="none" stroke={accent} strokeWidth="0.3" opacity="0.5" className="anim-signal" style={{ animationDelay: "0.6s" }} />
    </svg>
  );
}

// --------------------------------------------------------------------------
// 6. Validation — orange fortress with hand symbol
// --------------------------------------------------------------------------
function ValidationArt({ accent = "#FF9500" }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <Platform color={accent} />

      {/* Main fortress body */}
      <rect x="28" y="42" width="44" height="30" fill="#2a1a04" stroke={accent} strokeWidth="0.4" />
      <polygon points="28,42 72,42 75,39 25,39" fill="#3a2408" stroke={accent} strokeWidth="0.3" />

      {/* Crenellated battlements */}
      {[28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68].map((x) => (
        <rect key={`battlement-${x}`} x={x} y={38} width="2.6" height="2" fill="#3a2408" stroke={accent} strokeWidth="0.3" />
      ))}

      {/* Big hand symbol on top */}
      <g transform="translate(50,32)">
        <circle r="3.5" fill="#021008" stroke={accent} strokeWidth="0.4" />
        {/* palm */}
        <rect x="-1.5" y="-0.5" width="3" height="3" fill={accent} />
        {/* fingers */}
        <rect x="-1.3" y="-2.4" width="0.6" height="2" fill={accent} />
        <rect x="-0.4" y="-2.7" width="0.6" height="2.3" fill={accent} />
        <rect x="0.5" y="-2.4" width="0.6" height="2" fill={accent} />
        <rect x="1.4" y="-1.8" width="0.6" height="1.5" fill={accent} />
      </g>

      {/* Iron-bar gate */}
      <rect x="44" y="52" width="12" height="20" fill="#0a0604" stroke={accent} strokeWidth="0.5" />
      <rect x="44" y="52" width="12" height="3" fill="#2a1a04" />
      <line x1="46" y1="55" x2="46" y2="72" stroke={accent} strokeWidth="0.3" opacity="0.7" />
      <line x1="50" y1="55" x2="50" y2="72" stroke={accent} strokeWidth="0.3" opacity="0.7" />
      <line x1="54" y1="55" x2="54" y2="72" stroke={accent} strokeWidth="0.3" opacity="0.7" />

      {/* Side watchtowers */}
      <rect x="24" y="46" width="6" height="22" fill="#1a1004" stroke={accent} strokeWidth="0.3" />
      <polygon points="24,46 30,46 28.5,43 25.5,43" fill="#2a1a04" stroke={accent} strokeWidth="0.3" />
      <rect x="70" y="46" width="6" height="22" fill="#1a1004" stroke={accent} strokeWidth="0.3" />
      <polygon points="70,46 76,46 74.5,43 71.5,43" fill="#2a1a04" stroke={accent} strokeWidth="0.3" />

      {/* Torches on towers */}
      <circle cx="27" cy="43" r="1" fill={accent} className="anim-flicker" />
      <circle cx="73" cy="43" r="1" fill={accent} className="anim-flicker" style={{ animationDelay: "0.5s" }} />

      {/* Tower windows */}
      <Win x={26} y={50} w={1.2} h={1.4} color={accent} flicker />
      <Win x={26} y={54} w={1.2} h={1.4} color={accent} />
      <Win x={26} y={58} w={1.2} h={1.4} color={accent} flicker delay={0.3} />
      <Win x={72.8} y={50} w={1.2} h={1.4} color={accent} flicker delay={0.5} />
      <Win x={72.8} y={54} w={1.2} h={1.4} color={accent} />
      <Win x={72.8} y={58} w={1.2} h={1.4} color={accent} flicker delay={0.8} />

      {/* Decorative banners */}
      <rect x="32" y="44" width="0.6" height="6" fill={accent} opacity="0.7" />
      <rect x="68" y="44" width="0.6" height="6" fill={accent} opacity="0.7" />
    </svg>
  );
}

// --------------------------------------------------------------------------
// 7. Follow-up — parabolic dish with signal
// --------------------------------------------------------------------------
function FollowupArt({ accent = "#00E0FF" }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <Platform color={accent} />

      {/* Compact base */}
      <rect x="36" y="58" width="28" height="14" fill="#0a1f28" stroke={accent} strokeWidth="0.4" />
      <polygon points="36,58 64,58 67,55 33,55" fill="#143240" stroke={accent} strokeWidth="0.3" />

      {/* Tall mast */}
      <rect x="49" y="30" width="2" height="28" fill="#1a3340" stroke={accent} strokeWidth="0.3" />
      <line x1="49" y1="40" x2="51" y2="40" stroke={accent} strokeWidth="0.3" />
      <line x1="49" y1="48" x2="51" y2="48" stroke={accent} strokeWidth="0.3" />

      {/* Big parabolic dish - tilted up-left */}
      <g transform="translate(38, 24) rotate(-20)">
        <ellipse cx="0" cy="0" rx="10" ry="4" fill="#0a1f28" stroke={accent} strokeWidth="0.5" />
        <ellipse cx="0" cy="0" rx="7" ry="2.5" fill={accent} opacity="0.25" />
        <ellipse cx="0" cy="0" rx="4" ry="1.5" fill={accent} opacity="0.5" />
        <line x1="-9" y1="0" x2="9" y2="0" stroke="#E4FBFF" strokeWidth="0.3" opacity="0.6" />
        <line x1="0" y1="-3" x2="0" y2="3" stroke="#E4FBFF" strokeWidth="0.3" opacity="0.6" />
      </g>

      {/* Receiver arm */}
      <line x1="38" y1="24" x2="50" y2="38" stroke={accent} strokeWidth="0.5" opacity="0.7" />
      <circle cx="38" cy="24" r="0.9" fill={accent} className="anim-pulse-glow" />

      {/* Signal rings emanating from dish */}
      <circle cx="38" cy="24" r="6" fill="none" stroke={accent} strokeWidth="0.4" opacity="0.7" className="anim-signal" />
      <circle cx="38" cy="24" r="10" fill="none" stroke={accent} strokeWidth="0.3" opacity="0.5" className="anim-signal" style={{ animationDelay: "0.5s" }} />
      <circle cx="38" cy="24" r="14" fill="none" stroke={accent} strokeWidth="0.25" opacity="0.35" className="anim-signal" style={{ animationDelay: "1s" }} />

      {/* Glowing data cube on right */}
      <rect x="62" y="40" width="6" height="6" fill="#0a1f28" stroke={accent} strokeWidth="0.4" transform="rotate(45, 65, 43)" />
      <circle cx="65" cy="43" r="1.2" fill={accent} className="anim-pulse-glow" />

      {/* Bottom windows */}
      <WinGrid x={38} y={61} cols={6} rows={3} gap={2.2} color={accent} randomLit={0.75} />
    </svg>
  );
}

// --------------------------------------------------------------------------
// 8. Code — monitor + server racks
// --------------------------------------------------------------------------
function CodeArt({ accent = "#7CFF00" }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <Platform color={accent} />

      {/* Main building */}
      <rect x="22" y="42" width="56" height="30" fill="#0c1e08" stroke={accent} strokeWidth="0.4" />
      <polygon points="22,42 78,42 80,39 20,39" fill="#163214" stroke={accent} strokeWidth="0.3" />

      {/* Big monitor frame */}
      <rect x="30" y="47" width="22" height="16" fill="#021008" stroke={accent} strokeWidth="0.6" />
      <rect x="31" y="48" width="20" height="14" fill={accent} opacity="0.12" />
      {/* "</>" code symbol */}
      <text x="41" y="58.5" textAnchor="middle" fontSize="8" fontFamily="JetBrains Mono, monospace" fontWeight="bold" fill={accent} style={{ filter: `drop-shadow(0 0 2px ${accent})` }}>
        {"</>"}
      </text>
      {/* Cursor blink */}
      <rect x="49" y="56" width="0.8" height="3" fill={accent} className="anim-flicker" />

      {/* Monitor stand */}
      <rect x="40" y="63" width="2" height="2" fill="#163214" />
      <rect x="36" y="65" width="10" height="1" fill="#163214" />

      {/* Server rack on the right */}
      <rect x="56" y="48" width="18" height="20" fill="#0a1808" stroke={accent} strokeWidth="0.4" />
      {/* Rack slots */}
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={`rack-${i}`}>
          <rect x="57" y={50 + i * 3.5} width="16" height="2.4" fill="#1a3014" stroke={accent} strokeWidth="0.2" />
          <circle cx="58" cy={51.2 + i * 3.5} r="0.4" fill={accent} className="anim-flicker" style={{ animationDelay: `${i * 0.3}s` }} />
          <circle cx="59.5" cy={51.2 + i * 3.5} r="0.4" fill="#00FF41" />
          <rect x="65" y={50.8 + i * 3.5} width="6" height="1" fill={accent} opacity={0.3 + i * 0.1} />
        </g>
      ))}

      {/* Cooling fan */}
      <circle cx="65" cy="69.5" r="1.5" fill="#021008" stroke={accent} strokeWidth="0.3" />
      <g style={{ transformOrigin: "65px 69.5px" }} className="anim-radar">
        <line x1="65" y1="68" x2="65" y2="71" stroke={accent} strokeWidth="0.4" />
        <line x1="63.5" y1="69.5" x2="66.5" y2="69.5" stroke={accent} strokeWidth="0.4" />
      </g>

      {/* Cables coming out the top */}
      <path d="M 28 47 Q 25 35 22 30" fill="none" stroke={accent} strokeWidth="0.6" opacity="0.7" />
      <path d="M 28 47 Q 26 38 23 33" fill="none" stroke="#00E0FF" strokeWidth="0.5" opacity="0.6" />
    </svg>
  );
}

// --------------------------------------------------------------------------
// 9. Debug — bug + crossed wrenches + console flashing ERROR
// --------------------------------------------------------------------------
function DebugArt({ accent = "#FF003C" }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <Platform color={accent} />

      {/* Main building (arched roof workshop) */}
      <path d="M 26 72 L 26 50 Q 50 36 74 50 L 74 72 Z" fill="#1a0510" stroke={accent} strokeWidth="0.4" />
      <path d="M 26 50 Q 50 36 74 50" fill="none" stroke={accent} strokeWidth="0.5" />

      {/* Crossed wrenches on roof */}
      <g transform="translate(50, 38) rotate(35)">
        <rect x="-7" y="-0.7" width="14" height="1.4" fill="#E4FBFF" stroke="#9aa3b8" strokeWidth="0.2" />
        <rect x="-7.5" y="-1.6" width="2" height="3.2" fill="#9aa3b8" />
        <rect x="5.5" y="-1.6" width="2" height="3.2" fill="#9aa3b8" />
      </g>
      <g transform="translate(50, 38) rotate(-35)">
        <rect x="-7" y="-0.7" width="14" height="1.4" fill="#9aa3b8" stroke="#5a6478" strokeWidth="0.2" />
        <rect x="-7.5" y="-1.6" width="2" height="3.2" fill="#5a6478" />
        <rect x="5.5" y="-1.6" width="2" height="3.2" fill="#5a6478" />
      </g>

      {/* Big red bug in the center */}
      <g transform="translate(50, 56)">
        {/* Body */}
        <ellipse cx="0" cy="0" rx="4.5" ry="3.5" fill={accent} className="anim-bug" style={{ filter: `drop-shadow(0 0 4px ${accent})` }} />
        {/* Head */}
        <circle cx="0" cy="-3.5" r="1.6" fill="#7a000f" stroke={accent} strokeWidth="0.3" />
        {/* Eyes */}
        <circle cx="-0.6" cy="-3.8" r="0.4" fill="#FFE600" />
        <circle cx="0.6" cy="-3.8" r="0.4" fill="#FFE600" />
        {/* Antennae */}
        <line x1="-0.8" y1="-4.5" x2="-1.8" y2="-6" stroke={accent} strokeWidth="0.4" />
        <line x1="0.8" y1="-4.5" x2="1.8" y2="-6" stroke={accent} strokeWidth="0.4" />
        {/* Legs */}
        <line x1="-3" y1="-1" x2="-5" y2="-2" stroke="#3a0006" strokeWidth="0.5" />
        <line x1="-3" y1="0" x2="-5.5" y2="0" stroke="#3a0006" strokeWidth="0.5" />
        <line x1="-3" y1="1" x2="-5" y2="2" stroke="#3a0006" strokeWidth="0.5" />
        <line x1="3" y1="-1" x2="5" y2="-2" stroke="#3a0006" strokeWidth="0.5" />
        <line x1="3" y1="0" x2="5.5" y2="0" stroke="#3a0006" strokeWidth="0.5" />
        <line x1="3" y1="1" x2="5" y2="2" stroke="#3a0006" strokeWidth="0.5" />
        {/* Wing line */}
        <line x1="-2" y1="-1" x2="2" y2="-1" stroke="#3a0006" strokeWidth="0.3" />
      </g>

      {/* Console showing ERROR */}
      <rect x="36" y="63" width="28" height="7" fill="#021008" stroke={accent} strokeWidth="0.4" />
      <text x="50" y="68.5" textAnchor="middle" fontSize="4" fontFamily="VT323, monospace" fontWeight="bold" fill={accent} className="anim-error" style={{ filter: `drop-shadow(0 0 2px ${accent})` }}>
        ERROR
      </text>

      {/* Sparks */}
      <circle cx="40" cy="48" r="0.4" fill="#FFE600" className="anim-flicker" />
      <circle cx="60" cy="46" r="0.4" fill="#FFE600" className="anim-flicker" style={{ animationDelay: "0.4s" }} />
      <circle cx="55" cy="44" r="0.3" fill="#FFE600" className="anim-flicker" style={{ animationDelay: "0.8s" }} />
    </svg>
  );
}

// --------------------------------------------------------------------------
// 10. Mémoire — purple obelisk with brain crystal + data nodes
// --------------------------------------------------------------------------
function MemoireArt({ accent = "#C77DFF" }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <Platform color={accent} />

      {/* Base block */}
      <rect x="32" y="60" width="36" height="12" fill="#1a0a2c" stroke={accent} strokeWidth="0.4" />
      <polygon points="32,60 68,60 71,57 29,57" fill="#28104a" stroke={accent} strokeWidth="0.3" />

      {/* Mid pillar */}
      <rect x="38" y="44" width="24" height="16" fill="#28104a" stroke={accent} strokeWidth="0.4" />
      <polygon points="38,44 62,44 65,41 35,41" fill="#3a1668" stroke={accent} strokeWidth="0.3" />

      {/* Tall obelisk */}
      <polygon points="44,44 56,44 53,22 47,22" fill="#28104a" stroke={accent} strokeWidth="0.4" />
      <polygon points="47,22 53,22 50,16" fill="#3a1668" stroke={accent} strokeWidth="0.4" />

      {/* Crystal pyramid on top */}
      <polygon
        points="50,10 53,16 47,16"
        fill={accent}
        opacity="0.85"
        className="anim-pulse-glow"
        style={{ filter: `drop-shadow(0 0 4px ${accent})` }}
      />
      <line x1="50" y1="10" x2="50" y2="16" stroke="#fff" strokeWidth="0.3" opacity="0.6" />

      {/* Energy channel running up the obelisk */}
      <rect x="49.4" y="22" width="1.2" height="22" fill={accent} opacity="0.7" className="anim-flicker" />

      {/* Brain-circuit pattern on facade */}
      <g stroke={accent} strokeWidth="0.4" fill="none" opacity="0.85" style={{ filter: `drop-shadow(0 0 1px ${accent})` }}>
        <circle cx="42" cy="50" r="1.2" />
        <circle cx="58" cy="50" r="1.2" />
        <circle cx="50" cy="54" r="1" />
        <line x1="43" y1="51" x2="49" y2="53.5" />
        <line x1="57" y1="51" x2="51" y2="53.5" />
        <line x1="42" y1="51.2" x2="42" y2="55" />
        <line x1="58" y1="51.2" x2="58" y2="55" />
      </g>

      {/* Orbiting data nodes around the obelisk */}
      <g>
        <circle cx="33" cy="35" r="1.2" fill={accent} className="anim-pulse-glow" />
        <circle cx="67" cy="35" r="1.2" fill={accent} className="anim-pulse-glow" style={{ animationDelay: "0.5s" }} />
        <circle cx="28" cy="48" r="1" fill={accent} className="anim-pulse-glow" style={{ animationDelay: "0.8s" }} />
        <circle cx="72" cy="48" r="1" fill={accent} className="anim-pulse-glow" style={{ animationDelay: "1.2s" }} />
      </g>

      {/* Connecting cables to nodes */}
      <line x1="40" y1="34" x2="33" y2="35" stroke={accent} strokeWidth="0.3" opacity="0.6" />
      <line x1="60" y1="34" x2="67" y2="35" stroke={accent} strokeWidth="0.3" opacity="0.6" />
      <line x1="36" y1="48" x2="28" y2="48" stroke={accent} strokeWidth="0.3" opacity="0.6" />
      <line x1="64" y1="48" x2="72" y2="48" stroke={accent} strokeWidth="0.3" opacity="0.6" />

      {/* Bottom rune lights */}
      <Win x={35} y={64} w={1.2} h={1.6} color={accent} flicker />
      <Win x={40} y={64} w={1.2} h={1.6} color={accent} flicker delay={0.3} />
      <Win x={58.8} y={64} w={1.2} h={1.6} color={accent} flicker delay={0.6} />
      <Win x={63.8} y={64} w={1.2} h={1.6} color={accent} flicker delay={0.9} />
    </svg>
  );
}

// --------------------------------------------------------------------------
// Dispatch
// --------------------------------------------------------------------------
const ART_BY_ID = {
  hq: HQArt,
  // prospection, analyse, scoring, followup, validation: now rendered as
  // imported sprite images (see SPRITE_BY_ID below), not as inline SVG.
  mail: MailArt,
  code: CodeArt,
  debug: DebugArt,
  memoire: MemoireArt,
};

// Sprite images for the 5 factories the user replaced via the sketch tool.
// Files live in /app/frontend/public/buildings/ and are served directly by CRA.
export const SPRITE_BY_ID = {
  prospection: "/buildings/prospection-sprite.webp",
  analyse: "/buildings/analyse-site-sprite.webp",
  scoring: "/buildings/scoring-sprite.webp",
  followup: "/buildings/follow-up-sprite.webp",
  validation: "/buildings/validation-sprite.webp",
};

const SPRITE_ALT = {
  prospection: "Usine Prospection",
  analyse: "Usine Analyse Site",
  scoring: "Usine Scoring",
  followup: "Usine Follow-up",
  validation: "Poste Validation",
};

function FactorySprite({ id }) {
  return (
    <img
      src={SPRITE_BY_ID[id]}
      alt={SPRITE_ALT[id] || id}
      draggable={false}
      className="w-full h-full object-contain select-none"
      style={{
        imageRendering: "auto",
        filter: "contrast(1.15) saturate(1.25) brightness(1.08) drop-shadow(0 4px 10px rgba(0,0,0,0.9))",
      }}
    />
  );
}

export default function FactoryArt({ id, accent }) {
  if (SPRITE_BY_ID[id]) return <FactorySprite id={id} />;
  const Comp = ART_BY_ID[id];
  if (!Comp) return null;
  return <Comp accent={accent} />;
}
