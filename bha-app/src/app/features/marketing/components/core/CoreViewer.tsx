import { X } from "lucide-react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useEffect, useRef, useState } from "react";
import type { CoreScene } from "./coreScene";

const initialSpread = 60;

async function loadModel(signal: AbortSignal) {
  const response = await fetch("/core/bha-core.glb", { signal });
  if (!response.ok) throw new Error("Could not load the BHA Core");
  return response.arrayBuffer();
}

export function CoreViewer({ onClose }: { onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const motion = useRef<gsap.core.Timeline | null>(null);
  const down = useRef({ x: 0, y: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<CoreScene | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const [closing, setClosing] = useState(false);
  const [spread, setSpread] = useState(initialSpread);

  useEffect(() => {
    const target = canvas.current;
    if (!target) return;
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
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (status === "ready") scene.current?.setSpread(spread);
  }, [spread, status]);

  useGSAP(
    () => {
      const artwork = document.querySelector<HTMLElement>(".core-artwork");
      const site = document.querySelector<HTMLElement>(".site-content");
      const viewer = root.current;
      const object = stage.current;
      if (!viewer || !object || !artwork || !site) return;
      const trigger = site.querySelector<HTMLElement>(".open-viewer");
      const from = artwork.getBoundingClientRect();
      const to = object.getBoundingClientRect();
      site.inert = true;
      artwork.style.visibility = "hidden";
      viewer.querySelector("button")?.focus({ preventScroll: true });
      const timeline = gsap.timeline({
        defaults: { ease: "power3.inOut" },
        onReverseComplete: onClose,
      });
      timeline
        .from(
          object,
          {
            x: from.left + from.width / 2 - to.left - to.width / 2,
            y: from.top + from.height / 2 - to.top - to.height / 2,
            scale: from.width / to.width,
            duration: 0.65,
          },
          0,
        )
        .from(".core-shade", { opacity: 0, duration: 0.55 }, 0)
        .from(".core-tools", { opacity: 0, duration: 0.25 }, 0.35);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) timeline.progress(1);
      motion.current = timeline;
      const wheel = (event: WheelEvent) => {
        if (event.ctrlKey) return;
        event.preventDefault();
        const pixels = event.deltaY * (event.deltaMode === 0 ? 1 : 32);
        setSpread((value) => gsap.utils.clamp(0, 100, value - pixels * 0.12));
      };
      viewer.addEventListener("wheel", wheel, { passive: false });
      return () => {
        viewer.removeEventListener("wheel", wheel);
        artwork.style.visibility = "";
        site.inert = false;
        trigger?.focus({ preventScroll: true });
      };
    },
    { scope: root },
  );

  function close() {
    const timeline = motion.current;
    if (!timeline?.progress() || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setClosing(true);
    setSpread(initialSpread);
    timeline.reverse();
  }

  return createPortal(
    <div
      className="core-viewer"
      ref={root}
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          if (event.target instanceof HTMLInputElement) return;
          scene.current?.rotate(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="core-shade" onClick={close} />
      <div
        className="viewer-stage"
        data-live={status === "ready" && !closing}
        ref={stage}
        onPointerDown={(event) => {
          canvas.current?.focus({ preventScroll: true });
          down.current = { x: event.clientX, y: event.clientY };
        }}
        onClick={(event) => {
          if (Math.hypot(event.clientX - down.current.x, event.clientY - down.current.y) > 5)
            return;
          const rect = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          const y = 1 - ((event.clientY - rect.top) / rect.height) * 2;
          if (!(scene.current?.hitsModel(x, y) ?? Math.hypot(x, y) < 0.85)) close();
        }}
      >
        <canvas ref={canvas} tabIndex={-1} aria-label="BHA Core" />
        <div className="viewer-preview" aria-hidden="true">
          {["base", "emitter", "crown"].map((layer, i) => (
            <img
              key={layer}
              src={"/core/" + layer + ".webp"}
              alt=""
              style={{
                transform: "translateY(" + (1 - i) * (spread - initialSpread) * 0.15 + "%)",
              }}
            />
          ))}
        </div>
      </div>
      <div className="core-tools">
        <button type="button" className="icon-button" aria-label="Close 3D view" onClick={close}>
          <X aria-hidden="true" />
        </button>
        <p role="status">
          {status === "ready"
            ? "Drag to rotate · Scroll to adjust spacing"
            : status === "fallback"
              ? "3D unavailable · Adjust layer spacing"
              : "Loading 3D view…"}
        </p>
        <input
          type="range"
          aria-label="Layer spacing"
          min="0"
          max="100"
          step="any"
          value={spread}
          onChange={(event) => setSpread(Number(event.target.value))}
        />
      </div>
    </div>,
    document.querySelector(".marketing-shell")!,
  );
}
