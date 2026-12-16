import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, PackageOpen, ReceiptText } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useFreshKartStore } from "@/components/freshkart-store";
import { PageIntro, SiteLayout } from "@/components/freshkart-ui";
import { OrderItemsList, OrderTimeline, StatusBadge } from "@/components/order-ui";
import { formatAddress, formatDateTime, formatRupees, type Order } from "@/lib/shop";

const title = "My Orders | FreshKart";
const description = "Review FreshKart orders placed on this browser, including previous purchases, totals, status and delivery details.";

export const Route = createFileRoute("/my-orders")({
  head: () => ({ meta: [
    { title }, { name: "description", content: description }, { property: "og:title", content: title },
    { property: "og:description", content: description }, { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: MyOrdersPage,
});

function MyOrdersPage() {
  const { hydrated, orders, myOrderIds } = useFreshKartStore();
  const [selected, setSelected] = useState<Order | null>(null);
  const mine = myOrderIds.map((id) => orders.find((order) => order.id === id)).filter((order): order is Order => Boolean(order));

  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <PageIntro eyebrow="Your purchases" title="My orders" detail="Orders you place as a guest are saved on this browser for easy tracking and reordering decisions." />
        {!hydrated ? <div className="space-y-4"><Skeleton className="h-40" /><Skeleton className="h-40" /></div> : mine.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center"><PackageOpen className="mx-auto size-10 text-muted-foreground" /><h2 className="mt-4 text-lg font-extrabold">No orders on this browser yet</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Place your first guest order, or use an order ID and mobile number to find a purchase made elsewhere.</p><div className="mt-6 flex flex-wrap justify-center gap-3"><Button asChild><Link to="/products">Shop fresh cuts</Link></Button><Button asChild variant="outline"><Link to="/track-order">Find an order</Link></Button></div></div>
        ) : (
          <ul className="space-y-4">{mine.map((order) => (
            <li key={order.id} className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-extrabold">{order.id}</p><p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarDays className="size-3.5" />{formatDateTime(order.placedAt)}</p></div><StatusBadge status={order.status} /></div>
              <p className="mt-4 text-sm text-muted-foreground">{order.items.map((item) => `${item.name} × ${item.quantity}`).join(" · ")}</p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><p className="text-lg font-extrabold">{formatRupees(order.total)} <span className="text-xs font-medium text-muted-foreground">· {order.paymentMethod}</span></p><div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => setSelected(order)}><ReceiptText className="size-4" /> Details</Button><Button asChild size="sm"><Link to="/track-order" search={{ id: order.id, mobile: order.mobile }}>Track <ArrowRight className="size-4" /></Link></Button></div></div>
            </li>
          ))}</ul>
        )}
      </div>
      <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {selected && <><DialogTitle>{selected.id}</DialogTitle><DialogDescription>{formatDateTime(selected.placedAt)} · {formatAddress(selected.address)}</DialogDescription><div className="grid gap-6 sm:grid-cols-2"><div><h3 className="mb-4 text-sm font-extrabold">Items & payment</h3><OrderItemsList order={selected} /></div><div><h3 className="mb-4 text-sm font-extrabold">Progress</h3><OrderTimeline order={selected} compact /></div></div><Button asChild className="w-full"><Link to="/order-confirmation/$orderId" params={{ orderId: selected.id }}>Open confirmation <ArrowRight className="size-4" /></Link></Button></>}
        </DialogContent>
      </Dialog>
    </SiteLayout>
  );
}
