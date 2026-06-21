import { Activity, Cpu, Radio, Signal } from "lucide-react";

export const TopBar = ({ factories }) => {
  const active = factories.filter((f) => f.status === "ACTIF").length;
  const avg = Math.round(
    factories.reduce((s, f) => s + f.progress, 0) / factories.length
  );

  return (
    <header
      className="fixed top-0 left-0 right-0 h-16 z-50 flex items-center justify-between px-5 sm:px-8 backdrop-blur-xl bg-[#0a0a14]/85 border-b border-white/10"
      style={{ boxShadow: "0 4px 30px rgba(0,0,0,0.5)" }}
      data-testid="top-bar"
    >
      <div className="flex items-center gap-3">
        <div
          className="w-9 h-9 grid place-items-center rounded-md border border-cyan-400/40 bg-cyan-400/10"
          style={{ boxShadow: "0 0 18px rgba(0,243,255,0.25)" }}
        >
          <Cpu size={18} className="text-cyan-300" />
        </div>
        <div className="leading-tight">
          <h1 className="font-display text-base sm:text-lg font-bold tracking-[0.22em] uppercase text-white">
            NEXUS<span className="text-cyan-400"> //</span> COMMANDE
          </h1>
          <p className="font-mono text-[9px] sm:text-[10px] tracking-[0.25em] text-white/40 uppercase">
            Supervision des usines · pipeline lead
          </p>
        </div>
      </div>

      <div className="hidden md:flex items-center gap-5">
        <Stat icon={Radio} label="Usines actives" value={`${active}/${factories.length}`} color="#00FF66" />
        <div className="w-px h-7 bg-white/10" />
        <Stat icon={Activity} label="Charge moyenne" value={`${avg}%`} color="#00F3FF" />
        <div className="w-px h-7 bg-white/10" />
        <Stat icon={Signal} label="Réseau" value="STABLE" color="#2D72FF" />
      </div>

      <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-white/50">
        <span className="w-2 h-2 rounded-full bg-emerald-400 blink" style={{ boxShadow: "0 0 8px #00FF66" }} />
        En ligne
      </div>
    </header>
  );
};

const Stat = ({ icon: Icon, label, value, color }) => (
  <div className="flex items-center gap-2.5">
    <Icon size={16} style={{ color }} />
    <div className="leading-tight">
      <div className="font-display text-sm font-semibold" style={{ color }}>
        {value}
      </div>
      <div className="font-mono text-[8px] tracking-[0.2em] uppercase text-white/35">
        {label}
      </div>
    </div>
  </div>
);
