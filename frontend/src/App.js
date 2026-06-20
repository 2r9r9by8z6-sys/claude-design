import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Dashboard from "@/pages/Dashboard";
import { SimulationProvider } from "@/context/SimulationContext";

function App() {
  return (
    <div className="App">
      <SimulationProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </BrowserRouter>
        <Toaster
          theme="dark"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#0A0E17",
              border: "1px solid #00FF41",
              color: "#E4FBFF",
              fontFamily: "'JetBrains Mono', monospace",
              borderRadius: 0,
            },
          }}
        />
      </SimulationProvider>
    </div>
  );
}

export default App;
