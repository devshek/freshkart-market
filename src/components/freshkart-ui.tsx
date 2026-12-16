import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, Clock3, Leaf, MapPin, Minus, Plus, Search, ShoppingBag, Sparkles, Star, Truck, X } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useFreshKartStore } from "@/components/freshkart-store";
import {
  cartWeightKg,
  categoryCards,
  formatRupees,
  formatWeight,
  itemPrice,
  stockLevel,
  FREE_DELIVERY_THRESHOLD,
  WEIGHT_OPTIONS,
  type Product,
  type ProductCategory,
} from "@/lib/shop";
import { cn } from "@/lib/utils";

export function HomeSearch() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  return (
    <form role="search" className="mt-6 flex max-w-md gap-2" onSubmit={(event) => { event.preventDefault(); void navigate({ to: "/products", search: { q: query.trim() || undefined } }); }}>
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" />
        <Input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search fresh chicken" placeholder="What are you cooking?" className="h-11 bg-card pl-9" />
      </div>
      <Button type="submit" className="h-11 px-5 font-bold">Search</Button>
    </form>
  );
}

export const SHOP_PHONE = "+91 44 4567 8900";
export const SHOP_PHONE_LINK = "tel:+914445678900";

export function Brand({ tagline = true }: { tagline?: boolean }) {
  return (
    <Link to="/" aria-label="FreshKart home" className="inline-flex shrink-0 items-center gap-2.5">
      <span className="flex size-10 items-center justify-center rounded-lg bg-brand text-brand-foreground">
        <span aria-hidden className="text-lg font-extrabold">f.</span>
      </span>
      <span className="font-extrabold leading-none text-brand">
        freshkart<span className="text-lime-foreground">.</span>
        {tagline && <span className="mt-1 hidden text-[10px] font-semibold uppercase tracking-[.08em] text-muted-foreground sm:block">Fresh, right to you</span>}
      </span>
    </Link>
  );
}

export function LocationPicker() {
  const { areas, selectedArea, setSelectedArea } = useFreshKartStore();
  const active = areas.filter((area) => area.active);
  const current = areas.find((area) => area.name === selectedArea);
  const unavailable = current ? !current.active : false;
  return (
    <label className="flex min-w-0 cursor-pointer items-center gap-2 text-left">
      <MapPin className={cn("size-4 shrink-0", unavailable ? "text-destructive" : "text-primary")} />
      <span className="min-w-0">
        <span className="block text-[10px] font-semibold uppercase text-muted-foreground">{unavailable ? "Not delivering here" : "Delivering to"}</span>
        <select
          aria-label="Delivery area"
          value={selectedArea}
          onChange={(event) => setSelectedArea(event.target.value)}
          className="w-full max-w-32 cursor-pointer truncate border-0 bg-transparent p-0 pr-4 text-xs font-bold text-foreground outline-none sm:max-w-none"
        >
          {unavailable && <option value={selectedArea}>{selectedArea}, Chennai</option>}
          {active.map((area) => (
            <option key={area.id} value={area.name}>
              {area.name}, Chennai
            </option>
          ))}
        </select>
      </span>
    </label>
  );
}

function NavLink({ to, children }: { to: "/products" | "/track-order" | "/my-orders"; children: ReactNode }) {
  const active = useLocation().pathname === to;
  return (
    <Link to={to} className={cn("text-sm font-semibold transition-colors hover:text-primary", active ? "text-primary" : "text-muted-foreground")}>
      {children}
    </Link>
  );
}

