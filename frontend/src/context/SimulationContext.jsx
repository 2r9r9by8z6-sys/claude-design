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

const ACTION_LABELS = {
  start: "Campagne démarrée",
  pause: "Simulation en pause",
  resume: "Simulation reprise",
  stop: "Campagne arrêtée",
  memory: "Mémoire vectorielle synchronisée",
  export: "Logs exportés",
};

async function loadAll() {
  return Promise.all([fetchFactories(), fetchState(), fetchLogs(20), fetchActivity(10), fetchObjectives()]);
}

async function pollAll() {
  return Promise.all([fetchState(), fetchLogs(20), fetchActivity(10), fetchObjectives()]);
}

async function ensureFactoryImage(factory, setImages, cancelledRef) {
  const status = await getImageStatus(factory.id).catch((err) => {
    console.warn(`image-status failed for ${factory.id}`, err);
    return { available: false };
  });
  if (cancelledRef.current) return;
  if (status.available) {
    setImages((prev) => ({ ...prev, [factory.id]: status }));
    return;
  }
  generateImage(factory.id)
    .then((res) => {
      if (cancelledRef.current) return;
      setImages((prev) => ({ ...prev, [factory.id]: res }));
    })
    .catch((err) => {
      console.warn(`image generation failed for ${factory.id}`, err);
    });
}

export function SimulationProvider({ children }) {
  const [factories, setFactories] = useState([]);
  const [state, setState] = useState(null);
  const [logs, setLogs] = useState([]);
  const [activity, setActivity] = useState([]);
  const [objectives, setObjectives] = useState([]);
  const [selectedFactoryId, setSelectedFactoryId] = useState("prospection");
  const [images, setImages] = useState({});
  const [activePage, setActivePage] = useState("dashboard");

  // Initial load
  useEffect(() => {
    const cancelledRef = { current: false };
    (async () => {
      try {
        const [fs, st, lg, ac, ob] = await loadAll();
        if (cancelledRef.current) return;
        setFactories(fs);
        setState(st);
        setLogs(lg);
        setActivity(ac);
        setObjectives(ob);
        for (const f of fs) {
          if (cancelledRef.current) return;
          await ensureFactoryImage(f, setImages, cancelledRef);
        }
      } catch (err) {
        console.error("Initial dashboard load failed", err);
        toast.error("Erreur de chargement initial");
      }
    })();
    return () => {
      cancelledRef.current = true;
    };
  }, []);

  // Polling for state + logs every 2s
  useEffect(() => {
    const tick = async () => {
      try {
        const [st, lg, ac, ob] = await pollAll();
        setState(st);
        setLogs(lg);
        setActivity(ac);
        setObjectives(ob);
      } catch (err) {
        console.warn("Polling tick failed, will retry", err);
      }
    };
    const id = setInterval(tick, 2000);
    return () => clearInterval(id);
  }, []);

  const triggerAction = useCallback(async (action) => {
    try {
      const res = await postAction(action);
      toast.success(ACTION_LABELS[action] || `Action: ${action}`);
      return res;
    } catch (err) {
      console.error("Action failed", action, err);
      toast.error("Action échouée");
      throw err;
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
