"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, getStatusColor, getStatusLabel } from "@/lib/utils";
import { Package, Download, CheckCircle, Loader2 } from "lucide-react";
import type { Order } from "@/types";
import toast from "react-hot-toast";

export default function OrdersContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const successOrderId = searchParams.get("success");
  const supabase = createClient();

  useEffect(() => {
    checkAuthAndLoad();
  }, []);

  async function checkAuthAndLoad() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push("/login"); return; }
    loadOrders(user.id);
  }

  async function loadOrders(userId: string) {
    const { data } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    setOrders(data || []);
    setLoading(false);
  }

  async function downloadInvoice(order: Order) {
    setDownloadingId(order.id);
    try {
      const { generateInvoicePDF } = await import("@/lib/invoice");
      const blob = await generateInvoicePDF(order);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${order.order_number}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Invoice downloaded!");
    } catch {
      toast.error("Failed to generate invoice");
    }
    setDownloadingId(null);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-gold-400" size={32} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      {successOrderId && (
        <div className="mb-8 p-5 border border-green-500/30 bg-green-500/10 flex items-center gap-4">
          <CheckCircle className="text-green-400 flex-shrink-0" size={24} />
          <div>
            <p className="font-medium text-green-400">Order placed successfully!</p>
            <p className="text-sm text-muted-foreground mt-1">
              We will process your order shortly.
            </p>
          </div>
        </div>
      )}

      <div className="mb-12">
        <p className="section-label mb-3">Order History</p>
        <h1 className="display-heading text-5xl">My <span className="gold-text italic">Orders</span></h1>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-32">
          <Package className="mx-auto text-muted-foreground mb-6" size={64} />
          <p className="font-display text-3xl text-muted-foreground">No orders yet</p>
          <p className="text-muted-foreground text-sm mt-3">Your order history will appear here</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="luxury-card overflow-hidden">
              <div className="p-5 border-b border-border flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-sm text-gold-400">{order.order_number}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(order.created_at).toLocaleDateString("en-IN", {
                      year: "numeric", month: "long", day: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-medium tracking-widest px-3 py-1 rounded-sm ${getStatusColor(order.status)}`}>
                    {getStatusLabel(order.status)}
                  </span>
                  <button
                    onClick={() => downloadInvoice(order)}
                    disabled={downloadingId === order.id}
                    className="luxury-btn-outline py-1.5 px-3 flex items-center gap-2 text-[10px]"
                  >
                    {downloadingId === order.id ? (
                      <Loader2 size={12} className="animate-spin" />
                    ) : (
                      <Download size={12} />
                    )}
                    Invoice PDF
                  </button>
                </div>
              </div>

              <div className="p-5">
                <div className="space-y-3">
                  {order.order_items?.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-zinc-900 flex-shrink-0 flex items-center justify-center">
                          {item.product_image ? (
                            <img src={item.product_image} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-muted-foreground text-xs">{item.product_name.charAt(0)}</span>
                          )}
                        </div>
                        <div>
                          <p className="font-medium line-clamp-1">{item.product_name}</p>
                          {item.custom_length && item.custom_width && (
                            <p className="text-xs text-muted-foreground">{item.custom_length}&quot; × {item.custom_width}&quot;</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 ml-4">
                        <p className="text-muted-foreground">×{item.quantity}</p>
                        <p className="font-mono">{formatPrice(item.price * item.quantity)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {order.shipping_address && (
                  <div className="mt-5 pt-4 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2 tracking-widest">DELIVERY ADDRESS</p>
                    <p className="text-sm">{order.shipping_address.name} · {order.shipping_address.phone}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.shipping_address.address}, {order.shipping_address.city},{" "}
                      {order.shipping_address.state} - {order.shipping_address.pincode}
                    </p>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total · Cash on Delivery</span>
                  <span className="font-display text-xl gold-text">{formatPrice(order.total)}</span>
                </div>

                {/* Status Timeline */}
                <div className="mt-5 pt-4 border-t border-border">
                  <p className="text-xs text-muted-foreground tracking-widest mb-3">TRACKING</p>
                  <div className="flex items-center gap-1 overflow-x-auto pb-1">
                    {["pending", "accepted", "processing", "shipped", "delivered"].map((status, i, arr) => {
                      const currentIdx = arr.indexOf(order.status);
                      const statusIdx = arr.indexOf(status);
                      const isCompleted = statusIdx <= currentIdx;
                      const isActive = status === order.status;
                      return (
                        <div key={status} className="flex items-center gap-1 flex-shrink-0">
                          <div className="flex flex-col items-center gap-1">
                            <div className={`w-2.5 h-2.5 rounded-full transition-colors ${
                              isActive ? "bg-gold-500 ring-2 ring-gold-500/30" :
                              isCompleted ? "bg-gold-700" : "bg-zinc-700"
                            }`} />
                            <span className={`text-[9px] tracking-wider ${
                              isActive ? "text-gold-400" : isCompleted ? "text-zinc-500" : "text-zinc-700"
                            }`}>
                              {status.slice(0, 4).toUpperCase()}
                            </span>
                          </div>
                          {i < arr.length - 1 && (
                            <div className={`w-6 h-px mb-3 ${statusIdx < currentIdx ? "bg-gold-700" : "bg-zinc-800"}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
