import { createFileRoute } from "@tanstack/react-router";

import { ProductDetails } from "@/components/product-details";
import { seedProducts } from "@/lib/mock-data";

const description = "See cut details, availability and exact prices in 250g increments, then add fresh chicken to your FreshKart basket.";

export const Route = createFileRoute("/product/$id")({
  head: ({ params }) => {
    const product = seedProducts().find((row) => row.id === params.id);
    const title = product ? `${product.name} | FreshKart` : "Fresh Chicken Cut | FreshKart";
    return {
      meta: [
        { title },
        { name: "description", content: product?.description ?? description },
        { property: "og:title", content: title },
        { property: "og:description", content: product?.description ?? description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(product?.image.startsWith("https://") ? [{ property: "og:image", content: product.image }, { name: "twitter:image", content: product.image }] : []),
      ],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  return <ProductDetails id={id} />;
}
