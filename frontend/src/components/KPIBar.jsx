import { useEffect, useState } from "react";
import { Bot, Users, Mail, Target } from "lucide-react";
import { useSimulation } from "@/context/SimulationContext";

function Sparkline({ data, color = "#00FF41" }) {
  if (!data || data.length === 0) return null;
  const w = 90;
  const h = 28;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        style={{ filter: `drop-shadow(0 0 4px ${color})` }}
      />
    </svg>
  );
}

function useHistory(value, length = 16) {
  const [hist, setHist] = useState(() => Array.from({ length }, () => value || 0));
  useEffect(() => {
    setHist((h) => [...h.slice(-length + 1), value || 0]);
  }, [value, length]);
  return hist;
}

function KPITile({ icon: Icon, label, value, sub, color, hist, testid }) {
  return (
    <div
      className="flex items-center gap-4 px-5 py-3 border-r border-[#121A2F] last:border-r-0 hover:bg-[#121A2F]/30 transition-colors relative group"
      data-testid={testid}
    >
      <div
        className="w-11 h-11 border flex items-center justify-center flex-shrink-0"
        style={{ borderColor: `${color}55`, color }}
      >
        <Icon size={20} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[9px] text-[#6B7A99] tracking-[0.3em] font-display uppercase">{label}</div>
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-2xl font-bold leading-none" style={{ color }}>
            {value}
          </span>
        </div>
        <div className="text-[9px] mt-0.5 font-mono" style={{ color: `${color}` }}>{sub}</div>
      </div>
      <Sparkline data={hist} color={color} />
    </div>
  );
}

export default function KPIBar() {
  const { state } = useSimulation();
  const k = state?.kpis ?? {};

  const histAgents = useHistory(k.agents_actifs);
  const histProspects = useHistory(k.prospects_traites);
  const histEmails = useHistory(k.emails_a_valider);
  const histScore = useHistory(k.score_moyen);

  return (
    <div
      className="h-24 flex-shrink-0 border-b border-[#121A2F] bg-[#0A0E17]/80 grid grid-cols-4"
      data-testid="kpi-bar"
    >
      <KPITile
        icon={Bot}
        label="Agents Actifs"
        value={`${k.agents_actifs ?? 0} / ${k.agents_total ?? 0}`}
        sub="+2 ce matin"
        color="#00FF41"
        hist={histAgents}
        testid="kpi-agents-actifs"
      />
      <KPITile
        icon={Users}
        label="Prospects Traités"
        value={k.prospects_traites ?? 0}
        sub={`+${k.prospects_today ?? 0} aujourd'hui`}
        color="#B026FF"
        hist={histProspects}
        testid="kpi-prospects"
      />
      <KPITile
        icon={Mail}
        label="Emails à Valider"
        value={k.emails_a_valider ?? 0}
        sub="En attente humaine"
        color="#FFE600"
        hist={histEmails}
        testid="kpi-emails"
      />
      <KPITile
        icon={Target}
        label="Score Moyen"
        value={`${k.score_moyen ?? 0}/100`}
        sub={`+${k.score_delta ?? 0} points`}
        color="#00E0FF"
        hist={histScore}
        testid="kpi-score"
      />
    </div>
  );
}
