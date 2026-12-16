import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { OrderConfirmationView } from "@/components/order-confirmation-view";

const title = "Order Confirmed | FreshKart";
const description = "Your FreshKart order is confirmed and will be freshly prepared for delivery.";

export const Route = createFileRoute("/order-confirmation/")({
  validateSearch: z.object({ id: z.string().optional() }),
  head: () => ({ meta: [
    { title }, { name: "description", content: description }, { property: "og:title", content: title },
    { property: "og:description", content: description }, { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: ConfirmationPage,
});

function ConfirmationPage() {
  const { id } = Route.useSearch();
  return <OrderConfirmationView orderId={id} />;
}
