import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { founders } from "../data/marketing";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const statement = "You work directly with the people who write the code.";

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".about-statement span", {
          opacity: 0.36,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: ".about-statement",
            start: "top 90%",
            end: "bottom 65%",
            scrub: 0.45,
          },
        });
        gsap.from(".founder img", {
          yPercent: 35,
          rotation: -24,
          opacity: 0,
          duration: 0.9,
          stagger: 0.13,
          ease: "power3.out",
          scrollTrigger: { trigger: ".founders", start: "top 95%", once: true },
        });
      });
      return () => media.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      data-nav-section="about"
      tabIndex={-1}
      className="about-section section-space"
    >
      <div className="container-shell">
        <div className="about-intro">
          <p className="section-kicker">About BHA Tech</p>
          <div>
            <h2 className="about-statement display-heading">
              {statement.split(" ").map((word, index) => (
                <span key={index}>{word} </span>
              ))}
            </h2>
            <p className="section-description">
              We’re three co-founders based in Lebanon. We sit down with your team to understand how
              the business runs, then build the tools you need and stay involved after launch.
            </p>
          </div>
        </div>
        <ul className="founders" aria-label="Meet the founders">
          {founders.map((founder) => (
            <li key={founder.name} className="founder">
              <img src={founder.image} alt="" width="320" height="320" loading="lazy" />
              <div>
                <h3>{founder.name}</h3>
                <p>{founder.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
