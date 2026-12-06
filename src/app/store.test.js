import test from "node:test";
import assert from "node:assert/strict";
import { actionLogger, persistenceMiddleware } from "./store.js";

test("persistence middleware saves cart, preferences, orders, and session state", () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  const oldLocal = globalThis.localStorage;
  const oldSession = globalThis.sessionStorage;
  globalThis.localStorage = storage;
  globalThis.sessionStorage = storage;
  let state = {
    cart: { items: [{ id: 1, quantity: 2 }] },
    preferences: { category: "electronics", sort: "price-low" },
    orders: { items: [{ id: "GG-1" }] },
    auth: { user: { email: "demo@example.com" } },
  };
  try {
    const invoke = persistenceMiddleware({ getState: () => state })((action) => action);
    invoke({ type: "cart/addToCart" });
    invoke({ type: "preferences/setCategory" });
    invoke({ type: "orders/place/fulfilled" });
    invoke({ type: "auth/login/fulfilled" });
    assert.deepEqual(JSON.parse(values.get("good-goods-cart")), state.cart.items);
    assert.deepEqual(JSON.parse(values.get("good-goods-preferences")), state.preferences);
    assert.deepEqual(JSON.parse(values.get("good-goods-orders")), state.orders.items);
    assert.deepEqual(JSON.parse(values.get("good-goods-session")), state.auth.user);
    state = { ...state, auth: { user: null } };
    invoke({ type: "auth/logout" });
    assert.equal(values.has("good-goods-session"), false);
  } finally {
    if (oldLocal === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = oldLocal;
    if (oldSession === undefined) delete globalThis.sessionStorage;
    else globalThis.sessionStorage = oldSession;
  }
});

test("action logger forwards actions and logs their type", () => {
  const originalInfo = console.info;
  const logged = [];
  console.info = (...args) => logged.push(args);
  try {
    const output = actionLogger()((action) => `forwarded:${action.type}`)({ type: "cart/addToCart" });
    assert.equal(output, "forwarded:cart/addToCart");
    assert.equal(logged[0][0], "[redux] cart/addToCart");
  } finally {
    console.info = originalInfo;
  }
});
