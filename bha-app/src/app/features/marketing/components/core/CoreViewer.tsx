import { Move3d, RotateCcw, RotateCw, Scan, X, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CoreScene } from "./coreScene";

const initialSpread = 60;

async function loadModel(signal: AbortSignal) {
  const response = await fetch("/core/bha-core.glb", { signal });
  if (!response.ok) throw new Error("Could not load the BHA Core");
  return response.arrayBuffer();
}

export function CoreViewer({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<CoreScene | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const [spread, setSpread] = useState(initialSpread);

  useEffect(() => {
    const modal = dialog.current;
    const target = canvas.current;
    if (!modal || !target) return;
    modal.showModal();
    const abort = new AbortController();
    const fallback = () => {
      if (abort.signal.aborted) return;
      abort.abort();
      scene.current?.dispose();
      scene.current = null;
      setStatus("fallback");
    };
    target.addEventListener("webglcontextlost", fallback);
    async function start(element: HTMLCanvasElement) {
      try {
        const context = element.getContext("webgl2", { alpha: true, antialias: true });
        if (!context) return fallback();
        const [{ createCoreScene }, data] = await Promise.all([
          import("./coreScene"),
          loadModel(abort.signal),
        ]);
        if (abort.signal.aborted) return;
        const viewer = await createCoreScene(element, context, data, abort.signal);
        if (abort.signal.aborted) {
          viewer.dispose();
          return;
        }
        scene.current = viewer;
        setStatus("ready");
      } catch {
        fallback();
      }
    }
    void start(target);
    return () => {
      abort.abort();
      target.removeEventListener("webglcontextlost", fallback);
      modal.close();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (status === "ready") scene.current?.setSpread(spread);
  }, [spread, status]);

  return (
    <dialog
      ref={dialog}
      className="core-viewer"
      aria-labelledby="core-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="viewer-content">
        <header>
          <h2 id="core-title">BHA Core</h2>
          <button
            type="button"
            className="icon-button"
            onClick={() => dialog.current?.close()}
            aria-label="Close 3D view"
          >
            <X aria-hidden="true" />
          </button>
        </header>
        <div className="viewer-stage">
          <canvas ref={canvas} aria-label="Three layers of the BHA Core" />
          {status !== "ready" && (
            <div className="viewer-preview" aria-hidden="true">
              <img
                src="/core/base.webp"
                width="1600"
                height="1600"
                alt=""
                style={{ transform: `translateY(${(spread - initialSpread) * 0.15}%)` }}
              />
              <img src="/core/emitter.webp" width="1600" height="1600" alt="" />
              <img
                src="/core/crown.webp"
                width="1600"
                height="1600"
                alt=""
                style={{ transform: `translateY(${(initialSpread - spread) * 0.15}%)` }}
              />
            </div>
          )}
        </div>
        <p className="viewer-hint" role="status">
          {status === "ready" ? (
            <>
              <Move3d size={16} aria-hidden="true" /> Drag to rotate · Scroll or pinch to zoom
            </>
          ) : status === "loading" ? (
            "Loading 3D view…"
          ) : (
            "3D unavailable. Use the slider to separate the layers."
          )}
        </p>
        <div className="viewer-controls">
          {status === "ready" && (
            <div>
              <button
                type="button"
                className="icon-button"
                onClick={() => scene.current?.zoom(-1)}
                aria-label="Zoom out"
              >
                <ZoomOut aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => scene.current?.rotate(-1)}
                aria-label="Rotate left"
              >
                <RotateCcw aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => {
                  scene.current?.reset();
                  setSpread(initialSpread);
                }}
                aria-label="Reset view"
              >
                <Scan aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => scene.current?.rotate(1)}
                aria-label="Rotate right"
              >
                <RotateCw aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => scene.current?.zoom(1)}
                aria-label="Zoom in"
              >
                <ZoomIn aria-hidden="true" />
              </button>
            </div>
          )}
          <label>
            Layer spacing
            <input
              type="range"
              min="0"
              max="100"
              disabled={status === "loading"}
              value={spread}
              onChange={(event) => setSpread(Number(event.target.value))}
            />
          </label>
        </div>
      </div>
    </dialog>
  );
}
