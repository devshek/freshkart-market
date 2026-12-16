import { createFileRoute } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { ProductsPage } from "@/components/admin/products-page";
import { staffMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_admin/admin/products")({ validateSearch: zodValidator(z.object({ q: z.string().optional(), availability: z.string().optional() })), head: () => ({ meta: staffMeta("Manage Products | FreshKart Admin", "Edit demo products, prices, images and availability.") }), component: ProductsPage });
