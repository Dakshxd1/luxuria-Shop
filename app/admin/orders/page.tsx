"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice, getStatusColor } from "@/lib/utils";
import { Loader2, ChevronDown, Download } from "lucide-react";
import type { Order } from "@/types";
import toast from "react-hot-toast";

const STATUSES = ["pending", "accepted", "processing", "shipped", "delivered", "cancelled"] as const;

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => { loadOrders(); }, []);

  async function loadOrders() {
    const { data } = await supabase
      .from("orders")
      .select("*, order_items(*), profiles(full_name, phone)")
      .order("created_at", { ascending: false });
    setOrders(data || []);
    setLoading(false);
  }

  async function updateStatus(orderId: string, status: string) {
    const { error } = await supabase
      .from("orders")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", orderId);

    if (error) { toast.error("Failed to update status"); return; }
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: status as Order["status"] } : o));
    toast.success(`Order marked as ${status}`);
  }

  async function downloadInvoice(order: Order) {
    try {
      const { generateInvoicePDF } = await import("@/lib/invoice");
      const blob = await generateInvoicePDF(order);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${order.order_number}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to generate invoice");
    }
  }

  const filtered = filterStatus === "all"
    ? orders
    : orders.filter(o => o.status === filterStatus);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-gold-400" size={32} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl">
          Orders <span className="gold-text italic">Management</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{orders.length} total orders</p>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap mb-6">
        {["all", ...STATUSES].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-3 py-1.5 text-xs tracking-widest transition-all ${
              filterStatus === status
                ? "bg-gold-500 text-black"
                : "border border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {status.toUpperCase()}
            <span className="ml-2 opacity-60">
              {status === "all" ? orders.length : orders.filter(o => o.status === status).length}
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((order) => (
          <div key={order.id} className="luxury-card overflow-hidden">
            {/* Order row */}
            <div
              className="p-4 flex flex-wrap items-center gap-4 cursor-pointer hover:bg-white/2 transition-colors"
              onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
            >
              <div className="min-w-0">
                <p className="font-mono text-sm text-gold-400">{order.order_number}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {new Date(order.created_at).toLocaleDateString("en-IN")} ·{" "}
                  {(order as Order & { profiles?: { full_name?: string; phone?: string } }).profiles?.full_name || (order as Order & { profiles?: { full_name?: string; phone?: string } }).profiles?.phone || "Unknown"}
                </p>
              </div>

              <div className="ml-auto flex items-center gap-3 flex-wrap">
                <span className="font-mono text-sm">{formatPrice(order.total)}</span>

                {/* Status Dropdown */}
                <div className="relative" onClick={e => e.stopPropagation()}>
                  <select
                    value={order.status}
                    onChange={e => updateStatus(order.id, e.target.value)}
                    className={`appearance-none text-xs tracking-widest px-3 py-1.5 border pr-6 bg-black cursor-pointer transition-colors ${getStatusColor(order.status)}`}
                  >
                    {STATUSES.map(s => (
                      <option key={s} value={s} className="text-white bg-black">{s.toUpperCase()}</option>
                    ))}
                  </select>
                  <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <button
                  onClick={e => { e.stopPropagation(); downloadInvoice(order); }}
                  className="p-1.5 text-muted-foreground hover:text-gold-400 transition-colors"
                  title="Download Invoice"
                >
                  <Download size={14} />
                </button>
              </div>
            </div>

            {/* Expanded details */}
            {expandedId === order.id && (
              <div className="border-t border-border p-4 bg-zinc-950/50">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Items */}
                  <div>
                    <p className="text-xs text-muted-foreground tracking-widest mb-3">ORDER ITEMS</p>
                    <div className="space-y-2">
                      {order.order_items?.map(item => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <div>
                            <span className="text-foreground">{item.product_name}</span>
                            {item.custom_length && item.custom_width && (
                              <span className="text-muted-foreground text-xs ml-2">
                                {item.custom_length}" × {item.custom_width}"
                              </span>
                            )}
                            <span className="text-muted-foreground ml-2">×{item.quantity}</span>
                          </div>
                          <span className="font-mono text-muted-foreground">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-border mt-3 pt-3 flex justify-between font-medium">
                      <span>Total</span>
                      <span className="font-mono text-gold-400">{formatPrice(order.total)}</span>
                    </div>
                  </div>

                  {/* Delivery */}
                  {order.shipping_address && (
                    <div>
                      <p className="text-xs text-muted-foreground tracking-widest mb-3">DELIVERY ADDRESS</p>
                      <div className="text-sm space-y-1">
                        <p className="font-medium">{order.shipping_address.name}</p>
                        <p className="text-muted-foreground">{order.shipping_address.phone}</p>
                        <p className="text-muted-foreground">{order.shipping_address.address}</p>
                        <p className="text-muted-foreground">
                          {order.shipping_address.city}, {order.shipping_address.state} — {order.shipping_address.pincode}
                        </p>
                      </div>
                      <p className="text-xs text-gold-500/70 mt-3 tracking-widest">
                        PAYMENT: {order.payment_method.toUpperCase()}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            <p className="font-display text-2xl">No orders found</p>
          </div>
        )}
      </div>
    </div>
  );
}
