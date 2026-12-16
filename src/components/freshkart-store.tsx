import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { browserStorage, readJson, writeJson, STORAGE_KEYS } from "@/lib/services/mock";
import {
  cartCount,
  shopServices,
  updateCartItem,
  type CartItem,
  type Category,
  type DeliveryArea,
  type Order,
  type Product,
  type Rider,
  type ShopServices,
  type StaffSession,
  type StockAdjustment,
  type StoreSettings,
} from "@/lib/shop";
import { seedAreas, seedCategories, seedProducts, seedSettings } from "@/lib/mock-data";

interface StoreContextValue {
  hydrated: boolean;
  products: Product[];
  categories: Category[];
  areas: DeliveryArea[];
  riders: Rider[];
  orders: Order[];
  stockHistory: StockAdjustment[];
  settings: StoreSettings;
  session: StaffSession | null;
  cart: CartItem[];
  count: number;
  addItem: (productId: string, grams: number, change?: number) => void;
  removeItem: (productId: string, grams: number) => void;
  clearCart: () => void;
  selectedArea: string;
  setSelectedArea: (area: string) => void;
  myOrderIds: string[];
  rememberOrder: (orderId: string) => void;
  refresh: () => Promise<void>;
  /** Runs a service call, refreshes shared data, and toasts any error. Returns null on failure. */
  run: <T>(action: (services: ShopServices) => Promise<T>, success?: string) => Promise<T | null>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function FreshKartStore({ children }: { children: ReactNode }) {
  // SSR and the first browser render use the same seed-shaped values; browser data loads after hydration.
  const [products, setProducts] = useState<Product[]>(seedProducts);
  const [categories, setCategories] = useState<Category[]>(seedCategories);
  const [areas, setAreas] = useState<DeliveryArea[]>(seedAreas);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stockHistory, setStockHistory] = useState<StockAdjustment[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(seedSettings);
  const [session, setSession] = useState<StaffSession | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedArea, setSelectedAreaState] = useState("Anna Nagar");
  const [myOrderIds, setMyOrderIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const refresh = useCallback(async () => {
    const [nextProducts, nextCategories, nextAreas, nextRiders, nextOrders, nextSession, nextSettings, nextStockHistory] = await Promise.all([
      shopServices.products.list(),
      shopServices.categories.list(),
      shopServices.areas.list(),
      shopServices.riders.list(),
      shopServices.orders.list(),
      shopServices.authentication.currentSession(),
      shopServices.settings.get(),
      shopServices.inventory.history(),
    ]);
    setProducts(nextProducts);
    setCategories(nextCategories);
    setAreas(nextAreas);
    setRiders(nextRiders);
    setOrders(nextOrders);
    setSession(nextSession);
    setSettings(nextSettings);
    setStockHistory(nextStockHistory);
  }, []);

  useEffect(() => {
    const storage = browserStorage();
    setCart(readJson<CartItem[]>(storage, STORAGE_KEYS.cart, () => []));
    setSelectedAreaState(readJson<string>(storage, STORAGE_KEYS.area, () => "Anna Nagar"));
    setMyOrderIds(readJson<string[]>(storage, STORAGE_KEYS.myOrders, () => []));
    void refresh()
      .catch(() => toast.error("We couldn't load the latest shop data. Please refresh."))
      .finally(() => setHydrated(true));

    // Demo tabs stay in sync, including admin updates shown on a customer's tracking page.
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.cart) setCart(readJson<CartItem[]>(storage, STORAGE_KEYS.cart, () => []));
      else if (event.key?.startsWith("freshkart-")) void refresh();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refresh]);

  const updateCart = useCallback((change: (current: CartItem[]) => CartItem[]) => {
    setCart((current) => {
      const next = change(current);
      writeJson(browserStorage(), STORAGE_KEYS.cart, next);
      return next;
    });
  }, []);
  const addItem = useCallback(
    (productId: string, grams: number, change = 1) => updateCart((current) => updateCartItem(current, productId, grams, change)),
    [updateCart],
  );
  const removeItem = useCallback(
    (productId: string, grams: number) => updateCart((current) => current.filter((item) => item.productId !== productId || item.grams !== grams)),
    [updateCart],
  );
  const clearCart = useCallback(() => updateCart(() => []), [updateCart]);
  const setSelectedArea = useCallback((area: string) => {
    setSelectedAreaState(area);
    writeJson(browserStorage(), STORAGE_KEYS.area, area);
  }, []);
  const rememberOrder = useCallback((orderId: string) => {
    setMyOrderIds((current) => {
      const next = [orderId, ...current.filter((id) => id !== orderId)].slice(0, 20);
      writeJson(browserStorage(), STORAGE_KEYS.myOrders, next);
      return next;
    });
  }, []);

  const run = useCallback(
    async <T,>(action: (services: ShopServices) => Promise<T>, success?: string): Promise<T | null> => {
      try {
        const result = await action(shopServices);
        await refresh();
        if (success) toast.success(success);
        return result;
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Something went wrong. Please try again.");
        await refresh().catch(() => undefined);
        return null;
      }
    },
    [refresh],
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      hydrated, products, categories, areas, riders, orders, stockHistory, settings, session, cart, count: cartCount(cart),
      addItem, removeItem, clearCart, selectedArea, setSelectedArea, myOrderIds, rememberOrder, refresh, run,
    }),
    [hydrated, products, categories, areas, riders, orders, stockHistory, settings, session, cart, addItem, removeItem, clearCart, selectedArea, setSelectedArea, myOrderIds, rememberOrder, refresh, run],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useFreshKartStore(): StoreContextValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useFreshKartStore must be used inside FreshKartStore");
  return value;
}
