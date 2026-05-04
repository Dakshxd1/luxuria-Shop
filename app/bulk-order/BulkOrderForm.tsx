"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Package, Loader2, CheckCircle } from "lucide-react";
import type { Product } from "@/types";
import toast from "react-hot-toast";

export default function BulkOrderForm() {
  const searchParams = useSearchParams();
  const productId = searchParams.get("product");
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    if (productId) {
      supabase.from("products").select("*").eq("id", productId).single()
        .then(({ data }) => setProduct(data));
    }
  }, [productId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { toast.error("Please sign in first"); router.push("/login"); return; }

    setLoading(true);
    const { error } = await supabase.from("bulk_orders").insert({
      user_id: user.id,
      product_id: productId || null,
      quantity: Number(quantity),
      message,
      contact_phone: phone,
      status: "pending",
    });
    setLoading(false);

    if (error) { toast.error("Failed to submit request"); return; }
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="text-center py-32">
        <CheckCircle className="mx-auto text-green-400 mb-6" size={64} />
        <h2 className="font-display text-4xl">Request Submitted!</h2>
        <p className="text-muted-foreground mt-4">
          Our team will contact you within 24 hours to discuss your bulk order.
        </p>
        <button onClick={() => router.push("/")} className="luxury-btn mt-8 inline-block">
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-12">
        <p className="section-label mb-3">Large Quantities</p>
        <h1 className="display-heading text-5xl">
          Bulk <span className="gold-text italic">Order</span>
        </h1>
        <p className="text-muted-foreground mt-4">
          Get special pricing for large quantity orders. Our team will reach out with a custom quote.
        </p>
      </div>

      {product && (
        <div className="luxury-card p-4 mb-8 flex items-center gap-4">
          <Package size={32} className="text-gold-400" />
          <div>
            <p className="text-xs text-muted-foreground tracking-widest">SELECTED PRODUCT</p>
            <p className="font-display text-lg">{product.name}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="text-xs tracking-widest text-muted-foreground block mb-2">QUANTITY REQUIRED *</label>
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="e.g. 500"
            className="input-luxury"
            required
            min="1"
          />
        </div>
        <div>
          <label className="text-xs tracking-widest text-muted-foreground block mb-2">YOUR PHONE NUMBER *</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="input-luxury"
            required
          />
        </div>
        <div>
          <label className="text-xs tracking-widest text-muted-foreground block mb-2">ADDITIONAL REQUIREMENTS</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your specific requirements, delivery timeline, etc."
            rows={5}
            className="input-luxury resize-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="luxury-btn w-full flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : "Submit Bulk Order Request"}
        </button>
      </form>
    </div>
  );
}
