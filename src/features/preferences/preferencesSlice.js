import { createSlice } from "@reduxjs/toolkit";

const preferencesSlice = createSlice({
  name: "preferences",
  initialState: { search: "", category: "All", sort: "featured", topRatedOnly: false },
  reducers: {
    setSearch(state, action) { state.search = action.payload; },
    setCategory(state, action) { state.category = action.payload; },
    setSort(state, action) { state.sort = action.payload; },
    setTopRatedOnly(state, action) { state.topRatedOnly = action.payload; },
    clearFilters(state) { state.search = ""; state.category = "All"; state.sort = "featured"; state.topRatedOnly = false; },
  },
});

export const { setSearch, setCategory, setSort, setTopRatedOnly, clearFilters } = preferencesSlice.actions;
export default preferencesSlice.reducer;
