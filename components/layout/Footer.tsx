import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-1">
            <span className="font-display text-3xl gold-text tracking-[0.15em] font-bold">
              LUXURIA
            </span>
            <p className="text-muted-foreground text-sm mt-4 leading-relaxed">
              Premium commerce platform for discerning customers. Quality above all.
            </p>
          </div>
          <div>
            <h4 className="section-label mb-6">Categories</h4>
            <ul className="space-y-3">
              {["Plywood", "Kirana", "Real Estate"].map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/category/${cat.toLowerCase().replace(" ", "-")}`}
                    className="text-sm text-muted-foreground hover:text-gold-400 transition-colors"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="section-label mb-6">Account</h4>
            <ul className="space-y-3">
              {[
                { label: "My Orders", href: "/orders" },
                { label: "Wishlist", href: "/wishlist" },
                { label: "Cart", href: "/cart" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-gold-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="section-label mb-6">Contact</h4>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>support@luxuria.com</p>
              <p>+91 98765 43210</p>
              <p>Mon–Sat, 9AM–6PM IST</p>
            </div>
          </div>
        </div>
        <div className="border-t border-border mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground tracking-widest">
            © {new Date().getFullYear()} LUXURIA. ALL RIGHTS RESERVED.
          </p>
          <p className="text-xs text-muted-foreground">
            Crafted with precision & care
          </p>
        </div>
      </div>
    </footer>
  );
}
