import { ProductDeck } from "../components/ProductDeck";
import { products } from "../data/marketing";

export function ProductSection() {
  if (!products.length) return null;

  return (
    <section id="products" data-nav-section="products" tabIndex={-1} className="product-section">
      <h2 className="sr-only">Our products</h2>
      <ProductDeck products={products} />
    </section>
  );
}
