import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bike, Check, ClipboardList, MapPin, PackageCheck, ShieldCheck, Scissors, Snowflake, Star, Timer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useFreshKartStore } from "@/components/freshkart-store";
import { CategoriesStrip, FAQSection, FreshnessStrip, HomeSearch, ProductGrid, SectionHeading, SiteLayout, TrustLine } from "@/components/freshkart-ui";
import { formatRupees, photos } from "@/lib/shop";

const title = "FreshKart | Fresh Chicken Delivered in 30 Minutes, Chennai";
const description = "Order freshly cut chicken — curry cut, boneless, breast, legs and more — and get it at your door in 30 minutes. No sign-up, cash on delivery.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { products, areas } = useFreshKartStore();
  const bestsellers = products.filter((product) => product.popular).slice(0, 4);

  return (
    <SiteLayout cartBar>
      {/* Hero */}
      <section className="bg-page">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-10 pt-8 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-12 lg:px-8 lg:pb-16 lg:pt-14">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
              <span className="size-2 rounded-full bg-lime animate-pulse-dot" /> Open now · 7am–10pm
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] text-brand sm:text-5xl lg:text-6xl">
              Fresh Chicken.
              <br />
              Delivered Fast.
            </h1>
            <p className="mt-4 max-w-md text-base leading-7 text-muted-foreground sm:text-lg">Freshly prepared, hygienically packed and delivered to your doorstep.</p>
            <HomeSearch />
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 px-7 text-base font-bold">
                <Link to="/products">Order Now <ArrowRight className="size-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base font-bold">
                <Link to="/track-order">Track existing order</Link>
              </Button>
            </div>
            <div className="mt-6"><TrustLine /></div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
              <img src={photos.hero} alt="Fresh chicken breast, curry cut and drumsticks in white trays with rosemary and lemon" className="aspect-[4/3] w-full object-cover" />
            </div>
            <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-lift sm:left-6">
              <span className="grid size-10 place-items-center rounded-lg bg-lime text-lime-foreground"><Timer className="size-5" /></span>
              <div>
                <p className="text-sm font-extrabold">30-minute delivery</p>
                <p className="text-xs text-muted-foreground">Cut fresh after you order</p>
              </div>
            </div>
            <div className="absolute -top-4 right-4 hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-xs font-bold shadow-card sm:flex">
              <Star className="size-3.5 fill-lime text-lime-foreground" /> 4.9 · Loved in Chennai
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pt-12 sm:px-6 lg:space-y-20 lg:px-8">
        <FreshnessStrip />

        <section aria-labelledby="categories-title">
          <SectionHeading eyebrow="Shop by cut" title="What's cooking today?" action={<Link to="/products" className="inline-flex items-center gap-1 text-sm font-bold text-primary">See all cuts <ArrowRight className="size-4" /></Link>} />
          <CategoriesStrip />
        </section>

        <section aria-labelledby="bestsellers-title">
          <SectionHeading eyebrow="Bestsellers" title="Chennai's favourite cuts" detail="Pick a weight and add to your basket — prices update as you choose." action={<Link to="/products" className="inline-flex items-center gap-1 text-sm font-bold text-primary">Shop all <ArrowRight className="size-4" /></Link>} />
          <ProductGrid products={bestsellers} />
        </section>

        <section id="why-freshkart" className="grid scroll-mt-28 items-center gap-8 overflow-hidden rounded-2xl bg-brand text-brand-foreground lg:grid-cols-2">
          <div className="p-6 sm:p-10">
            <p className="text-xs font-extrabold uppercase text-lime">Why FreshKart</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">The neighbourhood butcher, now 30 minutes away.</h2>
            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              {[
                { icon: ShieldCheck, title: "Antibiotic-residue free", copy: "Every batch is checked before it reaches our counter." },
                { icon: Scissors, title: "Cut after you order", copy: "Your chicken is portioned fresh, never pre-packed." },
                { icon: PackageCheck, title: "Exact weights", copy: "Choose 250g, 500g or 1kg and pay for just that." },
                { icon: Snowflake, title: "Cold all the way", copy: "Chilled trays and insulated bags from shop to door." },
              ].map(({ icon: Icon, title: itemTitle, copy }) => (
                <div key={itemTitle} className="flex gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-lime text-lime-foreground"><Icon className="size-4" /></span>
                  <div>
                    <p className="text-sm font-bold">{itemTitle}</p>
                    <p className="mt-1 text-xs leading-5 opacity-80">{copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <img src={photos.cuts} alt="Curry cut chicken and drumsticks ready for delivery" loading="lazy" className="h-full max-h-[460px] w-full object-cover" />
        </section>

        <section id="how-it-works" className="scroll-mt-28">
          <SectionHeading eyebrow="How it works" title="Three steps to dinner." />
          <ol className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: ClipboardList, title: "Choose your cuts", copy: "Browse by cut and pick 250g, 500g or 1kg portions." },
              { icon: Check, title: "Checkout as a guest", copy: "Just your name, mobile and address. Pay cash on delivery." },
              { icon: Bike, title: "Delivered in 30 minutes", copy: "Track every step until our rider is at your door." },
            ].map(({ icon: Icon, title: stepTitle, copy }, index) => (
              <li key={stepTitle} className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-lg bg-accent text-primary"><Icon className="size-5" /></span>
                  <span className="text-3xl font-extrabold text-border">0{index + 1}</span>
                </div>
                <p className="mt-5 font-extrabold">{stepTitle}</p>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{copy}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="delivery-areas" className="scroll-mt-28 rounded-2xl border border-border bg-page p-6 sm:p-10">
          <SectionHeading eyebrow="Where we deliver" title="Serving Chennai from our Alwarpet shop." detail="Delivery is free over ₹499. Otherwise a small fee applies by area." />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {areas.map((area) => (
              <li key={area.id} className={`flex items-center gap-3 rounded-lg border bg-card p-4 ${area.active ? "border-border" : "border-dashed border-border opacity-70"}`}>
                <MapPin className={`size-5 shrink-0 ${area.active ? "text-primary" : "text-muted-foreground"}`} />
                <div className="min-w-0">
                  <p className="text-sm font-bold">{area.name}</p>
                  <p className="text-xs text-muted-foreground">{area.active ? `~${area.etaMinutes} min · ${formatRupees(area.deliveryFee)} fee` : "Paused for now"}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="reviews-title">
          <SectionHeading eyebrow="Kind words" title="From kitchens across Chennai." />
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { quote: "The curry cut is cleaned so well and arrives cold. Sunday biryani has never been easier.", name: "Revathi K.", area: "Anna Nagar" },
              { quote: "Ordered at 7:40, cooking by 8:15. The rider even called ahead. Genuinely 30 minutes.", name: "Rahul M.", area: "Mylapore" },
              { quote: "I buy breast fillets twice a week for meal prep. Exact weights, no surprises on price.", name: "Ananya S.", area: "Nungambakkam" },
            ].map((review) => (
              <figure key={review.name} className="rounded-xl border border-border bg-card p-6">
                <div className="flex gap-0.5" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }, (_, index) => <Star key={index} className="size-4 fill-lime text-lime-foreground" />)}
                </div>
                <blockquote className="mt-4 text-sm leading-6">“{review.quote}”</blockquote>
                <figcaption className="mt-4 text-xs font-bold">{review.name} <span className="font-medium text-muted-foreground">· {review.area}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>

        <FAQSection />
      </div>
    </SiteLayout>
  );
}
