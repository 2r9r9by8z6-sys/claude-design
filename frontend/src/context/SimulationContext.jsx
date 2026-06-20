import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  fetchFactories,
  fetchState,
  fetchLogs,
  fetchActivity,
  fetchObjectives,
  postAction,
  generateImage,
  getImageStatus,
} from "@/api/client";
import { toast } from "sonner";

const SimulationContext = createContext(null);

export function SimulationProvider({ children }) {
  const [factories, setFactories] = useState([]);
  const [state, setState] = useState(null);
  const [logs, setLogs] = useState([]);
  const [activity, setActivity] = useState([]);
  const [objectives, setObjectives] = useState([]);
  const [selectedFactoryId, setSelectedFactoryId] = useState("prospection");
  const [images, setImages] = useState({}); // id -> {available, url}
  const [activePage, setActivePage] = useState("dashboard");

  // Initial load
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [fs, st, lg, ac, ob] = await Promise.all([
          fetchFactories(),
          fetchState(),
          fetchLogs(20),
          fetchActivity(10),
          fetchObjectives(),
        ]);
        if (cancelled) return;
        setFactories(fs);
        setState(st);
        setLogs(lg);
        setActivity(ac);
        setObjectives(ob);

        // kick off image generation in parallel for each factory
        for (const f of fs) {
          const status = await getImageStatus(f.id).catch(() => ({ available: false }));
          if (cancelled) return;
          if (status.available) {
            setImages((prev) => ({ ...prev, [f.id]: status }));
          } else {
            // Fire-and-forget generation; backend caches result
            generateImage(f.id)
              .then((res) => {
                setImages((prev) => ({ ...prev, [f.id]: res }));
              })
              .catch(() => {
                /* fallback handled in UI */
              });
          }
        }
      } catch (e) {
        console.error("init failed", e);
        toast.error("Erreur de chargement initial");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Polling for state + logs every 2s
  useEffect(() => {
    const tick = async () => {
      try {
        const [st, lg, ac, ob] = await Promise.all([fetchState(), fetchLogs(20), fetchActivity(10), fetchObjectives()]);
        setState(st);
        setLogs(lg);
        setActivity(ac);
        setObjectives(ob);
      } catch (e) {
        // silent fail; will retry
      }
    };
    const id = setInterval(tick, 2000);
    return () => clearInterval(id);
  }, []);

  const triggerAction = useCallback(async (action) => {
    try {
      const res = await postAction(action);
      const labels = {
        start: "Campagne démarrée",
        pause: "Simulation en pause",
        resume: "Simulation reprise",
        stop: "Campagne arrêtée",
        memory: "Mémoire vectorielle synchronisée",
        export: "Logs exportés",
      };
      toast.success(labels[action] || `Action: ${action}`);
      return res;
    } catch (e) {
      toast.error("Action échouée");
      throw e;
    }
  }, []);

  const value = useMemo(
    () => ({
      factories,
      state,
      logs,
      activity,
      objectives,
      images,
      selectedFactoryId,
      setSelectedFactoryId,
      activePage,
      setActivePage,
      triggerAction,
    }),
    [factories, state, logs, activity, objectives, images, selectedFactoryId, activePage, triggerAction]
  );

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

export function useSimulation() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error("useSimulation must be inside SimulationProvider");
  return ctx;
}
