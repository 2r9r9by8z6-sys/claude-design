import { useEffect, useState } from "react";
import { Star, Activity as ActivityIcon, ListChecks } from "lucide-react";
import { useSimulation } from "@/context/SimulationContext";

function MiniBars({ count = 14, color = "#00FF41", seed = 0 }) {
  // Deterministic-ish pseudo-random bar heights that animate slightly.
  // Each bar gets a stable id so React keys never collide on shuffle.
  const [bars, setBars] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      id: `bar-${seed}-${i}`,
      h: 20 + Math.abs(Math.sin((i + seed) * 1.7) * 70),
    }))
  );
  useEffect(() => {
    const id = setInterval(() => {
      setBars((prev) =>
        prev.map((b) => {
          const next = b.h + (Math.random() - 0.5) * 12;
          return { ...b, h: Math.max(8, Math.min(95, next)) };
        })
      );
    }, 900);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="flex items-end gap-[2px] h-6 mt-1">
      {bars.map((bar) => (
        <div
          key={bar.id}
          className="flex-1 transition-all duration-700"
          style={{
            height: `${bar.h}%`,
            background: color,
            opacity: 0.4 + bar.h / 200,
            boxShadow: `0 0 6px ${color}`,
          }}
        />
      ))}
    </div>
  );
}

function PerformanceTile({ label, value, color, seed }) {
  return (
    <div className="px-3 py-1.5 border-r border-[#121A2F] last:border-r-0" data-testid={`perf-${label.toLowerCase()}`}>
      <div className="text-[9px] text-[#6B7A99] tracking-[0.3em] font-display">{label}</div>
      <div className="font-display text-xl leading-none mt-0.5" style={{ color }}>
        {value}%
      </div>
      <MiniBars color={color} seed={seed} />
    </div>
  );
}

function ActivityItem({ a }) {
  const map = {
    prospection: "#00C8FF",
    analyse: "#00FF85",
    scoring: "#FFE600",
    mail: "#B026FF",
    followup: "#00E0FF",
  };
  const color = map[a.source] || "#00FF41";
  return (
    <div className="flex items-center gap-2 py-1 text-[11px] font-mono" data-testid={`activity-${a.id}`}>
      <span className="text-[#4A5670] w-10 flex-shrink-0">{a.ts.split("T")[1]?.slice(0, 5)}</span>
      <span
        className="px-1.5 py-0.5 text-[9px] font-display tracking-widest font-bold whitespace-nowrap"
        style={{ color, border: `1px solid ${color}55`, background: `${color}11` }}
      >
        {a.label}
      </span>
      <span className="text-[#E4FBFF] truncate">{a.message}</span>
    </div>
  );
}

function ObjectiveRow({ o }) {
  const colors = { green: "#00FF41", yellow: "#FFE600", orange: "#FF9500", red: "#FF003C" };
  const color = colors[o.color] || "#00FF41";
  const pct = Math.min(100, (o.current / o.target) * 100);
  return (
    <div className="py-1.5" data-testid={`objective-${o.id}`}>
      <div className="flex items-center justify-between text-[10px] font-mono">
        <span className="flex items-center gap-1.5 text-[#E4FBFF]">
          <span className="w-3 h-3 border border-[#1f2e4d] flex items-center justify-center text-[9px]">
            <span style={{ color: pct >= 100 ? "#00FF41" : "#6B7A99" }}>✓</span>
          </span>
          {o.label}
        </span>
        <span style={{ color }}>
          {o.current} / {o.target}
        </span>
      </div>
      <div className="w-full h-1 bg-[#030508] border border-[#1f2e4d] overflow-hidden mt-1">
        <div
          className="h-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 6px ${color}` }}
        />
      </div>
    </div>
  );
}

export default function BottomPanel() {
  const { activity, objectives, state } = useSimulation();
  const sys = state?.system || { cpu: 0, memoire: 0, disque: 0, reseau: 0 };

  return (
    <div
      className="h-40 flex-shrink-0 border-t border-[#121A2F] bg-[#0A0E17] grid grid-cols-3 overflow-hidden"
      data-testid="bottom-panel"
    >
      {/* Live activity */}
      <div className="border-r border-[#121A2F] flex flex-col overflow-hidden" data-testid="live-activity">
        <div className="px-4 py-2 flex items-center justify-between border-b border-[#121A2F]">
          <div className="flex items-center gap-2">
            <Star size={11} className="text-[#FFE600]" />
            <span className="text-[10px] text-[#6B7A99] tracking-[0.3em] font-display">ACTIVITÉ EN DIRECT</span>
          </div>
          <button className="text-[9px] text-[#00FF41] font-display tracking-widest">VOIR TOUT</button>
        </div>
        <div className="flex-1 px-4 py-1 overflow-y-auto">
          {activity.slice(0, 6).map((a) => (
            <ActivityItem key={a.id} a={a} />
          ))}
        </div>
      </div>

      {/* Performance */}
      <div className="border-r border-[#121A2F] flex flex-col overflow-hidden" data-testid="performance">
        <div className="px-4 py-2 flex items-center justify-between border-b border-[#121A2F]">
          <div className="flex items-center gap-2">
            <ActivityIcon size={11} className="text-[#00FF41]" />
            <span className="text-[10px] text-[#6B7A99] tracking-[0.3em] font-display">PERFORMANCES SYSTÈME</span>
          </div>
        </div>
        <div className="flex-1 grid grid-cols-4">
          <PerformanceTile label="CPU" value={sys.cpu} color="#00FF41" seed={1} />
          <PerformanceTile label="MÉMOIRE" value={sys.memoire} color="#00E0FF" seed={2} />
          <PerformanceTile label="DISQUE" value={sys.disque} color="#B026FF" seed={3} />
          <PerformanceTile label="RÉSEAU" value={sys.reseau} color="#FFE600" seed={4} />
        </div>
      </div>

      {/* Objectives */}
      <div className="flex flex-col overflow-hidden" data-testid="objectives">
        <div className="px-4 py-2 flex items-center justify-between border-b border-[#121A2F]">
          <div className="flex items-center gap-2">
            <ListChecks size={11} className="text-[#00FF41]" />
            <span className="text-[10px] text-[#6B7A99] tracking-[0.3em] font-display">OBJECTIFS QUOTIDIENS</span>
          </div>
          <button className="text-[9px] text-[#00FF41] font-display tracking-widest">VOIR TOUT</button>
        </div>
        <div className="flex-1 px-4 py-1 overflow-y-auto">
          {objectives.map((o) => (
            <ObjectiveRow key={o.id} o={o} />
          ))}
        </div>
      </div>
    </div>
  );
}
