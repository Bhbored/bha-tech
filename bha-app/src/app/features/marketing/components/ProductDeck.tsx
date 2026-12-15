import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import type { Product } from "../types/marketing";

gsap.registerPlugin(useGSAP);

const STATUS_LABEL: Record<Product["status"], string> = {
  available: "Available",
  "in-development": "In development",
};

type ProductDeckProps = {
  products: readonly Product[];
};

export function ProductDeck({ products }: ProductDeckProps) {
  const deckRef = useRef<HTMLDivElement>(null);
  const featuredId =
    products.find((product) => product.status === "available")?.id ??
    products[0]?.id;

  useGSAP(
    (_context, contextSafe) => {
      const deck = deckRef.current;
      if (!deck || !contextSafe) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const panels = gsap.utils.toArray<HTMLElement>(".product-panel");
        const timeline = gsap.timeline({ paused: true });
        timeline.from(panels, {
          autoAlpha: 0,
          y: 36,
          duration: 0.75,
          stagger: 0.12,
          ease: "power3.out",
        });

        const play = () => {
          timeline.play();
          observer.disconnect();
        };
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) play();
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
        );
        observer.observe(deck);
        const rect = deck.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
          play();
        }

        const onEnter = contextSafe((event: Event) => {
          const panel = event.currentTarget as HTMLElement;
          gsap.to(panel, {
            y: -6,
            duration: 0.35,
            ease: "power2.out",
            overwrite: "auto",
          });
          gsap.to(panel.querySelectorAll(".product-orbit"), {
            rotation: "+=10",
            duration: 0.7,
            ease: "power2.out",
            overwrite: "auto",
            stagger: 0.04,
          });
        });
        const onLeave = contextSafe((event: Event) => {
          const panel = event.currentTarget as HTMLElement;
          gsap.to(panel, {
            y: 0,
            duration: 0.3,
            ease: "power2.out",
            overwrite: "auto",
          });
        });

        for (const panel of panels) {
          panel.addEventListener("pointerenter", onEnter);
          panel.addEventListener("pointerleave", onLeave);
          panel.addEventListener("focusin", onEnter);
          panel.addEventListener("focusout", onLeave);
        }

        return () => {
          observer.disconnect();
          for (const panel of panels) {
            panel.removeEventListener("pointerenter", onEnter);
            panel.removeEventListener("pointerleave", onLeave);
            panel.removeEventListener("focusin", onEnter);
            panel.removeEventListener("focusout", onLeave);
          }
        };
      });

      return () => media.revert();
    },
    { scope: deckRef, dependencies: [products] },
  );

  if (products.length === 0) return null;

  return (
    <div
      ref={deckRef}
      className="product-deck"
      aria-label="Products made by BHA Tech"
    >
      {products.map((product, index) => (
        <ProductPanel
          key={product.id}
          product={product}
          index={index}
          featured={product.id === featuredId}
        />
      ))}
      <Link
        to="/#contact"
        className="product-panel product-panel-invite"
        aria-label="Start a project"
      >
        <span className="product-orbits" aria-hidden="true">
          <span className="product-orbit product-orbit-one" />
          <span className="product-orbit product-orbit-two" />
        </span>
        <p className="mono-label">Next in the index</p>
        <h3>
          The next one
          <br />
          is <em>yours.</em>
        </h3>
        <p>Bring the operation. We’ll shape the software around it.</p>
        <span className="product-link">
          Start a project
          <ArrowUpRight size={19} aria-hidden="true" />
        </span>
      </Link>
    </div>
  );
}

type ProductPanelProps = {
  product: Product;
  index: number;
  featured: boolean;
};

function ProductPanel({ product, index, featured }: ProductPanelProps) {
  const number = String(index + 1).padStart(2, "0");
  const featureCount = String(product.features.length).padStart(2, "0");

  return (
    <article
      className={`product-panel product-panel-product${featured ? " is-featured" : ""}`}
    >
      <span className="product-orbits" aria-hidden="true">
        <span className="product-orbit product-orbit-one" />
        <span className="product-orbit product-orbit-two" />
        <span className="product-orbit product-orbit-three" />
      </span>
      <header className="product-panel-head">
        <span className="mono-label">
          {number} / {product.category}
        </span>
        <span className="product-status mono-label">
          {STATUS_LABEL[product.status]}
        </span>
      </header>
      <div className="product-panel-body">
        <div className="product-panel-copy">
          <h3>
            {product.name}
            <span className="product-period">.</span>
          </h3>
          <p className="product-tagline">
            <em>{product.tagline}</em>
          </p>
          <p className="product-description">{product.description}</p>
          {product.websiteUrl ? (
            <a
              className="product-link"
              href={product.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Explore {product.name}
              <ArrowUpRight size={19} aria-hidden="true" />
            </a>
          ) : (
            <Link to="/#contact" className="product-link">
              Ask about {product.name}
              <ArrowUpRight size={19} aria-hidden="true" />
            </Link>
          )}
        </div>
        <div className="product-modules">
          <p className="mono-label">Connected modules / 01—{featureCount}</p>
          <ul>
            {product.features.map((feature, featureIndex) => (
              <li className="product-capability" key={feature}>
                <span className="mono-label">
                  {String(featureIndex + 1).padStart(2, "0")}
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
