import { createSelector } from "@reduxjs/toolkit";
import { productsAdapter } from "./features/products/productsSlice.js";

const productSelectors = productsAdapter.getSelectors((state) => state.products);
export const selectAllProducts = productSelectors.selectAll;
export const selectProductEntities = productSelectors.selectEntities;
export const selectCartItems = (state) => state.cart.items;
export const selectPreferences = (state) => state.preferences;

export const selectFilteredProducts = createSelector(
  [selectAllProducts, selectPreferences],
  (products, { search, category, sort, topRatedOnly }) => {
    const term = search.trim().toLowerCase();
    const filtered = products.filter((product) =>
      (!term || `${product.title} ${product.description}`.toLowerCase().includes(term)) &&
      (category === "All" || product.category === category) &&
      (!topRatedOnly || product.rating?.rate >= 4.3),
    );
    if (sort === "price-low") return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === "price-high") return [...filtered].sort((a, b) => b.price - a.price);
    if (sort === "rating") return [...filtered].sort((a, b) => b.rating.rate - a.rating.rate);
    return filtered;
  },
);

export const selectCartLines = createSelector(
  [selectCartItems, selectProductEntities],
  (items, entities) => items.map((item) => ({ ...item, product: entities[item.id] || item })),
);

export const selectCartTotals = createSelector([selectCartItems], (items) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = subtotal >= 100 ? subtotal * 0.1 : 0;
  const taxable = subtotal - discount;
  const tax = taxable * 0.08;
  return { subtotal, discount, tax, total: taxable + tax, itemCount: items.reduce((sum, item) => sum + item.quantity, 0) };
});

export const selectProductCategories = createSelector([selectAllProducts], (products) => ["All", ...new Set(products.map((product) => product.category))]);
