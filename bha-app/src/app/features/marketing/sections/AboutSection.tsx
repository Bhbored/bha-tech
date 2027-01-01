import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const principles = [
  {
    title: "Built around you.",
    description: "Software shaped by how you already work.",
  },
  {
    title: "Clear communication.",
    description: "You always know what we're building and what comes next.",
  },
  {
    title: "Quality that lasts.",
    description: "Reliable, secure and easy to use, with room to grow.",
  },
  {
    title: "Beyond the launch.",
    description: "We stay around to maintain it and make it better.",
  },
] as const;

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".about-ribbon", {
          xPercent: 18,
          rotate: -15,
          ease: "none",
          scrollTrigger: { trigger: sectionRef.current, start: "top bottom", end: "bottom top", scrub: 0.5 },
        });
        gsap.from(".about-statement span", {
          yPercent: 35,
          duration: 0.8,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: ".about-statement", start: "top 85%", once: true },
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
      aria-labelledby="about-title"
    >
      <div className="container-shell">
        <svg className="about-ribbon" viewBox="0 0 480 360" fill="none" aria-hidden="true">
          {Array.from({ length: 36 }, (_, index) => (
            <rect
              key={index}
              x={index * 6}
              y="64"
              width="218"
              height="218"
              rx="50"
              stroke="currentColor"
              strokeWidth="2"
              transform={`rotate(${index * 3} ${109 + index * 6} 173)`}
            />
          ))}
        </svg>
        <p className="section-kicker">About us</p>
        <h2 id="about-title" className="about-statement">
          <span>Your ideas.</span> <span>Our engineering.</span>
        </h2>
        <div className="about-body">
          <div className="about-lead">
            <p>
              We&apos;re a small software team in Lebanon, building for businesses and founders.
            </p>
            <Link to="/#team" className="text-link">
              Meet the team <ArrowDown size={17} aria-hidden="true" />
            </Link>
          </div>
          <ul className="about-principles" role="list">
            {principles.map(({ title, description }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
