import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Check, PackageSearch, Scale, ShieldCheck, Snowflake } from "lucide-react";

import { AddControl, ProductGrid, SectionHeading, SiteLayout, WeightPicker } from "@/components/freshkart-ui";
import { useFreshKartStore } from "@/components/freshkart-store";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cartWeightKg, formatRupees, itemPrice, PRODUCT_WEIGHT_OPTIONS, stockLevel } from "@/lib/shop";
import { cn } from "@/lib/utils";

export function ProductDetails({ id }: { id: string }) {
  const { products, cart, hydrated } = useFreshKartStore();
  const product = products.find((row) => row.id === id);
  const [grams, setGrams] = useState(500);

  if (!hydrated) {
    return <SiteLayout><div className="mx-auto grid max-w-6xl gap-8 px-4 pt-10 md:grid-cols-2"><Skeleton className="aspect-square" /><Skeleton className="h-96" /></div></SiteLayout>;
  }
  if (!product) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-lg px-4 pt-16 text-center">
          <PackageSearch className="mx-auto size-10 text-muted-foreground" />
          <h1 className="mt-4 text-2xl font-extrabold">That cut isn't on the counter</h1>
          <p className="mt-2 text-sm text-muted-foreground">It may have been archived. Browse today's available cuts instead.</p>
          <Button asChild className="mt-6"><Link to="/products">See all fresh cuts</Link></Button>
        </div>
      </SiteLayout>
    );
  }

  const level = stockLevel(product);
  const inCartKg = cartWeightKg(cart, product.id);
  const related = products.filter((row) => row.id !== product.id && row.category === product.category).slice(0, 4);

  return (
    <SiteLayout cartBar>
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-10">
        <Link to="/products" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" /> Back to all cuts</Link>
        <div className="mt-6 grid items-start gap-7 md:grid-cols-2 lg:gap-12">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-page">
            <img src={product.image} alt={product.name} className={cn("aspect-square size-full object-cover", level === "out" && "opacity-60 grayscale")} />
            <span className="absolute left-4 top-4 rounded-full bg-card/95 px-3 py-1 text-xs font-bold">{product.badge}</span>
          </div>
          <div>
            <Link to="/category/$slug" params={{ slug: product.category.toLowerCase().replace(/[^a-z0-9]+/g, "-") }} search={{}} className="text-xs font-extrabold uppercase text-primary">{product.category}</Link>
            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{product.name}</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">{product.description}</p>
            <div className="mt-5 flex items-baseline gap-2"><span className="text-3xl font-extrabold">{formatRupees(product.pricePerKg)}</span><span className="text-sm text-muted-foreground">per kg</span></div>
            <p className={cn("mt-2 text-xs font-bold", level === "out" ? "text-destructive" : level === "low" ? "text-warning" : "text-success")}>
              {level === "out" ? "Out of stock" : level === "low" ? `Only ${product.stockKg} kg left today` : `${product.stockKg} kg available today`}
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-page p-4"><dt className="flex items-center gap-2 text-xs text-muted-foreground"><Scale className="size-4 text-primary" /> Typical cut</dt><dd className="mt-2 text-sm font-bold">{product.pieces}</dd></div>
              <div className="rounded-lg bg-page p-4"><dt className="flex items-center gap-2 text-xs text-muted-foreground"><Snowflake className="size-4 text-primary" /> In your basket</dt><dd className="mt-2 text-sm font-bold">{inCartKg} kg</dd></div>
            </dl>
            <div className="mt-7">
              <p className="text-sm font-bold">Choose weight <span className="font-normal text-muted-foreground">· 250g increments</span></p>
              <div className="mt-3 [&>div]:grid [&>div]:grid-cols-4 [&>div]:gap-2"><WeightPicker product={product} grams={grams} onChange={setGrams} options={PRODUCT_WEIGHT_OPTIONS} size="lg" /></div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4">
                <div><p className="text-2xl font-extrabold">{formatRupees(itemPrice(product, grams))}</p><p className="text-xs text-muted-foreground">for one {grams >= 1000 ? `${grams / 1000} kg` : `${grams}g`} pack</p></div>
                <AddControl product={product} grams={grams} size="lg" />
              </div>
            </div>
            <ul className="mt-6 space-y-2.5 text-xs text-muted-foreground">
              {["Cut after you order, never frozen", "Antibiotic-residue free, sourced from local farms", "Packed in a sealed, chilled tray"].map((point) => <li key={point} className="flex items-center gap-2"><Check className="size-4 text-success" />{point}</li>)}
            </ul>
            <p className="mt-5 flex items-center gap-2 text-xs font-semibold"><ShieldCheck className="size-4 text-primary" /> Freshness checked at our Alwarpet shop</p>
          </div>
        </div>
        {related.length > 0 && <section className="mt-16"><SectionHeading eyebrow="You may also like" title={`More ${product.category.toLowerCase()}`} /><ProductGrid products={related} /></section>}
      </div>
    </SiteLayout>
  );
}
