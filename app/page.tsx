import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import MainLayout from "@/app/layout-main";
import ProductCard from "@/components/product/ProductCard";
import { ArrowRight, Layers, ShoppingBag, Home, ChevronDown } from "lucide-react";

export default async function HomePage() {
  const supabase = await createClient();

  const { data: featuredProducts } = await supabase
    .from("products")
    .select("*, categories(name, slug)")
    .eq("is_featured", true)
    .eq("is_active", true)
    .limit(6);

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true);

  const categoryIcons: Record<string, React.ReactNode> = {
    plywood: <Layers size={28} />,
    kirana: <ShoppingBag size={28} />,
    "real-estate": <Home size={28} />,
  };

  const categoryImages: Record<string, string> = {
    plywood: "https://images.unsplash.com/photo-1541123437800-1bb1317badc2?w=800&q=80",
    kirana: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80",
    "real-estate": "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
  };

  return (
    <MainLayout>
      {/* ── HERO SECTION ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">

        {/* Full-bleed luxury background image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1800&q=90"
            alt="Luxury interior design"
            className="w-full h-full object-cover object-center"
          />
          {/* Dark overlay with gold tint */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/80" />
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `radial-gradient(ellipse at 20% 50%, rgba(212, 175, 55, 0.2) 0%, transparent 60%)`
            }}
          />
        </div>

        {/* Subtle grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px),
                             linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px)`,
            backgroundSize: "80px 80px"
          }}
        />

        {/* Hero Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <div className="animate-in" style={{ animationDelay: "0.1s", opacity: 0 }}>
            <p className="section-label mb-8 text-gold-400/80">Est. 2024 — Premium Commerce</p>
          </div>

          <div className="animate-in" style={{ animationDelay: "0.2s", opacity: 0 }}>
            <h1 className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-light tracking-tight text-white">
              <span className="gold-text">Luxury</span>
              <br />
              <span className="text-white/90 italic">Redefined</span>
            </h1>
          </div>

          <div className="animate-in" style={{ animationDelay: "0.4s", opacity: 0 }}>
            <p className="text-white/70 text-lg sm:text-xl mt-8 max-w-2xl mx-auto font-light leading-relaxed">
              From premium plywood to daily essentials and exclusive real estate —
              curated excellence in every category.
            </p>
          </div>

          <div className="animate-in flex flex-col sm:flex-row gap-4 justify-center mt-12"
            style={{ animationDelay: "0.6s", opacity: 0 }}>
            <Link href="/category/plywood" className="luxury-btn inline-flex items-center gap-3">
              Explore Collections <ArrowRight size={14} />
            </Link>
            <Link href="#categories" className="luxury-btn-outline inline-flex items-center gap-3 bg-white/5">
              View Categories
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-24 max-w-lg mx-auto animate-in"
            style={{ animationDelay: "0.8s", opacity: 0 }}>
            {[
              { value: "500+", label: "Products" },
              { value: "3", label: "Categories" },
              { value: "100%", label: "Quality" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-3xl gold-text font-semibold">{stat.value}</p>
                <p className="text-xs text-white/50 tracking-widest mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce z-10">
          <span className="text-xs text-white/40 tracking-widest">SCROLL</span>
          <ChevronDown size={16} className="text-gold-500" />
        </div>
      </section>

      {/* ── CATEGORIES SECTION ── */}
      <section id="categories" className="py-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <p className="section-label mb-4">Our Collections</p>
          <h2 className="display-heading text-5xl sm:text-6xl">
            Shop by <span className="gold-text italic">Category</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(categories || []).map((cat, i) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group relative h-96 overflow-hidden luxury-card"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              {/* Category image */}
              <div className="absolute inset-0">
                <img
                  src={cat.image_url || categoryImages[cat.slug] || "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80"}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-500" />

              <div className="absolute inset-0 p-8 flex flex-col justify-between">
                <div className="text-gold-400 opacity-70 group-hover:opacity-100 transition-opacity">
                  {categoryIcons[cat.slug]}
                </div>
                <div>
                  <h3 className="font-display text-4xl text-white font-light">{cat.name}</h3>
                  <p className="text-white/60 text-sm mt-2 line-clamp-2">{cat.description}</p>
                  <div className="mt-5 flex items-center gap-2 text-gold-400 text-xs tracking-widest font-medium">
                    EXPLORE{" "}
                    <ArrowRight
                      size={12}
                      className="transform group-hover:translate-x-2 transition-transform duration-300"
                    />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ── */}
      {featuredProducts && featuredProducts.length > 0 && (
        <section className="py-24 bg-zinc-950/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-16">
              <div>
                <p className="section-label mb-4">Handpicked for You</p>
                <h2 className="display-heading text-4xl sm:text-5xl">
                  Featured <span className="gold-text italic">Products</span>
                </h2>
              </div>
              <Link
                href="/search"
                className="luxury-btn-outline hidden sm:inline-flex items-center gap-2"
              >
                View All <ArrowRight size={12} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categorySlug={product.categories?.slug}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── LUXURY BANNER ── */}
      <section className="relative py-40 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1600&q=80"
            alt="Premium craftsmanship"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/70" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 text-center z-10">
          <p className="section-label mb-6 text-gold-400/80">Our Promise</p>
          <h2 className="font-display text-5xl sm:text-6xl font-light text-white leading-tight">
            Quality that speaks
            <br />
            <span className="gold-text italic">for itself</span>
          </h2>
          <p className="text-white/60 text-lg mt-8 leading-relaxed max-w-xl mx-auto">
            We curate only the finest products across our categories, ensuring every
            purchase reflects the standard our customers deserve.
          </p>
          <Link href="/category/plywood" className="luxury-btn mt-10 inline-flex items-center gap-3">
            Start Shopping <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* ── WHY LUXURIA ── */}
      <section className="py-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <p className="section-label mb-4">Why Choose Us</p>
          <h2 className="display-heading text-4xl sm:text-5xl">
            The Art of <span className="gold-text italic">Premium Commerce</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { title: "Premium Quality", desc: "ISI-certified materials and vetted products only", icon: "⬡", img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80" },
            { title: "Fast Delivery", desc: "Swift and secure delivery to your doorstep", icon: "◈", img: "https://images.unsplash.com/photo-1530569673472-307dc017a82d?w=400&q=80" },
            { title: "Expert Support", desc: "Our team is always available to assist you", icon: "◎", img: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=400&q=80" },
            { title: "Cash on Delivery", desc: "Pay securely when your order arrives", icon: "◇", img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&q=80" },
          ].map((feature) => (
            <div key={feature.title} className="luxury-card p-6 group hover:border-gold-500/40 transition-all duration-500">
              <div className="relative h-32 overflow-hidden mb-5 -mx-6 -mt-6">
                <img src={feature.img} alt={feature.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-black/50" />
                <span className="absolute top-4 left-6 text-3xl text-gold-400">{feature.icon}</span>
              </div>
              <h4 className="font-display text-xl mb-2 group-hover:text-gold-400 transition-colors">{feature.title}</h4>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </MainLayout>
  );
}
