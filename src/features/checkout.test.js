import test from "node:test";
import assert from "node:assert/strict";
import { configureStore } from "@reduxjs/toolkit";
import authReducer, { login, logout } from "./auth/authSlice.js";
import ordersReducer, { placeOrder } from "./orders/ordersSlice.js";

test("simulated login handles pending, fulfilled, rejected, and logout", async () => {
  const store = configureStore({ reducer: { auth: authReducer } });
  const valid = store.dispatch(login({ email: "shop@example.com", password: "demo123" }));
  assert.equal(store.getState().auth.status, "loading");
  await valid;
  assert.equal(store.getState().auth.status, "succeeded");
  assert.equal(store.getState().auth.user.email, "shop@example.com");
  await store.dispatch(login({ email: "invalid", password: "x" }));
  assert.equal(store.getState().auth.status, "failed");
  store.dispatch(logout());
  assert.equal(store.getState().auth.user, null);
});

test("checkout thunk reports pending and rejected empty-cart state", async () => {
  const store = configureStore({ reducer: { orders: ordersReducer } });
  const request = store.dispatch(placeOrder({ items: [], totals: { total: 0 }, email: "shop@example.com" }));
  assert.equal(store.getState().orders.status, "loading");
  const result = await request;
  assert.equal(placeOrder.rejected.match(result), true);
  assert.equal(store.getState().orders.status, "failed");
  assert.equal(store.getState().orders.error, "Your cart is empty.");
});
