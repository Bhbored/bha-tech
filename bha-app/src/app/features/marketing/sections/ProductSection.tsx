import { ProductDeck } from "../components/ProductDeck";
import { products } from "../data/products";

export function ProductSection() {
  if (!products.length) return null;

  return (
    <section
      id="products"
      data-nav-section="products"
      tabIndex={-1}
      className="product-section section-space"
    >
      <h2 className="container-shell display-heading">
        Our products<span>.</span>
      </h2>
      <ProductDeck products={products} />
    </section>
  );
}
