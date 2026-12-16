import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function HashScrollManager() {
  const { hash, key, pathname } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      if (key !== "default")
        document.getElementById("main-content")?.focus({ preventScroll: true });
      return;
    }

    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    // Wait for the mobile menu to release the page before moving keyboard focus.
    const frame = window.requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash, key, pathname]);

  return null;
}