export function SiteHeader() {
  const { count, hydrated } = useFreshKartStore();
  const pathname = useLocation().pathname;
  return (
    <>
      <div className="bg-brand px-3 py-2 text-center text-xs font-semibold text-brand-foreground">
        <span className="inline-flex items-center gap-2">
          <Truck className="size-3.5" /> Fresh Chicken Delivered to Your Doorstep in 30 Minutes
        </span>
      </div>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:h-[72px] sm:px-6 lg:px-8">
          <Brand />
          <div className="ml-2 min-w-0 border-l border-border pl-3 sm:ml-6">
            <LocationPicker />
          </div>
          <nav aria-label="Main navigation" className="ml-auto hidden items-center gap-7 md:flex">
            <NavLink to="/products">Shop</NavLink>
            <Link to="/" hash="how-it-works" className="text-sm font-semibold text-muted-foreground transition-colors hover:text-primary">How it works</Link>
            <NavLink to="/track-order">Track order</NavLink>
            <NavLink to="/my-orders">My orders</NavLink>
          </nav>
          <Link
            to="/cart"
            aria-label={`Your cart, ${count} items`}
            className={cn(
              "relative ml-auto inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-card transition-colors hover:border-primary hover:text-primary md:ml-2",
              pathname === "/cart" && "border-primary text-primary",
            )}
          >
            <ShoppingBag className="size-[18px]" />
            {hydrated && count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-lime text-[10px] font-bold text-lime-foreground">{count}</span>
            )}
          </Link>
        </div>
        <nav aria-label="Mobile navigation" className="grid grid-cols-4 border-t border-border text-center md:hidden">
          {[
            { to: "/products" as const, label: "Shop" },
            { to: "/track-order" as const, label: "Track" },
            { to: "/my-orders" as const, label: "Orders" },
            { to: "/cart" as const, label: hydrated && count > 0 ? `Cart · ${count}` : "Cart" },
          ].map((item) => (
            <Link key={item.to} to={item.to} className={cn("py-2.5 text-xs font-bold", pathname === item.to ? "text-primary" : "text-muted-foreground")}>
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-page">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Brand />
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">Thoughtfully sourced chicken, freshly prepared at our Alwarpet shop and delivered by our own riders.</p>
            <p className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-success">
              <span className="size-2 rounded-full bg-success" /> Taking orders · Chennai
            </p>
          </div>
          <div>
            <p className="mb-4 text-sm font-bold">The shop</p>
            <div className="space-y-3 text-sm text-muted-foreground">
              <Link className="block hover:text-primary" to="/products">Shop all cuts</Link>
              <Link className="block hover:text-primary" to="/track-order">Track your order</Link>
              <Link className="block hover:text-primary" to="/my-orders">My orders</Link>
              <Link className="block hover:text-primary" to="/" hash="delivery-areas">Where we deliver</Link>
              <Link className="block hover:text-primary" to="/" hash="faq">FAQ</Link>
            </div>
          </div>
          <div>
            <p className="mb-4 text-sm font-bold">Say hello</p>
            <div className="space-y-3 text-sm text-muted-foreground">
              <a href={SHOP_PHONE_LINK} className="block hover:text-primary">{SHOP_PHONE}</a>
              <a href="mailto:hello@freshkart.in" className="block hover:text-primary">hello@freshkart.in</a>
              <p>Every day · 7am–10pm</p>
            </div>
          </div>
          <div>
            <p className="mb-4 text-sm font-bold">For our team</p>
            <div className="space-y-3 text-sm text-muted-foreground">
              <Link to="/admin/login" className="block hover:text-primary">Shop admin</Link>
              <Link to="/delivery/login" className="block hover:text-primary">Delivery partner</Link>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-5 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <span>© 2026 FreshKart. Made fresh, delivered fast.</span>
          <span>Freshness you can feel good about.</span>
        </div>
      </div>
    </footer>
  );
}

export function SiteLayout({ children, cartBar = false }: { children: ReactNode; cartBar?: boolean }) {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      {cartBar && <StickyCartBar />}
    </div>
  );
}

/** Mobile "view cart" bar shown while shopping, like quick-commerce apps. */
export function StickyCartBar() {
  const { cart, count, products, hydrated } = useFreshKartStore();
  if (!hydrated || count === 0) return null;
  const subtotal = cart.reduce((sum, item) => {
    const product = products.find((row) => row.id === item.productId);
    return sum + (product ? itemPrice(product, item.grams, item.quantity) : 0);
  }, 0);
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 p-3 md:hidden">
      <Link to="/cart" className="flex items-center justify-between rounded-lg bg-brand px-4 py-3 text-brand-foreground shadow-lift">
        <span className="flex items-center gap-3">
          <ShoppingBag className="size-5" />
          <span>
            <span className="block text-xs opacity-80">{count} {count === 1 ? "item" : "items"}</span>
            <span className="block text-sm font-extrabold">{formatRupees(subtotal)}</span>
          </span>
        </span>
        <span className="inline-flex items-center gap-1 text-sm font-bold">View cart <ArrowRight className="size-4" /></span>
      </Link>
    </div>
  );
}

