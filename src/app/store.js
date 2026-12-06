import { configureStore } from "@reduxjs/toolkit";
import productsReducer from "../features/products/productsSlice.js";
import cartReducer from "../features/cart/cartSlice.js";
import authReducer from "../features/auth/authSlice.js";
import ordersReducer from "../features/orders/ordersSlice.js";
import preferencesReducer from "../features/preferences/preferencesSlice.js";

const readJSON = (storage, key, fallback) => {
  try { return JSON.parse(storage?.getItem(key) || "null") ?? fallback; } catch { return fallback; }
};

export const actionLogger = () => (next) => (action) => {
  if (typeof action.type === "string") console.info(`[redux] ${action.type}`, action.meta?.requestId ? `request:${action.meta.requestId}` : "");
  return next(action);
};

export const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action);
  const state = store.getState();
  try {
    if (action.type.startsWith("cart/") || action.type.startsWith("orders/place/")) {
      localStorage.setItem("good-goods-cart", JSON.stringify(state.cart.items));
    }
    if (action.type.startsWith("orders/")) localStorage.setItem("good-goods-orders", JSON.stringify(state.orders.items));
    if (action.type.startsWith("preferences/")) localStorage.setItem("good-goods-preferences", JSON.stringify(state.preferences));
    if (action.type.startsWith("auth/")) {
      if (state.auth.user) sessionStorage.setItem("good-goods-session", JSON.stringify(state.auth.user));
      else sessionStorage.removeItem("good-goods-session");
    }
  } catch {
    console.warn("Good Goods could not persist state in this browser.");
  }
  return result;
};

const persistedPreferences = readJSON(globalThis.localStorage, "good-goods-preferences", {});
const preloadedState = {
  cart: { items: readJSON(globalThis.localStorage, "good-goods-cart", []) },
  orders: { items: readJSON(globalThis.localStorage, "good-goods-orders", []), status: "idle", error: null, latestOrderId: null },
  preferences: { search: "", category: "All", sort: "featured", topRatedOnly: false, ...persistedPreferences },
  auth: { user: readJSON(globalThis.sessionStorage, "good-goods-session", null), status: "idle", error: null },
};

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    auth: authReducer,
    orders: ordersReducer,
    preferences: preferencesReducer,
  },
  preloadedState,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(actionLogger, persistenceMiddleware),
});
