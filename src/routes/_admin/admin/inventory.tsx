import { createFileRoute } from "@tanstack/react-router";
import { zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { InventoryPage } from "@/components/admin/inventory-page";
import { staffMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_admin/admin/inventory")({ validateSearch: zodValidator(z.object({ view: z.string().optional() })), head: () => ({ meta: staffMeta("Inventory | FreshKart Admin", "Manage demo stock and review adjustment history.") }), component: InventoryPage });
