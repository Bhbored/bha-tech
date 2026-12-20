import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ArrowRight } from "lucide-react";
import { useRef, type RefObject } from "react";
import { BrandMark } from "@/app/shared/components/Logo";

gsap.registerPlugin(useGSAP);

type SiteIntroProps = {
  siteRef: RefObject<HTMLDivElement | null>;
  onComplete: () => void;
};

export function SiteIntro({ siteRef, onComplete }: SiteIntroProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const overlay = overlayRef.current;
      const site = siteRef.current;
      if (!overlay || !site) return;
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      const onPreferenceChange = () => {
        if (media.matches) onComplete();
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") onComplete();
      };
      document.documentElement.dataset.intro = "playing";
      media.addEventListener("change", onPreferenceChange);
      window.addEventListener("keydown", onKeyDown);
      const fallback = window.setTimeout(onComplete, 3200);

      const counter = { value: 0 };
      const timeline = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete,
      });
      timeline
        .from(".intro-center .brand-mark", {
          scale: 0.8,
          duration: 0.8,
        })
        .to(
          counter,
          {
            value: 100,
            duration: 0.72,
            ease: "power2.inOut",
            onUpdate: () => {
              const value = Math.round(counter.value);
              if (numberRef.current) numberRef.current.textContent = String(value).padStart(3, "0");
              progressRef.current?.setAttribute("aria-valuenow", String(value));
            },
          },
          0,
        )
        .from(".intro-progress-fill", { scaleX: 0, duration: 0.72, ease: "power2.inOut" }, 0)
        .to(".intro-center", { autoAlpha: 0, y: -16, duration: 0.32 }, 0.78)
        .to(overlay, { autoAlpha: 0, duration: 0.42 }, 0.9)
        .from(
          site.querySelectorAll(".hero-line > span"),
          {
            yPercent: 115,
            duration: 0.75,
            stagger: 0.072,
          },
          0.85,
        )
        .from(
          site.querySelectorAll(".hero-copy > p, .hero-actions, .hero-bottom"),
          {
            y: 18,
            opacity: 0,
            duration: 0.6,
            stagger: 0.08,
          },
          0.95,
        )
        .from(
          site.querySelector(".core-artwork"),
          {
            rotation: -9,
            scale: 0.78,
            opacity: 0,
            duration: 0.91,
          },
          0.87,
        )
        .from(site.querySelector(".site-header"), { y: -18, opacity: 0, duration: 0.65 }, 1);

      return () => {
        window.clearTimeout(fallback);
        delete document.documentElement.dataset.intro;
        media.removeEventListener("change", onPreferenceChange);
        window.removeEventListener("keydown", onKeyDown);
      };
    },
    { scope: overlayRef },
  );

  return (
    <div ref={overlayRef} className="site-intro" aria-label="Website introduction">
      <div className="intro-center">
        <BrandMark />
        <div
          ref={progressRef}
          className="intro-percentage"
          role="progressbar"
          aria-label="Introduction progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        >
          <span ref={numberRef}>000</span>%
        </div>
      </div>
      <button className="intro-skip" type="button" onClick={onComplete}>
        Skip intro <ArrowRight size={16} aria-hidden="true" />
      </button>
      <div className="intro-progress-track" aria-hidden="true">
        <div className="intro-progress-fill" />
      </div>
    </div>
  );
}
