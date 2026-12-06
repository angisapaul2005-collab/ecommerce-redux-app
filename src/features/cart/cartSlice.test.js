import test from "node:test";
import assert from "node:assert/strict";
import cartReducer, { addToCart, removeFromCart, setQuantity } from "./cartSlice.js";
import { selectCartTotals } from "../../selectors.js";

const stateWith = (items) => ({ cart: { items } });

test("cart add and quantity reducers update quantities and remove zero-count items", () => {
  const product = { id: 7, title: "Mug", price: 20, image: "mug.jpg" };
  let state = cartReducer(undefined, addToCart(product));
  state = cartReducer(state, addToCart(product));
  assert.equal(state.items[0].quantity, 2);
  state = cartReducer(state, setQuantity({ id: 7, quantity: 3 }));
  assert.equal(state.items[0].quantity, 3);
  state = cartReducer(state, setQuantity({ id: 7, quantity: 0 }));
  assert.equal(state.items.length, 0);
});

test("memoized totals calculate subtotal, threshold discount, tax, final price, and count", () => {
  const totals = selectCartTotals(stateWith([
    { id: 1, price: 60, quantity: 1 },
    { id: 2, price: 25, quantity: 2 },
  ]));
  assert.deepEqual(totals, { subtotal: 110, discount: 11, tax: 7.92, total: 106.92, itemCount: 3 });
  assert.equal(selectCartTotals(stateWith([])).total, 0);
});

test("removeFromCart deletes only the selected product", () => {
  const initial = { items: [{ id: 1, quantity: 1 }, { id: 2, quantity: 2 }] };
  const state = cartReducer(initial, removeFromCart(1));
  assert.deepEqual(state.items.map((item) => item.id), [2]);
});
