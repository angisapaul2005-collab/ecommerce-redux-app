import test from "node:test";
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";
import productsReducer, { fetchProducts, productsAdapter } from "./productsSlice.js";
import { selectFilteredProducts } from "../../selectors.js";

const sampleProducts = [
  { id: 1, title: "Camera bag", description: "A compact bag", category: "electronics", price: 60, rating: { rate: 4.6, count: 12 } },
  { id: 2, title: "Desk lamp", description: "Warm reading light", category: "home", price: 40, rating: { rate: 4.1, count: 8 } },
  { id: 3, title: "Camera strap", description: "Soft woven strap", category: "electronics", price: 20, rating: { rate: 4.8, count: 20 } },
];

test("products are normalized and request states handle pending, fulfilled, rejected", () => {
  const pending = productsReducer(undefined, fetchProducts.pending("request-1"));
  assert.equal(pending.status, "loading");
  const fulfilled = productsReducer(pending, fetchProducts.fulfilled(sampleProducts, "request-1"));
  assert.equal(fulfilled.status, "succeeded");
  assert.deepEqual(fulfilled.ids, [1, 3, 2]);
  assert.equal(fulfilled.entities[2].title, "Desk lamp");

  const rejected = productsReducer(pending, fetchProducts.rejected(new Error("failed"), "request-2", undefined, "API unavailable"));
  assert.equal(rejected.status, "failed");
  assert.equal(rejected.error, "API unavailable");
});

test("memoized product selector applies text, category, rating, and sort filters", () => {
  const productState = productsAdapter.setAll(productsAdapter.getInitialState(), sampleProducts);
  const state = {
    products: productState,
    preferences: { search: "camera", category: "electronics", sort: "price-low", favoritesOnly: false },
  };
  assert.deepEqual(selectFilteredProducts(state).map((product) => product.id), [3, 1]);
  const topRatedState = { ...state, preferences: { ...state.preferences, topRatedOnly: true } };
  assert.deepEqual(selectFilteredProducts(topRatedState).map((product) => product.id), [3, 1]);
  const noMatchState = { ...topRatedState, preferences: { ...topRatedState.preferences, search: "lamp" } };
  assert.deepEqual(selectFilteredProducts(noMatchState), []);
});

test("fetchProducts dispatches fulfilled and rejected async lifecycle actions", async () => {
  const originalFetch = globalThis.fetch;
  let state = { products: productsReducer(undefined, { type: "@@init" }) };
  const store = configureStore({ reducer: { products: (current, action) => {
    state = { products: productsReducer(current, action) };
    return state.products;
  } } });
  try {
    globalThis.fetch = async () => ({ ok: true, json: async () => sampleProducts });
    const success = await store.dispatch(fetchProducts());
    assert.equal(fetchProducts.fulfilled.match(success), true);
    assert.equal(store.getState().products.status, "succeeded");
    assert.equal(store.getState().products.ids.length, 3);

    const retryStore = configureStore({ reducer: { products: productsReducer } });
    globalThis.fetch = async () => ({ ok: false, status: 503 });
    const failure = await retryStore.dispatch(fetchProducts());
    assert.equal(fetchProducts.rejected.match(failure), true);
    assert.equal(retryStore.getState().products.status, "failed");
    assert.match(retryStore.getState().products.error, /503/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
