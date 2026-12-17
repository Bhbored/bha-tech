import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { createParticleField } from "./particleField";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function CoreArtwork({ paused }: { paused: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const updateMotion = useRef<(paused: boolean) => void>(undefined);

  useGSAP(
    () => {
      const artwork = root.current;
      const hero = artwork?.closest("section");
      if (!artwork || !hero || !canvas.current) return;
      const field = createParticleField(canvas.current);
      let elapsed = 0;
      const resize = () => field?.resize(elapsed);
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(canvas.current);

      const media = gsap.matchMedia();
      let stopped = false;
      let sync = () => {};
      updateMotion.current = (value) => {
        stopped = value;
        sync();
      };
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const float = gsap.timeline({
          defaults: { duration: 3.2, ease: "sine.inOut" },
          repeat: -1,
          yoyo: true,
          paused: true,
        });
        float
          .to(".core-crown", { yPercent: -3.2, xPercent: 0.7 }, 0)
          .to(".core-emitter", { yPercent: -1.5 }, 0)
          .to(".core-base", { yPercent: 1.1, xPercent: -0.4 }, 0)
          .to(".core-glow", { opacity: 0.76, scale: 1.12 }, 0);

        const spread = gsap.timeline({
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 },
          defaults: { ease: "none" },
        });
        spread
          .to(".core-crown img", { yPercent: -32, xPercent: 12, rotation: 11 }, 0)
          .to(".core-emitter img", { rotation: -7 }, 0)
          .to(".core-base img", { yPercent: 18, xPercent: -10, rotation: -12 }, 0);

        const x = gsap.quickTo(".core-stack", "xPercent", { duration: 1.1, ease: "power3.out" });
        const y = gsap.quickTo(".core-stack", "yPercent", { duration: 1.1, ease: "power3.out" });
        const tilt = gsap.quickTo(".core-stack", "rotation", { duration: 1.1, ease: "power3.out" });
        const move = (event: PointerEvent) => {
          if (stopped || event.pointerType !== "mouse") return;
          const dx = event.clientX / window.innerWidth - 0.5;
          const dy = event.clientY / window.innerHeight - 0.5;
          x(dx * 4);
          y(dy * 4);
          tilt(dx * 7);
        };
        let visible = false;
        let last = 0;
        const tick = (time: number) => {
          if (time - last < 1 / 30) return;
          elapsed += Math.min(time - last, 0.08);
          last = time;
          field?.draw(elapsed);
        };
        sync = () => {
          const active = visible && !stopped && !document.hidden;
          float.paused(!active);
          x.tween.paused(!active);
          y.tween.paused(!active);
          tilt.tween.paused(!active);
          if (active) gsap.ticker.add(tick);
          else gsap.ticker.remove(tick);
          if (stopped) spread.scrollTrigger?.disable(false);
          else spread.scrollTrigger?.enable(false);
        };
        const visibility = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          sync();
        });
        visibility.observe(artwork);
        document.addEventListener("visibilitychange", sync);
        hero.addEventListener("pointermove", move);
        return () => {
          gsap.ticker.remove(tick);
          visibility.disconnect();
          document.removeEventListener("visibilitychange", sync);
          hero.removeEventListener("pointermove", move);
          sync = () => {};
        };
      });
      return () => {
        media.revert();
        observer.disconnect();
        updateMotion.current = undefined;
      };
    },
    { scope: root },
  );

  useGSAP(() => updateMotion.current?.(paused), { dependencies: [paused] });

  return (
    <div className="core-artwork" ref={root} aria-hidden="true">
      <canvas className="core-field" ref={canvas} />
      <div className="core-stack">
        <div className="core-layer core-base">
          <img src="/core/base.webp" width="1600" height="1600" alt="" fetchPriority="high" />
        </div>
        <div className="core-layer core-emitter">
          <img src="/core/emitter.webp" width="1600" height="1600" alt="" fetchPriority="high" />
        </div>
        <div className="core-glow" />
        <div className="core-layer core-crown">
          <img src="/core/crown.webp" width="1600" height="1600" alt="" fetchPriority="high" />
        </div>
      </div>
    </div>
  );
}
