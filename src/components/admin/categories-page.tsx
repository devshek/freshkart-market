import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus } from "lucide-react";

import { AdminLoading, AdminPageHeader } from "@/components/admin/admin-shared";
import { useFreshKartStore } from "@/components/freshkart-store";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { categoryImage, type Category } from "@/lib/shop";

export function CategoriesPage() {
  const { hydrated, categories, products, run } = useFreshKartStore();
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  if (!hydrated) return <AdminLoading />;
  const sorted = [...categories].sort((a, b) => a.displayOrder - b.displayOrder);
  const move = async (category: Category, direction: -1 | 1) => {
    const index = sorted.findIndex((row) => row.id === category.id);
    const other = sorted[index + direction];
    if (!other) return;
    const first = await run((services) => services.categories.update(category.id, { displayOrder: other.displayOrder }));
    if (first) await run((services) => services.categories.update(other.id, { displayOrder: category.displayOrder }), "Display order updated");
  };
  return <>
    <AdminPageHeader eyebrow="Category management" title="Shop categories" detail="Manage category names, notes, images, visibility and the order customers see." action={<Button onClick={() => setEditing("new")}><Plus className="size-4" /> Add category</Button>} />
    <div className="overflow-hidden rounded-xl border border-border bg-card"><div className="hidden grid-cols-[80px_1fr_120px_160px] gap-4 bg-page px-5 py-3 text-xs font-bold text-muted-foreground sm:grid"><span>Image</span><span>Category</span><span>Products</span><span>Actions</span></div><ul className="divide-y divide-border">{sorted.map((category, index) => <li key={category.id} className="grid gap-4 p-4 sm:grid-cols-[80px_1fr_120px_160px] sm:items-center sm:px-5"><img src={category.image} alt="" className="size-16 rounded-lg object-cover" /><div><p className="text-sm font-extrabold">{category.name}</p><p className="mt-1 text-xs text-muted-foreground">{category.note}</p><button type="button" onClick={() => void run((services) => services.categories.update(category.id, { active: !category.active }), `${category.name} ${category.active ? "hidden" : "shown"} on storefront`)} className={category.active ? "mt-2 text-[11px] font-bold text-success" : "mt-2 text-[11px] font-bold text-muted-foreground"}>{category.active ? "Visible · click to hide" : "Hidden · click to show"}</button></div><p className="text-xs font-semibold text-muted-foreground">{products.filter((product) => product.category === category.name).length} products</p><div className="flex flex-wrap gap-1"><Button variant="ghost" size="icon" disabled={index === 0} onClick={() => void move(category, -1)} aria-label={`Move ${category.name} up`}><ArrowUp className="size-4" /></Button><Button variant="ghost" size="icon" disabled={index === sorted.length - 1} onClick={() => void move(category, 1)} aria-label={`Move ${category.name} down`}><ArrowDown className="size-4" /></Button><Button variant="outline" size="sm" onClick={() => setEditing(category)}><Pencil className="size-3.5" /> Edit</Button></div></li>)}</ul></div>
    {editing && <CategoryEditor category={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
  </>;
}

function CategoryEditor({ category, onClose }: { category: Category | null; onClose: () => void }) {
  const { run } = useFreshKartStore();
  const [name, setName] = useState(category?.name ?? "");
  const [note, setNote] = useState(category?.note ?? "");
  const [image, setImage] = useState(category?.image ?? "");
  const [active, setActive] = useState(category?.active ?? true);
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true);
    const input = { name, note, image: image || categoryImage(name), active };
    const result = category ? await run((services) => services.categories.update(category.id, input), "Category updated") : await run((services) => services.categories.add(input), "Category added");
    setBusy(false); if (result) onClose();
  };
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent><DialogTitle>{category ? "Edit category" : "Add category"}</DialogTitle><DialogDescription>Categories appear in the storefront filters and category cards.</DialogDescription><form onSubmit={(event) => void submit(event)} className="space-y-4"><div><label htmlFor="category-name" className="mb-1.5 block text-xs font-bold">Name</label><Input id="category-name" required value={name} onChange={(e) => setName(e.target.value)} /></div><div><label htmlFor="category-note" className="mb-1.5 block text-xs font-bold">Short note</label><Input id="category-note" required maxLength={60} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Freshly prepared favourites" /></div><div><label htmlFor="category-image" className="mb-1.5 block text-xs font-bold">Image URL</label><Input id="category-image" type="url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://…" /></div><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="size-4 accent-[var(--primary)]" /> Show on storefront</label><div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save category"}</Button></div></form></DialogContent></Dialog>;
}
