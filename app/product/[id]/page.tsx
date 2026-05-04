"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import MainLayout from "@/app/layout-main";
import { formatPrice, calculatePlywoodPrice, generateWhatsAppMessage } from "@/lib/utils";
import { Heart, ShoppingCart, Phone, MessageCircle, Minus, Plus, Star, Package, Loader2, ArrowLeft } from "lucide-react";
import type { Product, Review } from "@/types";
import toast from "react-hot-toast";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [customLength, setCustomLength] = useState("");
  const [customWidth, setCustomWidth] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    loadProduct();
  }, [id]);

  async function loadProduct() {
    const [productRes, reviewsRes] = await Promise.all([
      supabase.from("products").select("*, categories(name, slug)").eq("id", id).single(),
      supabase.from("reviews").select("*, profiles(full_name, phone)").eq("product_id", id).order("created_at", { ascending: false }),
    ]);

    setProduct(productRes.data);
    setReviews(reviewsRes.data || []);

    if (productRes.data) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: wishItem } = await supabase.from("wishlist").select("id").eq("user_id", user.id).eq("product_id", id).single();
        setIsWishlisted(!!wishItem);
      }
    }

    setLoading(false);
  }

  async function addToCart() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Please sign in first"); router.push("/login"); return; }
    if (!product) return;

    const cartData: Record<string, unknown> = { user_id: user.id, product_id: product.id, quantity };
    if (customLength) cartData.custom_length = Number(customLength);
    if (customWidth) cartData.custom_width = Number(customWidth);

    const { error } = await supabase.from("cart").upsert(cartData, { onConflict: "user_id,product_id" });
    if (error) { toast.error("Failed to add to cart"); return; }
    toast.success("Added to cart");
  }

  async function toggleWishlist() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Please sign in first"); router.push("/login"); return; }
    if (!product) return;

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

  async function submitReview() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Please sign in first"); return; }

    setSubmittingReview(true);
    const { error } = await supabase.from("reviews").upsert({
      user_id: user.id, product_id: id, rating: reviewRating, comment: reviewComment
    });
    setSubmittingReview(false);

    if (error) { toast.error("Failed to submit review"); return; }
    toast.success("Review submitted!");
    setReviewComment("");
    loadProduct();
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

  if (!product) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <p className="font-display text-4xl text-muted-foreground">Product not found</p>
            <Link href="/" className="luxury-btn mt-6 inline-block">Go Home</Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  const isRealEstate = !!product.unit_type;
  const isPlywood = !!product.price_per_sqft;
  const computedPrice = isPlywood && customLength && customWidth
    ? calculatePlywoodPrice(product.price_per_sqft!, Number(customLength), Number(customWidth))
    : null;
  const avgRating = reviews.length > 0 ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const allImages = [product.thumbnail, ...(product.images || [])].filter(Boolean) as string[];

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Breadcrumb */}
        <Link href={product.categories?.slug ? `/category/${product.categories.slug}` : "/"} className="inline-flex items-center gap-2 text-muted-foreground hover:text-gold-400 transition-colors text-sm mb-8">
          <ArrowLeft size={16} /> Back to {product.categories?.name || "Products"}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Images */}
          <div className="space-y-4">
            <div className="relative aspect-[4/3] overflow-hidden luxury-card">
              {allImages[activeImage] ? (
                <Image src={allImages[activeImage]} alt={product.name} fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                  <span className="font-display text-8xl text-muted/20">{product.name.charAt(0)}</span>
                </div>
              )}
            </div>

            {allImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`relative w-20 h-16 flex-shrink-0 overflow-hidden border-2 transition-colors ${
                      activeImage === i ? "border-gold-500" : "border-border"
                    }`}
                  >
                    <Image src={img} alt="" fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <p className="section-label mb-3">{product.categories?.name}</p>
            <h1 className="display-heading text-4xl sm:text-5xl">{product.name}</h1>

            {/* Rating */}
            {avgRating > 0 && (
              <div className="flex items-center gap-2 mt-4">
                {[1,2,3,4,5].map((s) => (
                  <Star key={s} size={14} className={s <= avgRating ? "fill-gold-400 text-gold-400" : "text-muted"} />
                ))}
                <span className="text-muted-foreground text-sm">({reviews.length} reviews)</span>
              </div>
            )}

            {/* Price */}
            <div className="mt-6 p-4 border border-gold-500/20 bg-gold-500/5">
              {isRealEstate ? (
                <div>
                  <p className="section-label mb-2">Property Details</p>
                  <p className="font-display text-2xl text-gold-400">Contact for Price</p>
                  {product.area && (
                    <p className="text-muted-foreground text-sm mt-1">
                      Area: {product.area} {product.unit_type}
                    </p>
                  )}
                  {product.location && (
                    <p className="text-muted-foreground text-sm">📍 {product.location}</p>
                  )}
                  {product.property_type && (
                    <p className="text-muted-foreground text-sm">Type: {product.property_type}</p>
                  )}
                </div>
              ) : isPlywood ? (
                <div className="space-y-3">
                  <p className="text-muted-foreground text-sm">
                    Base price: <span className="text-foreground">{formatPrice(product.price)}</span>
                    {product.price_per_sqft && ` | ${formatPrice(product.price_per_sqft)}/sqft`}
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs tracking-widest text-muted-foreground block mb-1">LENGTH (inches)</label>
                      <input
                        type="number"
                        value={customLength}
                        onChange={(e) => setCustomLength(e.target.value)}
                        placeholder="e.g. 96"
                        className="input-luxury py-2"
                      />
                    </div>
                    <div>
                      <label className="text-xs tracking-widest text-muted-foreground block mb-1">WIDTH (inches)</label>
                      <input
                        type="number"
                        value={customWidth}
                        onChange={(e) => setCustomWidth(e.target.value)}
                        placeholder="e.g. 48"
                        className="input-luxury py-2"
                      />
                    </div>
                  </div>
                  {computedPrice && (
                    <p className="font-display text-2xl gold-text">
                      Estimated: {formatPrice(computedPrice)}
                    </p>
                  )}
                </div>
              ) : (
                <p className="font-display text-3xl">{formatPrice(product.price)}</p>
              )}
            </div>

            {/* Product Details */}
            <div className="mt-6 space-y-3 text-sm">
              {product.description && (
                <p className="text-muted-foreground leading-relaxed">{product.description}</p>
              )}
              {product.thickness && <p className="text-muted-foreground">Thickness: <span className="text-foreground">{product.thickness}</span></p>}
              {product.dimensions && <p className="text-muted-foreground">Dimensions: <span className="text-foreground">{product.dimensions}</span></p>}
              {product.brand && <p className="text-muted-foreground">Brand: <span className="text-foreground">{product.brand}</span></p>}
              {product.weight && <p className="text-muted-foreground">Weight: <span className="text-foreground">{product.weight}</span></p>}
              {!isRealEstate && (
                <p className="text-muted-foreground">
                  Availability:{" "}
                  <span className={product.stock > 0 ? "text-green-400" : "text-red-400"}>
                    {product.stock > 0 ? `${product.stock} in stock` : "Out of Stock"}
                  </span>
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="mt-8 space-y-4">
              {isRealEstate ? (
                <div className="flex gap-3">
                  {product.contact_phone && (
                    <a
                      href={`tel:${product.contact_phone}`}
                      className="luxury-btn flex-1 flex items-center justify-center gap-2"
                    >
                      <Phone size={14} /> Call Now
                    </a>
                  )}
                  {product.whatsapp_number && (
                    <a
                      href={`https://wa.me/${product.whatsapp_number.replace(/\D/g,"")}?text=${generateWhatsAppMessage(product.name, product.location)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="luxury-btn-outline flex-1 flex items-center justify-center gap-2"
                    >
                      <MessageCircle size={14} /> WhatsApp
                    </a>
                  )}
                </div>
              ) : (
                <>
                  {/* Quantity */}
                  <div className="flex items-center gap-4">
                    <span className="text-xs tracking-widest text-muted-foreground">QUANTITY</span>
                    <div className="flex items-center gap-3 border border-border p-1">
                      <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 hover:text-gold-400 transition-colors">
                        <Minus size={14} />
                      </button>
                      <span className="font-mono w-8 text-center">{quantity}</span>
                      <button onClick={() => setQuantity(quantity + 1)} className="p-2 hover:text-gold-400 transition-colors">
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={addToCart}
                      disabled={product.stock === 0}
                      className="luxury-btn flex-1 flex items-center justify-center gap-2 disabled:opacity-40"
                    >
                      <ShoppingCart size={14} /> Add to Cart
                    </button>
                    <button
                      onClick={toggleWishlist}
                      className={`luxury-btn-outline px-4 flex items-center justify-center ${isWishlisted ? "border-gold-500 text-gold-400" : ""}`}
                    >
                      <Heart size={16} className={isWishlisted ? "fill-gold-400" : ""} />
                    </button>
                  </div>
                </>
              )}

              {/* Bulk Order */}
              {!isRealEstate && (
                <Link
                  href={`/bulk-order?product=${product.id}`}
                  className="block text-center text-sm text-muted-foreground hover:text-gold-400 transition-colors py-2 border border-dashed border-border hover:border-gold-500/40"
                >
                  <Package size={12} className="inline mr-2" />
                  Need bulk quantities? Request a bulk order
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-24 border-t border-border pt-16">
          <div className="flex items-center justify-between mb-12">
            <h2 className="display-heading text-3xl">
              Customer <span className="gold-text italic">Reviews</span>
            </h2>
            <div className="text-right">
              <p className="font-display text-3xl">{avgRating.toFixed(1)}</p>
              <div className="flex gap-1 justify-end">
                {[1,2,3,4,5].map((s) => (
                  <Star key={s} size={12} className={s <= avgRating ? "fill-gold-400 text-gold-400" : "text-muted"} />
                ))}
              </div>
              <p className="text-muted-foreground text-xs mt-1">{reviews.length} reviews</p>
            </div>
          </div>

          {/* Write Review */}
          <div className="luxury-card p-6 mb-10">
            <h3 className="text-sm tracking-widest uppercase mb-4 text-muted-foreground">Write a Review</h3>
            <div className="flex gap-2 mb-4">
              {[1,2,3,4,5].map((s) => (
                <button key={s} onClick={() => setReviewRating(s)}>
                  <Star size={20} className={s <= reviewRating ? "fill-gold-400 text-gold-400" : "text-muted hover:text-gold-400 transition-colors"} />
                </button>
              ))}
            </div>
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share your experience with this product..."
              rows={4}
              className="input-luxury resize-none"
            />
            <button
              onClick={submitReview}
              disabled={submittingReview}
              className="luxury-btn mt-4 flex items-center gap-2"
            >
              {submittingReview ? <Loader2 size={14} className="animate-spin" /> : "Submit Review"}
            </button>
          </div>

          {/* Review List */}
          <div className="space-y-6">
            {reviews.map((review) => (
              <div key={review.id} className="luxury-card p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-sm">{review.profiles?.full_name || review.profiles?.phone || "Anonymous"}</p>
                    <div className="flex gap-1 mt-1">
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} size={12} className={s <= review.rating ? "fill-gold-400 text-gold-400" : "text-muted"} />
                      ))}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(review.created_at).toLocaleDateString("en-IN")}
                  </span>
                </div>
                {review.comment && (
                  <p className="text-muted-foreground text-sm leading-relaxed">{review.comment}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export const dynamic = "force-dynamic";
