"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Loader2, Shield, User } from "lucide-react";
import type { Profile } from "@/types";
import toast from "react-hot-toast";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQ, setSearchQ] = useState("");
  const supabase = createClient();

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });
    setUsers(data || []);
    setLoading(false);
  }

  async function toggleAdmin(userId: string, currentIsAdmin: boolean) {
    const { error } = await supabase
      .from("profiles")
      .update({ is_admin: !currentIsAdmin })
      .eq("id", userId);

    if (error) { toast.error("Failed to update"); return; }
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_admin: !currentIsAdmin } : u));
    toast.success(currentIsAdmin ? "Admin removed" : "Admin granted");
  }

  const filtered = users.filter(u =>
    !searchQ ||
    u.full_name?.toLowerCase().includes(searchQ.toLowerCase()) ||
    u.phone?.includes(searchQ)
  );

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
          Users <span className="gold-text italic">Management</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{users.length} registered users</p>
      </div>

      <input
        type="text"
        value={searchQ}
        onChange={e => setSearchQ(e.target.value)}
        placeholder="Search by name or phone..."
        className="input-luxury mb-6 max-w-sm"
      />

      <div className="luxury-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-zinc-900/50">
                <th className="text-left px-4 py-3 text-xs tracking-widest text-muted-foreground">USER</th>
                <th className="text-left px-4 py-3 text-xs tracking-widest text-muted-foreground hidden sm:table-cell">PHONE</th>
                <th className="text-left px-4 py-3 text-xs tracking-widest text-muted-foreground hidden md:table-cell">JOINED</th>
                <th className="text-left px-4 py-3 text-xs tracking-widest text-muted-foreground">ROLE</th>
                <th className="text-right px-4 py-3 text-xs tracking-widest text-muted-foreground">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id} className="border-b border-border hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center">
                        <User size={14} className="text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">{user.full_name || "—"}</p>
                        <p className="text-xs text-muted-foreground font-mono">{user.id.slice(0, 8)}...</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell font-mono text-muted-foreground">
                    {user.phone || "—"}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">
                    {new Date(user.created_at).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    {user.is_admin ? (
                      <span className="flex items-center gap-1 text-gold-400 text-xs">
                        <Shield size={12} /> Admin
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">User</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => toggleAdmin(user.id, user.is_admin)}
                      className={`text-xs px-3 py-1 border transition-colors ${
                        user.is_admin
                          ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
                          : "border-gold-500/30 text-gold-400 hover:bg-gold-500/10"
                      }`}
                    >
                      {user.is_admin ? "Revoke Admin" : "Make Admin"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">No users found</div>
        )}
      </div>
    </div>
  );
}
