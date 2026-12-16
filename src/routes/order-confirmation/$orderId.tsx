import { createFileRoute } from "@tanstack/react-router";

import { OrderConfirmationView } from "@/components/order-confirmation-view";

const title = "Your FreshKart Order Confirmation";
const description = "Review your FreshKart order number, items, delivery address, payment method and total.";

export const Route = createFileRoute("/order-confirmation/$orderId")({
  head: ({ params }) => ({ meta: [
    { title: `${params.orderId} Confirmed | FreshKart` }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: ConfirmationPage,
});

function ConfirmationPage() {
  const { orderId } = Route.useParams();
  return <OrderConfirmationView orderId={orderId} />;
}
