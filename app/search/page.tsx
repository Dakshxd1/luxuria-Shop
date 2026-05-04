"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import MainLayout from "@/app/layout-main";
import ProductCard from "@/components/product/ProductCard";
import { Search, Loader2 } from "lucide-react";
import type { Product } from "@/types";

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (query) search(query);
    else setProducts([]);
  }, [query]);

  async function search(q: string) {
    setLoading(true);
    const { data } = await supabase
      .from("products")
      .select("*, categories(name, slug)")
      .eq("is_active", true)
      .or(`name.ilike.%${q}%,description.ilike.%${q}%,brand.ilike.%${q}%,location.ilike.%${q}%`)
      .order("is_featured", { ascending: false })
      .limit(48);
    setProducts(data || []);
    setLoading(false);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-12">
        <p className="section-label mb-3">Search Results</p>
        <h1 className="display-heading text-4xl sm:text-5xl">
          {query ? (
            <>Results for <span className="gold-text italic">"{query}"</span></>
          ) : (
            <span className="text-muted-foreground">Search Products</span>
          )}
        </h1>
        {!loading && query && (
          <p className="text-muted-foreground text-sm mt-2">{products.length} products found</p>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="animate-spin text-gold-400" size={32} />
        </div>
      ) : products.length === 0 && query ? (
        <div className="text-center py-32">
          <Search className="mx-auto text-muted-foreground mb-6" size={64} />
          <p className="font-display text-3xl text-muted-foreground">No results found</p>
          <p className="text-muted-foreground text-sm mt-3">Try different keywords or browse our categories</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categorySlug={product.categories?.slug}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <MainLayout>
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="animate-spin text-gold-400" size={32} />
        </div>
      }>
        <SearchResults />
      </Suspense>
    </MainLayout>
  );
}
