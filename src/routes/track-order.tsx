import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Bike, Loader2, MapPin, PackageSearch, Phone, RefreshCw, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useFreshKartStore } from "@/components/freshkart-store";
import { PageIntro, SHOP_PHONE_LINK, SiteLayout } from "@/components/freshkart-ui";
import { etaLabel, OrderItemsList, OrderTimeline, StatusBadge, useNow } from "@/components/order-ui";
import { formatAddress, sampleTrackingOrder, type Order } from "@/lib/shop";
import { trackSchema, type TrackValues } from "@/lib/validation";

const title = "Track Your Order | FreshKart";
const description = "Track your FreshKart order from confirmation and preparation to pickup and doorstep delivery.";

export const Route = createFileRoute("/track-order")({
  validateSearch: z.object({ id: z.string().optional(), mobile: z.string().optional() }),
  head: () => ({ meta: [
    { title }, { name: "description", content: description }, { property: "og:title", content: title },
    { property: "og:description", content: description }, { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: TrackOrderPage,
});

function TrackOrderPage() {
  const search = Route.useSearch();
  const { riders, run } = useFreshKartStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const attempted = useRef("");
  const now = useNow();
  const form = useForm<TrackValues>({ resolver: zodResolver(trackSchema), defaultValues: { orderId: search.id ?? "", mobile: search.mobile ?? "" } });

  const lookup = useCallback(async (values: TrackValues) => {
    setSearching(true);
    setNotFound(false);
    const result = await run((services) => services.orders.find(values.orderId, values.mobile));
    setOrder(result ?? null);
    setNotFound(!result);
    setSearching(false);
  }, [run]);

  useEffect(() => {
    if (!search.id || !search.mobile) return;
    const key = `${search.id}:${search.mobile}`;
    if (attempted.current === key) return;
    attempted.current = key;
    void lookup({ orderId: search.id, mobile: search.mobile });
  }, [search.id, search.mobile, lookup]);

  const rider = order?.riderId ? riders.find((row) => row.id === order.riderId) : undefined;
  const fillDemo = () => {
    form.setValue("orderId", `FK-${new Date().getFullYear()}-${sampleTrackingOrder.seq}`);
    form.setValue("mobile", sampleTrackingOrder.mobile);
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <PageIntro eyebrow="Order tracking" title="Where's my chicken?" detail="Enter your order ID and the mobile number used at checkout. No sign-in needed." />
        <div className="grid items-start gap-6 lg:grid-cols-[360px_1fr]">
          <aside className="rounded-xl border border-border bg-card p-5 sm:p-6 lg:sticky lg:top-28">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(lookup)} noValidate className="space-y-4">
                <FormField control={form.control} name="orderId" render={({ field }) => <FormItem><FormLabel>Order ID</FormLabel><FormControl><Input placeholder="FK-2026-12345" autoCapitalize="characters" {...field} /></FormControl><FormMessage /></FormItem>} />
                <FormField control={form.control} name="mobile" render={({ field }) => <FormItem><FormLabel>Mobile number</FormLabel><FormControl><Input type="tel" inputMode="numeric" placeholder="98765 43210" {...field} /></FormControl><FormMessage /></FormItem>} />
                <Button type="submit" className="h-11 w-full font-bold" disabled={searching}>{searching ? <><Loader2 className="size-4 animate-spin" /> Checking…</> : <><Search className="size-4" /> Track order</>}</Button>
              </form>
            </Form>
            <div className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">
              <p>Trying the demo? <button type="button" onClick={fillDemo} className="font-bold text-primary underline underline-offset-2">Fill the sample order</button></p>
              <p className="mt-2">Orders placed on this browser also appear in <Link to="/my-orders" className="font-bold text-primary">My orders</Link>.</p>
            </div>
          </aside>
          <section aria-live="polite">
            {searching ? <div className="space-y-4"><Skeleton className="h-28" /><Skeleton className="h-96" /></div> : notFound ? (
              <div className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center"><PackageSearch className="mx-auto size-9 text-muted-foreground" /><h2 className="mt-4 text-lg font-extrabold">No matching order found</h2><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Check both details. Your mobile number must be the same one used at checkout.</p><a href={SHOP_PHONE_LINK} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary"><Phone className="size-4" /> Call the shop for help</a></div>
            ) : order ? (
              <div className="space-y-5">
                <div className="rounded-xl bg-brand p-5 text-brand-foreground sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase opacity-75">{order.id}</p><h2 className="mt-1 text-xl font-extrabold sm:text-2xl">{etaLabel(order, now)}</h2></div><StatusBadge status={order.status} className="bg-card text-card-foreground" /></div>
                  <button type="button" onClick={() => void lookup({ orderId: order.id, mobile: order.mobile })} className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold underline underline-offset-4"><RefreshCw className="size-3.5" /> Refresh status</button>
                </div>
                {rider && <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-5"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-full bg-accent text-primary"><Bike className="size-5" /></span><div><p className="text-sm font-extrabold">{rider.name} is your delivery partner</p><p className="text-xs text-muted-foreground">{rider.vehicle} · {order.riderAccepted ? "Assignment accepted" : "Assignment pending"}</p></div></div><Button asChild variant="outline" size="sm"><a href={`tel:${rider.phone}`}><Phone className="size-4" /> Call rider</a></Button></div>}
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="rounded-xl border border-border bg-card p-5"><h3 className="mb-5 font-extrabold">Order progress</h3><OrderTimeline order={order} /></div>
                  <div className="space-y-5"><div className="rounded-xl border border-border bg-card p-5"><h3 className="mb-4 font-extrabold">Order summary</h3><OrderItemsList order={order} /></div><div className="rounded-xl border border-border bg-card p-5"><h3 className="flex items-center gap-2 font-extrabold"><MapPin className="size-4 text-primary" /> Delivery address</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{formatAddress(order.address)}</p>{order.address.instructions && <p className="mt-2 text-xs italic text-muted-foreground">“{order.address.instructions}”</p>}{order.failureReason && <p className="mt-3 text-xs font-semibold text-destructive">Reason: {order.failureReason}</p>}</div></div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center"><PackageSearch className="mx-auto size-9 text-muted-foreground" /><h2 className="mt-4 text-lg font-extrabold">Your order journey appears here</h2><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">We'll show preparation, pickup, rider and estimated arrival details after verification.</p></div>
            )}
          </section>
        </div>
      </div>
    </SiteLayout>
  );
}
