import { useState } from "react";
import { getRouteApi, useNavigate } from "@tanstack/react-router";

import { AdminLoading, AdminPageHeader, EmptyPanel, OrderDetailsDialog, SearchField } from "@/components/admin/admin-shared";
import { useFreshKartStore } from "@/components/freshkart-store";
import { StatusBadge } from "@/components/order-ui";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatRupees, ORDER_STAGES } from "@/lib/shop";

const routeApi = getRouteApi("/_admin/admin/orders");

export function OrdersPage() {
  const { hydrated, orders, riders } = useFreshKartStore();
  const search = routeApi.useSearch();
  const navigate = useNavigate({ from: "/admin/orders" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  if (!hydrated) return <AdminLoading />;
  const q = (search.q ?? "").trim().toLowerCase();
  const status = search.status ?? "All";
  const visible = orders.filter((order) => (!q || `${order.id} ${order.customerName} ${order.mobile} ${order.address.area}`.toLowerCase().includes(q)) && (status === "All" || order.status === status));
  const selected = orders.find((order) => order.id === selectedId) ?? null;
  const update = (next: { q?: string | undefined; status?: string | undefined }) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...next }), replace: true });
  return (
    <>
      <AdminPageHeader eyebrow="Order management" title="Orders & dispatch" detail="Search every demo order, inspect payment and addresses, advance preparation, and assign or reassign active riders." />
      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"><SearchField value={search.q ?? ""} onChange={(value) => update({ q: value || undefined })} placeholder="Search orders, customers or mobile" /><label className="flex items-center gap-2 text-xs font-bold text-muted-foreground">Status<select aria-label="Filter orders by status" value={status} onChange={(event) => update({ status: event.target.value === "All" ? undefined : event.target.value })} className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground"><option>All</option>{ORDER_STAGES.map((stage) => <option key={stage}>{stage}</option>)}<option>Cancelled</option></select></label></div>
      <p className="mb-3 text-xs font-semibold text-muted-foreground">{visible.length} {visible.length === 1 ? "order" : "orders"}</p>
      {visible.length === 0 ? <EmptyPanel title="No orders match" detail="Clear the search or choose another status." /> : <div className="overflow-x-auto rounded-xl border border-border bg-card"><table className="w-full min-w-[950px] text-left text-sm"><thead className="bg-page text-xs text-muted-foreground"><tr><th className="px-4 py-3">Order & date</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Items</th><th className="px-4 py-3">Payment</th><th className="px-4 py-3">Rider</th><th className="px-4 py-3">Status</th><th className="px-4 py-3"><span className="sr-only">Action</span></th></tr></thead><tbody className="divide-y divide-border">{visible.map((order) => { const rider = riders.find((row) => row.id === order.riderId); return <tr key={order.id}><td className="px-4 py-4"><p className="font-bold">{order.id}</p><p className="mt-1 text-xs text-muted-foreground">{formatDateTime(order.placedAt)}</p></td><td className="px-4 py-4"><p className="font-semibold">{order.customerName}</p><p className="text-xs text-muted-foreground">{order.mobile} · {order.address.area}</p></td><td className="px-4 py-4 text-xs text-muted-foreground">{order.items.reduce((sum, item) => sum + item.quantity, 0)} packs<span className="block font-bold text-foreground">{formatRupees(order.total)}</span></td><td className="px-4 py-4 text-xs">{order.paymentMethod}<span className="mt-1 block font-semibold text-muted-foreground">{order.paymentStatus ?? "Pending"}</span></td><td className="px-4 py-4 text-xs">{rider?.name ?? "Unassigned"}</td><td className="px-4 py-4"><StatusBadge status={order.status} /></td><td className="px-4 py-4"><Button size="sm" variant="outline" onClick={() => setSelectedId(order.id)}>View & manage</Button></td></tr>; })}</tbody></table></div>}
      <OrderDetailsDialog order={selected} onClose={() => setSelectedId(null)} />
    </>
  );
}
