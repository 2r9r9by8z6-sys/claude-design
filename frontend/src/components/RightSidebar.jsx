import { Settings as Cog, ChevronRight } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { useSimulation } from "@/context/SimulationContext";

function fmtDuration(sec) {
  if (sec == null) return "—";
  if (sec < 60) return `${sec} sec`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m} min ${String(s).padStart(2, "0")} sec`;
}

const STATUS_TEXT = {
  online: "EN LIGNE",
  waiting: "EN ATTENTE",
  error: "ERREUR",
  offline: "OFFLINE",
};
const statusText = (s) => STATUS_TEXT[s] || "OFFLINE";

const STATUS_LABEL = {
  online: "ACTIF",
  waiting: "EN ATTENTE",
  error: "ERREUR",
  offline: "OFFLINE",
};
const statusLabel = (s) => STATUS_LABEL[s] || (s ? s.toUpperCase() : "—");

const TIER_COLORS = ["#00FF41", "#FFE600", "#B026FF"];
const tierColor = (i) => TIER_COLORS[i] || "#00FF41";

const TIER_STATUS_COLOR = {
  atteint: "#00FF41",
  "en cours": "#FFE600",
};
const tierStatusColor = (s) => TIER_STATUS_COLOR[s] || "#6B7A99";

function LogPill({ source }) {
  const map = {
    prospection: "#00C8FF",
    analyse: "#00FF85",
    scoring: "#FFE600",
    mail: "#B026FF",
    validation: "#FF9500",
    followup: "#00E0FF",
    code: "#7CFF00",
    debug: "#FF003C",
    memoire: "#C77DFF",
    hq: "#E4FBFF",
  };
  const color = map[source] || "#00FF41";
  return (
    <span
      className="w-1.5 h-1.5 inline-block flex-shrink-0"
      style={{ background: color, boxShadow: `0 0 6px ${color}` }}
    />
  );
}

function ProgressBar({ value, max = 100, color = "#00FF41" }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="w-full h-1.5 bg-[#030508] border border-[#1f2e4d] overflow-hidden">
      <div
        className="h-full transition-all duration-500"
        style={{ width: `${pct}%`, background: color, boxShadow: `0 0 8px ${color}` }}
      />
    </div>
  );
}

export default function RightSidebar() {
  const { factories, selectedFactoryId, state, logs } = useSimulation();
  const factory = factories.find((f) => f.id === selectedFactoryId);
  const fs = state?.factory_status?.[selectedFactoryId];
  const Icon = factory ? LucideIcons[factory.icon] || LucideIcons.Cpu : LucideIcons.Cpu;

  return (
    <aside
      className="w-80 flex-shrink-0 border-l border-[#121A2F] bg-[#0A0E17] flex flex-col overflow-y-auto"
      data-testid="right-sidebar"
    >
      {/* Inspector */}
      <div className="border-b border-[#121A2F]">
        <div className="px-4 py-3 flex items-center justify-between">
          <span className="text-[10px] text-[#6B7A99] tracking-[0.3em] font-display">INSPECTEUR D&apos;AGENT</span>
          <ChevronRight size={14} className="text-[#4A5670]" />
        </div>
        {factory && (
          <div className="px-4 pb-4" data-testid="inspector-panel">
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-14 h-14 border-2 flex items-center justify-center"
                style={{ borderColor: factory.color, background: `${factory.color}11`, boxShadow: `0 0 12px ${factory.color}55` }}
              >
                <Icon size={26} style={{ color: factory.color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-display font-bold tracking-widest" style={{ color: factory.color }}>
                  {factory.name.toUpperCase()}
                </div>
                <div className="text-[10px] text-[#00FF41] font-mono mt-1">
                  ● {statusText(fs?.status)}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div>
                <span className="text-[9px] text-[#6B7A99] tracking-widest font-display uppercase">Module détecté :</span>
                <div className="px-2 py-1 border border-[#1f2e4d] bg-[#030508] text-[#00FF41] mt-1 flex items-center justify-between">
                  <span>{fs?.module || factory.module}</span>
                  <span className="text-[9px] text-[#4A5670]">▸</span>
                </div>
              </div>

              <div className="flex justify-between border-b border-[#121A2F] py-1.5">
                <span className="text-[10px] text-[#6B7A99] tracking-widest font-display">STATUT</span>
                <span className="text-[11px] font-display" style={{ color: factory.color }}>
                  {statusLabel(fs?.status)}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#121A2F] py-1.5">
                <span className="text-[10px] text-[#6B7A99] tracking-widest font-display">DERNIÈRE EXÉCUTION</span>
                <span className="text-[11px] font-mono text-[#E4FBFF]">{fmtDuration(fs?.last_run_sec)}</span>
              </div>
              <div className="flex justify-between border-b border-[#121A2F] py-1.5">
                <span className="text-[10px] text-[#6B7A99] tracking-widest font-display">TAUX DE RÉUSSITE</span>
                <span className="text-[11px] font-mono text-[#00FF41]">{fs?.success_rate?.toFixed?.(1) ?? "—"}%</span>
              </div>
              <div>
                <div className="flex justify-between mb-1 pt-1">
                  <span className="text-[10px] text-[#6B7A99] tracking-widest font-display">CHARGE ACTUELLE</span>
                  <span className="text-[11px] font-mono text-[#00FF41]">{fs?.charge ?? 0}%</span>
                </div>
                <ProgressBar value={fs?.charge ?? 0} color={factory.color} />
              </div>
              <p className="text-[10px] text-[#6B7A99] leading-relaxed pt-2">{factory.long_description}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3">
              <button
                className="px-3 py-2 border border-[#00FF41]/60 text-[#00FF41] font-display text-[10px] tracking-widest hover:bg-[#00FF41]/10"
                data-testid="inspector-details"
              >
                VOIR DÉTAILS
              </button>
              <button
                className="px-3 py-2 border border-[#1f2e4d] text-[#6B7A99] font-display text-[10px] tracking-widest hover:text-[#00FF41] hover:border-[#00FF41] flex items-center justify-center gap-1.5"
                data-testid="inspector-config"
              >
                <Cog size={12} /> CONFIGURER
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Logs récents */}
      <div className="border-b border-[#121A2F]" data-testid="recent-logs">
        <div className="px-4 py-3 flex items-center justify-between">
          <span className="text-[10px] text-[#6B7A99] tracking-[0.3em] font-display">LOGS RÉCENTS</span>
          <button className="text-[9px] text-[#00FF41] font-display tracking-widest hover:underline">VOIR TOUT</button>
        </div>
        <div className="px-4 pb-3 space-y-1.5">
          {logs.slice(0, 5).map((log) => (
            <div key={log.id} className="flex items-center gap-2 text-[11px] font-mono" data-testid={`log-${log.id}`}>
              <span className="text-[#4A5670] flex-shrink-0">{log.ts.split("T")[1]?.slice(0, 5)}</span>
              <span className="text-[#E4FBFF] flex-1 truncate">{log.message}</span>
              <LogPill source={log.source} />
            </div>
          ))}
        </div>
      </div>

      {/* Niveau business */}
      <BusinessLevel />
    </aside>
  );
}

function BusinessLevel() {
  const { state } = useSimulation();
  const b = state?.business || { level: 2, progress: 186, target: 300, tiers: [] };
  const pct = (b.progress / b.target) * 100;

  return (
    <div className="px-4 py-3" data-testid="business-level">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] text-[#6B7A99] tracking-[0.3em] font-display">NIVEAU BUSINESS</span>
        <span className="text-[10px] text-[#FFE600] font-display font-bold tracking-widest">NIV. {b.level}</span>
      </div>

      <div className="border border-[#1f2e4d] bg-[#030508] p-3 mb-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 border border-[#FFE600] flex items-center justify-center text-[#FFE600] font-display text-sm">
            €
          </div>
          <div className="flex-1">
            <div className="text-[9px] text-[#6B7A99] tracking-widest font-display">PROGRESSION ACTUELLE</div>
            <div className="text-[#FFE600] font-display text-lg leading-none">
              {b.progress.toFixed(0)} € <span className="text-xs text-[#6B7A99]">/ {b.target} €</span>
            </div>
          </div>
        </div>
        <div className="w-full h-1.5 bg-[#030508] border border-[#1f2e4d] overflow-hidden">
          <div className="h-full bg-[#FFE600]" style={{ width: `${pct}%`, boxShadow: "0 0 8px #FFE600" }} />
        </div>
        <div className="flex justify-between mt-1 text-[9px] font-mono text-[#6B7A99]">
          <span>{pct.toFixed(0)}%</span>
          <span>PALIER NIV. {b.level + 1}</span>
        </div>
      </div>

      <div className="space-y-1.5">
        {b.tiers?.map((t, i) => {
          const color = tierColor(i);
          return (
            <div key={t.level} className="flex items-center gap-2 text-[10px] font-mono">
              <span className="w-1.5 h-1.5" style={{ background: color, boxShadow: `0 0 5px ${color}` }} />
              <span className="text-[#E4FBFF] font-display tracking-widest text-[10px] flex-1">{t.level}</span>
              <span className="text-[#FFE600] text-[10px]">{t.amount} €</span>
              <span
                className="text-[9px] font-display tracking-widest uppercase"
                style={{ color: tierStatusColor(t.status) }}
              >
                {t.status}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
