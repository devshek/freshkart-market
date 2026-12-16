import { useState } from "react";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { Archive, Pencil, Plus } from "lucide-react";

import { AdminLoading, AdminPageHeader, EmptyPanel, SearchField, StockPill } from "@/components/admin/admin-shared";
import { useFreshKartStore } from "@/components/freshkart-store";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { categoryImage, formatRupees, type Category, type Product } from "@/lib/shop";

const routeApi = getRouteApi("/_admin/admin/products");

interface ProductFormState { name: string; description: string; category: string; pricePerKg: string; stockKg: string; image: string; badge: string; pieces: string; available: boolean; popular: boolean }
const blank: ProductFormState = { name: "", description: "", category: "Curry cut", pricePerKg: "299", stockKg: "5", image: "", badge: "New", pieces: "Cut to order", available: true, popular: false };

export function ProductsPage() {
  const { hydrated, products, categories, run } = useFreshKartStore();
  const search = routeApi.useSearch();
  const navigate = useNavigate({ from: "/admin/products" });
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  if (!hydrated) return <AdminLoading />;
  const q = (search.q ?? "").toLowerCase();
  const availability = search.availability ?? "All";
  const visible = products.filter((product) => (!q || `${product.name} ${product.category}`.toLowerCase().includes(q)) && (availability === "All" || (availability === "Available" ? product.available : !product.available)));
  const update = (next: { q?: string | undefined; availability?: string | undefined }) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...next }), replace: true });
  return (
    <>
      <AdminPageHeader eyebrow="Product management" title="Cuts & prices" detail="Add products, update descriptions and images, manage prices and availability, or archive a cut without losing order history." action={<Button onClick={() => setEditing("new")}><Plus className="size-4" /> Add product</Button>} />
      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"><SearchField value={search.q ?? ""} onChange={(value) => update({ q: value || undefined })} placeholder="Search products" /><label className="flex items-center gap-2 text-xs font-bold text-muted-foreground">Availability<select aria-label="Filter products by availability" value={availability} onChange={(event) => update({ availability: event.target.value === "All" ? undefined : event.target.value })} className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground"><option>All</option><option>Available</option><option>Archived</option></select></label></div>
      {visible.length === 0 ? <EmptyPanel title="No products match" detail="Try another search or availability filter." /> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visible.map((product) => <article key={product.id} className="overflow-hidden rounded-xl border border-border bg-card"><div className="flex gap-4 p-4"><img src={product.image} alt="" className="size-20 shrink-0 rounded-lg object-cover" /><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><p className="truncate text-sm font-extrabold">{product.name}</p><StockPill product={product} /></div><p className="mt-1 text-xs text-muted-foreground">{product.category}</p><p className="mt-2 font-extrabold">{formatRupees(product.pricePerKg)}<span className="text-xs font-medium text-muted-foreground"> / kg · {product.stockKg} kg</span></p></div></div><div className="flex items-center justify-between gap-2 border-t border-border bg-page px-4 py-3"><span className="text-[11px] font-semibold text-muted-foreground">{product.popular ? "Featured on storefront" : "Standard listing"}</span><div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => setEditing(product)}><Pencil className="size-3.5" /> Edit</Button>{product.available && <Button variant="ghost" size="sm" onClick={() => void run((services) => services.products.remove(product.id), `${product.name} archived`)}><Archive className="size-3.5" /> Archive</Button>}</div></div></article>)}</div>}
      {editing && <ProductEditor product={editing === "new" ? null : editing} categories={categories} onClose={() => setEditing(null)} />}
    </>
  );
}

function ProductEditor({ product, categories, onClose }: { product: Product | null; categories: Category[]; onClose: () => void }) {
  const { run } = useFreshKartStore();
  const [form, setForm] = useState<ProductFormState>(product ? { name: product.name, description: product.description, category: product.category, pricePerKg: String(product.pricePerKg), stockKg: String(product.stockKg), image: product.image, badge: product.badge, pieces: product.pieces, available: product.available, popular: product.popular ?? false } : blank);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true);
    const input = { name: form.name, description: form.description, category: form.category, pricePerKg: Number(form.pricePerKg), stockKg: Number(form.stockKg), image: form.image || categoryImage(form.category), badge: form.badge, pieces: form.pieces, available: form.available, popular: form.popular };
    const result = product ? await run((services) => services.products.update(product.id, input), "Product updated") : await run((services) => services.products.add(input), "Product added");
    setBusy(false); if (result) onClose();
  };
  const label = "mb-1.5 block text-xs font-bold";
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl"><DialogTitle>{product ? "Edit product" : "Add a fresh cut"}</DialogTitle><DialogDescription>All fields are used on the customer storefront. Image URLs are optional; a category photo is used when blank.</DialogDescription><form onSubmit={(event) => void submit(event)} className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="product-name" className={label}>Name</label><Input id="product-name" required maxLength={60} value={form.name} onChange={(e) => set("name", e.target.value)} /></div><div><label htmlFor="product-category" className={label}>Category</label><select id="product-category" value={form.category} onChange={(e) => set("category", e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm">{categories.map((category) => <option key={category.id}>{category.name}</option>)}</select></div><div className="sm:col-span-2"><label htmlFor="product-description" className={label}>Description</label><Textarea id="product-description" required maxLength={220} value={form.description} onChange={(e) => set("description", e.target.value)} /></div><div><label htmlFor="product-price" className={label}>Price per kg (₹)</label><Input id="product-price" required type="number" min="1" step="1" value={form.pricePerKg} onChange={(e) => set("pricePerKg", e.target.value)} /></div><div><label htmlFor="product-stock" className={label}>Current stock (kg)</label><Input id="product-stock" required type="number" min="0" step="0.1" value={form.stockKg} onChange={(e) => set("stockKg", e.target.value)} /></div><div><label htmlFor="product-badge" className={label}>Storefront badge</label><Input id="product-badge" required value={form.badge} onChange={(e) => set("badge", e.target.value)} /></div><div><label htmlFor="product-pieces" className={label}>Cut / pieces note</label><Input id="product-pieces" required value={form.pieces} onChange={(e) => set("pieces", e.target.value)} /></div><div className="sm:col-span-2"><label htmlFor="product-image" className={label}>Image URL</label><Input id="product-image" type="url" placeholder="https://…" value={form.image} onChange={(e) => set("image", e.target.value)} /><p className="mt-1 text-[11px] text-muted-foreground">Use an approved hosted product photo. No file storage is connected in this frontend demo.</p></div><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.available} onChange={(e) => set("available", e.target.checked)} className="size-4 accent-[var(--primary)]" /> Available to order</label><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.popular} onChange={(e) => set("popular", e.target.checked)} className="size-4 accent-[var(--primary)]" /> Feature as popular</label><div className="flex justify-end gap-2 sm:col-span-2"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? "Saving…" : product ? "Save product" : "Add product"}</Button></div></form></DialogContent></Dialog>;
}
