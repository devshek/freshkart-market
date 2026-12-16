// Realistic seed data for the browser prototype. Built lazily (functions, not module constants)
// so timestamps are fresh and nothing time-dependent runs at module load.
import heroPhoto from "@/assets/fresh-chicken-hero.webp.asset.json";
import cutsPhoto from "@/assets/fresh-chicken-cuts.webp.asset.json";
import breastPhoto from "@/assets/chicken-breast.webp.asset.json";
import wholePhoto from "@/assets/whole-chicken.webp.asset.json";
import bonelessPhoto from "@/assets/boneless-cubes.webp.asset.json";
import wingsPhoto from "@/assets/chicken-wings.webp.asset.json";
import legsPhoto from "@/assets/chicken-legs.webp.asset.json";
import keemaPhoto from "@/assets/chicken-keema.webp.asset.json";
import skinlessPhoto from "@/assets/skinless-curry.webp.asset.json";

import type { Category, DeliveryArea, Order, OrderStatus, Product, ProductCategory, Rider, StaffRole, StoreSettings } from "@/lib/shop-domain";

export const photos = {
  hero: heroPhoto.url,
  cuts: cutsPhoto.url,
  breast: breastPhoto.url,
  whole: wholePhoto.url,
  boneless: bonelessPhoto.url,
  wings: wingsPhoto.url,
  legs: legsPhoto.url,
  keema: keemaPhoto.url,
  skinless: skinlessPhoto.url,
};

export const categoryCards: Array<{ name: ProductCategory; note: string; image: string }> = [
  { name: "Whole chicken", note: "Farm-fresh favourites", image: photos.whole },
  { name: "Skinless chicken", note: "Cleaned, ready to cook", image: photos.skinless },
  { name: "Curry cut", note: "Perfectly portioned", image: photos.cuts },
  { name: "Boneless", note: "Easy weekday dinners", image: photos.boneless },
  { name: "Chicken breast", note: "Lean & full of goodness", image: photos.breast },
  { name: "Chicken legs", note: "Juicy, tender cuts", image: photos.legs },
  { name: "Special cuts", note: "Wings, keema & more", image: photos.wings },
];

export function categoryImage(category: ProductCategory): string {
  return categoryCards.find((card) => card.name === category)?.image ?? photos.cuts;
}

export function seedCategories(): Category[] {
  return categoryCards.map((category, index) => ({
    id: category.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name: category.name,
    note: category.note,
    image: category.image,
    displayOrder: index + 1,
    active: true,
  }));
}

export function seedSettings(): StoreSettings {
  return {
    storeName: "FreshKart Alwarpet",
    phone: "+91 44 4567 8900",
    address: "12, TTK Road, Alwarpet, Chennai 600018",
    openTime: "07:00",
    closeTime: "22:00",
    defaultDeliveryFee: 39,
    defaultMinOrder: 199,
    freeDeliveryThreshold: 499,
    cancellationPolicy: "Orders can be cancelled before preparation begins by calling the shop.",
    freshnessPolicy: "Chicken is sourced daily, cut after ordering and delivered chilled — never frozen.",
  };
}

