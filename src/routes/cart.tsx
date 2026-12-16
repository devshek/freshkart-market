import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFreshKartStore } from "@/components/freshkart-store";
import { FreeDeliveryMeter, PageIntro, SiteLayout, useCartTotals } from "@/components/freshkart-ui";
import { cartWeightKg, formatRupees, formatWeight, itemPrice } from "@/lib/shop";
import { cn } from "@/lib/utils";

const title = "Your Basket | FreshKart";
const description = "Review your fresh chicken order, adjust quantities and see delivery charges before checkout.";

export const Route = createFileRoute("/cart")({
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
  component: CartPage,
});

function CartPage() {
  const { hydrated, addItem, removeItem, clearCart, cart, settings } = useFreshKartStore();
  const { lines, subtotal, fee, total, area, hasProblems } = useCartTotals();
  const navigate = useNavigate();
  const belowMinimum = area ? subtotal < area.minOrder : false;
  const areaPaused = area ? !area.active : false;

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <PageIntro eyebrow="Your basket" title="Ready when you are." detail={hydrated && lines.length > 0 ? `${lines.length} ${lines.length === 1 ? "item" : "items"} · cut fresh once you place the order` : "Review your cuts and delivery before you check out."}>
          {hydrated && lines.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clearCart} className="text-muted-foreground"><Trash2 className="size-4" /> Empty basket</Button>
          )}
        </PageIntro>

        {!hydrated ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]"><Skeleton className="h-64" /><Skeleton className="h-64" /></div>
        ) : lines.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <ShoppingBag className="mx-auto size-10 text-muted-foreground" />
            <h2 className="mt-4 text-lg font-extrabold">Your basket is empty</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">Add a few fresh cuts and we'll have them at your door in about 30 minutes.</p>
            <Button asChild className="mt-6"><Link to="/products">Browse fresh cuts <ArrowRight className="size-4" /></Link></Button>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              <FreeDeliveryMeter subtotal={subtotal} threshold={settings.freeDeliveryThreshold} />
              <ul className="divide-y divide-border rounded-xl border border-border bg-card">
                {lines.map((line) => {
                  const canAdd = line.product.stockKg - cartWeightKg(cart, line.product.id) >= line.grams / 1000;
                  return (
                    <li key={line.key} className="flex gap-3 p-4 sm:gap-4">
                      <img src={line.product.image} alt="" className="size-20 shrink-0 rounded-md object-cover sm:size-24" />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-bold leading-5">{line.product.name}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">{formatWeight(line.grams)} pack · {formatRupees(itemPrice(line.product, line.grams))} each</p>
                          </div>
                          <button type="button" onClick={() => removeItem(line.product.id, line.grams)} aria-label={`Remove ${line.product.name}`} className="grid size-8 shrink-0 place-items-center rounded text-muted-foreground hover:bg-muted hover:text-destructive">
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                        {line.problem && <p className="mt-1 text-xs font-semibold text-destructive">{line.problem}</p>}
                        <div className="mt-auto flex items-center justify-between pt-3">
                          <div className="flex h-9 items-center rounded-md border border-border">
                            <button type="button" onClick={() => addItem(line.product.id, line.grams, -1)} aria-label={`One less ${line.product.name}`} className="grid h-full w-9 place-items-center hover:bg-muted"><Minus className="size-3.5" /></button>
                            <span className="w-8 text-center text-sm font-bold">{line.quantity}</span>
                            <button type="button" disabled={!canAdd} onClick={() => addItem(line.product.id, line.grams)} aria-label={`One more ${line.product.name}`} className="grid h-full w-9 place-items-center hover:bg-muted disabled:opacity-40"><Plus className="size-3.5" /></button>
                          </div>
                          <span className="text-base font-extrabold">{formatRupees(line.price)}</span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <Link to="/products" className="inline-flex items-center gap-1 text-sm font-bold text-primary">+ Add more cuts</Link>
            </div>

            <aside className="rounded-xl border border-border bg-card p-5 sm:p-6 lg:sticky lg:top-28">
              <h2 className="text-lg font-extrabold">Order summary</h2>
              <p className="mt-1 text-xs text-muted-foreground">Delivering to {area?.name ?? "your area"}, Chennai · ~{area?.etaMinutes ?? 30} min</p>
              <dl className="mt-5 space-y-3 border-b border-border pb-4 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-semibold">{formatRupees(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd className={cn("font-semibold", fee === 0 && "text-success")}>{fee === 0 ? "Free" : formatRupees(fee)}</dd></div>
              </dl>
              <div className="mt-4 flex justify-between text-base font-extrabold"><span>Total</span><span>{formatRupees(total)}</span></div>
              {areaPaused && <p className="mt-4 rounded-md bg-warning-soft p-3 text-xs font-semibold">We've paused deliveries to {area?.name}. Pick another area at checkout.</p>}
              {!areaPaused && belowMinimum && area && <p className="mt-4 rounded-md bg-warning-soft p-3 text-xs font-semibold">Minimum order for {area.name} is {formatRupees(area.minOrder)}. Add {formatRupees(area.minOrder - subtotal)} more.</p>}
              <Button className="mt-5 h-11 w-full text-sm font-bold" disabled={hasProblems || (belowMinimum && !areaPaused)} onClick={() => void navigate({ to: "/checkout" })}>
                Proceed to checkout <ArrowRight className="size-4" />
              </Button>
              <p className="mt-4 flex items-center justify-center gap-2 text-[11px] text-muted-foreground"><Check className="size-3.5 text-success" /> No sign-up needed · Cash or UPI on delivery</p>
            </aside>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
