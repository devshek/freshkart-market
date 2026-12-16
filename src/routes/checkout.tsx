import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Banknote, Loader2, Lock, QrCode, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useFreshKartStore } from "@/components/freshkart-store";
import { SiteLayout, useCartTotals } from "@/components/freshkart-ui";
import { formatRupees, formatWeight } from "@/lib/shop";
import { checkoutSchema, type CheckoutValues } from "@/lib/validation";
import { cn } from "@/lib/utils";

const title = "Guest Checkout | FreshKart";
const description = "Place your FreshKart order as a guest — just your name, mobile number and address. Pay cash or UPI on delivery.";

export const Route = createFileRoute("/checkout")({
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
  component: CheckoutPage,
});

function CheckoutPage() {
  const { hydrated, cart, areas, selectedArea, setSelectedArea, run, rememberOrder, clearCart } = useFreshKartStore();
  const { lines, subtotal, fee, total, area, hasProblems } = useCartTotals();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activeAreas = areas.filter((row) => row.active);

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { customerName: "", mobile: "", alternateMobile: "", house: "", street: "", area: "", landmark: "", pincode: "", instructions: "", paymentMethod: "Cash on Delivery" },
  });

  // Start from the area picked in the header, if we still deliver there.
  useEffect(() => {
    if (!hydrated || form.getValues("area")) return;
    const start = activeAreas.find((row) => row.name === selectedArea);
    if (start) {
      form.setValue("area", start.name);
      form.setValue("pincode", start.pincode);
    }
  }, [hydrated, selectedArea, activeAreas, form]);

  const onAreaChange = (name: string) => {
    form.setValue("area", name, { shouldValidate: true });
    const next = areas.find((row) => row.name === name);
    if (next) form.setValue("pincode", next.pincode, { shouldValidate: form.formState.isSubmitted });
    setSelectedArea(name);
  };

  const belowMinimum = area ? subtotal < area.minOrder : false;

  async function onSubmit(raw: CheckoutValues) {
    const values = checkoutSchema.parse(raw);
    setError(null);
    setPlacing(true);
    const order = await run((services) =>
      services.orders.place({
        customerName: values.customerName,
        mobile: values.mobile,
        alternateMobile: values.alternateMobile,
        address: { house: values.house, street: values.street, area: values.area, city: "Chennai", landmark: values.landmark, pincode: values.pincode, instructions: values.instructions },
        items: cart,
        paymentMethod: values.paymentMethod,
      }),
    );
    if (!order) {
      setPlacing(false);
      setError("We couldn't place your order. Check the message above, update your basket or details, and try again.");
      return;
    }
    rememberOrder(order.id);
    await navigate({ to: "/order-confirmation/$orderId", params: { orderId: order.id } });
    clearCart();
  }

  if (!hydrated) {
    return (
      <SiteLayout>
        <div className="mx-auto grid max-w-6xl gap-6 px-4 pt-12 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8"><Skeleton className="h-[540px]" /><Skeleton className="h-80" /></div>
      </SiteLayout>
    );
  }

  if (lines.length === 0 && !placing) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-xl px-4 pt-16 text-center">
          <ShoppingBag className="mx-auto size-10 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-extrabold">Nothing to check out yet</h1>
          <p className="mt-2 text-sm text-muted-foreground">Your basket is empty. Add a few fresh cuts first.</p>
          <Button asChild className="mt-6"><Link to="/products">Browse fresh cuts</Link></Button>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-10">
        <Link to="/cart" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" /> Back to basket</Link>
        <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">Checkout</h1>
        <p className="mt-2 text-sm text-muted-foreground">No account needed — we only use your number to update you about this order.</p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
            <div className="space-y-6">
              <fieldset className="rounded-xl border border-border bg-card p-5 sm:p-6">
                <legend className="sr-only">Your details</legend>
                <h2 className="text-lg font-extrabold">1. Your details</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <FormField control={form.control} name="customerName" render={({ field }) => (
                    <FormItem className="sm:col-span-2"><FormLabel>Full name</FormLabel><FormControl><Input autoComplete="name" placeholder="e.g. Priya Raghavan" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="mobile" render={({ field }) => (
                    <FormItem><FormLabel>Mobile number</FormLabel><FormControl><Input type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" {...field} /></FormControl><FormDescription>For delivery updates and tracking</FormDescription><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="alternateMobile" render={({ field }) => (
                    <FormItem><FormLabel>Alternate number <span className="font-normal text-muted-foreground">(optional)</span></FormLabel><FormControl><Input type="tel" inputMode="numeric" placeholder="If we can't reach you" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
              </fieldset>

              <fieldset className="rounded-xl border border-border bg-card p-5 sm:p-6">
                <legend className="sr-only">Delivery address</legend>
                <h2 className="text-lg font-extrabold">2. Delivery address</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <FormField control={form.control} name="house" render={({ field }) => (
                    <FormItem><FormLabel>House / flat / building</FormLabel><FormControl><Input autoComplete="address-line1" placeholder="Flat 4B, Sai Residency" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="street" render={({ field }) => (
                    <FormItem><FormLabel>Street</FormLabel><FormControl><Input autoComplete="address-line2" placeholder="2nd Avenue" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="area" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Area</FormLabel>
                      <FormControl>
                        <select {...field} onChange={(event) => onAreaChange(event.target.value)} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                          <option value="" disabled>Choose your area</option>
                          {activeAreas.map((row) => <option key={row.id} value={row.name}>{row.name} · ~{row.etaMinutes} min</option>)}
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <Input value="Chennai" readOnly aria-readonly className="bg-muted" />
                  </FormItem>
                  <FormField control={form.control} name="landmark" render={({ field }) => (
                    <FormItem><FormLabel>Landmark <span className="font-normal text-muted-foreground">(optional)</span></FormLabel><FormControl><Input placeholder="Near Tower Park" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="pincode" render={({ field }) => (
                    <FormItem><FormLabel>Pincode</FormLabel><FormControl><Input inputMode="numeric" autoComplete="postal-code" maxLength={6} placeholder="600040" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="instructions" render={({ field }) => (
                    <FormItem className="sm:col-span-2"><FormLabel>Delivery instructions <span className="font-normal text-muted-foreground">(optional)</span></FormLabel><FormControl><Textarea rows={3} placeholder="Ring the bell twice, leave with security, call on arrival…" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
              </fieldset>

              <fieldset className="rounded-xl border border-border bg-card p-5 sm:p-6">
                <legend className="sr-only">Payment</legend>
                <h2 className="text-lg font-extrabold">3. Payment</h2>
                <FormField control={form.control} name="paymentMethod" render={({ field }) => (
                  <FormItem>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {([
                        { value: "Cash on Delivery" as const, icon: Banknote, note: `Pay ${formatRupees(total)} in cash when your order arrives.` },
                        { value: "UPI on Delivery" as const, icon: QrCode, note: "Scan the rider's verified UPI code at your door." },
                      ]).map(({ value, icon: Icon, note }) => (
                        <label key={value} className={cn("flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4", field.value === value ? "border-primary bg-brand-soft" : "border-border bg-card")}>
                          <input type="radio" name={field.name} value={value} checked={field.value === value} onBlur={field.onBlur} onChange={() => field.onChange(value)} ref={field.ref} className="mt-1 accent-[var(--primary)]" />
                          <span>
                            <span className="flex items-center gap-2 text-sm font-bold"><Icon className="size-4 text-primary" /> {value}</span>
                            <span className="mt-1 block text-xs leading-5 text-muted-foreground">{note}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )} />
              </fieldset>
            </div>

            <aside className="rounded-xl border border-border bg-card p-5 sm:p-6 lg:sticky lg:top-28">
              <h2 className="text-lg font-extrabold">Order summary</h2>
              <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto">
                {lines.map((line) => (
                  <li key={line.key} className="flex items-center gap-3">
                    <img src={line.product.image} alt="" className="size-12 shrink-0 rounded-md object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{line.product.name}</p>
                      <p className={cn("text-xs", line.problem ? "text-destructive" : "text-muted-foreground")}>{line.problem ?? `${formatWeight(line.grams)} × ${line.quantity}`}</p>
                    </div>
                    <span className="text-sm font-bold">{formatRupees(line.price)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-5 space-y-2.5 border-y border-border py-4 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-semibold">{formatRupees(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Delivery{area ? ` · ${area.name}` : ""}</dt><dd className={cn("font-semibold", fee === 0 && "text-success")}>{fee === 0 ? "Free" : formatRupees(fee)}</dd></div>
              </dl>
              <div className="mt-4 flex justify-between text-lg font-extrabold"><span>Total</span><span>{formatRupees(total)}</span></div>
              {belowMinimum && area && <p className="mt-4 rounded-md bg-warning-soft p-3 text-xs font-semibold">Minimum order for {area.name} is {formatRupees(area.minOrder)}. <Link to="/products" className="underline">Add more cuts</Link>.</p>}
              {error && <p role="alert" className="mt-4 rounded-md border border-destructive/30 p-3 text-xs font-semibold text-destructive">{error}</p>}
              <Button type="submit" className="mt-5 h-12 w-full text-base font-bold" disabled={placing || hasProblems || belowMinimum}>
                {placing ? <><Loader2 className="size-4 animate-spin" /> Placing your order…</> : <>Place Order · {formatRupees(total)}</>}
              </Button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground"><Lock className="size-3" /> Your details are only used for this delivery.</p>
            </aside>
          </form>
        </Form>
      </div>
    </SiteLayout>
  );
}
