import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export const login = createAsyncThunk("auth/login", async ({ email, password }, { rejectWithValue }) => {
  await new Promise((resolve) => setTimeout(resolve, 450));
  if (!email?.includes("@") || !password || password.length < 4) {
    return rejectWithValue("Enter a valid email and a password of at least 4 characters.");
  }
  return { email: email.trim().toLowerCase(), name: email.split("@")[0], token: `demo-${Date.now()}` };
});

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, status: "idle", error: null },
  reducers: { logout(state) { state.user = null; state.status = "idle"; state.error = null; } },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(login.fulfilled, (state, action) => { state.status = "succeeded"; state.user = action.payload; })
      .addCase(login.rejected, (state, action) => { state.status = "failed"; state.error = action.payload || "Sign in failed."; });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
