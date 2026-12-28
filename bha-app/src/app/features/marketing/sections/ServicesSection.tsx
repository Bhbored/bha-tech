import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Plus } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { services } from "../data/marketing";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const contours = Array.from({ length: 64 }, (_, i) => {
  const angle = (i / 64) * 2 * Math.PI;
  return (
    <ellipse
      key={i}
      cx="72"
      cy="0"
      rx={47 + 13 * Math.sin(angle * 3)}
      ry="65"
      transform={`rotate(${(i * 360) / 64}) rotate(${(i * 180) / 64} 72 0)`}
    />
  );
});

export function ServicesSection() {
  const section = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".service-item", {
          y: 18,
          duration: 0.68,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: { trigger: ".services-list", start: "top 92%", once: true },
        });
        gsap.to(".services-coil", {
          rotation: 125,
          svgOrigin: "155 155",
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        });
      });
      return () => media.revert();
    },
    { scope: section },
  );

  return (
    <section
      id="services"
      ref={section}
      data-nav-section="services"
      tabIndex={-1}
      className="services-section section-space"
    >
      <div className="container-shell services-layout">
        <div className="services-heading">
          <p className="section-kicker">Services</p>
          <h2 className="display-heading">
            What we <br />
            build<span>.</span>
          </h2>
          <p className="services-intro section-description">
            From a first website to the system that runs your whole operation.
          </p>
          <svg className="services-graphic" viewBox="0 0 310 310" fill="none" aria-hidden="true">
            <g className="services-coil" transform="translate(155 155)">
              {contours}
            </g>
          </svg>
        </div>
        <div className="services-list">
          {services.map((service, index) => (
            <details
              key={service.id}
              className="service-item"
              name="services"
              open={index === 0}
              onToggle={({ currentTarget }) => {
                if (currentTarget.open) {
                  section.current?.style.setProperty("--coil-turn", index * 65 + "deg");
                }
              }}
            >
              <summary>
                <span className="mono-label">0{index + 1}</span>
                <h3>{service.title}</h3>
                <span className="service-icon">
                  <Plus size={20} aria-hidden="true" />
                </span>
              </summary>
              <div className="service-description">
                <p>{service.description}</p>
                <Link to="/#contact" state={{ inquiry: service.inquiry }} className="text-link">
                  Discuss your project <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
