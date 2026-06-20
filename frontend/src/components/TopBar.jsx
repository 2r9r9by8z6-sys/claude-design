import { useEffect, useState } from "react";
import { Play, Pause, FastForward, Square, Brain, Download, Cpu } from "lucide-react";
import { useSimulation } from "@/context/SimulationContext";

const fmt2 = (n) => String(n).padStart(2, "0");

const MODE_COLOR = {
  active: "#00FF41",
  paused: "#FFE600",
  stopped: "#FF003C",
};
const MODE_LABEL = {
  active: "Campagne active",
  paused: "En pause",
  stopped: "Arrêté",
};
const modeColor = (mode) => MODE_COLOR[mode] || "#FF003C";
const modeLabel = (mode) => MODE_LABEL[mode] || "Arrêté";

const BATTERY_LEVELS = [
  { id: "b0", color: "#00FF41" },
  { id: "b1", color: "#00FF41" },
  { id: "b2", color: "#00FF41" },
  { id: "b3", color: "#00FF41" },
  { id: "b4", color: "#00FF41" },
  { id: "b5", color: "#00FF41" },
  { id: "b6", color: "#FFE600" },
  { id: "b7", color: "#1f2e4d", off: true },
];

function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const time = `${fmt2(now.getHours())}:${fmt2(now.getMinutes())}:${fmt2(now.getSeconds())}`;
  const date = `${fmt2(now.getDate())}/${fmt2(now.getMonth() + 1)}/${now.getFullYear()}`;
  return (
    <div className="flex flex-col items-end font-display" data-testid="topbar-clock">
      <span className="text-[#00FF41] text-xl tracking-widest leading-none">{time}</span>
      <span className="text-[10px] text-[#6B7A99] tracking-[0.3em] mt-1">{date}</span>
    </div>
  );
}

function BatteryBars() {
  return (
    <div className="flex flex-col gap-1 items-end font-mono text-[9px] text-[#6B7A99]">
      <div className="flex gap-[2px]">
        {BATTERY_LEVELS.map((cell) => (
          <div
            key={cell.id}
            className="w-3 h-3"
            style={{
              background: cell.color,
              boxShadow: cell.off ? "none" : "0 0 4px currentColor",
              color: cell.color,
            }}
          />
        ))}
      </div>
      <div className="flex gap-[2px] mt-1">
        <span className="text-[#6B7A99]">3 600 / 8 000</span>
      </div>
    </div>
  );
}

function ActionBtn({ icon: Icon, label, sub, color = "#00FF41", onClick, testid }) {
  return (
    <button
      data-testid={testid}
      onClick={onClick}
      className="group flex items-center gap-2 px-3 h-12 border bg-[#0A0E17] hover:bg-[#121A2F] transition-all font-display"
      style={{ borderColor: `${color}55`, color }}
    >
      <Icon size={16} className="group-hover:scale-110 transition-transform" />
      <div className="text-left leading-tight">
        <div className="text-[11px] font-bold tracking-widest uppercase">{label}</div>
        {sub && <div className="text-[9px] text-[#6B7A99] tracking-wider">{sub}</div>}
      </div>
    </button>
  );
}

export default function TopBar() {
  const { triggerAction, state } = useSimulation();
  const mode = state?.mode;
  const color = modeColor(mode);

  return (
    <header
      className="h-16 flex-shrink-0 border-b border-[#121A2F] bg-[#0A0E17] flex items-center justify-between px-4 z-30 relative"
      data-testid="mission-control-topbar"
    >
      {/* Brand */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 border border-[#1f2e4d] bg-[#030508] px-3 h-12">
          <div className="w-9 h-9 border border-[#00FF41] bg-[#030508] flex items-center justify-center relative anim-glow">
            <Cpu size={20} className="text-[#00FF41]" />
            <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-[#00FF41]" />
          </div>
          <div className="leading-tight font-display">
            <div className="text-[#00FF41] text-sm font-bold tracking-[0.25em]">MISSION</div>
            <div className="text-[#00FF41] text-sm font-bold tracking-[0.25em]">CONTROL</div>
            <div className="text-[8px] text-[#6B7A99] tracking-[0.3em] mt-0.5">AI FACTORY</div>
          </div>
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-[9px] text-[#6B7A99] tracking-[0.3em] font-display">MODE OPÉRATIONNEL</span>
          <div className="flex items-center gap-2 mt-1">
            <span
              className="w-2 h-2 rounded-full"
              style={{
                background: state?.mode === "active" ? "#00FF41" : state?.mode === "paused" ? "#FFE600" : "#FF003C",
                boxShadow: `0 0 8px ${
                  state?.mode === "active" ? "#00FF41" : state?.mode === "paused" ? "#FFE600" : "#FF003C"
                }`,
              }}
            />
            <span
              className="text-xs font-display tracking-widest uppercase"
              style={{
                color: state?.mode === "active" ? "#00FF41" : state?.mode === "paused" ? "#FFE600" : "#FF003C",
              }}
              data-testid="campaign-mode-label"
            >
              {state?.mode === "active" ? "Campagne active" : state?.mode === "paused" ? "En pause" : "Arrêté"}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <ActionBtn icon={Play} label="Démarrer" sub="Campagne" color="#00FF41" onClick={() => triggerAction("start")} testid="action-start" />
        <ActionBtn icon={Pause} label="Pause" color="#FFE600" onClick={() => triggerAction("pause")} testid="action-pause" />
        <ActionBtn icon={FastForward} label="Reprendre" color="#00E0FF" onClick={() => triggerAction("resume")} testid="action-resume" />
        <ActionBtn icon={Square} label="Stop" color="#FF003C" onClick={() => triggerAction("stop")} testid="action-stop" />
        <ActionBtn icon={Brain} label="Maj Mémoire" color="#B026FF" onClick={() => triggerAction("memory")} testid="action-memory" />
        <ActionBtn icon={Download} label="Exporter Logs" color="#00E0FF" onClick={() => triggerAction("export")} testid="action-export" />
      </div>

      {/* Clock */}
      <div className="flex items-center gap-4">
        <BatteryBars />
        <Clock />
      </div>
    </header>
  );
}
