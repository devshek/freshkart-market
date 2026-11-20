import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { ArrowRight, Check, Copy, MapPin, PackageSearch, Timer } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFreshKartStore } from "@/components/freshkart-store";
import { SiteLayout } from "@/components/freshkart-ui";
import { OrderItemsList, etaLabel, useNow } from "@/components/order-ui";
import { formatAddress } from "@/lib/shop";

const title = "Order Confirmed | FreshKart";
const description = "Your FreshKart order is confirmed. Fresh chicken is being prepared and will reach you in about 30 minutes.";

export const Route = createFileRoute("/order-confirmation")({
  validateSearch: z.object({ id: z.string().optional().catch(undefined) }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ConfirmationPage,
});

function ConfirmationPage() {
  const { id } = Route.useSearch();
  const { hydrated, orders } = useFreshKartStore();
  const now = useNow();
  const [copied, setCopied] = useState(false);
  const order = orders.find((row) => row.id === id);

  if (!hydrated) {
    return <SiteLayout><div className="mx-auto max-w-2xl space-y-4 px-4 pt-12"><Skeleton className="h-40" /><Skeleton className="h-64" /></div></SiteLayout>;
  }

  if (!order) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-lg px-4 pt-16 text-center">
          <PackageSearch className="mx-auto size-10 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-extrabold">We couldn't find that order</h1>
          <p className="mt-2 text-sm text-muted-foreground">If you placed it on another device, look it up with your order ID and mobile number.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button asChild><Link to="/track-order">Track an order</Link></Button>
            <Button asChild variant="outline"><Link to="/products">Shop fresh cuts</Link></Button>
          </div>
        </div>
      </SiteLayout>
    );
  }

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(order.id);
      setCopied(true);
      toast.success("Order ID copied");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy — please note it down.");
    }
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-4 pt-10 sm:px-6 lg:pt-14">
        <div className="text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-lime text-lime-foreground animate-in zoom-in-50 duration-500"><Check className="size-8" strokeWidth={3} /></span>
          <h1 className="mt-5 text-3xl font-extrabold sm:text-4xl">Thank you, {order.customerName.split(" ")[0]}!</h1>
          <p className="mt-2 text-sm text-muted-foreground">Your order is placed. Our butchers will start on it as soon as the shop confirms.</p>
        </div>

        <div className="mt-8 overflow-hidden rounded-xl border border-border bg-card">
          <div className="grid gap-px bg-border sm:grid-cols-2">
            <div className="bg-card p-5">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Order ID</p>
              <div className="mt-1 flex items-center gap-2">
                <p className="text-xl font-extrabold tracking-wide">{order.id}</p>
                <button type="button" onClick={() => void copyId()} aria-label="Copy order ID" className="grid size-8 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-foreground">
                  {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
                </button>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">Keep this with your mobile number to track.</p>
            </div>
            <div className="bg-brand p-5 text-brand-foreground">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase opacity-80"><Timer className="size-3.5" /> Estimated delivery</p>
              <p className="mt-1 text-xl font-extrabold">~{order.estimatedMinutes} minutes</p>
              <p className="mt-1 text-xs opacity-80">{etaLabel(order, now)}</p>
            </div>
          </div>
          <div className="space-y-5 p-5 sm:p-6">
            <div className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <div className="text-sm">
                <p className="font-bold">{order.customerName} · {order.mobile}</p>
                <p className="mt-0.5 text-muted-foreground">{formatAddress(order.address)}</p>
                {order.address.landmark && <p className="text-xs text-muted-foreground">Landmark: {order.address.landmark}</p>}
                {order.address.instructions && <p className="mt-1 text-xs italic text-muted-foreground">“{order.address.instructions}”</p>}
              </div>
            </div>
            <OrderItemsList order={order} />
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-12 flex-1 text-base font-bold">
            <Link to="/track-order" search={{ id: order.id, mobile: order.mobile }}>Track Order <ArrowRight className="size-4" /></Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12 flex-1 text-base font-bold">
            <Link to="/products">Continue shopping</Link>
          </Button>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">Please keep {order.total ? `₹${order.total}` : "the amount"} ready in cash for the rider.</p>
      </div>
    </SiteLayout>
  );
}
