import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export const placeOrder = createAsyncThunk("orders/place", async ({ items, totals, email }, { rejectWithValue }) => {
  await new Promise((resolve) => setTimeout(resolve, 650));
  if (!items.length) return rejectWithValue("Your cart is empty.");
  return {
    id: `GG-${Date.now().toString().slice(-7)}`,
    items: items.map((item) => ({ ...item })),
    totals: { ...totals },
    email,
    placedAt: new Date().toISOString(),
    status: "Confirmed",
  };
});

const ordersSlice = createSlice({
  name: "orders",
  initialState: { items: [], status: "idle", error: null, latestOrderId: null },
  reducers: { clearLatestOrder(state) { state.latestOrderId = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => { state.status = "loading"; state.error = null; state.latestOrderId = null; })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items.unshift(action.payload);
        state.latestOrderId = action.payload.id;
      })
      .addCase(placeOrder.rejected, (state, action) => { state.status = "failed"; state.error = action.payload || "Checkout failed."; });
  },
});

export const { clearLatestOrder } = ordersSlice.actions;
export default ordersSlice.reducer;
