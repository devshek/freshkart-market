import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { CatalogView, type CatalogSearch } from "@/components/catalog-view";
import { SiteLayout } from "@/components/freshkart-ui";

const searchSchema = z.object({
  category: z.string().optional(),
  q: z.string().optional(),
  sort: z.string().optional(),
});

const title = "Shop Fresh Chicken Cuts | FreshKart";
const description = "Browse curry cut, boneless, breast, legs, whole chicken and special cuts. Choose your weight and see the price instantly.";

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
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const setSearch = (next: CatalogSearch) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...next }), replace: true, resetScroll: false });

  return (
    <SiteLayout cartBar>
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <CatalogView search={search} onSearch={setSearch} onCategoryChange={(category) => setSearch({ category: category === "All" ? undefined : category })} />
      </div>
    </SiteLayout>
  );
}
