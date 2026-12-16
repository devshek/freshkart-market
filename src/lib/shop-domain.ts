// Domain types and pure business rules. No storage or network: every data adapter shares these.

export const PRODUCT_CATEGORIES = [
  "Whole chicken",
  "Skinless chicken",
  "Curry cut",
  "Boneless",
  "Chicken breast",
  "Chicken legs",
  "Special cuts",
] as const;
// Categories are managed in the admin demo, so product categories are not a closed union.
export type ProductCategory = string;

export const WEIGHT_OPTIONS = [250, 500, 1000] as const;
export const PRODUCT_WEIGHT_OPTIONS = [250, 500, 750, 1000, 1250, 1500, 1750, 2000] as const;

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

export interface Category {
  id: string;
  name: ProductCategory;
  note: string;
  image: string;
  displayOrder: number;
  active: boolean;
}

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

export type PaymentMethod = "Cash on Delivery" | "UPI on Delivery";
export type CollectionMethod = "Cash" | "UPI";
export type PaymentStatus = "Pending" | "Collected" | "Partially paid";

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
  pickedUp?: boolean | undefined;
  collectionMethod?: CollectionMethod | undefined;
  amountCollected?: number | undefined;
  paymentStatus?: PaymentStatus | undefined;
  failureReason?: string | undefined;
}

export interface GuestOrderInput {
  customerName: string;
  mobile: string;
  alternateMobile: string;
  address: AddressDetails;
  items: CartItem[];
  paymentMethod: PaymentMethod;
}

export interface CollectionInput {
  method: CollectionMethod;
  amount: number;
}

export interface StockAdjustment {
  id: string;
  productId: string;
  changeKg: number;
  resultingKg: number;
  reason: string;
  at: string;
}

export interface StoreSettings {
  storeName: string;
  phone: string;
  address: string;
  openTime: string;
  closeTime: string;
  defaultDeliveryFee: number;
  defaultMinOrder: number;
  freeDeliveryThreshold: number;
  cancellationPolicy: string;
  freshnessPolicy: string;
}

export type StaffRole = "admin" | "delivery";

export interface StaffSession {
  role: StaffRole;
  email: string;
  name: string;
  riderId?: string | undefined;
}

export type NewProductInput = Pick<Product, "name" | "description" | "category" | "pricePerKg" | "stockKg" | "image" | "badge" | "pieces" | "available" | "popular">;
export type NewAreaInput = Pick<DeliveryArea, "name" | "pincode" | "deliveryFee" | "minOrder" | "etaMinutes">;
export type NewRiderInput = Pick<Rider, "name" | "phone" | "vehicle" | "onDuty">;
export type NewCategoryInput = Pick<Category, "name" | "note" | "image" | "active">;

/** The UI contract. The local demo implements every method; REST support depends on the supplied API contract. */
export interface ShopServices {
  products: {
    list(): Promise<Product[]>;
    add(input: NewProductInput): Promise<Product>;
    update(id: string, patch: Partial<Omit<Product, "id">>): Promise<Product>;
    remove(id: string): Promise<void>;
  };
  categories: {
    list(): Promise<Category[]>;
    add(input: NewCategoryInput): Promise<Category>;
    update(id: string, patch: Partial<Omit<Category, "id">>): Promise<Category>;
  };
  inventory: {
    adjustStock(id: string, changeKg: number, reason?: string): Promise<Product>;
    history(): Promise<StockAdjustment[]>;
  };
  orders: {
    list(): Promise<Order[]>;
    find(orderId: string, mobile: string): Promise<Order | null>;
    place(input: GuestOrderInput): Promise<Order>;
    updateStatus(orderId: string, status: OrderStatus): Promise<Order>;
    assignRider(orderId: string, riderId: string | null): Promise<Order>;
    acceptAssignment(orderId: string, riderId: string): Promise<Order>;
    confirmPickup(orderId: string, riderId: string): Promise<Order>;
    markOutForDelivery(orderId: string, riderId: string): Promise<Order>;
    completeDelivery(orderId: string, riderId: string, collection: CollectionInput): Promise<Order>;
    failDelivery(orderId: string, riderId: string, reason: string): Promise<Order>;
  };
  areas: {
    list(): Promise<DeliveryArea[]>;
    add(input: NewAreaInput): Promise<DeliveryArea>;
    update(id: string, patch: Partial<Omit<DeliveryArea, "id">>): Promise<DeliveryArea>;
  };
  riders: {
    list(): Promise<Rider[]>;
    add(input: NewRiderInput): Promise<Rider>;
    update(id: string, patch: Partial<Omit<Rider, "id">>): Promise<Rider>;
  };
  settings: {
    get(): Promise<StoreSettings>;
    update(patch: Partial<StoreSettings>): Promise<StoreSettings>;
  };
  authentication: {
    currentSession(): Promise<StaffSession | null>;
    signIn(role: StaffRole, email: string, password: string): Promise<StaffSession>;
    signOut(): Promise<void>;
  };
}

export const formatRupees = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

export const formatWeight = (grams: number) => (grams >= 1000 ? `${Number((grams / 1000).toFixed(2))} kg` : `${grams}g`);

export function itemPrice(product: Pick<Product, "pricePerKg">, grams: number, quantity = 1): number {
  return Math.round((product.pricePerKg * grams * quantity) / 1000);
}

export function cartSubtotal(items: CartItem[], products: Product[]): number {
  return items.reduce((sum, item) => {
    const product = products.find((row) => row.id === item.productId);
    return sum + (product ? itemPrice(product, item.grams, item.quantity) : 0);
  }, 0);
}

export function deliveryCharge(subtotal: number, areaFee = DEFAULT_DELIVERY_FEE, threshold = FREE_DELIVERY_THRESHOLD): number {
  return subtotal === 0 || subtotal >= threshold ? 0 : areaFee;
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function updateCartItem(items: CartItem[], productId: string, grams: number, change: number): CartItem[] {
  if (!Number.isInteger(grams) || grams < 250 || grams % 250 !== 0) return items;
  const index = items.findIndex((item) => item.productId === productId && item.grams === grams);
  if (index < 0) return change > 0 ? [...items, { productId, grams, quantity: Math.min(change, 20) }] : items;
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

export function isOrderAssignedTo(order: Order, riderId: string): boolean {
  return order.riderId === riderId;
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

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

export function formatDateTime(value: string): string {
  return `${formatDate(value)}, ${formatClock(new Date(value))}`;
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

export function amountDue(order: Order): number {
  return Math.max(0, order.total - (order.amountCollected ?? 0));
}

export function paymentStatusFor(order: Pick<Order, "total">, amount: number): PaymentStatus {
  if (amount >= order.total) return "Collected";
  return "Partially paid";
}
