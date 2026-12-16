import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Bike, Eye, EyeOff, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";

import { Brand } from "@/components/freshkart-ui";
import { useFreshKartStore } from "@/components/freshkart-store";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { apiConfig, type StaffRole } from "@/lib/shop";
import { staffLoginSchema, type StaffLoginValues } from "@/lib/validation";

export function StaffLogin({ role }: { role: StaffRole }) {
  const admin = role === "admin";
  const { run } = useFreshKartStore();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const form = useForm<StaffLoginValues>({ resolver: zodResolver(staffLoginSchema), defaultValues: { email: "", password: "" } });
  const credentials = admin ? { email: "admin@freshkart.in", password: "admin123" } : { email: "rider@freshkart.in", password: "rider123" };

  async function signIn(values: StaffLoginValues) {
    setBusy(true);
    const session = await run((services) => services.authentication.signIn(role, values.email, values.password));
    setBusy(false);
    if (session) await navigate({ to: admin ? "/admin/dashboard" : "/delivery/dashboard", replace: true });
  }

  return (
    <main className="grid min-h-screen bg-page lg:grid-cols-[.9fr_1.1fr]">
      <section className="flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between"><Brand /><Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" /> Storefront</Link></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <span className="grid size-12 place-items-center rounded-xl bg-brand text-brand-foreground">{admin ? <ShieldCheck className="size-6" /> : <Bike className="size-6" />}</span>
          <p className="mt-6 text-xs font-extrabold uppercase text-primary">{admin ? "Shop management" : "Delivery partner"}</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{admin ? "Welcome back, admin." : "Ready for your next delivery?"}</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{admin ? "Sign in to manage orders, stock, delivery areas and your team." : "Sign in to see only your assigned deliveries, collections and history."}</p>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(signIn)} noValidate className="mt-8 space-y-5">
              <FormField control={form.control} name="email" render={({ field }) => <FormItem><FormLabel>Email address</FormLabel><FormControl><Input type="email" autoComplete="username" placeholder={credentials.email} className="h-11 bg-card" {...field} /></FormControl><FormMessage /></FormItem>} />
              <FormField control={form.control} name="password" render={({ field }) => <FormItem><FormLabel>Password</FormLabel><div className="relative"><FormControl><Input type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Your password" className="h-11 bg-card pr-11" {...field} /></FormControl><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-3 text-muted-foreground">{showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div><FormMessage /></FormItem>} />
              <Button type="submit" className="h-12 w-full text-base font-bold" disabled={busy}>{busy ? <><Loader2 className="size-4 animate-spin" /> Signing in…</> : <><LockKeyhole className="size-4" /> Sign in to {admin ? "admin" : "delivery"}</>}</Button>
            </form>
          </Form>
          {apiConfig.useMockData && <div className="mt-6 rounded-lg border border-border bg-accent p-4"><p className="text-xs font-extrabold">Demo access</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{credentials.email} · {credentials.password}</p><button type="button" onClick={() => form.reset(credentials)} className="mt-2 text-xs font-bold text-primary underline underline-offset-2">Fill demo credentials</button><p className="mt-3 text-[11px] leading-5 text-muted-foreground">Frontend-only demonstration. This local sign-in is not secure authentication for a live shop.</p></div>}
        </div>
      </section>
      <section className="hidden bg-brand p-12 text-brand-foreground lg:flex lg:flex-col lg:justify-between">
        <p className="max-w-md text-sm leading-6 opacity-75">FreshKart operations</p>
        <div><p className="max-w-xl text-4xl font-extrabold leading-tight">{admin ? "Every order, cut and rider. One clear view." : "Less admin. More smooth doorstep deliveries."}</p><p className="mt-5 max-w-md text-sm leading-6 opacity-75">{admin ? "Keep service moving with live demo stock alerts, dispatch tools and collection reports." : "Accept assignments, navigate, confirm pickup and record cash or UPI collection from your phone."}</p></div>
        <p className="text-xs opacity-60">Demo workspace · Data stays in this browser</p>
      </section>
    </main>
  );
}
