import { createSlice } from "@reduxjs/toolkit";
import { messageThunk } from "./messageThunk";

const initialState = {
  messages: [],
  loading: false,
  error: null,
  success: false,
};

const messageSlice = createSlice({
  name: "message",
  initialState,
  reducers: {
    resetMessageState: () => ({ ...initialState }),
  },
  extraReducers: (builder) => {
    builder
      .addCase(messageThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.messages = [];
        state.success = false;
      })
      .addCase(messageThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload;
        state.error = null;
        state.success = true;
      })
      .addCase(messageThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
        state.success = false;
      });
  },
});

export default messageSlice.reducer;
export const { resetMessageState } = messageSlice.actions;
