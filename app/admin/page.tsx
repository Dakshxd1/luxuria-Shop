"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/utils";
import { ShoppingBag, Package, Users, TrendingUp, ArrowRight, Clock } from "lucide-react";

interface Stats {
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  totalRevenue: number;
  pendingOrders: number;
  recentOrders: Array<{
    id: string;
    order_number: string;
    total: number;
    status: string;
    created_at: string;
  }>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    const [ordersRes, productsRes, usersRes, recentRes] = await Promise.all([
      supabase.from("orders").select("total, status"),
      supabase.from("products").select("id", { count: "exact" }).eq("is_active", true),
      supabase.from("profiles").select("id", { count: "exact" }),
      supabase.from("orders").select("id, order_number, total, status, created_at").order("created_at", { ascending: false }).limit(5),
    ]);

    const orders = ordersRes.data || [];
    setStats({
      totalOrders: orders.length,
      totalProducts: productsRes.count || 0,
      totalUsers: usersRes.count || 0,
      totalRevenue: orders.reduce((s, o) => s + (o.total || 0), 0),
      pendingOrders: orders.filter(o => o.status === "pending").length,
      recentOrders: recentRes.data || [],
    });
    setLoading(false);
  }

  const statusColors: Record<string, string> = {
    pending: "text-yellow-400",
    accepted: "text-blue-400",
    processing: "text-purple-400",
    shipped: "text-cyan-400",
    delivered: "text-green-400",
    cancelled: "text-red-400",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const statCards = [
    { label: "Total Revenue", value: formatPrice(stats?.totalRevenue || 0), icon: TrendingUp, color: "text-gold-400" },
    { label: "Total Orders", value: stats?.totalOrders || 0, icon: ShoppingBag, color: "text-blue-400", sub: `${stats?.pendingOrders} pending` },
    { label: "Products", value: stats?.totalProducts || 0, icon: Package, color: "text-purple-400" },
    { label: "Users", value: stats?.totalUsers || 0, icon: Users, color: "text-green-400" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl">
          Dashboard <span className="gold-text italic">Overview</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Welcome back, Admin</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-10">
        {statCards.map((card) => (
          <div key={card.label} className="luxury-card p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-xs text-muted-foreground tracking-widest">{card.label.toUpperCase()}</p>
                <p className={`font-display text-3xl mt-1 ${card.color}`}>{card.value}</p>
                {card.sub && <p className="text-xs text-muted-foreground mt-1">{card.sub}</p>}
              </div>
              <card.icon size={20} className={card.color} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="luxury-card p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs text-gold-400 hover:text-gold-300 flex items-center gap-1">
              View All <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {stats?.recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="font-mono text-sm text-gold-400">{order.order_number}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Clock size={10} />
                    {new Date(order.created_at).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatPrice(order.total)}</p>
                  <p className={`text-xs capitalize ${statusColors[order.status] || "text-muted-foreground"}`}>
                    {order.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="luxury-card p-5">
          <h2 className="font-display text-xl mb-5">Quick Actions</h2>
          <div className="grid grid-cols-1 gap-3">
            {[
              { label: "Add New Product", href: "/admin/products/new", desc: "Create a product listing" },
              { label: "Manage Orders", href: "/admin/orders", desc: "Accept, update, cancel orders" },
              { label: "View Customers", href: "/admin/users", desc: "Browse all registered users" },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center justify-between p-4 border border-border hover:border-gold-500/40 hover:bg-gold-500/5 transition-all duration-300 group"
              >
                <div>
                  <p className="text-sm font-medium group-hover:text-gold-400 transition-colors">{action.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{action.desc}</p>
                </div>
                <ArrowRight size={16} className="text-muted-foreground group-hover:text-gold-400 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