function StockNote({ product }: { product: Product }) {
  const level = stockLevel(product);
  if (level === "out") return <span className="absolute bottom-3 right-3 rounded-full bg-background/95 px-2.5 py-1 text-[10px] font-semibold text-destructive">Out of stock</span>;
  if (level === "low") return <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-1 text-[10px] font-semibold text-foreground"><span className="size-1.5 rounded-full bg-warning" /> Only a little left</span>;
  return <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-background/95 px-2.5 py-1 text-[10px] font-semibold"><span className="size-1.5 rounded-full bg-success" /> Fresh today</span>;
}

export function WeightPicker({ product, grams, onChange, size = "sm", options = WEIGHT_OPTIONS }: { product: Product; grams: number; onChange: (grams: number) => void; size?: "sm" | "lg"; options?: readonly number[] }) {
  return (
    <div className="flex items-center gap-1.5" role="group" aria-label={`Weight for ${product.name}`}>
      {options.map((choice) => (
        <button
          key={choice}
          type="button"
          onClick={() => onChange(choice)}
          aria-pressed={grams === choice}
          className={cn(
            "flex-1 rounded border px-1 font-bold transition-colors",
            size === "sm" ? "py-1.5 text-[11px]" : "py-2.5 text-sm",
            grams === choice ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:border-primary/50",
          )}
        >
          {formatWeight(choice)}
        </button>
      ))}
    </div>
  );
}

export function AddControl({ product, grams, size = "sm" }: { product: Product; grams: number; size?: "sm" | "lg" }) {
  const { cart, addItem, hydrated } = useFreshKartStore();
  const quantity = cart.find((item) => item.productId === product.id && item.grams === grams)?.quantity ?? 0;
  const level = stockLevel(product);
  const roomKg = product.stockKg - cartWeightKg(cart, product.id);
  const canAddMore = roomKg >= grams / 1000;
  const height = size === "sm" ? "h-8" : "h-11";
  if (level === "out") return <Button size="sm" variant="outline" disabled className={cn(height, "text-xs")}>Sold out</Button>;
  if (!hydrated || quantity === 0)
    return (
      <Button size="sm" variant="outline" disabled={!canAddMore} onClick={() => addItem(product.id, grams)} className={cn(height, "gap-1 border-primary px-3 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground", size === "lg" && "px-6 text-sm")}>
        <Plus className="size-3.5" /> Add
      </Button>
    );
  return (
    <div className={cn(height, "flex items-center gap-2 rounded border border-primary bg-primary px-1.5 text-primary-foreground")}>
      <button type="button" onClick={() => addItem(product.id, grams, -1)} aria-label={`Remove one ${product.name}`} className="grid size-6 place-items-center rounded hover:bg-primary-foreground/15"><Minus className="size-3" /></button>
      <span className="min-w-4 text-center text-xs font-bold" aria-live="polite">{quantity}</span>
      <button type="button" onClick={() => addItem(product.id, grams)} disabled={!canAddMore} aria-label={`Add one ${product.name}`} className="grid size-6 place-items-center rounded hover:bg-primary-foreground/15 disabled:opacity-40"><Plus className="size-3" /></button>
    </div>
  );
}

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const [grams, setGrams] = useState(500);
  const [open, setOpen] = useState(false);
  const out = stockLevel(product) === "out";
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-border/80 bg-card transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lift">
      <Link to="/product/$id" params={{ id: product.id }} aria-label={`View details for ${product.name}`} className="relative block aspect-[1.12/1] overflow-hidden bg-page text-left">
        <img src={product.image} alt={product.name} loading={index > 3 ? "lazy" : "eager"} className={cn("size-full object-cover transition-transform duration-500 group-hover:scale-[1.035]", out && "opacity-60 grayscale-[40%]")} />
        <Badge variant="secondary" className="absolute left-3 top-3 border-0 bg-card/95 text-[10px] font-bold sm:text-xs">{product.badge}</Badge>
        <StockNote product={product} />
      </Link>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-3 sm:px-4 sm:pb-4 sm:pt-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-bold uppercase text-primary">{product.category}</p>
          <button type="button" onClick={() => setOpen(true)} className="text-[10px] font-bold text-muted-foreground underline underline-offset-2 hover:text-primary">Quick view</button>
        </div>
        <Link to="/product/$id" params={{ id: product.id }} className="mt-1 min-h-10 text-left text-sm font-bold leading-5 hover:text-primary">{product.name}</Link>
        <p className="mt-1.5 line-clamp-2 min-h-9 text-xs leading-[18px] text-muted-foreground">{product.description}</p>
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="text-lg font-extrabold">{formatRupees(product.pricePerKg)}</span>
          <span className="text-xs text-muted-foreground">/ kg</span>
        </div>
        <div className="mt-3"><WeightPicker product={product} grams={grams} onChange={setGrams} /></div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-sm font-extrabold">{formatRupees(itemPrice(product, grams))}</span>
            <span className="ml-1 text-[10px] text-muted-foreground">for {formatWeight(grams)}</span>
          </div>
          <AddControl product={product} grams={grams} />
        </div>
      </div>
      <ProductDetailDialog product={product} open={open} onOpenChange={setOpen} grams={grams} onGramsChange={setGrams} />
    </article>
  );
}

