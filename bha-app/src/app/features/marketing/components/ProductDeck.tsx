import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Check } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../types/marketing";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ProductDeck({ products }: { products: readonly Product[] }) {
  const deck = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        for (const panel of deck.current?.querySelectorAll(".product-panel-product") ?? []) {
          gsap.fromTo(
            panel.querySelector("img"),
            { rotation: -16, yPercent: 10 },
            {
              rotation: 12,
              yPercent: -8,
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.65,
              },
            },
          );
          gsap.from(panel.querySelectorAll(".product-capability"), {
            x: 15,
            duration: 0.55,
            stagger: 0.055,
            ease: "power3.out",
            scrollTrigger: { trigger: panel.querySelector("ul"), start: "top 90%", once: true },
          });
        }
      });
      return () => media.revert();
    },
    { scope: deck, dependencies: [products], revertOnUpdate: true },
  );

  return (
    <div ref={deck} className="product-deck">
      {products.map((product) => (
        <article key={product.id} className="product-panel product-panel-product">
          <div className="container-shell product-content">
            <div className="product-illustration" aria-hidden="true">
              <img src={product.illustration} width="1200" height="1200" alt="" loading="lazy" />
            </div>
            <div className="product-panel-copy">
              <p className="section-kicker">
                {product.status === "available" ? "Our product" : "In development"}
              </p>
              <h3>
                {product.name}
                <span>.</span>
              </h3>
              <p className="product-category">{product.category}</p>
              <p className="section-description">{product.description}</p>
              <ul className="product-features">
                {product.features.map((feature) => (
                  <li className="product-capability" key={feature}>
                    <Check aria-hidden="true" size={16} /> {feature}
                  </li>
                ))}
              </ul>
              {product.websiteUrl ? (
                <a
                  className="button-primary"
                  href={product.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Explore {product.name} <ArrowUpRight size={19} aria-hidden="true" />
                </a>
              ) : (
                <Link to="/#contact" className="button-primary">
                  Ask about {product.name} <ArrowUpRight size={19} aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </article>
      ))}
      <Link
        to="/#contact"
        className="product-panel product-panel-invite"
        aria-label="Start a project"
      >
        <span className="container-shell">
          <span>Have a product in mind?</span>
          <span className="product-link">
            Start a project <ArrowUpRight size={22} aria-hidden="true" />
          </span>
        </span>
      </Link>
    </div>
  );
}
