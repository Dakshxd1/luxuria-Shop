"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import MainLayout from "@/app/layout-main";
import { formatPrice } from "@/lib/utils";
import { Heart, ShoppingCart, Trash2, Loader2 } from "lucide-react";
import type { WishlistItem } from "@/types";
import toast from "react-hot-toast";

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    checkAuthAndLoad();
  }, []);

  async function checkAuthAndLoad() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }
    const { data } = await supabase
      .from("wishlist")
      .select("*, products(*, categories(name, slug))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setItems(data || []);
    setLoading(false);
  }

  async function removeFromWishlist(itemId: string) {
    await supabase.from("wishlist").delete().eq("id", itemId);
    setItems(prev => prev.filter(i => i.id !== itemId));
    toast.success("Removed from wishlist");
  }

  async function moveToCart(item: WishlistItem) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("cart").upsert(
      { user_id: user.id, product_id: item.product_id, quantity: 1 },
      { onConflict: "user_id,product_id" }
    );
    await removeFromWishlist(item.id);
    toast.success("Moved to cart!");
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="animate-spin text-gold-400" size={32} />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-12">
          <p className="section-label mb-3">Saved Items</p>
          <h1 className="display-heading text-5xl">My <span className="gold-text italic">Wishlist</span></h1>
          <p className="text-muted-foreground text-sm mt-2">{items.length} items saved</p>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-32">
            <Heart className="mx-auto text-muted-foreground mb-6" size={64} />
            <p className="font-display text-3xl text-muted-foreground">Your wishlist is empty</p>
            <p className="text-muted-foreground text-sm mt-3">Save items you love for later</p>
            <Link href="/" className="luxury-btn mt-8 inline-block">Explore Products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((item) => (
              <div key={item.id} className="luxury-card overflow-hidden group">
                <Link href={`/product/${item.product_id}`}>
                  <div className="relative aspect-[4/3] bg-zinc-900 overflow-hidden">
                    {item.products?.thumbnail ? (
                      <Image
                        src={item.products.thumbnail}
                        alt={item.products.name || ""}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="font-display text-4xl text-muted/20">
                          {item.products?.name?.charAt(0)}
                        </span>
                      </div>
                    )}
                  </div>
                </Link>

                <div className="p-4">
                  <p className="section-label text-[9px] mb-1">{item.products?.categories?.name}</p>
                  <Link href={`/product/${item.product_id}`}>
                    <h3 className="font-display text-lg hover:text-gold-400 transition-colors line-clamp-1">
                      {item.products?.name}
                    </h3>
                  </Link>
                  <p className="font-mono text-sm text-gold-400 mt-1">
                    {item.products?.price ? formatPrice(item.products.price) : "Contact for Price"}
                  </p>

                  <div className="flex gap-2 mt-4">
                    {!item.products?.unit_type && (
                      <button
                        onClick={() => moveToCart(item)}
                        className="flex-1 luxury-btn py-2 flex items-center justify-center gap-2 text-[10px]"
                      >
                        <ShoppingCart size={12} /> Add to Cart
                      </button>
                    )}
                    <button
                      onClick={() => removeFromWishlist(item.id)}
                      className="p-2 border border-border hover:border-red-500/40 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}

export const dynamic = "force-dynamic";
