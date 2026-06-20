import {
  LayoutDashboard,
  Megaphone,
  Users,
  Mail,
  FileText,
  TerminalSquare,
  Database,
  BarChart3,
  Settings,
  Blocks,
  Heart,
  Star,
} from "lucide-react";
import { useSimulation } from "@/context/SimulationContext";

const navItems = [
  { id: "dashboard", label: "Tableau de bord", icon: LayoutDashboard, active: true },
  { id: "campagnes", label: "Campagnes", icon: Megaphone },
  { id: "prospects", label: "Prospects", icon: Users },
  { id: "emails", label: "Emails", icon: Mail, badge: 5 },
  { id: "fichiers", label: "Fichiers", icon: FileText },
  { id: "logs", label: "Logs", icon: TerminalSquare },
  { id: "memoire", label: "Mémoire", icon: Database, badgeText: "NOUVEAU" },
  { id: "analytiques", label: "Analytiques", icon: BarChart3 },
  { id: "parametres", label: "Paramètres", icon: Settings },
  { id: "integrations", label: "Intégrations", icon: Blocks },
];

export default function LeftSidebar() {
  const { state, activePage, setActivePage } = useSimulation();

  const healthBars = 10;
  const filled = Math.round(((state?.system?.health ?? 100) / 100) * healthBars);

  return (
    <aside
      className="w-60 flex-shrink-0 border-r border-[#121A2F] bg-[#0A0E17] flex flex-col overflow-y-auto"
      data-testid="left-sidebar"
    >
      <div className="px-4 py-3 border-b border-[#121A2F]">
        <div className="text-[9px] text-[#4A5670] tracking-[0.3em] font-display">MENU PRINCIPAL</div>
      </div>

      <nav className="flex-1 py-2" data-testid="main-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activePage;
          return (
            <button
              key={item.id}
              data-testid={`nav-${item.id}`}
              onClick={() => setActivePage(item.id)}
              className={`w-full group flex items-center gap-3 px-4 py-3 text-xs font-display uppercase tracking-[0.18em] border-l-2 transition-all ${
                isActive
                  ? "text-[#00FF41] bg-[#0e1a14] border-[#00FF41]"
                  : "text-[#6B7A99] border-transparent hover:text-[#00FF41] hover:bg-[#121A2F]/60 hover:border-[#00FF41]/40"
              }`}
            >
              <Icon size={16} />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge && (
                <span className="bg-[#FF003C] text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center" data-testid={`nav-${item.id}-badge`}>
                  {item.badge}
                </span>
              )}
              {item.badgeText && (
                <span className="border border-[#00FF41] text-[#00FF41] text-[8px] px-1.5 py-0.5">
                  {item.badgeText}
                </span>
              )}
              {isActive && <span className="text-[#00FF41]">▸</span>}
            </button>
          );
        })}
      </nav>

      {/* System Health */}
      <div className="px-4 py-3 border-t border-[#121A2F]" data-testid="system-health">
        <div className="text-[9px] text-[#4A5670] tracking-[0.3em] font-display mb-2">ÉTAT SYSTÈME</div>
        <div className="flex items-center gap-2">
          <Heart size={14} className="text-[#FF003C]" fill="#FF003C" />
          <div className="flex gap-[2px] flex-1">
            {Array.from({ length: healthBars }, (_, i) => `hb-${i}`).map((id, i) => (
              <div
                key={id}
                className="flex-1 h-3"
                style={{
                  background: i < filled ? "#00FF41" : "#1f2e4d",
                  boxShadow: i < filled ? "0 0 4px #00FF41" : "none",
                }}
              />
            ))}
          </div>
          <span className="text-[10px] font-display text-[#00FF41]">{state?.system?.health ?? 100}%</span>
        </div>
      </div>

      {/* User profile */}
      <div className="px-4 py-3 border-t border-[#121A2F]" data-testid="user-profile">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 border border-[#1f2e4d] bg-[#030508] flex items-center justify-center text-[#00FF41] font-display text-sm">
            TK
          </div>
          <div className="flex-1 leading-tight">
            <div className="text-xs font-display text-[#E4FBFF]">{state?.user?.name ?? "Tom Kim"}</div>
            <div className="text-[10px] text-[#6B7A99] font-display tracking-wider">NIV. {state?.user?.level ?? 12}</div>
          </div>
          <Star size={14} className="text-[#FFE600]" fill="#FFE600" />
        </div>
        <div className="w-full h-1 bg-[#030508] border border-[#1f2e4d] overflow-hidden">
          <div
            className="h-full bg-[#FFE600] transition-all"
            style={{
              width: `${((state?.user?.xp_current ?? 0) / (state?.user?.xp_next ?? 1)) * 100}%`,
              boxShadow: "0 0 6px #FFE600",
            }}
          />
        </div>
        <div className="text-[9px] text-[#4A5670] mt-1 font-mono">
          {state?.user?.xp_current ?? 0} / {state?.user?.xp_next ?? 0} XP
        </div>
      </div>
    </aside>
  );
}
