import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ArrowRight } from "lucide-react";
import { useRef, type RefObject } from "react";
import { BrandLockup } from "@/app/shared/components/Logo";

gsap.registerPlugin(useGSAP, CustomEase);
const travelEase = CustomEase.create("intro-travel", "0.4,0,0.2,1");

type SiteIntroProps = {
  siteRef: RefObject<HTMLDivElement | null>;
  onComplete: () => void;
};

export function SiteIntro({ siteRef, onComplete }: SiteIntroProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mark = markRef.current;
    const veil = veilRef.current;
    const destination = siteRef.current?.querySelector(".site-header .brand-logo");
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!mark || !veil || !destination || media.matches) {
      onComplete();
      return;
    }

    const onPreferenceChange = () => {
      if (media.matches) onComplete();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onComplete();
    };
    document.documentElement.dataset.intro = "playing";
    media.addEventListener("change", onPreferenceChange);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onComplete);

    const fallback = window.setTimeout(onComplete, 3200);

    const from = mark.getBoundingClientRect();
    const to = destination.getBoundingClientRect();
    gsap.set(destination, { visibility: "hidden" });
    gsap.timeline({ onComplete })
      .to(mark, {
        x: to.left + to.width / 2 - from.left - from.width / 2,
        y: to.top + to.height / 2 - from.top - from.height / 2,
        scale: 1,
        duration: 0.988,
        ease: travelEase,
      }, 0.312)
      .to(veil, { opacity: 0, duration: 0.85, ease: "power1.inOut" }, 0.43);

    return () => {
      window.clearTimeout(fallback);
      delete document.documentElement.dataset.intro;
      media.removeEventListener("change", onPreferenceChange);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onComplete);
    };
  }, { scope: overlayRef });

  return (
    <div ref={overlayRef} className="site-intro" aria-label="Website introduction">
      <div ref={veilRef} className="intro-veil" aria-hidden="true" />
      <div ref={markRef} className="intro-center brand-logo" aria-hidden="true">
        <BrandLockup />
      </div>
      <button className="intro-skip" type="button" onClick={onComplete}>
        Skip intro <ArrowRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
