import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProductGrid from "@/components/catalog/ProductGrid";
import FadeInOnScroll from "@/components/animations/FadeInOnScroll";
import { getActiveProducts, getCategories } from "@/lib/products";

export const metadata = {
  title: "Catalog | BATARA",
  description: "Explore the full BATARA collection of luxury Indonesian menswear.",
};

export default async function CatalogPage() {
  const products = await getActiveProducts();
  const categories = await getCategories();

  return (
    <>
      <Navbar />
      <main className="pt-28 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <FadeInOnScroll>
            <div className="text-center mb-16">
              <p className="text-gold/60 text-sm tracking-[0.3em] uppercase mb-4">
                Full Collection
              </p>
              <h1 className="font-[family-name:var(--font-heading)] text-4xl md:text-5xl font-light text-ivory">
                Catalog
              </h1>
            </div>
          </FadeInOnScroll>

          <ProductGrid products={products} categories={categories} />
        </div>
      </main>
      <Footer />
    </>
  );
}
