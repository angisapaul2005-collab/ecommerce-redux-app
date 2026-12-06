import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] },
  reducers: {
    addToCart(state, action) {
      const product = action.payload;
      const existing = state.items.find((item) => item.id === product.id);
      if (existing) existing.quantity += 1;
      else state.items.push({ id: product.id, title: product.title, price: product.price, image: product.image, quantity: 1 });
    },
    setQuantity(state, action) {
      const item = state.items.find((entry) => entry.id === action.payload.id);
      if (!item) return;
      if (action.payload.quantity <= 0) state.items = state.items.filter((entry) => entry.id !== item.id);
      else item.quantity = action.payload.quantity;
    },
    removeFromCart(state, action) { state.items = state.items.filter((item) => item.id !== action.payload); },
    clearCart(state) { state.items = []; },
  },
});

export const { addToCart, setQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