function ProductDetailDialog({ product, open, onOpenChange, grams, onGramsChange }: { product: Product; open: boolean; onOpenChange: (open: boolean) => void; grams: number; onGramsChange: (grams: number) => void }) {
  const level = stockLevel(product);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] gap-0 overflow-y-auto p-0 sm:max-w-3xl">
        <div className="grid sm:grid-cols-2">
          <div className="aspect-[4/3] bg-page sm:aspect-auto">
            <img src={product.image} alt={product.name} className="size-full object-cover" />
          </div>
          <div className="flex flex-col p-5 sm:p-7">
            <p className="text-[11px] font-bold uppercase text-primary">{product.category}</p>
            <DialogTitle className="mt-1 text-2xl font-extrabold">{product.name}</DialogTitle>
            <DialogDescription className="mt-2 text-sm leading-6">{product.description}</DialogDescription>
            <dl className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-md bg-page p-3"><dt className="text-muted-foreground">Typical cut</dt><dd className="mt-1 font-bold">{product.pieces}</dd></div>
              <div className="rounded-md bg-page p-3"><dt className="text-muted-foreground">Availability</dt><dd className={cn("mt-1 font-bold", level === "out" ? "text-destructive" : level === "low" ? "text-warning" : "text-success")}>{level === "out" ? "Out of stock" : level === "low" ? "Only a little left" : "In stock today"}</dd></div>
            </dl>
            <ul className="mt-5 space-y-2 text-xs text-muted-foreground">
              {["Cut after you order, never frozen", "Antibiotic-residue free, sourced from local farms", "Packed in a sealed, chilled tray"].map((point) => (
                <li key={point} className="flex items-center gap-2"><Check className="size-3.5 text-success" /> {point}</li>
              ))}
            </ul>
            <Button asChild variant="link" className="mt-4 h-auto justify-start px-0 text-xs"><Link to="/product/$id" params={{ id: product.id }}>See full product details <ArrowRight className="size-3.5" /></Link></Button>
            <div className="mt-auto pt-3">
              <p className="mb-2 text-xs font-bold">Choose a weight</p>
              <WeightPicker product={product} grams={grams} onChange={onGramsChange} size="lg" />
              <div className="mt-4 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xl font-extrabold">{formatRupees(itemPrice(product, grams))}</span>
                  <span className="ml-1.5 text-xs text-muted-foreground">for {formatWeight(grams)} · {formatRupees(product.pricePerKg)}/kg</span>
                </div>
                <AddControl product={product} grams={grams} size="lg" />
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function PageIntro({ eyebrow, title, detail, children }: { eyebrow: string; title: string; detail?: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-extrabold uppercase text-primary">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h1>
        {detail && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{detail}</p>}
      </div>
      {children}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, detail, action }: { eyebrow: string; title: string; detail?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-extrabold uppercase text-primary">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{title}</h2>
        {detail && <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{detail}</p>}
      </div>
      {action}
    </div>
  );
}

