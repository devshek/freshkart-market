import { createFileRoute } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { OrdersPage } from "@/components/admin/orders-page";
import { staffMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_admin/admin/orders")({ validateSearch: zodValidator(z.object({ q: z.string().optional(), status: z.string().optional() })), head: () => ({ meta: staffMeta("Manage Orders | FreshKart Admin", "Search demo orders, update preparation and assign riders.") }), component: OrdersPage });
