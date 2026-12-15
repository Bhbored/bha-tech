import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRef } from "react";
import { ProductDeck } from "../components/ProductDeck";
import { products } from "../data/marketing";

gsap.registerPlugin(useGSAP);

export function ProductSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline({ paused: true });
        timeline.from(".product-intro > *", {
          autoAlpha: 0,
          y: 28,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
        });

        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              timeline.play();
              observer.disconnect();
            }
          },
          { rootMargin: "0px 0px -10% 0px" },
        );
        observer.observe(section);
        return () => observer.disconnect();
      });

      return () => media.revert();
    },
    { scope: sectionRef },
  );

  if (products.length === 0) return null;

  const liveCount = products.filter((product) => product.status === "available")
    .length;
  const buildingCount = products.length - liveCount;
  const indexNote =
    buildingCount > 0
      ? `${String(liveCount).padStart(2, "0")} live / ${String(buildingCount).padStart(2, "0")} in progress`
      : `${String(products.length).padStart(2, "0")} ${products.length === 1 ? "product" : "products"} in the field`;

  return (
    <section
      ref={sectionRef}
      id="products"
      data-nav-section="products"
      className="product-section section-space"
    >
      <div className="container-shell">
        <div className="section-index">
          <span>02 / Made by BHA</span>
          <span>{indexNote}</span>
        </div>

        <div className="product-intro">
          <h2>
            Software
            <br />
            we <em>ship.</em>
          </h2>
          <p>
            Live products in the field, and room beside them for the next
            system we put into the world.
          </p>
        </div>

        <ProductDeck products={products} />
      </div>
    </section>
  );
}
