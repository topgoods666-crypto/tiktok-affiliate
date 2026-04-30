import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FadeInOnScroll from "@/components/animations/FadeInOnScroll";

export const metadata = {
  title: "About | BATARA",
  description: "The story behind BATARA — luxury Indonesian menswear rooted in heritage.",
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="pt-28 pb-20">
        <section className="px-6 py-20">
          <div className="max-w-4xl mx-auto">
            <FadeInOnScroll>
              <p className="text-gold/60 text-sm tracking-[0.3em] uppercase mb-4 text-center">
                Our Story
              </p>
              <h1 className="font-[family-name:var(--font-heading)] text-4xl md:text-6xl font-light text-ivory text-center leading-tight">
                The Art of Indonesian Menswear
              </h1>
            </FadeInOnScroll>
          </div>
        </section>

        <section className="px-6 py-16">
          <div className="max-w-3xl mx-auto space-y-8">
            <FadeInOnScroll>
              <h2 className="font-[family-name:var(--font-heading)] text-2xl md:text-3xl text-gold font-light">
                Heritage
              </h2>
              <p className="text-ivory/60 leading-relaxed mt-4">
                Born from the rich tapestry of Indonesian textile traditions, BATARA
                represents a new chapter in menswear. Our name, derived from the Old
                Javanese &ldquo;Bhattara&rdquo; meaning divine and noble, reflects our
                commitment to elevating the art of dressing into something sacred.
              </p>
            </FadeInOnScroll>

            <FadeInOnScroll>
              <h2 className="font-[family-name:var(--font-heading)] text-2xl md:text-3xl text-gold font-light mt-16">
                Craftsmanship
              </h2>
              <p className="text-ivory/60 leading-relaxed mt-4">
                Each BATARA piece begins its journey in the hands of master artisans
                across the Indonesian archipelago. From the batik workshops of Solo to
                the tenun looms of Flores, we collaborate with craftspeople who have
                inherited techniques spanning centuries. Their expertise is woven into
                every thread.
              </p>
            </FadeInOnScroll>

            <FadeInOnScroll>
              <h2 className="font-[family-name:var(--font-heading)] text-2xl md:text-3xl text-gold font-light mt-16">
                Vision
              </h2>
              <p className="text-ivory/60 leading-relaxed mt-4">
                We envision a world where Indonesian menswear stands alongside the
                great fashion houses of the world — not by imitating them, but by
                offering something they cannot: the depth of a culture that has been
                weaving stories into fabric for over a thousand years. BATARA is where
                that story continues.
              </p>
            </FadeInOnScroll>

            <FadeInOnScroll>
              <h2 className="font-[family-name:var(--font-heading)] text-2xl md:text-3xl text-gold font-light mt-16">
                Materials
              </h2>
              <p className="text-ivory/60 leading-relaxed mt-4">
                We source only the finest natural fibers — hand-spun cotton from
                Sulawesi, wild silk from Kalimantan, and premium linen blends that
                breathe in the tropical climate. Every material is chosen for its
                texture, durability, and the way it ages gracefully with wear.
              </p>
            </FadeInOnScroll>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
