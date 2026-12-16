import { useEffect, useState } from "react";
import { Bike, Check, ChefHat, ClipboardCheck, Home, PackageCheck, Receipt, XCircle } from "lucide-react";

import { arrivalTime, formatClock, formatRupees, formatWeight, stageIndex, ORDER_STAGES, type Order, type OrderStatus } from "@/lib/shop";
import { cn } from "@/lib/utils";

const stageCopy: Record<(typeof ORDER_STAGES)[number], { label: string; detail: string; icon: typeof Check }> = {
  "Order Placed": { label: "Order Placed", detail: "We've received your order", icon: Receipt },
  Confirmed: { label: "Order Confirmed", detail: "The shop has accepted it", icon: ClipboardCheck },
  Preparing: { label: "Preparing", detail: "Freshly cut and hygienically packed", icon: ChefHat },
  "Ready for Pickup": { label: "Ready for Pickup", detail: "Sealed in a chilled, insulated bag", icon: PackageCheck },
  "Out for Delivery": { label: "Out for Delivery", detail: "Your rider is on the way", icon: Bike },
  Delivered: { label: "Delivered", detail: "Handed over at your door", icon: Home },
};

export const statusTone: Record<OrderStatus, string> = {
  "Order Placed": "bg-warning-soft text-foreground",
  Confirmed: "bg-accent text-accent-foreground",
  Preparing: "bg-accent text-accent-foreground",
  "Ready for Pickup": "bg-lime text-lime-foreground",
  "Out for Delivery": "bg-brand text-brand-foreground",
  Delivered: "bg-success-soft text-success",
  Cancelled: "bg-muted text-muted-foreground line-through",
};

export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return <span className={cn("inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold", statusTone[status], className)}>{status}</span>;
}

/** Re-renders every 30s so "minutes left" stays honest. Client-only use. */
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
}

export function etaLabel(order: Order, now: number): string {
  if (order.status === "Delivered") {
    const delivered = order.history.find((event) => event.status === "Delivered");
    return delivered ? `Delivered at ${formatClock(new Date(delivered.at))}` : "Delivered";
  }
  if (order.status === "Cancelled") return "Order cancelled";
  const minutes = Math.round((arrivalTime(order).getTime() - now) / 60_000);
  if (minutes <= 0) return "Arriving any minute";
  return `Arriving in ~${minutes} min · by ${formatClock(arrivalTime(order))}`;
}

export function OrderTimeline({ order, compact = false }: { order: Order; compact?: boolean }) {
  const current = stageIndex(order.status);
  if (order.status === "Cancelled") {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-card p-4">
        <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
        <div>
          <p className="text-sm font-bold">This order was cancelled</p>
          <p className="mt-1 text-xs text-muted-foreground">If you didn't expect this, please call the shop and we'll sort it out.</p>
        </div>
      </div>
    );
  }
  return (
    <ol className="relative">
      {ORDER_STAGES.map((stage, index) => {
        const done = index < current || order.status === "Delivered";
        const active = index === current && order.status !== "Delivered";
        const event = order.history.find((row) => row.status === stage);
        const { label, detail, icon: Icon } = stageCopy[stage];
        return (
          <li key={stage} className={cn("relative flex gap-4", compact ? "pb-4" : "pb-6", "last:pb-0")}>
            {index < ORDER_STAGES.length - 1 && <span aria-hidden className={cn("absolute left-[17px] top-9 h-[calc(100%-2.25rem)] w-0.5", index < current ? "bg-primary" : "bg-border")} />}
            <span className={cn("relative z-10 grid size-9 shrink-0 place-items-center rounded-full border-2", done ? "border-primary bg-primary text-primary-foreground" : active ? "border-primary bg-lime text-lime-foreground animate-pulse-dot" : "border-border bg-card text-muted-foreground")}>
              {done ? <Check className="size-4" /> : <Icon className="size-4" />}
            </span>
            <div className="min-w-0 pt-1.5">
              <p className={cn("text-sm font-bold", !done && !active && "text-muted-foreground")}>
                {label}
                {active && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">Now</span>}
              </p>
              {!compact && <p className="mt-0.5 text-xs text-muted-foreground">{detail}</p>}
              {event && <p className="mt-0.5 text-[11px] font-semibold text-muted-foreground">{formatClock(new Date(event.at))}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderItemsList({ order }: { order: Order }) {
  return (
    <div>
      <ul className="space-y-2 text-sm">
        {order.items.map((item) => (
          <li key={`${item.productId}-${item.grams}`} className="flex justify-between gap-3">
            <span className="min-w-0">
              {item.name} <span className="text-muted-foreground">· {formatWeight(item.grams)} × {item.quantity}</span>
            </span>
            <span className="shrink-0 font-semibold">{formatRupees(item.price)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-3 space-y-1.5 border-t border-border pt-3 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatRupees(order.subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{order.deliveryFee === 0 ? "Free" : formatRupees(order.deliveryFee)}</dd></div>
        <div className="flex justify-between text-base font-extrabold"><dt>Total</dt><dd>{formatRupees(order.total)}</dd></div>
        <div className="flex justify-between text-xs"><dt className="text-muted-foreground">Payment</dt><dd className="font-semibold">{order.paymentMethod}</dd></div>
        {order.paymentStatus && <div className="flex justify-between text-xs"><dt className="text-muted-foreground">Collection</dt><dd className="font-semibold">{order.paymentStatus}{order.collectionMethod ? ` · ${order.collectionMethod}` : ""}</dd></div>}
        {order.paymentStatus === "Partially paid" && <div className="flex justify-between text-xs"><dt className="text-muted-foreground">Balance due</dt><dd className="font-semibold text-destructive">{formatRupees(order.total - (order.amountCollected ?? 0))}</dd></div>}
      </dl>
    </div>
  );
}
