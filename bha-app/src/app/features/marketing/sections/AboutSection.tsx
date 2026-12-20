import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { TeamCarousel } from "../components/TeamCarousel";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const statement = "Your ideas. Our engineering.";
const benefits = [
  {
    title: "Built around you.",
    description: "Your business is unique. Your software should reflect your needs, priorities and the way you work.",
  },
  {
    title: "Clear communication.",
    description: "Understand what we are building, why it matters and where your project stands throughout development.",
  },
  {
    title: "Quality that lasts.",
    description: "We focus on reliable, secure and easy-to-use software that can evolve with your business.",
  },
  {
    title: "Beyond the launch.",
    description: "We help you maintain and improve your software as your business grows, with support tailored to your needs.",
  },
] as const;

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
      <div className="container-shell about-editorial">
        <div className="about-group about-intro">
          <p className="section-kicker">About BHA Tech</p>
          <div className="about-group-content">
            <h2 id="about-title" className="about-statement display-heading">
              {statement.split(" ").map((word, index) => (
                <span key={index}>{word} </span>
              ))}
            </h2>
            <p className="section-description">
              We are a team of software developers based in Lebanon, working with businesses and
              founders to turn their ideas, challenges and requirements into reliable digital solutions.
            </p>
          </div>
        </div>
        <div className="about-group">
          <p className="section-kicker">Our mission</p>
          <div className="about-group-content">
            <h3>Making software work for you.</h3>
            <p className="section-description">
              Our mission is to make software a practical advantage for businesses. Whether you are
              improving an existing operation or bringing a new idea to market, we focus on building
              solutions that make your work easier and help your business move forward.
            </p>
          </div>
        </div>
        <div className="about-group">
          <p className="section-kicker">Why BHA Tech</p>
          <div className="about-group-content">
            <h3>A partner, not just a provider.</h3>
            <ul className="about-benefits">
              {benefits.map(({ title, description }) => (
                <li key={title}>
                  <h4>{title}</h4>
                  <p>{description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="about-group">
          <p className="section-kicker">Our team</p>
          <div className="about-group-content">
            <h3>The people behind BHA.</h3>
            <p className="section-description">
              Meet the team behind our products, projects and engineering decisions.
            </p>
            <TeamCarousel />
          </div>
        </div>
      </div>
    </section>
  );
}
