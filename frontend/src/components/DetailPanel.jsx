import { X, ChevronRight, Terminal, Gauge, MousePointerClick } from "lucide-react";
import { toast } from "sonner";
import { ACCENTS } from "../data/factories";

export const DetailPanel = ({ factory, onClose }) => {
  if (!factory) return <EmptyPanel />;

  const accent = ACCENTS[factory.accent];
  const isActive = factory.status === "ACTIF";
  const statusColor = isActive ? accent.hex : "#FFB300";

  return (
    <aside
      key={factory.id}
      className="panel-in fixed top-20 right-4 sm:right-6 bottom-6 w-[88vw] max-w-[380px] z-40 rounded-xl overflow-hidden flex flex-col backdrop-blur-2xl bg-[#0a0a14]/80 border border-white/10"
      style={{ boxShadow: `0 0 0 1px ${accent.dim}, 0 24px 60px rgba(0,0,0,0.7)` }}
      data-testid="detail-panel"
    >
      {/* accent top strip */}
      <div className="h-1 w-full" style={{ background: accent.hex, boxShadow: `0 0 16px ${accent.hex}` }} />

      {/* header */}
      <div className="p-5 border-b border-white/10">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/40">
              {factory.role}
            </p>
            <h2 className="font-display text-xl font-bold uppercase tracking-wide mt-1" style={{ color: "#fff" }}>
              {factory.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            data-testid="detail-panel-close"
            className="shrink-0 w-8 h-8 grid place-items-center rounded-md border border-white/10 text-white/60 hover:text-white hover:border-white/30 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div
          className="inline-flex items-center gap-2 mt-3 px-3 py-1 rounded-full font-mono text-[10px] tracking-[0.2em] uppercase"
          style={{ color: statusColor, background: `${statusColor}1a`, border: `1px solid ${statusColor}55` }}
          data-testid="detail-status"
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "blink" : ""}`} style={{ background: statusColor, boxShadow: `0 0 8px ${statusColor}` }} />
          {factory.status}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto thin-scroll">
        {/* progress */}
        <Section icon={Gauge} title="Charge de production">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[10px] text-white/45 uppercase tracking-widest">Progression</span>
            <span className="font-display text-lg font-bold" style={{ color: accent.hex }}>
              {factory.progress}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/8 overflow-hidden border border-white/5">
            <div
              className="h-full rounded-full shimmer"
              style={{
                width: `${factory.progress}%`,
                background: `linear-gradient(90deg, ${accent.hex}55, ${accent.hex}, ${accent.hex}55)`,
                boxShadow: `0 0 14px ${accent.hex}`,
                transition: "width 0.6s ease",
              }}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 mt-4">
            {factory.metrics.map((m) => (
              <div key={m.label} className="rounded-lg bg-white/[0.03] border border-white/10 p-2.5">
                <div className="font-display text-sm font-bold text-white truncate">{m.value}</div>
                <div className="font-mono text-[8px] tracking-[0.12em] uppercase text-white/40 mt-0.5 truncate">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* logs */}
        <Section icon={Terminal} title="Journal d'activité">
          <div className="rounded-lg bg-black/40 border border-white/10 p-3 font-mono text-[11px] leading-relaxed">
            {factory.logs.map((l, i) => (
              <div
                key={i}
                className="log-row flex gap-2 py-0.5"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <span className="text-white/30 shrink-0">{l.t}</span>
                <span style={{ color: accent.hex }} className="shrink-0">›</span>
                <span className="text-white/70">{l.m}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* actions */}
        <Section icon={MousePointerClick} title="Actions">
          <div className="flex flex-col gap-2">
            {factory.actions.map((a) => (
              <button
                key={a}
                data-testid={`action-${a.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`}
                onClick={() => toast.success(`${a} · ${factory.name}`, { description: "Commande envoyée à l'usine (simulation)." })}
                className="group flex items-center justify-between px-4 py-2.5 rounded-lg bg-white/[0.03] border border-white/10 text-sm text-white/80 transition-all hover:bg-white/[0.06]"
                style={{ transitionProperty: "background-color, border-color, color" }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = accent.soft)}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
              >
                <span className="font-display tracking-wide uppercase text-[12px]">{a}</span>
                <ChevronRight size={15} style={{ color: accent.hex }} className="group-hover:translate-x-1 transition-transform" />
              </button>
            ))}
          </div>
        </Section>
      </div>
    </aside>
  );
};

const Section = ({ icon: Icon, title, children }) => (
  <div className="p-5 border-b border-white/5">
    <div className="flex items-center gap-2 mb-3">
      <Icon size={13} className="text-white/40" />
      <h3 className="font-mono text-[10px] tracking-[0.28em] uppercase text-white/50">{title}</h3>
    </div>
    {children}
  </div>
);

const EmptyPanel = () => (
  <aside
    className="panel-in fixed top-20 right-4 sm:right-6 bottom-6 w-[88vw] max-w-[380px] z-40 rounded-xl flex flex-col items-center justify-center text-center px-8 backdrop-blur-2xl bg-[#0a0a14]/60 border border-dashed border-white/10"
    data-testid="detail-panel-empty"
  >
    <div className="w-12 h-12 grid place-items-center rounded-lg border border-white/10 mb-4">
      <MousePointerClick size={22} className="text-white/40" />
    </div>
    <h2 className="font-display text-base font-bold uppercase tracking-widest text-white/70">
      Aucune usine sélectionnée
    </h2>
    <p className="font-mono text-[11px] text-white/35 mt-2 leading-relaxed">
      Cliquez sur un bâtiment de la carte pour afficher ses détails, ses journaux et ses actions.
    </p>
  </aside>
);