export function FreeDeliveryMeter({ subtotal, threshold = FREE_DELIVERY_THRESHOLD }: { subtotal: number; threshold?: number }) {
  const remaining = Math.max(0, threshold - subtotal);
  const progress = Math.min(100, (subtotal / threshold) * 100);
  return (
    <div className="rounded-lg border border-border bg-brand-soft p-4">
      <p className="flex items-center gap-2 text-sm font-bold">
        <Truck className="size-4 text-primary" />
        {remaining === 0 ? "You've unlocked free delivery" : `Add ${formatRupees(remaining)} more for free delivery`}
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-background" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free delivery">
        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">Free delivery on orders of {formatRupees(threshold)} or more.</p>
    </div>
  );
}

export function ProductGrid({ products, loading = false, onReset }: { products: Product[]; loading?: boolean; onReset?: () => void }) {
  if (loading)
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="overflow-hidden rounded-lg border border-border bg-card">
            <Skeleton className="aspect-[1.12/1] rounded-none" />
            <div className="space-y-2 p-4"><Skeleton className="h-3 w-16" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-8 w-full" /></div>
          </div>
        ))}
      </div>
    );
  if (products.length === 0)
    return (
      <div className="rounded-lg border border-dashed border-border bg-card px-6 py-14 text-center">
        <ShoppingBag className="mx-auto size-8 text-muted-foreground" />
        <h2 className="mt-3 font-bold">No cuts found</h2>
        <p className="mt-1 text-sm text-muted-foreground">Try another search or pick a different cut.</p>
        {onReset && <Button variant="outline" size="sm" className="mt-4" onClick={onReset}>Show all cuts</Button>}
      </div>
    );
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
    </div>
  );
}