export function seedProducts(): Product[] {
  return [
    { id: "classic-curry", name: "Classic Curry Cut", description: "Bone-in pieces with skin, cut just right for your favourite curry.", category: "Curry cut", pricePerKg: 289, image: photos.cuts, badge: "Bestseller", available: true, stockKg: 18.4, pieces: "12–14 pieces per kg", popular: true },
    { id: "skinless-curry", name: "Skinless Curry Cut", description: "Cleaned, skin-off curry pieces that soak up every bit of masala.", category: "Skinless chicken", pricePerKg: 319, image: photos.skinless, badge: "Most ordered", available: true, stockKg: 15, pieces: "12–14 pieces per kg", popular: true },
    { id: "boneless-cubes", name: "Boneless Chicken Cubes", description: "Tender, neatly cut boneless chicken for tikka, stir-fries and gravies.", category: "Boneless", pricePerKg: 449, image: photos.boneless, badge: "Popular", available: true, stockKg: 11.2, pieces: "Bite-size cubes", popular: true },
    { id: "breast-fillet", name: "Chicken Breast Fillet", description: "Lean, naturally tender fillets for quick, wholesome meals.", category: "Chicken breast", pricePerKg: 499, image: photos.breast, badge: "Lean cut", available: true, stockKg: 12.5, pieces: "3–4 fillets per kg", popular: true },
    { id: "whole-legs", name: "Whole Chicken Legs", description: "Thigh and drumstick together, scored for deeper marinades.", category: "Chicken legs", pricePerKg: 349, image: photos.legs, badge: "Crowd pleaser", available: true, stockKg: 8, pieces: "4 legs per kg" },
    { id: "whole-classic", name: "Country Whole Chicken", description: "Freshly dressed whole bird with skin, ready to roast or cut at home.", category: "Whole chicken", pricePerKg: 239, image: photos.whole, badge: "Shop favourite", available: true, stockKg: 7.2, pieces: "1.1–1.3 kg bird" },
    { id: "biryani-cut", name: "Biryani Cut", description: "Large bone-in pieces that stay juicy through long dum cooking.", category: "Curry cut", pricePerKg: 299, image: photos.hero, badge: "Big pieces", available: true, stockKg: 9.5, pieces: "8–10 pieces per kg" },
    { id: "drumsticks", name: "Chicken Drumsticks", description: "Meaty drumsticks with skin, trimmed with care for frying and grilling.", category: "Chicken legs", pricePerKg: 369, image: photos.cuts, badge: "Fry favourite", available: true, stockKg: 6.8, pieces: "8–9 pieces per kg" },
    { id: "boneless-thigh", name: "Boneless Thigh Pieces", description: "Juicier than breast and just as easy — great for kebabs.", category: "Boneless", pricePerKg: 469, image: photos.boneless, badge: "Juicy", available: true, stockKg: 2.4, pieces: "Large chunks" },
    { id: "chicken-keema", name: "Chicken Keema", description: "Freshly minced lean chicken for kola urundai, cutlets and keema curry.", category: "Special cuts", pricePerKg: 429, image: photos.keema, badge: "Minced to order", available: true, stockKg: 5.5, pieces: "Fine mince" },
    { id: "wings", name: "Fresh Chicken Wings", description: "Well-trimmed wings ready for marinades, the grill or the fryer.", category: "Special cuts", pricePerKg: 339, image: photos.wings, badge: "Weekend pick", available: true, stockKg: 1.5, pieces: "10–12 wings per kg" },
    { id: "lollipop", name: "Chicken Lollipop", description: "Frenched wing pieces, ready to batter and fry.", category: "Special cuts", pricePerKg: 389, image: photos.wings, badge: "Party pack", available: false, stockKg: 0, pieces: "14–16 pieces per kg" },
  ];
}

export function seedAreas(): DeliveryArea[] {
  return [
    { id: "anna-nagar", name: "Anna Nagar", pincode: "600040", active: true, deliveryFee: 39, minOrder: 199, etaMinutes: 30 },
    { id: "alwarpet", name: "Alwarpet", pincode: "600018", active: true, deliveryFee: 29, minOrder: 149, etaMinutes: 20 },
    { id: "adyar", name: "Adyar", pincode: "600020", active: true, deliveryFee: 49, minOrder: 249, etaMinutes: 35 },
    { id: "besant-nagar", name: "Besant Nagar", pincode: "600090", active: false, deliveryFee: 49, minOrder: 249, etaMinutes: 40 },
    { id: "mylapore", name: "Mylapore", pincode: "600004", active: true, deliveryFee: 29, minOrder: 149, etaMinutes: 25 },
    { id: "nungambakkam", name: "Nungambakkam", pincode: "600034", active: true, deliveryFee: 39, minOrder: 199, etaMinutes: 25 },
    { id: "t-nagar", name: "T. Nagar", pincode: "600017", active: true, deliveryFee: 39, minOrder: 199, etaMinutes: 30 },
  ];
}

export function seedRiders(): Rider[] {
  return [
    { id: "rider-ravi", name: "Ravi Kumar", phone: "9840011223", vehicle: "TN 09 AX 4521", onDuty: true },
    { id: "rider-meena", name: "Meena S", phone: "9840022334", vehicle: "TN 07 BK 1180", onDuty: true },
    { id: "rider-arjun", name: "Arjun Prakash", phone: "9840033445", vehicle: "TN 10 CL 7763", onDuty: false },
  ];
}

