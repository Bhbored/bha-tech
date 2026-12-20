import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { team } from "../data/marketing";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const statement = "Give the busywork to software.";

function MemberPortrait({ src }: { src?: string }) {
  const [ready, setReady] = useState(false);

  return (
    <div className="member-frame">
      {!ready && <span className="member-placeholder">Photo pending</span>}
      {src && (
        <img
          className="member-portrait"
          src={src}
          alt=""
          loading="lazy"
          onLoad={({ currentTarget }) => setReady(currentTarget.naturalWidth > 1)}
          onError={() => setReady(false)}
          style={{ visibility: ready ? "visible" : "hidden" }}
        />
      )}
    </div>
  );
}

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
        gsap.from(".member-initial", {
          yPercent: 35,
          rotation: -24,
          opacity: 0,
          duration: 0.9,
          stagger: 0.13,
          ease: "power3.out",
          scrollTrigger: { trigger: ".team", start: "top 95%", once: true },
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
              We connect your tools so your team only has to enter things once.
            </p>
          </div>
        </div>
        <ul className="team" aria-label="Meet the team">
          {team.map((member) => (
            <li key={member.name} className="member">
              <div className="member-art" aria-hidden="true">
                <MemberPortrait key={member.portrait} src={member.portrait} />
                <img
                  className="member-initial"
                  src={member.initialImage}
                  alt=""
                  width="320"
                  height="320"
                  loading="lazy"
                />
              </div>
              <div>
                <h3>{member.name}</h3>
                <p>{member.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
