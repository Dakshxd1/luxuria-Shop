"use client";
import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/utils";
import { Plus, Pencil, Trash2, X, Loader2, Upload, ImageIcon } from "lucide-react";
import type { Product, Category } from "@/types";
import toast from "react-hot-toast";

const INITIAL_FORM = {
  name: "", description: "", price: "", unit: "piece", stock: "",
  category_id: "", thumbnail: "", images: [] as string[],
  is_active: true, is_featured: false,
  thickness: "", dimensions: "", price_per_sqft: "",
  unit_type: "", area: "", location: "", contact_phone: "",
  whatsapp_number: "", property_type: "", weight: "", brand: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    const [{ data: prods }, { data: cats }] = await Promise.all([
      supabase.from("products").select("*, categories(name,slug)").order("created_at", { ascending: false }),
      supabase.from("categories").select("*").eq("is_active", true),
    ]);
    setProducts(prods || []);
    setCategories(cats || []);
    setLoading(false);
  }

  async function uploadToCloudinary(file: File): Promise<string | null> {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    if (!cloudName) { toast.error("Cloudinary not configured"); return null; }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "luxuria_products");
    formData.append("folder", "luxuria");

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) { toast.error("Upload failed"); return null; }
    const data = await res.json();
    return data.secure_url;
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);

    const urls: string[] = [];
    for (const file of files) {
      const url = await uploadToCloudinary(file);
      if (url) urls.push(url);
    }

    if (urls.length) {
      setForm(prev => ({
        ...prev,
        thumbnail: prev.thumbnail || urls[0],
        images: [...prev.images, ...urls],
      }));
      toast.success(`${urls.length} image(s) uploaded`);
    }
    setUploading(false);
  }

  function openEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description || "",
      price: String(product.price),
      unit: product.unit,
      stock: String(product.stock),
      category_id: product.category_id || "",
      thumbnail: product.thumbnail || "",
      images: product.images || [],
      is_active: product.is_active,
      is_featured: product.is_featured,
      thickness: product.thickness || "",
      dimensions: product.dimensions || "",
      price_per_sqft: product.price_per_sqft ? String(product.price_per_sqft) : "",
      unit_type: product.unit_type || "",
      area: product.area ? String(product.area) : "",
      location: product.location || "",
      contact_phone: product.contact_phone || "",
      whatsapp_number: product.whatsapp_number || "",
      property_type: product.property_type || "",
      weight: product.weight || "",
      brand: product.brand || "",
    });
    setShowForm(true);
  }

  function openNew() {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setShowForm(true);
  }

  async function handleSave() {
    if (!form.name || !form.price) { toast.error("Name and price are required"); return; }
    setSaving(true);

    const payload = {
      name: form.name,
      description: form.description || null,
      price: Number(form.price),
      unit: form.unit,
      stock: Number(form.stock) || 0,
      category_id: form.category_id || null,
      thumbnail: form.thumbnail || null,
      images: form.images,
      is_active: form.is_active,
      is_featured: form.is_featured,
      thickness: form.thickness || null,
      dimensions: form.dimensions || null,
      price_per_sqft: form.price_per_sqft ? Number(form.price_per_sqft) : null,
      unit_type: form.unit_type || null,
      area: form.area ? Number(form.area) : null,
      location: form.location || null,
      contact_phone: form.contact_phone || null,
      whatsapp_number: form.whatsapp_number || null,
      property_type: form.property_type || null,
      weight: form.weight || null,
      brand: form.brand || null,
    };

    let error;
    if (editingId) {
      ({ error } = await supabase.from("products").update(payload).eq("id", editingId));
    } else {
      ({ error } = await supabase.from("products").insert(payload));
    }

    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(editingId ? "Product updated!" : "Product created!");
    setShowForm(false);
    loadData();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) { toast.error("Failed to delete"); return; }
    toast.success("Product deleted");
    setProducts(prev => prev.filter(p => p.id !== id));
  }

  const selectedCategory = categories.find(c => c.id === form.category_id);
  const isPlywood = selectedCategory?.slug === "plywood";
  const isRealEstate = selectedCategory?.slug === "real-estate";

  const filtered = products.filter(p =>
    !searchQ || p.name.toLowerCase().includes(searchQ.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl">
            Products <span className="gold-text italic">Management</span>
          </h1>
          <p className="text-muted-foreground text-sm mt-1">{products.length} total products</p>
        </div>
        <button onClick={openNew} className="luxury-btn flex items-center gap-2">
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Search */}
      <input
        type="text"
        value={searchQ}
        onChange={e => setSearchQ(e.target.value)}
        placeholder="Search products..."
        className="input-luxury mb-6 max-w-sm"
      />

      {/* Products Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="animate-spin text-gold-400" size={32} />
        </div>
      ) : (
        <div className="luxury-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-zinc-900/50">
                  <th className="text-left px-4 py-3 text-xs tracking-widest text-muted-foreground">PRODUCT</th>
                  <th className="text-left px-4 py-3 text-xs tracking-widest text-muted-foreground hidden sm:table-cell">CATEGORY</th>
                  <th className="text-left px-4 py-3 text-xs tracking-widest text-muted-foreground">PRICE</th>
                  <th className="text-left px-4 py-3 text-xs tracking-widest text-muted-foreground hidden md:table-cell">STOCK</th>
                  <th className="text-left px-4 py-3 text-xs tracking-widest text-muted-foreground">STATUS</th>
                  <th className="text-right px-4 py-3 text-xs tracking-widest text-muted-foreground">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id} className="border-b border-border hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-zinc-900 flex-shrink-0 overflow-hidden">
                          {product.thumbnail ? (
                            <img src={product.thumbnail} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon size={14} className="text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium line-clamp-1">{product.name}</p>
                          {product.is_featured && (
                            <span className="text-[9px] text-gold-400 tracking-widest">FEATURED</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="text-muted-foreground">{(product as Product & { categories?: { name: string } }).categories?.name || "—"}</span>
                    </td>
                    <td className="px-4 py-3 font-mono">{formatPrice(product.price)}</td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className={product.stock <= 5 ? "text-red-400" : "text-muted-foreground"}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 ${product.is_active ? "text-green-400 bg-green-400/10" : "text-red-400 bg-red-400/10"}`}>
                        {product.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEdit(product)}
                          className="p-1.5 text-muted-foreground hover:text-gold-400 transition-colors"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-1.5 text-muted-foreground hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-end bg-black/60">
          <div className="w-full max-w-lg h-full bg-zinc-950 border-l border-border overflow-y-auto">
            <div className="sticky top-0 bg-zinc-950 border-b border-border px-6 py-4 flex items-center justify-between z-10">
              <h2 className="font-display text-xl">{editingId ? "Edit Product" : "New Product"}</h2>
              <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Image Upload */}
              <div>
                <label className="text-xs tracking-widest text-muted-foreground block mb-2">PRODUCT IMAGES</label>
                <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="luxury-btn-outline w-full flex items-center justify-center gap-2 py-3"
                >
                  {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                  {uploading ? "Uploading..." : "Upload Images (Cloudinary)"}
                </button>
                {form.images.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {form.images.map((img, i) => (
                      <div key={i} className="relative w-16 h-16 group">
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        <button
                          onClick={() => setForm(prev => ({ ...prev, images: prev.images.filter((_, j) => j !== i), thumbnail: i === 0 ? prev.images[1] || "" : prev.thumbnail }))}
                          className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X size={14} className="text-red-400" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Basic fields */}
              {[
                { label: "PRODUCT NAME *", key: "name", type: "text", placeholder: "Enter product name" },
                { label: "DESCRIPTION", key: "description", type: "textarea", placeholder: "Product description" },
                { label: "PRICE (₹) *", key: "price", type: "number", placeholder: "0" },
                { label: "STOCK QUANTITY", key: "stock", type: "number", placeholder: "0" },
                { label: "BRAND", key: "brand", type: "text", placeholder: "Brand name" },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key}>
                  <label className="text-xs tracking-widest text-muted-foreground block mb-2">{label}</label>
                  {type === "textarea" ? (
                    <textarea
                      value={(form as Record<string, string | boolean | string[]>)[key] as string}
                      onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                      placeholder={placeholder}
                      rows={3}
                      className="input-luxury resize-none text-sm"
                    />
                  ) : (
                    <input
                      type={type}
                      value={(form as Record<string, string | boolean | string[]>)[key] as string}
                      onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                      placeholder={placeholder}
                      className="input-luxury text-sm"
                    />
                  )}
                </div>
              ))}

              {/* Category */}
              <div>
                <label className="text-xs tracking-widest text-muted-foreground block mb-2">CATEGORY</label>
                <select
                  value={form.category_id}
                  onChange={e => setForm(prev => ({ ...prev, category_id: e.target.value }))}
                  className="input-luxury text-sm bg-black"
                >
                  <option value="">Select category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Plywood fields */}
              {isPlywood && (
                <div className="border border-gold-500/20 p-4 space-y-3">
                  <p className="text-xs text-gold-400 tracking-widest">PLYWOOD DETAILS</p>
                  {[
                    { label: "THICKNESS", key: "thickness", placeholder: "e.g. 18mm" },
                    { label: "DIMENSIONS", key: "dimensions", placeholder: "e.g. 8x4 ft" },
                    { label: "PRICE PER SQFT (₹)", key: "price_per_sqft", placeholder: "e.g. 45" },
                  ].map(({ label, key, placeholder }) => (
                    <div key={key}>
                      <label className="text-xs tracking-widest text-muted-foreground block mb-1">{label}</label>
                      <input
                        type="text"
                        value={(form as Record<string, string | boolean | string[]>)[key] as string}
                        onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                        placeholder={placeholder}
                        className="input-luxury text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Real estate fields */}
              {isRealEstate && (
                <div className="border border-blue-500/20 p-4 space-y-3">
                  <p className="text-xs text-blue-400 tracking-widest">REAL ESTATE DETAILS</p>
                  {[
                    { label: "LOCATION", key: "location", placeholder: "e.g. Sector 15, Gurgaon" },
                    { label: "PROPERTY TYPE", key: "property_type", placeholder: "e.g. Plot, House" },
                    { label: "AREA", key: "area", placeholder: "e.g. 500" },
                    { label: "CONTACT PHONE", key: "contact_phone", placeholder: "+91..." },
                    { label: "WHATSAPP NUMBER", key: "whatsapp_number", placeholder: "91..." },
                  ].map(({ label, key, placeholder }) => (
                    <div key={key}>
                      <label className="text-xs tracking-widest text-muted-foreground block mb-1">{label}</label>
                      <input
                        type="text"
                        value={(form as Record<string, string | boolean | string[]>)[key] as string}
                        onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                        placeholder={placeholder}
                        className="input-luxury text-sm"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="text-xs tracking-widest text-muted-foreground block mb-1">UNIT TYPE</label>
                    <select
                      value={form.unit_type}
                      onChange={e => setForm(prev => ({ ...prev, unit_type: e.target.value }))}
                      className="input-luxury text-sm bg-black"
                    >
                      <option value="">Select unit</option>
                      {["gaj", "bigha", "killa", "sqft", "sqm", "acre"].map(u => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Kirana fields */}
              {selectedCategory?.slug === "kirana" && (
                <div className="border border-green-500/20 p-4 space-y-3">
                  <p className="text-xs text-green-400 tracking-widest">KIRANA DETAILS</p>
                  <div>
                    <label className="text-xs tracking-widest text-muted-foreground block mb-1">WEIGHT / QUANTITY</label>
                    <input
                      type="text"
                      value={form.weight}
                      onChange={e => setForm(prev => ({ ...prev, weight: e.target.value }))}
                      placeholder="e.g. 500g, 1kg, 250ml"
                      className="input-luxury text-sm"
                    />
                  </div>
                </div>
              )}

              {/* Toggles */}
              <div className="flex gap-6">
                {[
                  { label: "Active", key: "is_active" },
                  { label: "Featured", key: "is_featured" },
                ].map(({ label, key }) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <div
                      onClick={() => setForm(prev => ({ ...prev, [key]: !(prev as Record<string, boolean | string | string[]>)[key] }))}
                      className={`w-10 h-5 rounded-full transition-colors relative ${(form as Record<string, boolean | string | string[]>)[key] ? "bg-gold-500" : "bg-zinc-700"}`}
                    >
                      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${(form as Record<string, boolean | string | string[]>)[key] ? "translate-x-5" : "translate-x-0.5"}`} />
                    </div>
                    <span className="text-sm text-muted-foreground">{label}</span>
                  </label>
                ))}
              </div>

              <button
                onClick={handleSave}
                disabled={saving}
                className="luxury-btn w-full flex items-center justify-center gap-2"
              >
                {saving ? <Loader2 size={16} className="animate-spin" /> : (editingId ? "Save Changes" : "Create Product")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
