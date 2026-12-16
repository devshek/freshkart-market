import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { BarChart3, Bike, Boxes, LayoutDashboard, LogOut, MapPin, Package, Settings, ShoppingBag, Tags } from "lucide-react";

import { Brand } from "@/components/freshkart-ui";
import { useFreshKartStore } from "@/components/freshkart-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigation = [
  { to: "/admin/dashboard" as const, label: "Overview", icon: LayoutDashboard },
  { to: "/admin/orders" as const, label: "Orders", icon: ShoppingBag },
  { to: "/admin/products" as const, label: "Products", icon: Package },
  { to: "/admin/categories" as const, label: "Categories", icon: Tags },
  { to: "/admin/inventory" as const, label: "Inventory", icon: Boxes },
  { to: "/admin/delivery-partners" as const, label: "Delivery partners", icon: Bike },
  { to: "/admin/delivery-areas" as const, label: "Delivery areas", icon: MapPin },
  { to: "/admin/reports" as const, label: "Reports", icon: BarChart3 },
  { to: "/admin/settings" as const, label: "Settings", icon: Settings },
];

export function AdminLayout() {
  const { session, run } = useFreshKartStore();
  const pathname = useLocation().pathname;
  const navigate = useNavigate();
  const signOut = async () => {
    const result = await run((services) => services.authentication.signOut());
    if (result !== null) await navigate({ to: "/admin/login", replace: true });
  };
  return (
    <div className="min-h-screen bg-page">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar p-5 lg:flex">
        <Brand />
        <p className="mt-3 rounded-md bg-accent px-3 py-2 text-[11px] font-bold text-accent-foreground">ADMIN DEMO · LOCAL DATA</p>
        <nav aria-label="Admin navigation" className="mt-7 flex-1 space-y-1">{navigation.map(({ to, label, icon: Icon }) => <Link key={to} to={to} className={cn("flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold", pathname === to ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}><Icon className="size-4" />{label}</Link>)}</nav>
        <div className="border-t border-border pt-4"><p className="truncate text-sm font-bold">{session?.name ?? "Shop admin"}</p><p className="truncate text-xs text-muted-foreground">{session?.email}</p><div className="mt-3 flex gap-2"><Button asChild variant="outline" size="sm" className="flex-1"><Link to="/">Storefront</Link></Button><Button variant="ghost" size="sm" onClick={() => void signOut()} aria-label="Sign out of admin"><LogOut className="size-4" /></Button></div></div>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-md lg:hidden"><div className="flex h-16 items-center justify-between px-4"><Brand tagline={false} /><div className="flex items-center gap-2"><span className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold">ADMIN DEMO</span><Button variant="ghost" size="icon" onClick={() => void signOut()} aria-label="Sign out of admin"><LogOut className="size-4" /></Button></div></div><nav aria-label="Admin navigation" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2">{navigation.map(({ to, label, icon: Icon }) => <Link key={to} to={to} className={cn("flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold", pathname === to ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground")}><Icon className="size-3.5" />{label}</Link>)}</nav></header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
