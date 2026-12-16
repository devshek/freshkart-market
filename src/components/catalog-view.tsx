import { ArrowUpDown } from "lucide-react";

import { useFreshKartStore } from "@/components/freshkart-store";
import { CategoryPills, PageIntro, ProductGrid, SearchProducts } from "@/components/freshkart-ui";
import { stockLevel, type ProductCategory } from "@/lib/shop";

export interface CatalogSearch {
  category?: string | undefined;
  q?: string | undefined;
  sort?: string | undefined;
}

export function CatalogView({
  search,
  forcedCategory,
  onSearch,
  onCategoryChange,
}: {
  search: CatalogSearch;
  forcedCategory?: string | undefined;
  onSearch: (next: CatalogSearch) => void;
  onCategoryChange: (category: "All" | ProductCategory) => void;
}) {
  const { products } = useFreshKartStore();
  const query = search.q ?? "";
  const active: "All" | ProductCategory = forcedCategory ?? search.category ?? "All";
  const sort = search.sort ?? "featured";
  const terms = query.trim().toLowerCase();
  const visible = products
    .filter((product) => active === "All" || product.category === active)
    .filter((product) => !terms || `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(terms))
    .sort((a, b) => {
      if (sort === "price-low") return a.pricePerKg - b.pricePerKg;
      if (sort === "price-high") return b.pricePerKg - a.pricePerKg;
      if (sort === "name") return a.name.localeCompare(b.name);
      return Number(stockLevel(a) === "out") - Number(stockLevel(b) === "out") || Number(b.popular) - Number(a.popular);
    });

  return (
    <>
      <PageIntro eyebrow="The counter" title={active === "All" ? "All fresh cuts" : active} detail="Everything is cut after you order. Pick a weight — the price updates instantly.">
        <SearchProducts value={query} onChange={(value) => onSearch({ q: value || undefined })} />
      </PageIntro>
      <div className="mb-5"><CategoryPills value={active} onChange={onCategoryChange} /></div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-muted-foreground" aria-live="polite">
          {visible.length} {visible.length === 1 ? "cut" : "cuts"}{terms ? ` matching “${query.trim()}”` : ""}
        </p>
        <label className="flex shrink-0 items-center gap-2 text-xs font-semibold text-muted-foreground">
          <ArrowUpDown className="size-3.5" />
          <span className="hidden sm:inline">Sort</span>
          <select aria-label="Sort products" value={sort} onChange={(event) => onSearch({ sort: event.target.value })} className="h-9 rounded-md border border-input bg-card px-2 text-xs font-semibold text-foreground">
            <option value="featured">Featured</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="name">Name</option>
          </select>
        </label>
      </div>
      <ProductGrid products={visible} onReset={() => onSearch({ category: undefined, q: undefined, sort: undefined })} />
    </>
  );
}
