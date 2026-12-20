import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";
import { ContactForm } from "../components/ContactForm";

gsap.registerPlugin(useGSAP);

export function ContactSection() {
  const section = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        const flight = section.current?.querySelector(".contact-flight");
        if (!flight) return;
        const animation = gsap.from(".contact-flight img", {
          paused: true,
          rotation: -28,
          xPercent: -68,
          yPercent: 32,
          opacity: 0,
          duration: 1.15,
          ease: "power3.out",
        });
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.intersectionRatio < 0.5) return;
            animation.play();
            observer.disconnect();
          },
          { threshold: 0.5 },
        );
        observer.observe(flight);
        return () => observer.disconnect();
      });
      return () => media.revert();
    },
    { scope: section },
  );

  return (
    <section
      ref={section}
      id="contact"
      data-nav-section="contact"
      tabIndex={-1}
      className="contact-section section-space"
    >
      <div className="container-shell contact-layout">
        <div className="contact-intro">
          <p className="section-kicker">Contact us</p>
          <h2 className="display-heading">
            Let’s build <span>together.</span>
          </h2>
          <p className="section-description">
            Tell us which task takes too much time and how your team handles it today. We can help
            you choose a practical first step.
          </p>
          <div className="contact-flight" aria-hidden="true">
            <svg viewBox="0 0 420 230" fill="none">
              <path
                d="M-15 161C32 242 178 210 166 152C152 86 59 174 140 180C191 184 218 146 243 122"
                stroke="currentColor"
                strokeDasharray="6 7"
              />
            </svg>
            <img src="/studio/plane.webp" width="820" height="820" alt="" loading="lazy" />
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
