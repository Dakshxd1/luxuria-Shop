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

  const categoryGradients: Record<string, string> = {
    plywood: "from-amber-950/80 to-black",
    kirana: "from-emerald-950/80 to-black",
    "real-estate": "from-blue-950/80 to-black",
  };

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 noise">
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-950 via-black to-zinc-900" />
          <div className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `radial-gradient(ellipse at 20% 50%, rgba(212, 175, 55, 0.15) 0%, transparent 60%),
                               radial-gradient(ellipse at 80% 20%, rgba(212, 175, 55, 0.08) 0%, transparent 50%)`
            }}
          />
          {/* Grid lines */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px),
                               linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)`,
              backgroundSize: "80px 80px"
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-in" style={{ animationDelay: "0.1s", opacity: 0 }}>
            <p className="section-label mb-8">Est. 2024 — Premium Commerce</p>
          </div>

          <div className="animate-in" style={{ animationDelay: "0.2s", opacity: 0 }}>
            <h1 className="font-display text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-light tracking-tight">
              <span className="gold-text">Luxury</span>
              <br />
              <span className="text-foreground">Redefined</span>
            </h1>
          </div>

          <div className="animate-in" style={{ animationDelay: "0.4s", opacity: 0 }}>
            <p className="text-muted-foreground text-lg sm:text-xl mt-8 max-w-2xl mx-auto font-light leading-relaxed">
              From premium plywood to daily essentials and exclusive real estate — 
              curated excellence in every category.
            </p>
          </div>

          <div className="animate-in flex flex-col sm:flex-row gap-4 justify-center mt-12" style={{ animationDelay: "0.6s", opacity: 0 }}>
            <Link href="/category/plywood" className="luxury-btn inline-flex items-center gap-3">
              Explore Collections <ArrowRight size={14} />
            </Link>
            <Link href="#categories" className="luxury-btn-outline inline-flex items-center gap-3">
              View Categories
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-24 max-w-lg mx-auto animate-in" style={{ animationDelay: "0.8s", opacity: 0 }}>
            {[
              { value: "500+", label: "Products" },
              { value: "3", label: "Categories" },
              { value: "100%", label: "Quality" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-3xl gold-text font-semibold">{stat.value}</p>
                <p className="text-xs text-muted-foreground tracking-widest mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-xs text-muted-foreground tracking-widest">SCROLL</span>
          <ChevronDown size={16} className="text-gold-500" />
        </div>
      </section>

      {/* Categories Section */}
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
              className="group relative h-80 overflow-hidden luxury-card"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              {cat.image_url ? (
                <div className="absolute inset-0">
                  <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                </div>
              ) : (
                <div className={`absolute inset-0 bg-gradient-to-br ${categoryGradients[cat.slug] || "from-zinc-900 to-black"}`} />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

              <div className="absolute inset-0 p-8 flex flex-col justify-between">
                <div className="text-gold-400 opacity-60 group-hover:opacity-100 transition-opacity">
                  {categoryIcons[cat.slug]}
                </div>
                <div>
                  <h3 className="font-display text-3xl text-white font-light">{cat.name}</h3>
                  <p className="text-muted-foreground text-sm mt-2 line-clamp-2">{cat.description}</p>
                  <div className="mt-4 flex items-center gap-2 text-gold-400 text-xs tracking-widest">
                    EXPLORE <ArrowRight size={12} className="transform group-hover:translate-x-2 transition-transform" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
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
              <Link href="/search" className="luxury-btn-outline hidden sm:inline-flex items-center gap-2">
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

      {/* Premium Promise Section */}
      <section className="py-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <p className="section-label mb-6">Why Choose Luxuria</p>
            <h2 className="display-heading text-5xl font-light">
              The Art of
              <br />
              <span className="gold-text italic">Premium Commerce</span>
            </h2>
            <p className="text-muted-foreground text-lg mt-8 leading-relaxed">
              We curate only the finest products across our categories, ensuring every 
              purchase reflects the quality standard our discerning customers deserve.
            </p>
            <Link href="/category/plywood" className="luxury-btn mt-8 inline-flex items-center gap-3">
              Start Shopping <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { title: "Premium Quality", desc: "Only the finest materials make the cut", icon: "⬡" },
              { title: "Fast Delivery", desc: "Swift and secure delivery to your door", icon: "◈" },
              { title: "Expert Support", desc: "Our team is always here to help", icon: "◎" },
              { title: "Cash on Delivery", desc: "Pay when you receive your order", icon: "◇" },
            ].map((feature) => (
              <div key={feature.title} className="luxury-card p-6">
                <span className="text-3xl text-gold-500">{feature.icon}</span>
                <h4 className="font-display text-lg mt-4 mb-2">{feature.title}</h4>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
