"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";
import toast from "react-hot-toast";

interface ProductCardProps {
  product: Product;
  categorySlug?: string;
}

export default function ProductCard({ product, categorySlug }: ProductCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const supabase = createClient();

  async function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Please sign in first"); return; }

    if (isWishlisted) {
      await supabase.from("wishlist").delete().eq("user_id", user.id).eq("product_id", product.id);
      setIsWishlisted(false);
      toast.success("Removed from wishlist");
    } else {
      await supabase.from("wishlist").insert({ user_id: user.id, product_id: product.id });
      setIsWishlisted(true);
      toast.success("Added to wishlist");
    }
  }

  async function addToCart(e: React.MouseEvent) {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Please sign in first"); return; }
    if (categorySlug === "real-estate") return;

    setIsAddingToCart(true);
    const { error } = await supabase.from("cart").upsert(
      { user_id: user.id, product_id: product.id, quantity: 1 },
      { onConflict: "user_id,product_id" }
    );
    setIsAddingToCart(false);
    if (error) { toast.error("Failed to add to cart"); return; }
    toast.success("Added to cart");
  }

  const isRealEstate = categorySlug === "real-estate" || product.unit_type;
  const displayPrice = isRealEstate ? null : formatPrice(product.price);

  return (
    <Link href={`/product/${product.id}`} className="product-card block">
      <div className="relative aspect-[4/3] bg-muted overflow-hidden">
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            className="object-cover product-image transition-transform duration-700"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-800">
            <span className="font-display text-4xl text-muted/30">
              {product.name.charAt(0)}
            </span>
          </div>
        )}

        {product.is_featured && (
          <div className="absolute top-3 left-3 bg-gold-500 text-black text-[9px] font-bold tracking-widest px-2 py-1">
            FEATURED
          </div>
        )}

        <div className="absolute top-3 right-3 flex gap-2">
          <button
            onClick={toggleWishlist}
            className="w-8 h-8 glass-dark rounded-full flex items-center justify-center hover:bg-gold-500/20 transition-colors"
          >
            <Heart
              size={14}
              className={isWishlisted ? "fill-gold-500 text-gold-500" : "text-white"}
            />
          </button>
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>

      <div className="p-4">
        <p className="section-label text-[9px] mb-1">
          {product.categories?.name || categorySlug || "Product"}
        </p>
        <h3 className="font-display text-lg font-medium text-foreground line-clamp-1 group-hover:text-gold-400 transition-colors">
          {product.name}
        </h3>

        {product.thickness && (
          <p className="text-xs text-muted-foreground mt-1">{product.thickness} thickness</p>
        )}
        {product.location && (
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
            📍 {product.location}
          </p>
        )}

        <div className="flex items-center justify-between mt-3">
          <div>
            {isRealEstate ? (
              <span className="text-xs text-gold-400 tracking-widest uppercase">
                Contact for Price
              </span>
            ) : (
              <>
                <span className="font-display text-xl text-foreground">{displayPrice}</span>
                {product.price_per_sqft && (
                  <span className="text-xs text-muted-foreground ml-2">
                    /{formatPrice(product.price_per_sqft)} per sqft
                  </span>
                )}
              </>
            )}
          </div>

          {!isRealEstate && (
            <button
              onClick={addToCart}
              disabled={isAddingToCart}
              className="w-8 h-8 border border-gold-500/30 flex items-center justify-center hover:bg-gold-500/10 hover:border-gold-500/60 transition-all duration-300 text-gold-400"
            >
              <ShoppingCart size={14} />
            </button>
          )}
        </div>

        {product.stock <= 5 && product.stock > 0 && !isRealEstate && (
          <p className="text-[10px] text-red-400 mt-2">Only {product.stock} left</p>
        )}
        {product.stock === 0 && !isRealEstate && (
          <p className="text-[10px] text-red-500 mt-2">Out of Stock</p>
        )}
      </div>
    </Link>
  );
}
