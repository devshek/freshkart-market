// Domain types and pure business rules. No storage, no network — safe to share with any service implementation.

export const PRODUCT_CATEGORIES = [
  "Whole chicken",
  "Skinless chicken",
  "Curry cut",
  "Boneless",
  "Chicken breast",
  "Chicken legs",
  "Special cuts",
] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const WEIGHT_OPTIONS = [250, 500, 1000] as const;

export const FREE_DELIVERY_THRESHOLD = 499;
export const DEFAULT_DELIVERY_FEE = 39;
export const LOW_STOCK_KG = 3;

export const ORDER_STAGES = [
  "Order Placed",
  "Confirmed",
  "Preparing",
  "Ready for Pickup",
  "Out for Delivery",
  "Delivered",
] as const;
export type OrderStage = (typeof ORDER_STAGES)[number];
export type OrderStatus = OrderStage | "Cancelled";

export interface Product {
  id: string;
  name: string;
  description: string;
  category: ProductCategory;
  pricePerKg: number;
  image: string;
  badge: string;
  available: boolean;
  stockKg: number;
  pieces: string;
  popular?: boolean | undefined;
}

export interface CartItem {
  productId: string;
  grams: number;
  quantity: number;
}

export interface DeliveryArea {
  id: string;
  name: string;
  pincode: string;
  active: boolean;
  deliveryFee: number;
  minOrder: number;
  etaMinutes: number;
}

export interface Rider {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  onDuty: boolean;
}

export interface AddressDetails {
  house: string;
  street: string;
  area: string;
  city: string;
  landmark: string;
  pincode: string;
  instructions: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  grams: number;
  quantity: number;
  price: number;
}

export interface StatusEvent {
  status: OrderStatus;
  at: string;
}

export type PaymentMethod = "Cash on Delivery";

export interface Order {
  id: string;
  customerName: string;
  mobile: string;
  alternateMobile: string;
  address: AddressDetails;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  placedAt: string;
  estimatedMinutes: number;
  history: StatusEvent[];
  riderId?: string | undefined;
  riderAccepted?: boolean | undefined;
}

export interface GuestOrderInput {
  customerName: string;
  mobile: string;
  alternateMobile: string;
  address: AddressDetails;
  items: CartItem[];
  paymentMethod: PaymentMethod;
}

export type StaffRole = "admin" | "delivery";

export interface StaffSession {
  role: StaffRole;
  email: string;
  name: string;
  riderId?: string | undefined;
}

export type NewProductInput = Pick<Product, "name" | "description" | "category" | "pricePerKg" | "stockKg">;
export type NewAreaInput = Pick<DeliveryArea, "name" | "pincode" | "deliveryFee" | "minOrder" | "etaMinutes">;

/** The contract every data source implements: today the browser mock, later the REST backend. */
export interface ShopServices {
  products: {
    list(): Promise<Product[]>;
    add(input: NewProductInput): Promise<Product>;
    update(id: string, patch: Partial<Omit<Product, "id">>): Promise<Product>;
    remove(id: string): Promise<void>;
  };
  inventory: {
    adjustStock(id: string, changeKg: number): Promise<Product>;
  };
  orders: {
    list(): Promise<Order[]>;
    find(orderId: string, mobile: string): Promise<Order | null>;
    place(input: GuestOrderInput): Promise<Order>;
    updateStatus(orderId: string, status: OrderStatus): Promise<Order>;
    assignRider(orderId: string, riderId: string | null): Promise<Order>;
    acceptAssignment(orderId: string, riderId: string): Promise<Order>;
  };
  areas: {
    list(): Promise<DeliveryArea[]>;
    add(input: NewAreaInput): Promise<DeliveryArea>;
    update(id: string, patch: Partial<Omit<DeliveryArea, "id">>): Promise<DeliveryArea>;
  };
  riders: {
    list(): Promise<Rider[]>;
    update(id: string, patch: Partial<Omit<Rider, "id">>): Promise<Rider>;
  };
  authentication: {
    currentSession(): Promise<StaffSession | null>;
    signIn(role: StaffRole, email: string, password: string): Promise<StaffSession>;
    signOut(): Promise<void>;
  };
}

export const formatRupees = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

export const formatWeight = (grams: number) => (grams >= 1000 ? `${grams / 1000} kg` : `${grams}g`);

export function itemPrice(product: Pick<Product, "pricePerKg">, grams: number, quantity = 1): number {
  return Math.round((product.pricePerKg * grams * quantity) / 1000);
}

export function cartSubtotal(items: CartItem[], products: Product[]): number {
  return items.reduce((sum, item) => {
    const product = products.find((row) => row.id === item.productId);
    return sum + (product ? itemPrice(product, item.grams, item.quantity) : 0);
  }, 0);
}

export function deliveryCharge(subtotal: number, areaFee = DEFAULT_DELIVERY_FEE): number {
  return subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : areaFee;
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function updateCartItem(items: CartItem[], productId: string, grams: number, change: number): CartItem[] {
  const index = items.findIndex((item) => item.productId === productId && item.grams === grams);
  if (index < 0) return change > 0 ? [...items, { productId, grams, quantity: change }] : items;
  const current = items[index];
  if (!current) return items;
  const quantity = Math.min(current.quantity + change, 20);
  if (quantity <= 0) return items.filter((_, position) => position !== index);
  return items.map((item, position) => (position === index ? { ...item, quantity } : item));
}

export function cartWeightKg(items: CartItem[], productId: string): number {
  return items.filter((item) => item.productId === productId).reduce((sum, item) => sum + (item.grams * item.quantity) / 1000, 0);
}

export function isInStock(product: Product, kg = 0.25): boolean {
  return product.available && product.stockKg >= kg;
}

export function stockLevel(product: Product): "out" | "low" | "ok" {
  if (!product.available || product.stockKg < 0.25) return "out";
  return product.stockKg < LOW_STOCK_KG ? "low" : "ok";
}

export function nextStage(status: OrderStatus): OrderStage | null {
  if (status === "Cancelled") return null;
  const index = ORDER_STAGES.indexOf(status);
  return ORDER_STAGES[index + 1] ?? null;
}

export function stageIndex(status: OrderStatus): number {
  return status === "Cancelled" ? -1 : ORDER_STAGES.indexOf(status);
}

export function isActiveOrder(order: Order): boolean {
  return order.status !== "Delivered" && order.status !== "Cancelled";
}

export function normalizeMobile(value: string): string {
  return value.replace(/\D/g, "").slice(-10);
}

export function arrivalTime(order: Order): Date {
  return new Date(new Date(order.placedAt).getTime() + order.estimatedMinutes * 60_000);
}

export function formatClock(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true }).format(date);
}

export function formatAddress(address: AddressDetails): string {
  return [address.house, address.street, address.area, address.city, address.pincode].filter(Boolean).join(", ");
}

export function mapsUrl(address: AddressDetails): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(formatAddress(address))}`;
}

export function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
