import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";

const title = "Shop Fresh Chicken | FreshKart";
const description = "Shop FreshKart's freshly prepared chicken cuts for delivery across Chennai.";

export const Route = createFileRoute("/shop")({
  validateSearch: z.object({ category: z.string().optional(), q: z.string().optional(), sort: z.string().optional() }),
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/products", search, replace: true });
  },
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
});
