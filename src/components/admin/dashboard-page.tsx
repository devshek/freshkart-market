import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Bike, CheckCircle2, ChefHat, CircleDollarSign, Clock3, Package, ShoppingBag, TriangleAlert, Truck } from "lucide-react";

import { AdminLoading, AdminPageHeader, MetricCard, OrderDetailsDialog, SalesBars } from "@/components/admin/admin-shared";
import { useFreshKartStore } from "@/components/freshkart-store";
import { StatusBadge } from "@/components/order-ui";
import { Button } from "@/components/ui/button";
import { formatRupees, isActiveOrder, LOW_STOCK_KG, stockLevel } from "@/lib/shop";

export function DashboardPage() {
  const { hydrated, orders, products, riders } = useFreshKartStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  if (!hydrated) return <AdminLoading />;
  const active = orders.filter(isActiveOrder);
  const delivered = orders.filter((order) => order.status === "Delivered");
  const revenue = delivered.reduce((sum, order) => sum + (order.amountCollected ?? order.total), 0);
  const low = products.filter((product) => stockLevel(product) !== "ok");
  const selected = orders.find((order) => order.id === selectedId) ?? null;
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - (6 - index));
    const next = new Date(date); next.setDate(next.getDate() + 1);
    const rows = delivered.filter((order) => { const at = new Date(order.placedAt); return at >= date && at < next; });
    return { label: new Intl.DateTimeFormat("en-IN", { weekday: "short" }).format(date), value: rows.reduce((sum, order) => sum + (order.amountCollected ?? order.total), 0) };
  });
  const metrics = [
    { label: "Total orders", value: orders.length, note: `${active.length} currently active`, icon: ShoppingBag },
    { label: "Collected revenue", value: formatRupees(revenue), note: `${delivered.length} delivered orders`, icon: CircleDollarSign, tone: "success" as const },
    { label: "Pending confirmation", value: orders.filter((order) => order.status === "Order Placed").length, note: "Newest orders need attention", icon: Clock3, tone: "warning" as const },
    { label: "Preparing", value: orders.filter((order) => order.status === "Preparing").length, note: `${orders.filter((order) => order.status === "Ready for Pickup").length} ready for pickup`, icon: ChefHat },
    { label: "Out for delivery", value: orders.filter((order) => order.status === "Out for Delivery").length, note: "Orders currently with riders", icon: Truck },
    { label: "Completed", value: delivered.length, note: `${orders.filter((order) => order.status === "Cancelled").length} cancelled or failed`, icon: CheckCircle2 },
    { label: "Active partners", value: riders.filter((rider) => rider.onDuty).length, note: `${riders.length} partners in total`, icon: Bike },
    { label: "Stock alerts", value: low.length, note: `Below ${LOW_STOCK_KG} kg or unavailable`, icon: TriangleAlert, tone: "warning" as const },
  ];
  return (
    <>
      <AdminPageHeader eyebrow="Shop overview" title="Good morning, FreshKart." detail="A live view of this browser's demo orders, collections, stock and delivery team." action={<Button asChild><Link to="/admin/orders">Manage orders <ArrowRight className="size-4" /></Link></Button>} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}</div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[1.3fr_.7fr]">
        <section className="rounded-xl border border-border bg-card p-5"><div className="mb-5 flex items-center justify-between"><div><h2 className="font-extrabold">Sales this week</h2><p className="text-xs text-muted-foreground">Collected order value by day</p></div><CircleDollarSign className="size-5 text-primary" /></div><SalesBars data={days} currency /></section>
        <section className="rounded-xl border border-border bg-card p-5"><div className="flex items-center justify-between"><div><h2 className="font-extrabold">Stock alerts</h2><p className="text-xs text-muted-foreground">Cuts that need attention</p></div><Button asChild variant="link" size="sm" className="px-0"><Link to="/admin/inventory">View all</Link></Button></div><ul className="mt-4 space-y-3">{low.slice(0, 5).map((product) => <li key={product.id} className="flex items-center justify-between gap-3 text-sm"><span className="min-w-0 truncate font-semibold">{product.name}</span><span className={product.stockKg <= 0 || !product.available ? "text-xs font-bold text-destructive" : "text-xs font-bold text-warning"}>{product.available ? `${product.stockKg} kg` : "Archived"}</span></li>)}{low.length === 0 && <li className="py-8 text-center text-sm text-muted-foreground">All cuts are well stocked.</li>}</ul></section>
      </div>
      <section className="mt-6 overflow-hidden rounded-xl border border-border bg-card"><div className="flex items-center justify-between p-5"><div><h2 className="font-extrabold">Recent orders</h2><p className="text-xs text-muted-foreground">Open an order to update status or assign a rider.</p></div><Package className="size-5 text-primary" /></div><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-page text-xs text-muted-foreground"><tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Total</th><th className="px-5 py-3"><span className="sr-only">Action</span></th></tr></thead><tbody className="divide-y divide-border">{orders.slice(0, 6).map((order) => <tr key={order.id}><td className="px-5 py-4 font-bold">{order.id}</td><td className="px-5 py-4">{order.customerName}<span className="block text-xs text-muted-foreground">{order.address.area}</span></td><td className="px-5 py-4"><StatusBadge status={order.status} /></td><td className="px-5 py-4 font-semibold">{formatRupees(order.total)}</td><td className="px-5 py-4"><Button variant="outline" size="sm" onClick={() => setSelectedId(order.id)}>Manage</Button></td></tr>)}</tbody></table></div></section>
      <OrderDetailsDialog order={selected} onClose={() => setSelectedId(null)} />
    </>
  );
}
