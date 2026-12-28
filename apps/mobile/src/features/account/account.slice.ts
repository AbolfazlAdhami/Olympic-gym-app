import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { authenticate, confirmPhoneVerification, currentAccount, signOut, type AccountUser } from "./account.api";

export const loadAccount = createAsyncThunk("account/load", currentAccount);
export const logIn = createAsyncThunk("account/authenticate", ({ mode, phone, password }: { mode: "signup" | "login"; phone: string; password: string }) =>
  authenticate(mode, phone, password),
);
export const verifyPhone = createAsyncThunk("account/verifyPhone", confirmPhoneVerification);
export const logOut = createAsyncThunk("account/logOut", signOut);

export interface AccountState {
  user: AccountUser | null;
  status: "idle" | "loading" | "ready" | "error";
}

const initialState: AccountState = { user: null, status: "idle" };

const accountSlice = createSlice({
  name: "account",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadAccount.pending, (state) => { state.status = "loading"; })
      .addCase(loadAccount.fulfilled, (state, action) => { state.user = action.payload; state.status = "ready"; })
      .addCase(loadAccount.rejected, (state) => { state.status = "error"; })
      .addCase(logIn.fulfilled, (state, action) => { state.user = action.payload; state.status = "ready"; })
      .addCase(verifyPhone.fulfilled, (state, action) => { state.user = action.payload; })
      .addCase(logOut.fulfilled, (state) => { state.user = null; state.status = "ready"; });
  },
});

export default accountSlice.reducer;
