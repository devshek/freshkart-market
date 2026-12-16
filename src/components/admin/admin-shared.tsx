import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Loader2, PackageSearch, Search, type LucideIcon } from "lucide-react";

import { useFreshKartStore } from "@/components/freshkart-store";
import { OrderItemsList, OrderTimeline, StatusBadge } from "@/components/order-ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatAddress, formatDateTime, formatRupees, nextStage, stockLevel, type Order, type OrderStatus, type Product, type ShopServices } from "@/lib/shop";
import { cn } from "@/lib/utils";

export function AdminPageHeader({ eyebrow, title, detail, action }: { eyebrow: string; title: string; detail: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-extrabold uppercase text-primary">{eyebrow}</p><h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">{title}</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{detail}</p></div>{action}</div>;
}

export function AdminLoading() {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-80 sm:col-span-2 lg:col-span-4" /></div>;
}

export function MetricCard({ label, value, note, icon: Icon, tone = "default" }: { label: string; value: string | number; note: string; icon: LucideIcon; tone?: "default" | "warning" | "success" }) {
  return <div className="rounded-xl border border-border bg-card p-4 sm:p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold text-muted-foreground">{label}</p><p className="mt-2 text-2xl font-extrabold">{value}</p></div><span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", tone === "warning" ? "bg-warning-soft text-warning" : tone === "success" ? "bg-success-soft text-success" : "bg-accent text-primary")}><Icon className="size-4" /></span></div><p className="mt-2 text-[11px] text-muted-foreground">{note}</p></div>;
}

export function SearchField({ value, onChange, placeholder = "Search" }: { value: string; onChange: (value: string) => void; placeholder?: string }) {
  return <div className="relative w-full sm:max-w-xs"><Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" /><Input value={value} onChange={(event) => onChange(event.target.value)} aria-label={placeholder} placeholder={placeholder} className="bg-card pl-9" /></div>;
}

export function EmptyPanel({ title, detail }: { title: string; detail: string }) {
  return <div className="rounded-xl border border-dashed border-border bg-card px-5 py-12 text-center"><PackageSearch className="mx-auto size-8 text-muted-foreground" /><h2 className="mt-3 font-extrabold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{detail}</p></div>;
}

export function StockPill({ product }: { product: Product }) {
  const level = stockLevel(product);
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold", level === "out" ? "bg-muted text-muted-foreground" : level === "low" ? "bg-warning-soft text-warning" : "bg-success-soft text-success")}>{level === "out" ? "Unavailable" : level === "low" ? "Low stock" : "In stock"}</span>;
}

export function SalesBars({ data, currency = false }: { data: Array<{ label: string; value: number }>; currency?: boolean }) {
  const max = Math.max(1, ...data.map((row) => row.value));
  return <div className="flex h-52 items-end gap-2 sm:gap-3" role="img" aria-label={data.map((row) => `${row.label}: ${currency ? formatRupees(row.value) : row.value}`).join(", ")}>{data.map((row) => <div key={row.label} className="flex min-w-0 flex-1 flex-col items-center gap-2"><p className="text-[10px] font-bold text-muted-foreground">{row.value > 0 ? (currency ? `₹${Math.round(row.value / 100) / 10}k` : row.value) : ""}</p><div className="flex h-36 w-full items-end rounded-t-md bg-page"><div className="w-full rounded-t-md bg-primary transition-all" style={{ height: `${Math.max(row.value > 0 ? 5 : 0, (row.value / max) * 100)}%` }} /></div><p className="truncate text-[10px] font-semibold text-muted-foreground">{row.label}</p></div>)}</div>;
}

export function OrderDetailsDialog({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const { riders, run } = useFreshKartStore();
  const [busy, setBusy] = useState(false);
  if (!order) return null;
  const next = nextStage(order.status);
  const act = async (action: (services: ShopServices) => Promise<unknown>, success: string) => {
    setBusy(true);
    await run(action, success);
    setBusy(false);
  };
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <div className="flex flex-wrap items-center gap-3"><DialogTitle>{order.id}</DialogTitle><StatusBadge status={order.status} /></div>
        <DialogDescription>{formatDateTime(order.placedAt)} · {order.customerName} · {order.mobile}</DialogDescription>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-5">
            <div className="rounded-lg bg-page p-4"><h3 className="text-sm font-extrabold">Items & payment</h3><div className="mt-3"><OrderItemsList order={order} /></div></div>
            <div className="rounded-lg border border-border p-4 text-sm"><h3 className="font-extrabold">Delivery</h3><p className="mt-2 leading-6 text-muted-foreground">{formatAddress(order.address)}</p>{order.address.landmark && <p className="text-xs text-muted-foreground">Landmark: {order.address.landmark}</p>}{order.address.instructions && <p className="mt-2 text-xs italic text-muted-foreground">“{order.address.instructions}”</p>}{order.failureReason && <p className="mt-2 text-xs font-semibold text-destructive">Failed: {order.failureReason}</p>}</div>
            <div><h3 className="mb-3 text-sm font-extrabold">Progress</h3><OrderTimeline order={order} compact /></div>
          </div>
          <div className="space-y-4">
            <label className="block text-xs font-bold">Order status<select aria-label={`Update status for ${order.id}`} value={order.status} disabled={busy || !next} onChange={(event) => void act((services) => services.orders.updateStatus(order.id, event.target.value as OrderStatus), "Status updated")} className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-medium"><option value={order.status}>{order.status}</option>{next && <option value={next}>{next}</option>}{next && <option value="Cancelled">Cancelled</option>}</select></label>
            <label className="block text-xs font-bold">Delivery partner<select aria-label={`Assign rider for ${order.id}`} value={order.riderId ?? ""} disabled={busy || order.status === "Out for Delivery" || order.status === "Delivered" || order.status === "Cancelled"} onChange={(event) => void act((services) => services.orders.assignRider(order.id, event.target.value || null), "Delivery partner updated")} className="mt-2 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm font-medium"><option value="">Unassigned</option>{riders.filter((rider) => rider.onDuty || rider.id === order.riderId).map((rider) => <option key={rider.id} value={rider.id}>{rider.name}{rider.onDuty ? "" : " (off duty)"}</option>)}</select></label>
            {busy && <p className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Saving changes…</p>}
            <div className="rounded-lg bg-accent p-4 text-xs leading-5 text-muted-foreground">Rider assignment is allowed until pickup. Status moves forward only; delivered and cancelled orders are locked.</div>
            <Button asChild variant="outline" className="w-full"><Link to="/track-order" search={{ id: order.id, mobile: order.mobile }}>Open customer tracking <ArrowRight className="size-4" /></Link></Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

