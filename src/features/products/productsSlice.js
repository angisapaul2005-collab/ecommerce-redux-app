import { createAsyncThunk, createEntityAdapter, createSlice } from "@reduxjs/toolkit";

export const productsAdapter = createEntityAdapter({
  selectId: (product) => product.id,
  sortComparer: (a, b) => a.title.localeCompare(b.title),
});

export const fetchProducts = createAsyncThunk("products/fetchAll", async (_, { rejectWithValue, signal }) => {
  try {
    const response = await fetch("https://fakestoreapi.com/products", { signal });
    if (!response.ok) return rejectWithValue(`Product service returned ${response.status}.`);
    const products = await response.json();
    if (!Array.isArray(products)) return rejectWithValue("The product service returned an invalid response.");
    return products;
  } catch (error) {
    if (error.name === "AbortError") throw error;
    return rejectWithValue("Could not load products. Check your connection and retry.");
  }
}, {
  condition: (_, { getState }) => getState().products.status !== "loading" && getState().products.status !== "succeeded",
});

const initialState = productsAdapter.getInitialState({ status: "idle", error: null });

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        productsAdapter.setAll(state, action.payload);
        state.status = "succeeded";
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message || "Product request failed.";
      });
  },
});

export default productsSlice.reducer;
