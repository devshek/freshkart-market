import { createFileRoute, redirect } from "@tanstack/react-router";

import { StaffLogin } from "@/components/staff/staff-login";
import { shopServices } from "@/lib/shop";
import { staffMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/delivery/login")({
  ssr: false,
  beforeLoad: async () => {
    const session = await shopServices.authentication.currentSession();
    if (session?.role === "delivery" && session.riderId) throw redirect({ to: "/delivery/dashboard", replace: true });
  },
  head: () => ({ meta: staffMeta("Delivery Partner Sign In | FreshKart", "Sign in to the FreshKart delivery partner demo.") }),
  component: () => <StaffLogin role="delivery" />,
});
