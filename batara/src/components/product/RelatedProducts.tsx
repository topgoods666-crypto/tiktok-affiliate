import { Product } from "@/types/product";
import ProductCard from "@/components/catalog/ProductCard";
import FadeInOnScroll from "@/components/animations/FadeInOnScroll";

interface RelatedProductsProps {
  products: Product[];
}

export default function RelatedProducts({ products }: RelatedProductsProps) {
  return (
    <section className="mt-24 pt-16 border-t border-white/10">
      <FadeInOnScroll>
        <div className="text-center mb-12">
          <p className="text-gold/60 text-sm tracking-[0.3em] uppercase mb-4">
            You May Also Like
          </p>
          <h2 className="font-[family-name:var(--font-heading)] text-2xl md:text-3xl font-light text-ivory">
            Related Pieces
          </h2>
        </div>
      </FadeInOnScroll>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
        {products.map((product, i) => (
          <FadeInOnScroll key={product.id} delay={i * 0.1}>
            <ProductCard product={product} />
          </FadeInOnScroll>
        ))}
      </div>
    </section>
  );
}
