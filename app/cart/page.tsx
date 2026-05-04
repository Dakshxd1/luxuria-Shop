"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import MainLayout from "@/app/layout-main";
import { formatPrice } from "@/lib/utils";
import { Trash2, Plus, Minus, ShoppingBag, Loader2, ArrowRight } from "lucide-react";
import type { CartItem } from "@/types";
import toast from "react-hot-toast";

interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [address, setAddress] = useState<ShippingAddress>({
    name: "", phone: "", address: "", city: "", state: "", pincode: ""
  });
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    checkAuthAndLoad();
  }, []);

  async function checkAuthAndLoad() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }
    loadCart(user.id);
  }

  async function loadCart(userId: string) {
    const { data } = await supabase
      .from("cart")
      .select("*, products(*, categories(name, slug))")
      .eq("user_id", userId);
    setCartItems(data || []);
    setLoading(false);
  }

  async function updateQuantity(itemId: string, qty: number) {
    if (qty < 1) { await removeItem(itemId); return; }
    await supabase.from("cart").update({ quantity: qty }).eq("id", itemId);
    setCartItems(prev => prev.map(i => i.id === itemId ? { ...i, quantity: qty } : i));
  }

  async function removeItem(itemId: string) {
    await supabase.from("cart").delete().eq("id", itemId);
    setCartItems(prev => prev.filter(i => i.id !== itemId));
    toast.success("Item removed");
  }

  async function placeOrder() {
    if (!address.name || !address.phone || !address.address || !address.city || !address.pincode) {
      toast.error("Please fill all required fields");
      return;
    }

    setCheckingOut(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }

    const subtotal = cartItems.reduce((sum, item) => {
      const price = item.custom_length && item.custom_width && item.products?.price_per_sqft
        ? (item.custom_length * item.custom_width / 144) * item.products.price_per_sqft
        : (item.products?.price || 0);
      return sum + price * item.quantity;
    }, 0);

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        status: "pending",
        payment_method: "cod",
        subtotal,
        tax: 0,
        total: subtotal,
        shipping_address: address,
      })
      .select()
      .single();

    if (orderError || !order) {
      toast.error("Failed to place order");
      setCheckingOut(false);
      return;
    }

    const orderItems = cartItems.map(item => ({
      order_id: order.id,
      product_id: item.product_id,
      product_name: item.products?.name || "Product",
      product_image: item.products?.thumbnail,
      quantity: item.quantity,
      price: item.products?.price || 0,
      custom_length: item.custom_length,
      custom_width: item.custom_width,
    }));

    await supabase.from("order_items").insert(orderItems);
    await supabase.from("cart").delete().eq("user_id", user.id);

    setCheckingOut(false);
    toast.success("Order placed successfully!");
    router.push(`/orders?success=${order.id}`);
  }

  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.custom_length && item.custom_width && item.products?.price_per_sqft
      ? (item.custom_length * item.custom_width / 144) * item.products.price_per_sqft
      : (item.products?.price || 0);
    return sum + price * item.quantity;
  }, 0);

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
          <p className="section-label mb-3">Your Selections</p>
          <h1 className="display-heading text-5xl">Shopping <span className="gold-text italic">Cart</span></h1>
        </div>

        {cartItems.length === 0 ? (
          <div className="text-center py-32">
            <ShoppingBag className="mx-auto text-muted-foreground mb-6" size={64} />
            <p className="font-display text-3xl text-muted-foreground">Your cart is empty</p>
            <p className="text-muted-foreground text-sm mt-3">Discover our premium collections</p>
            <Link href="/" className="luxury-btn mt-8 inline-block">Start Shopping</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => {
                const unitPrice = item.custom_length && item.custom_width && item.products?.price_per_sqft
                  ? (item.custom_length * item.custom_width / 144) * item.products.price_per_sqft
                  : (item.products?.price || 0);

                return (
                  <div key={item.id} className="luxury-card p-4 flex gap-4">
                    <div className="relative w-24 h-20 flex-shrink-0 overflow-hidden bg-zinc-900">
                      {item.products?.thumbnail ? (
                        <Image src={item.products.thumbnail} alt={item.products.name || ""} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-2xl font-display">
                          {item.products?.name?.charAt(0)}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="section-label text-[9px] mb-1">{item.products?.categories?.name}</p>
                      <h3 className="font-display text-lg line-clamp-1">{item.products?.name}</h3>
                      {item.custom_length && item.custom_width && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {item.custom_length}" × {item.custom_width}"
                        </p>
                      )}
                      <p className="text-gold-400 font-mono text-sm mt-1">{formatPrice(unitPrice)}</p>
                    </div>

                    <div className="flex flex-col items-end justify-between">
                      <button onClick={() => removeItem(item.id)} className="text-muted-foreground hover:text-red-400 transition-colors">
                        <Trash2 size={16} />
                      </button>
                      <div className="flex items-center gap-2 border border-border">
                        <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-2 hover:text-gold-400 transition-colors">
                          <Minus size={12} />
                        </button>
                        <span className="font-mono text-sm w-6 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-2 hover:text-gold-400 transition-colors">
                          <Plus size={12} />
                        </button>
                      </div>
                      <p className="font-mono text-sm">{formatPrice(unitPrice * item.quantity)}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="luxury-card p-6 sticky top-24">
                <h2 className="font-display text-2xl mb-6">Order Summary</h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal ({cartItems.length} items)</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tax</span>
                    <span>₹0</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery</span>
                    <span className="text-green-400">Free</span>
                  </div>
                  <div className="border-t border-border pt-3">
                    <div className="flex justify-between font-display text-xl">
                      <span>Total</span>
                      <span className="gold-text">{formatPrice(subtotal)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-3 border border-gold-500/20 bg-gold-500/5 text-xs text-muted-foreground">
                  💳 Payment: Cash on Delivery
                </div>

                {!showCheckoutForm ? (
                  <button
                    onClick={() => setShowCheckoutForm(true)}
                    className="luxury-btn w-full mt-6 flex items-center justify-center gap-2"
                  >
                    Proceed to Checkout <ArrowRight size={14} />
                  </button>
                ) : (
                  <div className="mt-6 space-y-3">
                    <h3 className="text-sm tracking-widest text-muted-foreground">DELIVERY ADDRESS</h3>
                    {(["name", "phone", "address", "city", "state", "pincode"] as (keyof ShippingAddress)[]).map((field) => (
                      <input
                        key={field}
                        type="text"
                        placeholder={field.charAt(0).toUpperCase() + field.slice(1) + (["name","phone","address","city","pincode"].includes(field) ? " *" : "")}
                        value={address[field]}
                        onChange={(e) => setAddress(prev => ({ ...prev, [field]: e.target.value }))}
                        className="input-luxury py-2 text-sm"
                      />
                    ))}
                    <button
                      onClick={placeOrder}
                      disabled={checkingOut}
                      className="luxury-btn w-full flex items-center justify-center gap-2"
                    >
                      {checkingOut ? <Loader2 size={14} className="animate-spin" /> : <>Place Order <ArrowRight size={14} /></>}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

export const dynamic = "force-dynamic";