export function CategoriesStrip() {
  const { categories } = useFreshKartStore();
  const visible = categories.filter((category) => category.active).sort((a, b) => a.displayOrder - b.displayOrder);
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      {visible.map((category, index) => (
        <Link
          key={category.name}
          to="/category/$slug"
          params={{ slug: category.id }}
          search={{}}
          className="group flex items-center gap-3 rounded-lg border border-border bg-card p-3 text-left transition hover:border-primary/40 hover:shadow-card sm:flex-col sm:items-stretch sm:gap-0 sm:p-0"
        >
          <div className="size-14 shrink-0 overflow-hidden rounded-md bg-page sm:aspect-square sm:size-auto sm:rounded-b-none">
            <img src={category.image} alt="" className="size-full object-cover transition-transform duration-300 group-hover:scale-105" loading={index > 3 ? "lazy" : "eager"} />
          </div>
          <div className="min-w-0 sm:px-3 sm:pb-3 sm:pt-2.5">
            <p className="truncate text-xs font-bold">{category.name}</p>
            <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{category.note}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function FreshnessStrip() {
  return (
    <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
      {[
        { icon: Leaf, title: "Fresh batch every morning", copy: "Sourced daily from trusted local farms." },
        { icon: Sparkles, title: "Cut by skilled butchers", copy: "Cleaned and portioned only after you order." },
        { icon: Truck, title: "At your door in 30 min", copy: "Our own riders, in chilled insulated bags." },
      ].map(({ icon: Icon, title, copy }) => (
        <div key={title} className="flex items-center gap-4 bg-card px-5 py-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-primary"><Icon className="size-5" /></span>
          <div>
            <p className="text-sm font-extrabold">{title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{copy}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

const faqs = [
  { q: "How fresh is the chicken?", a: "We receive a fresh batch every morning and only cut your order after you place it. Nothing is frozen." },
  { q: "How long does delivery take?", a: "Most orders reach your doorstep in about 30 minutes. Each area shows its own estimate at checkout." },
  { q: "Do I need an account to order?", a: "No. Just add your cuts, enter your name, mobile number and address, and place the order as a guest." },
  { q: "Is there a minimum order?", a: "Each area has a small minimum, usually ₹149–₹249. Delivery is free when your basket is ₹499 or more." },
  { q: "How do I pay?", a: "Pay by cash or UPI when your delivery arrives. Your rider can collect either method at the door." },
  { q: "How do I track my order?", a: "Use the Track order page with your order ID and the mobile number you ordered with." },
];

export function FAQSection() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="grid scroll-mt-28 gap-7 lg:grid-cols-[.8fr_1.2fr]">
      <div>
        <p className="text-xs font-extrabold uppercase text-primary">Good to know</p>
        <h2 id="faq-title" className="mt-2 text-2xl font-extrabold sm:text-3xl">A few quick answers.</h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Something else on your mind? Give our friendly team a call.</p>
        <a href={SHOP_PHONE_LINK} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary">{SHOP_PHONE} <ArrowRight className="size-4" /></a>
      </div>
      <Accordion type="single" collapsible className="border-t border-border">
        {faqs.map((item, index) => (
          <AccordionItem key={item.q} value={`faq-${index}`}>
            <AccordionTrigger className="text-sm font-bold no-underline hover:no-underline">{item.q}</AccordionTrigger>
            <AccordionContent className="leading-6 text-muted-foreground">{item.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

export function TrustLine() {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-muted-foreground">
      <Clock3 className="size-4 text-primary" /> Freshly prepared to order <span aria-hidden>·</span>
      <Star className="size-3.5 fill-lime text-lime-foreground" /> 4.9 from 2,300+ Chennai kitchens
    </div>
  );
}

export function CategoryPills({ value, onChange }: { value: "All" | ProductCategory; onChange: (value: "All" | ProductCategory) => void }) {
  const { categories } = useFreshKartStore();
  const visible = categories.filter((category) => category.active).sort((a, b) => a.displayOrder - b.displayOrder);
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by chicken cut">
      <Button size="sm" variant={value === "All" ? "default" : "outline"} onClick={() => onChange("All")} aria-pressed={value === "All"} className="shrink-0 rounded-full">All cuts</Button>
      {visible.map((category) => (
        <Button key={category.name} size="sm" variant={value === category.name ? "default" : "outline"} onClick={() => onChange(category.name)} aria-pressed={value === category.name} className="shrink-0 rounded-full">
          {category.name}
        </Button>
      ))}
    </div>
  );
}

export function SearchProducts({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative w-full sm:max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground" />
      <Input value={value} onChange={(event) => onChange(event.target.value)} aria-label="Search chicken cuts" placeholder="Search cuts, like boneless…" className="h-10 bg-card pl-9 pr-9" />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Clear search" className="absolute right-2 top-2 grid size-6 place-items-center rounded text-muted-foreground hover:text-foreground">
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}

export interface CartLine {
  key: string;
  product: Product;
  grams: number;
  quantity: number;
  price: number;
  problem: string | null;
}

/** Cart joined with the live catalog and the chosen delivery area. */
export function useCartTotals() {
  const { cart, products, areas, selectedArea, settings } = useFreshKartStore();
  const lines: CartLine[] = [];
  for (const item of cart) {
    const product = products.find((row) => row.id === item.productId);
    if (!product) continue;
    const needKg = cartWeightKg(cart, product.id);
    const problem = stockLevel(product) === "out" ? "No longer available — please remove" : needKg > product.stockKg ? `Only ${product.stockKg} kg left — reduce quantity` : null;
    lines.push({ key: `${item.productId}-${item.grams}`, product, grams: item.grams, quantity: item.quantity, price: itemPrice(product, item.grams, item.quantity), problem });
  }
  const area = areas.find((row) => row.name === selectedArea) ?? null;
  const subtotal = lines.reduce((sum, line) => sum + line.price, 0);
  const fee = subtotal === 0 || subtotal >= settings.freeDeliveryThreshold ? 0 : (area?.deliveryFee ?? settings.defaultDeliveryFee);
  return { lines, subtotal, fee, total: subtotal + fee, area, hasProblems: lines.some((line) => line.problem) };
}
