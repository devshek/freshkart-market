import { z } from "zod";

const indianMobile = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, "").replace(/^(\+?91)/, ""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"));

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name").max(60, "Keep it under 60 characters"),
  mobile: indianMobile,
  alternateMobile: z.union([z.literal(""), indianMobile]),
  house: z.string().trim().min(1, "Enter your house or flat number").max(80),
  street: z.string().trim().min(2, "Enter your street name").max(100),
  area: z.string().min(1, "Choose your area"),
  landmark: z.string().trim().max(80),
  pincode: z.string().trim().regex(/^6\d{5}$/, "Enter a 6-digit Chennai pincode"),
  instructions: z.string().trim().max(200, "Keep instructions under 200 characters"),
  paymentMethod: z.enum(["Cash on Delivery", "UPI on Delivery"]),
});
export type CheckoutValues = z.input<typeof checkoutSchema>;

export const trackSchema = z.object({
  orderId: z.string().trim().regex(/^FK-\d{4}-\d{5}$/i, "Order IDs look like FK-2026-12345"),
  mobile: indianMobile,
});
export type TrackValues = z.input<typeof trackSchema>;

export const staffLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
export type StaffLoginValues = z.input<typeof staffLoginSchema>;
