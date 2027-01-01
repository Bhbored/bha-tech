import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { ProcessArt } from "../components/ProcessArt";
import { processSteps } from "../data/marketing";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ProcessSection() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const steps = root.current?.querySelectorAll("li");
        if (!steps) return;

        steps.forEach((step) => {
          const sequence = gsap.timeline({
            scrollTrigger: { trigger: step, start: "top 85%", once: true },
            defaults: { ease: "power3.out" },
          });
          sequence
            .from(step.querySelector(".process-line"), { scaleX: 0, duration: 0.75 }, 0)
            .from(step.querySelectorAll(".process-model > *"), {
              y: 35, opacity: 0, duration: 0.72, stagger: { amount: 0.38 },
            }, 0.05)
            .from(
              step.querySelectorAll("h3, p"),
              {
                opacity: 0,
                y: 15,
                duration: 0.55,
                stagger: 0.06,
              },
              0.15,
            );
        });
      });
      return () => media.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="process"
      data-nav-section="process"
      tabIndex={-1}
      className="process-section section-space"
    >
      <div className="container-shell">
        <p className="section-kicker">Our process</p>
        <h2 className="display-heading">
          How we work<span>.</span>
        </h2>
        <ol className="process-track">
          {processSteps.map((step, index) => (
            <li key={step.title}>
              <div className="process-number mono-label">
                <span>0{index + 1}</span>
                <span className="process-line" />
              </div>
              <ProcessArt stage={step.title} />
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
