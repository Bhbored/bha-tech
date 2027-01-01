import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Pause, Play } from "lucide-react";
import { useId, useRef } from "react";
import { useProductGallery } from "../hooks/useProductGallery";
import type { Product } from "../types/marketing";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function ProductDeck({ products }: { products: readonly Product[] }) {
  const count = products.length;
  const gallery = useProductGallery(count);
  const { root: deck, index, direction, select, playing, reduced } = gallery;
  const previousPanel = useRef<HTMLElement | null>(null);
  const detailsId = useId();
  const current = products[index];
  const first = Math.max(0, Math.min(index - 1, count - 3));
  const firstDot = Math.max(0, Math.min(index - 2, count - 5));

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".product-choice", {
          scrollTrigger: { trigger: deck.current, start: "top 88%", once: true },
          y: 24,
          duration: 0.7,
          stagger: { amount: 0.35 },
          ease: "power3.out",
        });
      });
      return () => media.revert();
    },
    { scope: deck, dependencies: [products], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      const previous = previousPanel.current;
      previousPanel.current = deck.current?.querySelector(".product-detail:not([inert])") ?? null;
      if (!current || reduced) return;
      // Only stacked layouts take inactive panels out of the grid.
      if (previous?.inert && getComputedStyle(previous).position === "absolute") {
        gsap.from(".product-stage", {
          height: previous.offsetHeight,
          duration: 0.45,
          ease: "power3.out",
          clearProps: "height",
        });
      }
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".product-detail:not([inert])", {
          xPercent: direction * 9,
          rotationY: direction * 12,
          opacity: 0,
          duration: 0.55,
        })
        .from(
          ".product-detail:not([inert]) > :not(ul), .product-detail:not([inert]) li",
          {
            x: direction * 22,
            opacity: 0,
            stagger: { amount: 0.24 },
            duration: 0.45,
          },
          0.07,
        );
    },
    { scope: deck, dependencies: [current, direction, reduced], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      if (!reduced && count > 3) {
        gsap.from(".product-choice", {
          yPercent: direction * 55,
          opacity: 0,
          duration: 0.42,
          ease: "power3.out",
        });
      }
    },
    { scope: deck, dependencies: [first, reduced], revertOnUpdate: true },
  );

  if (!current) return null;
  return (
    <div
      className="container-shell product-deck"
      ref={deck}
      role="region"
      aria-label="Product gallery"
      aria-roledescription="carousel"
      {...gallery.handlers}
    >
      <div className="product-navigation">
        <div className="product-choices">
          {products.slice(first, first + 3).map((product, offset) => (
            <div className="product-choice" key={product.id}>
              <h3>
                <button
                  type="button"
                  aria-pressed={product.id === current.id}
                  aria-controls={detailsId}
                  onClick={() => select(first + offset)}
                >
                  <span className="mono-label" aria-hidden="true">
                    {String(first + offset + 1).padStart(2, "0")}
                  </span>
                  {product.name}
                  <ArrowRight aria-hidden="true" />
                </button>
              </h3>
              <span className="product-status mono-label">
                {product.status === "available" ? "Live product" : "Concept"}
              </span>
            </div>
          ))}
        </div>
        {count > 1 && (
          <div className="gallery-controls">
            <span className="gallery-counter mono-label">
              {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <div className="gallery-dots">
              {products.slice(firstDot, firstDot + 5).map((product, offset) => (
                <button
                  type="button"
                  key={product.id}
                  aria-label={"Go to product " + (firstDot + offset + 1)}
                  title={product.name}
                  aria-current={product.id === current.id ? "true" : undefined}
                  onClick={() => select(firstDot + offset)}
                >
                  <span />
                </button>
              ))}
            </div>
            <div className="gallery-buttons">
              <button
                type="button"
                className="icon-button"
                aria-label="Previous product"
                onClick={() => select(index - 1)}
              >
                <ArrowLeft aria-hidden="true" />
              </button>
              {!reduced && (
                <button
                  type="button"
                  className="icon-button"
                  aria-label={gallery.paused ? "Play gallery" : "Pause gallery"}
                  onClick={gallery.toggle}
                >
                  {gallery.paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
                </button>
              )}
              <button
                type="button"
                className="icon-button"
                aria-label="Next product"
                onClick={() => select(index + 1)}
              >
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
      <div
        className="product-stage"
        id={detailsId}
        aria-live={playing ? "off" : "polite"}
        aria-atomic="true"
      >
        {products.map((product) => (
          <article className="product-detail" key={product.id} inert={product.id !== current.id}>
            <p className="section-kicker">{product.name}</p>
            <h4>{product.category}</h4>
            <p className="section-description">{product.description}</p>
            <ul className="product-features">
              {product.features.map((feature) => (
                <li key={feature}>
                  {/* The check stroke starts at x=3, including its rounded cap. */}
                  <Check aria-hidden="true" size={16} viewBox="3 0 24 24" />
                  {feature}
                </li>
              ))}
            </ul>
            {product.status === "available" && product.websiteUrl && (
              // The entrance animates the wrapper so the link owns its hover transform.
              <div>
                <a
                  className="button-primary"
                  href={product.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Explore {product.name} <ArrowUpRight size={19} aria-hidden="true" />
                </a>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
