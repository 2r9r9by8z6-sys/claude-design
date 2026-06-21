import { useState } from "react";
import { Toaster } from "sonner";
import { FACTORIES, CONNECTIONS } from "./data/factories";
import { TopBar } from "./components/TopBar";
import { IsoMap } from "./components/IsoMap";
import { DetailPanel } from "./components/DetailPanel";

function App() {
  const [selectedId, setSelectedId] = useState(null);
  const selected = FACTORIES.find((f) => f.id === selectedId) || null;

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#05050a] text-white scanlines relative">
      <TopBar factories={FACTORIES} />

      <IsoMap
        factories={FACTORIES}
        connections={CONNECTIONS}
        selectedId={selectedId}
        onSelect={(id) => setSelectedId((p) => (p === id ? p : id))}
      />

      <DetailPanel factory={selected} onClose={() => setSelectedId(null)} />

      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: "rgba(10,10,20,0.92)",
            border: "1px solid rgba(0,243,255,0.25)",
            color: "#f3f4f6",
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: "12px",
          },
        }}
      />
    </div>
  );
}

export default App;
