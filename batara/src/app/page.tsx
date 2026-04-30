import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/home/HeroSection";
import BrandStatement from "@/components/home/BrandStatement";
import FeaturedGrid from "@/components/home/FeaturedGrid";
import { getFeaturedProducts } from "@/lib/products";

export default async function HomePage() {
  const featured = await getFeaturedProducts();

  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <BrandStatement />
        <FeaturedGrid products={featured} />
      </main>
      <Footer />
    </>
  );
}
