import { useState } from "react";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { Boxes, Minus, Plus } from "lucide-react";

import { AdminLoading, AdminPageHeader, EmptyPanel, StockPill } from "@/components/admin/admin-shared";
import { useFreshKartStore } from "@/components/freshkart-store";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatDateTime, stockLevel, type Product } from "@/lib/shop";

const routeApi = getRouteApi("/_admin/admin/inventory");

export function InventoryPage() {
  const { hydrated, products, stockHistory } = useFreshKartStore();
  const search = routeApi.useSearch();
  const navigate = useNavigate({ from: "/admin/inventory" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  if (!hydrated) return <AdminLoading />;
  const view = search.view ?? "All";
  const visible = products.filter((product) => view !== "Low stock" || stockLevel(product) !== "ok");
  const selected = products.find((product) => product.id === selectedId) ?? null;
  return <>
    <AdminPageHeader eyebrow="Inventory" title="Stock control" detail="See current quantities, respond to low-stock alerts and keep a dated reason for every manual adjustment." action={<label className="flex items-center gap-2 text-xs font-bold text-muted-foreground">View<select aria-label="Filter inventory" value={view} onChange={(event) => void navigate({ to: ".", search: (prev) => ({ ...prev, view: event.target.value === "All" ? undefined : event.target.value }), replace: true })} className="h-9 rounded-md border border-input bg-card px-3 text-sm text-foreground"><option>All</option><option>Low stock</option></select></label>} />
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <section>{visible.length === 0 ? <EmptyPanel title="No low-stock cuts" detail="Every available product is above the low-stock threshold." /> : <div className="overflow-x-auto rounded-xl border border-border bg-card"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-page text-xs text-muted-foreground"><tr><th className="px-5 py-3">Product</th><th className="px-5 py-3">Current stock</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"><span className="sr-only">Adjust</span></th></tr></thead><tbody className="divide-y divide-border">{visible.map((product) => <tr key={product.id}><td className="px-5 py-4"><p className="font-bold">{product.name}</p><p className="text-xs text-muted-foreground">{product.category}</p></td><td className="px-5 py-4 font-extrabold">{product.stockKg} kg</td><td className="px-5 py-4"><StockPill product={product} /></td><td className="px-5 py-4"><Button size="sm" variant="outline" onClick={() => setSelectedId(product.id)}>Adjust stock</Button></td></tr>)}</tbody></table></div>}</section>
      <section className="rounded-xl border border-border bg-card p-5"><div className="flex items-center gap-2"><Boxes className="size-5 text-primary" /><div><h2 className="font-extrabold">Stock history</h2><p className="text-xs text-muted-foreground">Latest manual adjustments</p></div></div>{stockHistory.length === 0 ? <p className="mt-6 rounded-lg bg-page p-5 text-center text-xs leading-5 text-muted-foreground">No manual adjustments yet. Choose “Adjust stock” to record the first one.</p> : <ul className="mt-5 space-y-4">{stockHistory.slice(0, 12).map((event) => { const product = products.find((row) => row.id === event.productId); return <li key={event.id} className="border-b border-border pb-4 last:border-0"><div className="flex justify-between gap-3 text-xs"><p className="font-bold">{product?.name ?? "Archived product"}</p><p className={event.changeKg > 0 ? "font-extrabold text-success" : "font-extrabold text-destructive"}>{event.changeKg > 0 ? "+" : ""}{event.changeKg} kg</p></div><p className="mt-1 text-xs text-muted-foreground">{event.reason} · now {event.resultingKg} kg</p><p className="mt-1 text-[10px] text-muted-foreground">{formatDateTime(event.at)}</p></li>; })}</ul>}</section>
    </div>
    {selected && <StockEditor product={selected} onClose={() => setSelectedId(null)} />}
  </>;
}

function StockEditor({ product, onClose }: { product: Product; onClose: () => void }) {
  const { run } = useFreshKartStore();
  const [amount, setAmount] = useState("1");
  const [direction, setDirection] = useState<1 | -1>(1);
  const [reason, setReason] = useState("Fresh stock received");
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true);
    const result = await run((services) => services.inventory.adjustStock(product.id, Number(amount) * direction, reason), "Stock adjustment saved");
    setBusy(false); if (result) onClose();
  };
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent><DialogTitle>Adjust {product.name}</DialogTitle><DialogDescription>Current stock: {product.stockKg} kg. Removing more than the available quantity is blocked.</DialogDescription><form onSubmit={(event) => void submit(event)} className="space-y-4"><div className="grid grid-cols-2 gap-2"><Button type="button" variant={direction === 1 ? "default" : "outline"} onClick={() => setDirection(1)}><Plus className="size-4" /> Add stock</Button><Button type="button" variant={direction === -1 ? "default" : "outline"} onClick={() => setDirection(-1)}><Minus className="size-4" /> Remove stock</Button></div><div><label htmlFor="stock-amount" className="mb-1.5 block text-xs font-bold">Amount (kg)</label><Input id="stock-amount" type="number" min="0.1" step="0.1" required value={amount} onChange={(e) => setAmount(e.target.value)} /></div><div><label htmlFor="stock-reason" className="mb-1.5 block text-xs font-bold">Reason</label><select id="stock-reason" value={reason} onChange={(e) => setReason(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"><option>Fresh stock received</option><option>Stock count correction</option><option>Damaged or discarded</option><option>Returned to supplier</option><option>Other manual adjustment</option></select></div><div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save adjustment"}</Button></div></form></DialogContent></Dialog>;
}
