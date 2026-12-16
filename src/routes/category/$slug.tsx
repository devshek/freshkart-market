import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";

import { CatalogView, type CatalogSearch } from "@/components/catalog-view";
import { useFreshKartStore } from "@/components/freshkart-store";
import { SiteLayout } from "@/components/freshkart-ui";
import { slugify } from "@/lib/shop";

const title = "Fresh Chicken Category | FreshKart";
const description = "Explore freshly prepared chicken by category and choose the exact weight you need.";

export const Route = createFileRoute("/category/$slug")({
  validateSearch: z.object({ q: z.string().optional(), sort: z.string().optional() }),
  head: ({ params }) => ({
    meta: [
      { title: `${params.slug.split("-").join(" ")} | FreshKart` },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const go = useNavigate();
  const { categories } = useFreshKartStore();
  const category = categories.find((row) => row.id === slug || slugify(row.name) === slug)?.name ?? slug.split("-").join(" ");
  const setSearch = (next: CatalogSearch) => void navigate({ to: ".", search: (prev) => ({ ...prev, q: next.q, sort: next.sort }), replace: true, resetScroll: false });

  return (
    <SiteLayout cartBar>
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <CatalogView
          search={search}
          forcedCategory={category}
          onSearch={setSearch}
          onCategoryChange={(next) => {
            if (next === "All") void go({ to: "/products" });
            else {
              const target = categories.find((row) => row.name === next);
              if (target) void go({ to: "/category/$slug", params: { slug: target.id }, search: {} });
            }
          }}
        />
      </div>
    </SiteLayout>
  );
}
