import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import MainLayout from "@/app/layout-main";
import ProductCard from "@/components/product/ProductCard";
import { Filter, SlidersHorizontal } from "lucide-react";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    sort?: string;
    min?: string;
    max?: string;
    search?: string;
  }>;
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const { sort, min, max, search } = await searchParams;
  const supabase = await createClient();

  const { data: category } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!category) notFound();

  let query = supabase
    .from("products")
    .select("*, categories(name, slug)")
    .eq("category_id", category.id)
    .eq("is_active", true);

  if (search) query = query.ilike("name", `%${search}%`);
  if (min) query = query.gte("price", Number(min));
  if (max) query = query.lte("price", Number(max));

  if (sort === "price_asc") query = query.order("price", { ascending: true });
  else if (sort === "price_desc")
    query = query.order("price", { ascending: false });
  else if (sort === "newest")
    query = query.order("created_at", { ascending: false });
  else query = query.order("is_featured", { ascending: false });

  const { data: products } = await query;

  const categoryDescriptions: Record<string, string> = {
    plywood:
      "Premium quality plywood sheets crafted for construction and furniture excellence.",
    kirana:
      "Everyday essentials and grocery items sourced from trusted suppliers.",
    "real-estate":
      "Exclusive property listings handpicked for discerning investors.",
  };

  return (
    <MainLayout>
      {/* Category Hero */}
      <div className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 noise">
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-950 to-black" />
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `radial-gradient(ellipse at 30% 60%, rgba(212, 175, 55, 0.2) 0%, transparent 60%)`,
            }}
          />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="section-label mb-4">
            <Link href="/" className="hover:text-gold-400 transition-colors">
              Home
            </Link>
            {" / "}
            {category.name}
          </p>
          <h1 className="display-heading text-5xl sm:text-7xl">
            <span className="gold-text">{category.name}</span>
          </h1>
          <p className="text-muted-foreground text-lg mt-4 max-w-xl">
            {categoryDescriptions[slug] || category.description}
          </p>
          <p className="text-muted-foreground text-sm mt-2 font-mono">
            {products?.length || 0} items
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="sticky top-16 sm:top-20 z-40 glass-dark border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-4 overflow-x-auto">
          <SlidersHorizontal
            size={16}
            className="text-gold-400 flex-shrink-0"
          />

          <form className="flex items-center gap-3 flex-wrap">
            <input
              name="search"
              defaultValue={search}
              placeholder="Search in category..."
              className="input-luxury py-1.5 px-3 text-sm w-48"
            />

            <select
              name="sort"
              defaultValue={sort}
              className="input-luxury py-1.5 px-3 text-sm bg-black"
            >
              <option value="">Featured</option>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>

            {slug !== "real-estate" && (
              <>
                <input
                  name="min"
                  type="number"
                  defaultValue={min}
                  placeholder="Min ₹"
                  className="input-luxury py-1.5 px-3 text-sm w-24"
                />
                <input
                  name="max"
                  type="number"
                  defaultValue={max}
                  placeholder="Max ₹"
                  className="input-luxury py-1.5 px-3 text-sm w-24"
                />
              </>
            )}

            <button
              type="submit"
              className="luxury-btn py-1.5 flex items-center gap-2"
            >
              <Filter size={12} /> Filter
            </button>
          </form>
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {!products || products.length === 0 ? (
          <div className="text-center py-32">
            <p className="font-display text-4xl text-muted-foreground">
              No products found
            </p>
            <p className="text-muted-foreground text-sm mt-3">
              Try adjusting your filters
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                categorySlug={slug}
              />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
