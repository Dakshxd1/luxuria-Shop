import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "LUXURIA — Premium Multi-Category Commerce",
  description: "Discover premium plywood, kirana essentials, and exclusive real estate. Luxury commerce redefined.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,300;1,400;1,500&family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-black text-white antialiased">
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: "#0a0a0a", color: "#f5f5f5", border: "1px solid #2a2a2a", borderRadius: "2px" },
            success: { iconTheme: { primary: "#d4af37", secondary: "#0a0a0a" } },
          }}
        />
        {children}
      </body>
    </html>
  );
}
