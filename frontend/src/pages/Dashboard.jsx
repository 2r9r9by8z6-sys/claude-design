import { useSimulation } from "@/context/SimulationContext";
import TopBar from "@/components/TopBar";
import LeftSidebar from "@/components/LeftSidebar";
import RightSidebar from "@/components/RightSidebar";
import KPIBar from "@/components/KPIBar";
import FactoryNetwork from "@/components/FactoryNetwork";
import BottomPanel from "@/components/BottomPanel";

export default function Dashboard() {
  const { state } = useSimulation();
  if (!state) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#030508] text-[#00FF41] font-display text-xl tracking-widest">
        <span className="anim-flicker">INITIALISATION DU SYSTÈME...</span>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-[#030508] text-[#E4FBFF] overflow-hidden relative" data-testid="mission-control-root">
      <TopBar />
      <div className="flex-1 flex overflow-hidden min-h-0">
        <LeftSidebar />
        <div className="flex-1 flex flex-col overflow-hidden min-w-0 relative">
          <KPIBar />
          <FactoryNetwork />
          <BottomPanel />
        </div>
        <RightSidebar />
      </div>
    </div>
  );
}
