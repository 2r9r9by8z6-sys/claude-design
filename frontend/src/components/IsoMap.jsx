import { useRef, useState, useCallback, useEffect } from "react";
import { Plus, Minus, Maximize2 } from "lucide-react";
import { Cables } from "./Cables";
import { Building } from "./Building";

const CANVAS_W = 2080;
const CANVAS_H = 1280;
const DEFAULT_OFFSET = { x: -360, y: -180 };

export const IsoMap = ({ factories, connections, selectedId, onSelect }) => {
  const [offset, setOffset] = useState(DEFAULT_OFFSET);
  const [zoom, setZoom] = useState(0.78);
  const drag = useRef(null);

  const onPointerDown = (e) => {
    if (e.target.closest(".building")) return;
    if (e.target.closest("button")) return;
    drag.current = { sx: e.clientX, sy: e.clientY, ox: offset.x, oy: offset.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    setOffset({
      x: drag.current.ox + (e.clientX - drag.current.sx),
      y: drag.current.oy + (e.clientY - drag.current.sy),
    });
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const reset = useCallback(() => {
    setOffset(DEFAULT_OFFSET);
    setZoom(0.78);
  }, []);

  const onWheel = useCallback((e) => {
    setZoom((z) => Math.min(1.3, Math.max(0.5, z - e.deltaY * 0.0008)));
  }, []);

  useEffect(() => {
    const el = document.getElementById("iso-viewport");
    if (!el) return;
    const h = (e) => {
      e.preventDefault();
      onWheel(e);
    };
    el.addEventListener("wheel", h, { passive: false });
    return () => el.removeEventListener("wheel", h);
  }, [onWheel]);

  return (
    <div
      id="iso-viewport"
      className="absolute inset-0 map-grid vignette overflow-hidden touch-none"
      style={{ cursor: drag.current ? "grabbing" : "grab" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      data-testid="iso-map"
    >
      <div
        className="absolute top-1/2 left-1/2"
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
          transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
          transformOrigin: "center center",
          transition: drag.current ? "none" : "transform 0.18s ease-out",
        }}
      >
        <Cables
          factories={factories}
          connections={connections}
          width={CANVAS_W}
          height={CANVAS_H}
          selectedId={selectedId}
        />
        {factories.map((f) => (
          <Building
            key={f.id}
            factory={f}
            selected={selectedId === f.id}
            onSelect={onSelect}
          />
        ))}
      </div>

      {/* zoom controls */}
      <div className="absolute bottom-6 left-6 z-30 flex flex-col gap-2">
        <ZoomBtn icon={Plus} label="zoom-in" onClick={() => setZoom((z) => Math.min(1.3, z + 0.12))} />
        <ZoomBtn icon={Minus} label="zoom-out" onClick={() => setZoom((z) => Math.max(0.5, z - 0.12))} />
        <ZoomBtn icon={Maximize2} label="reset-view" onClick={reset} />
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 text-[10px] font-mono tracking-[0.25em] text-white/30 uppercase pointer-events-none">
        Glissez pour déplacer · molette pour zoomer
      </div>
    </div>
  );
};

const ZoomBtn = ({ icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    data-testid={`map-${label}`}
    className="w-9 h-9 grid place-items-center rounded-md bg-[#0a0a14]/80 border border-white/10 text-white/70 backdrop-blur-md hover:text-cyan-300 hover:border-cyan-400/50 transition-colors"
  >
    <Icon size={16} />
  </button>
);
