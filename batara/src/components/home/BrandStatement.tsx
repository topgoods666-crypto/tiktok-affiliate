import FadeInOnScroll from "@/components/animations/FadeInOnScroll";

export default function BrandStatement() {
  return (
    <section className="py-20 md:py-28 px-6 bg-navy-light/30">
      <div className="max-w-3xl mx-auto text-center">
        <FadeInOnScroll>
          <p className="text-gold/60 text-sm tracking-[0.3em] uppercase mb-6">
            Kenapa Pilih BATARA
          </p>
        </FadeInOnScroll>
        <FadeInOnScroll delay={0.2}>
          <h2 className="font-[family-name:var(--font-heading)] text-3xl md:text-5xl font-light text-ivory leading-snug mb-12">
            Kualitas Premium, Harga Terjangkau
          </h2>
        </FadeInOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          <FadeInOnScroll delay={0.3}>
            <div className="p-6">
              <div className="text-gold text-3xl mb-3">✓</div>
              <h3 className="text-ivory font-medium mb-2">100% Original</h3>
              <p className="text-ivory/50 text-sm">Garansi keaslian produk dengan kualitas bahan terbaik</p>
            </div>
          </FadeInOnScroll>
          <FadeInOnScroll delay={0.4}>
            <div className="p-6">
              <div className="text-gold text-3xl mb-3">✓</div>
              <h3 className="text-ivory font-medium mb-2">Gratis Ongkir</h3>
              <p className="text-ivory/50 text-sm">Pengiriman gratis untuk area Jabodetabek</p>
            </div>
          </FadeInOnScroll>
          <FadeInOnScroll delay={0.5}>
            <div className="p-6">
              <div className="text-gold text-3xl mb-3">✓</div>
              <h3 className="text-ivory font-medium mb-2">COD Tersedia</h3>
              <p className="text-ivory/50 text-sm">Bayar di tempat untuk kenyamanan Anda</p>
            </div>
          </FadeInOnScroll>
        </div>
      </div>
    </section>
  );
}