/** Demo staff accounts for the prototype sign-in screens. Replace with the backend's auth endpoint. */
export const demoStaffAccounts: Array<{ role: StaffRole; email: string; password: string; name: string; riderId?: string }> = [
  { role: "admin", email: "admin@freshkart.in", password: "admin123", name: "Shop admin" },
  { role: "delivery", email: "rider@freshkart.in", password: "rider123", name: "Ravi Kumar", riderId: "rider-ravi" },
];

function history(placedAt: Date, statuses: OrderStatus[]): Order["history"] {
  return statuses.map((status, index) => ({ status, at: new Date(placedAt.getTime() + index * 4 * 60_000).toISOString() }));
}

const stagePath: OrderStatus[] = ["Order Placed", "Confirmed", "Preparing", "Ready for Pickup", "Out for Delivery", "Delivered"];
const upTo = (status: OrderStatus) => (status === "Cancelled" ? (["Order Placed", "Cancelled"] as OrderStatus[]) : stagePath.slice(0, stagePath.indexOf(status) + 1));

export function seedOrders(now = new Date()): Order[] {
  const year = now.getFullYear();
  const ago = (minutes: number) => new Date(now.getTime() - minutes * 60_000);
  const make = (
    seq: number,
    minutesAgo: number,
    status: OrderStatus,
    customer: { name: string; mobile: string; house: string; street: string; area: string; pincode: string; landmark: string; instructions?: string },
    items: Order["items"],
    fee: number,
    rider?: { id: string; accepted: boolean },
  ): Order => {
    const placed = ago(minutesAgo);
    const subtotal = items.reduce((sum, item) => sum + item.price, 0);
    const deliveryFee = subtotal >= 499 ? 0 : fee;
    return {
      id: `FK-${year}-${seq}`,
      customerName: customer.name,
      mobile: customer.mobile,
      alternateMobile: "",
      address: { house: customer.house, street: customer.street, area: customer.area, city: "Chennai", landmark: customer.landmark, pincode: customer.pincode, instructions: customer.instructions ?? "" },
      items,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      paymentMethod: "Cash on Delivery",
      status,
      placedAt: placed.toISOString(),
      estimatedMinutes: 30,
      history: history(placed, upTo(status)),
      riderId: rider?.id,
      riderAccepted: rider?.accepted,
      pickedUp: status === "Out for Delivery" || status === "Delivered" ? true : undefined,
      collectionMethod: status === "Delivered" ? (seq % 2 === 0 ? "UPI" : "Cash") : undefined,
      amountCollected: status === "Delivered" ? subtotal + deliveryFee : undefined,
      paymentStatus: status === "Delivered" ? "Collected" : "Pending",
    };
  };

  return [
    make(10528, 3, "Order Placed", { name: "Priya Raghavan", mobile: "9876500011", house: "Flat 4B, Sai Residency", street: "2nd Avenue", area: "Anna Nagar", pincode: "600040", landmark: "Near Tower Park", instructions: "Please ring the bell twice" }, [{ productId: "skinless-curry", name: "Skinless Curry Cut", grams: 1000, quantity: 1, price: 319 }, { productId: "chicken-keema", name: "Chicken Keema", grams: 500, quantity: 1, price: 215 }], 39),
    make(10527, 9, "Confirmed", { name: "Arun Venkatesh", mobile: "9876500022", house: "12", street: "Luz Church Road", area: "Mylapore", pincode: "600004", landmark: "Opposite Nageswara Rao Park" }, [{ productId: "boneless-cubes", name: "Boneless Chicken Cubes", grams: 500, quantity: 2, price: 449 }], 29, { id: "rider-ravi", accepted: false }),
    make(10526, 16, "Ready for Pickup", { name: "Lakshmi Narayanan", mobile: "9876500033", house: "7/3", street: "Dr. Radhakrishnan Salai", area: "Alwarpet", pincode: "600018", landmark: "Behind Music Academy", instructions: "Leave with security if not home" }, [{ productId: "classic-curry", name: "Classic Curry Cut", grams: 1000, quantity: 1, price: 289 }, { productId: "drumsticks", name: "Chicken Drumsticks", grams: 500, quantity: 1, price: 185 }], 29, { id: "rider-ravi", accepted: true }),
    make(10525, 22, "Out for Delivery", { name: "Diya Shah", mobile: "9876543211", house: "202, Palm Grove", street: "Kodambakkam High Road", area: "Nungambakkam", pincode: "600034", landmark: "Near Valluvar Kottam" }, [{ productId: "breast-fillet", name: "Chicken Breast Fillet", grams: 1000, quantity: 1, price: 499 }, { productId: "wings", name: "Fresh Chicken Wings", grams: 500, quantity: 1, price: 170 }], 39, { id: "rider-meena", accepted: true }),
    make(10524, 12, "Preparing", { name: "Karthik Subramanian", mobile: "9876500055", house: "45", street: "LB Road", area: "Adyar", pincode: "600020", landmark: "Next to Adyar Ananda Bhavan" }, [{ productId: "whole-classic", name: "Country Whole Chicken", grams: 1000, quantity: 1, price: 239 }], 49, { id: "rider-ravi", accepted: true }),
    make(10523, 95, "Delivered", { name: "Meera Iyer", mobile: "9876500066", house: "18A", street: "Burkit Road", area: "T. Nagar", pincode: "600017", landmark: "Near Natesan Park" }, [{ productId: "biryani-cut", name: "Biryani Cut", grams: 1000, quantity: 2, price: 598 }], 39, { id: "rider-ravi", accepted: true }),
    make(10522, 140, "Delivered", { name: "Kabir Rao", mobile: "9876500077", house: "8", street: "Gandhi Nagar 1st Main Road", area: "Adyar", pincode: "600020", landmark: "Near the bakery" }, [{ productId: "breast-fillet", name: "Chicken Breast Fillet", grams: 500, quantity: 1, price: 250 }], 49, { id: "rider-meena", accepted: true }),
    make(10521, 180, "Cancelled", { name: "Suresh Babu", mobile: "9876500088", house: "3", street: "Sterling Road", area: "Nungambakkam", pincode: "600034", landmark: "Near Loyola College" }, [{ productId: "lollipop", name: "Chicken Lollipop", grams: 500, quantity: 1, price: 195 }], 39),
    make(10520, 1500, "Delivered", { name: "Nandini Rao", mobile: "9876500099", house: "21", street: "CP Ramaswamy Road", area: "Alwarpet", pincode: "600018", landmark: "Near Durgabai Deshmukh Hospital" }, [{ productId: "classic-curry", name: "Classic Curry Cut", grams: 1000, quantity: 2, price: 578 }], 29, { id: "rider-ravi", accepted: true }),
    make(10519, 2920, "Delivered", { name: "Vikram Shah", mobile: "9876500100", house: "9", street: "Besant Avenue", area: "Adyar", pincode: "600020", landmark: "Near the park" }, [{ productId: "boneless-cubes", name: "Boneless Chicken Cubes", grams: 1000, quantity: 1, price: 449 }, { productId: "wings", name: "Fresh Chicken Wings", grams: 500, quantity: 1, price: 170 }], 49, { id: "rider-meena", accepted: true }),
    make(10518, 4380, "Delivered", { name: "Aisha Malik", mobile: "9876500111", house: "5C", street: "North Boag Road", area: "T. Nagar", pincode: "600017", landmark: "Near the temple" }, [{ productId: "breast-fillet", name: "Chicken Breast Fillet", grams: 1000, quantity: 2, price: 998 }], 39, { id: "rider-ravi", accepted: true }),
    make(10517, 5800, "Delivered", { name: "Rohan Das", mobile: "9876500122", house: "17", street: "10th Avenue", area: "Anna Nagar", pincode: "600040", landmark: "Near the metro" }, [{ productId: "chicken-keema", name: "Chicken Keema", grams: 1000, quantity: 1, price: 429 }, { productId: "whole-legs", name: "Whole Chicken Legs", grams: 500, quantity: 1, price: 175 }], 39, { id: "rider-meena", accepted: true }),
  ];
}

export const sampleTrackingOrder = { seq: 10525, mobile: "9876543211" };
