"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Search, ShoppingCart, Heart, User, Menu, X, LogOut, Settings
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    loadUserData();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      loadUserData();
    });
    return () => subscription.unsubscribe();
  }, []);

  async function loadUserData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setProfile(null); setCartCount(0); setWishlistCount(0); return; }

    const [profileRes, cartRes, wishlistRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("cart").select("id", { count: "exact" }).eq("user_id", user.id),
      supabase.from("wishlist").select("id", { count: "exact" }).eq("user_id", user.id),
    ]);

    setProfile(profileRes.data);
    setCartCount(cartRes.count || 0);
    setWishlistCount(wishlistRes.count || 0);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  }

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/category/plywood", label: "Plywood" },
    { href: "/category/kirana", label: "Kirana" },
    { href: "/category/real-estate", label: "Real Estate" },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled ? "glass-dark shadow-2xl shadow-black/50" : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0">
              <span className="font-display text-2xl sm:text-3xl gold-text tracking-[0.15em] font-bold">
                LUXURIA
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-link ${pathname === link.href ? "text-gold-400" : ""}`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 sm:gap-3">
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 text-muted-foreground hover:text-gold-400 transition-colors"
                aria-label="Search"
              >
                <Search size={18} />
              </button>

              {profile && (
                <>
                  <Link
                    href="/wishlist"
                    className="relative p-2 text-muted-foreground hover:text-gold-400 transition-colors"
                  >
                    <Heart size={18} />
                    {wishlistCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-gold-500 text-black text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                        {wishlistCount}
                      </span>
                    )}
                  </Link>
                  <Link
                    href="/cart"
                    className="relative p-2 text-muted-foreground hover:text-gold-400 transition-colors"
                  >
                    <ShoppingCart size={18} />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-gold-500 text-black text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                </>
              )}

              {profile ? (
                <div className="relative group">
                  <button className="flex items-center gap-2 p-2 text-muted-foreground hover:text-gold-400 transition-colors">
                    <User size={18} />
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 glass-dark rounded-sm shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                    <div className="p-3 border-b border-border">
                      <p className="text-xs text-muted-foreground">Signed in as</p>
                      <p className="text-sm text-foreground truncate">{profile.full_name || profile.phone || "User"}</p>
                    </div>
                    <Link href="/orders" className="flex items-center gap-2 px-3 py-2 text-sm hover:text-gold-400 transition-colors">
                      Orders
                    </Link>
                    {profile.is_admin && (
                      <Link href="/admin" className="flex items-center gap-2 px-3 py-2 text-sm hover:text-gold-400 transition-colors">
                        <Settings size={14} /> Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 transition-colors w-full text-left"
                    >
                      <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <Link href="/login" className="luxury-btn hidden sm:block">
                  Sign In
                </Link>
              )}

              <button
                className="lg:hidden p-2 text-muted-foreground hover:text-gold-400 transition-colors"
                onClick={() => setIsMobileOpen(!isMobileOpen)}
              >
                {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileOpen && (
          <div className="lg:hidden glass-dark border-t border-border">
            <div className="px-4 py-6 space-y-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block nav-link py-2"
                  onClick={() => setIsMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              {!profile && (
                <Link href="/login" className="luxury-btn block text-center" onClick={() => setIsMobileOpen(false)}>
                  Sign In
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-start justify-center pt-32"
          onClick={(e) => e.target === e.currentTarget && setSearchOpen(false)}
        >
          <div className="w-full max-w-2xl px-4">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="input-luxury text-xl py-5 pr-16 font-display"
                autoFocus
              />
              <button
                type="submit"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gold-400"
              >
                <Search size={22} />
              </button>
            </form>
            <p className="text-muted-foreground text-xs mt-4 tracking-widest">
              Press ESC to close
            </p>
          </div>
          <button
            className="absolute top-8 right-8 text-muted-foreground hover:text-gold-400"
            onClick={() => setSearchOpen(false)}
          >
            <X size={24} />
          </button>
        </div>
      )}
    </>
  );
}
