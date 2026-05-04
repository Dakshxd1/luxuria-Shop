export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  is_active: boolean;
  created_at: string;
};

export type Product = {
  id: string;
  category_id?: string;
  name: string;
  description?: string;
  price: number;
  unit: string;
  stock: number;
  images: string[];
  thumbnail?: string;
  is_active: boolean;
  is_featured: boolean;
  // Plywood
  thickness?: string;
  dimensions?: string;
  price_per_sqft?: number;
  // Real Estate
  unit_type?: string;
  area?: number;
  location?: string;
  contact_phone?: string;
  whatsapp_number?: string;
  property_type?: string;
  // Kirana
  weight?: string;
  brand?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  categories?: Category;
};

export type Profile = {
  id: string;
  phone?: string;
  full_name?: string;
  email?: string;
  avatar_url?: string;
  is_admin: boolean;
  created_at: string;
  updated_at?: string;
};

export type CartItem = {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  custom_length?: number;
  custom_width?: number;
  created_at: string;
  products?: Product;
};

export type WishlistItem = {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
  products?: Product;
};

export type Order = {
  id: string;
  order_number: string;
  user_id: string;
  status: "pending" | "accepted" | "processing" | "shipped" | "delivered" | "cancelled";
  payment_method: string;
  subtotal: number;
  tax: number;
  total: number;
  shipping_address?: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  notes?: string;
  invoice_url?: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  profiles?: Profile;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id?: string;
  product_name: string;
  product_image?: string;
  quantity: number;
  price: number;
  custom_length?: number;
  custom_width?: number;
  created_at: string;
};

export type Review = {
  id: string;
  user_id: string;
  product_id: string;
  rating: number;
  comment?: string;
  created_at: string;
  profiles?: Profile;
};

export type BulkOrder = {
  id: string;
  user_id?: string;
  product_id?: string;
  quantity: number;
  message?: string;
  contact_phone?: string;
  status: string;
  created_at: string;
};
