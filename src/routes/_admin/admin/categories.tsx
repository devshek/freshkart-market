import { createFileRoute } from "@tanstack/react-router";
import { CategoriesPage } from "@/components/admin/categories-page";
import { staffMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/_admin/admin/categories")({ head: () => ({ meta: staffMeta("Manage Categories | FreshKart Admin", "Manage demo category details, images and display order.") }), component: CategoriesPage });
