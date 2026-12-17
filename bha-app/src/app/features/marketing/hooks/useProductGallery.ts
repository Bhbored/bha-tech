import { useEffect, useRef, useState, type PointerEvent } from "react";

const interval = 7000;

export function useProductGallery(count: number) {
  const root = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState({ index: 0, direction: 1 });
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const swiped = useRef(false);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const index = slide.index < count ? slide.index : 0;
  const playing = count > 1 && visible && !paused && !hovered && !reduced;

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => setReduced(media.matches);
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.3;
        sync();
      },
      { threshold: 0.3 },
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    media.addEventListener("change", preference);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      media.removeEventListener("change", preference);
    };
  }, [count]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setSlide({ index: (index + 1) % count, direction: 1 });
    }, interval);
    return () => window.clearTimeout(timer);
  }, [playing, count, index]);

  function select(next: number) {
    if (count < 2 || next === index) return;
    setSlide({ index: (next + count) % count, direction: next > index ? 1 : -1 });
  }

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || count < 2) return;
    swiped.current = false;
    const target = event.target as Element;
    if (target.closest("a, .gallery-controls")) return;
    start.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    target.setPointerCapture(event.pointerId);
  }

  function pointerUp(event: PointerEvent<HTMLDivElement>) {
    if (start.current?.id !== event.pointerId) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    start.current = null;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      swiped.current = true;
      select(index + (dx < 0 ? 1 : -1));
    }
  }

  return {
    root,
    index,
    direction: slide.direction,
    select,
    playing,
    reduced,
    paused,
    toggle: () => setPaused((value) => !value),
    handlers: {
      onClickCapture: (event: React.MouseEvent) => {
        if (swiped.current && event.detail > 0) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      onPointerDown: pointerDown,
      onPointerUp: pointerUp,
      onPointerCancel: () => {
        start.current = null;
      },
      onPointerEnter: (event: PointerEvent) => {
        if (event.pointerType === "mouse") setHovered(true);
      },
      onPointerLeave: () => setHovered(false),
      onFocus: (event: React.FocusEvent) => {
        if (event.target.matches(":focus-visible")) setPaused(true);
      },
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        setPaused(true);
        select(index + (event.key === "ArrowRight" ? 1 : -1));
      },
    },
  };
}
