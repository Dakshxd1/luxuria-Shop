# LUXURIA — Dark Luxury Multi-Category Commerce Platform

> Premium Next.js + Supabase e-commerce platform for Plywood, Kirana & Real Estate

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green?logo=supabase)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-blue?logo=tailwindcss)

---

## ✨ Features

### User Side
- 📱 **Phone OTP Login** via Supabase (persistent sessions — no re-login)
- 🏠 **Home** — Luxury hero, category highlights, featured products
- 🪵 **Plywood** — Products with thickness/dimensions, custom size price calculator
- 🛒 **Kirana** — Simple grocery with add-to-cart
- 🏘️ **Real Estate** — Listings with Click-to-Call + WhatsApp integration
- 🛍️ **Cart & Checkout** — Cash on Delivery
- 📦 **Orders** — Status tracking + Invoice PDF download
- ❤️ **Wishlist** — Save & move to cart
- ⭐ **Reviews & Ratings** — Per product
- 🔍 **Search & Filter** — Global search + category filters
- 📋 **Bulk Orders** — Request form for large quantities

### Admin Panel (`/admin`)
- 🔒 Secured by `is_admin` flag in Supabase
- ➕ Add/Edit/Delete products with **Cloudinary image upload**
- 📋 Manage orders — accept, cancel, update status
- 👥 View users, grant/revoke admin access
- 📊 Dashboard with revenue stats

---

## 🚀 Quick Setup

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/shop.git
cd shop
npm install
```

### 2. Environment Variables
```bash
cp .env.example .env.local
```

Fill in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xsiutzwucvtsuwxkphvx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
```

### 3. Supabase Setup
Your database schema is **already applied** to the connected Supabase project.

Tables created:
- `profiles` — User profiles with `is_admin` flag
- `categories` — plywood, kirana, real-estate (pre-seeded)
- `products` — All product types
- `cart`, `wishlist`, `orders`, `order_items`
- `reviews`, `bulk_orders`

**Enable Phone Auth** in Supabase Dashboard:
1. Go to **Authentication → Providers**
2. Enable **Phone** provider
3. Add Twilio or your SMS provider credentials

### 4. Cloudinary Setup
1. Create a free account at [cloudinary.com](https://cloudinary.com)
2. Go to **Settings → Upload**
3. Create an **Upload Preset** named `luxuria_products` (unsigned)
4. Add your Cloud Name to `.env.local`

### 5. Make Yourself Admin
After signing up with your phone number, run this SQL in Supabase:
```sql
UPDATE public.profiles
SET is_admin = true
WHERE phone = '+91XXXXXXXXXX';
```

### 6. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
shop/
├── app/
│   ├── page.tsx                 # Home page
│   ├── login/page.tsx           # Phone OTP login
│   ├── category/[slug]/         # Category pages
│   ├── product/[id]/            # Product detail
│   ├── cart/page.tsx            # Cart + checkout
│   ├── orders/page.tsx          # Order history + invoice
│   ├── wishlist/page.tsx        # Wishlist
│   ├── search/page.tsx          # Search results
│   ├── bulk-order/page.tsx      # Bulk order form
│   └── admin/                   # Admin panel
│       ├── page.tsx             # Dashboard
│       ├── products/page.tsx    # Product management
│       ├── orders/page.tsx      # Order management
│       └── users/page.tsx       # User management
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx           # Sticky nav with search
│   │   └── Footer.tsx
│   └── product/
│       └── ProductCard.tsx      # Reusable product card
├── lib/
│   ├── supabase/
│   │   ├── client.ts            # Browser client
│   │   └── server.ts            # Server client
│   ├── utils.ts                 # Formatters, helpers
│   └── invoice.ts               # PDF invoice generator
├── types/index.ts               # TypeScript types
├── middleware.ts                 # Session refresh
└── tailwind.config.ts           # Dark luxury theme
```

---

## 🗄️ Database Schema

```sql
profiles        -- id, phone, full_name, is_admin
categories      -- id, name, slug, description, image_url
products        -- id, category_id, name, price, stock, images[]
                -- + plywood: thickness, dimensions, price_per_sqft
                -- + real_estate: unit_type, area, location, contact_phone
                -- + kirana: weight, brand
cart            -- user_id, product_id, quantity, custom_length, custom_width
wishlist        -- user_id, product_id
orders          -- user_id, status, total, shipping_address (JSONB)
order_items     -- order_id, product_id, quantity, price
reviews         -- user_id, product_id, rating, comment
bulk_orders     -- user_id, product_id, quantity, contact_phone
```

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary Font | Cormorant Garamond (Display) |
| Body Font | DM Sans |
| Background | `#0a0a0a` |
| Gold Accent | `#d4af37` |
| Border | `rgba(255,255,255,0.08)` |

---

## 🚢 Deploy to Vercel

```bash
npm run build  # verify no errors
vercel --prod
```

Set environment variables in Vercel dashboard.

---

## 📞 Real Estate Contact Flow

```
User clicks "Interested"
  ↓
📞 Call Now → tel:+91XXXXXXXXXX
💬 WhatsApp → wa.me/91XXXXXXXXXX?text=Hi, I'm interested in [Property Name]
```

---

## 🔐 Session Persistence

Supabase handles refresh tokens automatically via `middleware.ts`. Users stay logged in across sessions — no repeated OTP required.

---

## 📄 License

MIT © 2024 Luxuria Commerce
