import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { useFreshKartStore } from "@/components/freshkart-store";
import { CategoryPills, PageIntro, ProductGrid, SearchProducts, SiteLayout } from "@/components/freshkart-ui";
import { stockLevel, PRODUCT_CATEGORIES, type ProductCategory } from "@/lib/shop";

const searchSchema = z.object({
  category: z.enum(PRODUCT_CATEGORIES).optional().catch(undefined),
  q: z.string().optional().catch(undefined),
});

const title = "Shop Fresh Chicken Cuts | FreshKart";
const description = "Browse curry cut, boneless, breast, legs, whole chicken and special cuts. Choose 250g, 500g or 1kg and see the price instantly.";

export const Route = createFileRoute("/products")({
  validateSearch: searchSchema,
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
  component: ProductsPage,
});

function ProductsPage() {
  const { category, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { products } = useFreshKartStore();
  const query = q ?? "";
  const active: "All" | ProductCategory = category ?? "All";

  const terms = query.trim().toLowerCase();
  const visible = products
    .filter((product) => active === "All" || product.category === active)
    .filter((product) => !terms || `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(terms))
    .sort((a, b) => Number(stockLevel(a) === "out") - Number(stockLevel(b) === "out"));

  const setSearch = (next: { category?: ProductCategory | undefined; q?: string | undefined }) =>
    void navigate({ search: (prev) => ({ ...prev, ...next }), replace: true, resetScroll: false });

  return (
    <SiteLayout cartBar>
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <PageIntro eyebrow="The counter" title={active === "All" ? "All fresh cuts" : active} detail="Everything is cut after you order. Pick a weight — the price updates instantly.">
          <SearchProducts value={query} onChange={(value) => setSearch({ q: value || undefined })} />
        </PageIntro>
        <div className="mb-6">
          <CategoryPills value={active} onChange={(value) => setSearch({ category: value === "All" ? undefined : value })} />
        </div>
        <p className="mb-4 text-xs font-semibold text-muted-foreground" aria-live="polite">
          {visible.length} {visible.length === 1 ? "cut" : "cuts"}
          {terms ? ` matching “${query.trim()}”` : ""}
        </p>
        <ProductGrid products={visible} onReset={() => setSearch({ category: undefined, q: undefined })} />
      </div>
    </SiteLayout>
  );
}
