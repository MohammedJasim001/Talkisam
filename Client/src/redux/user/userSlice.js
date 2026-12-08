import { createSlice } from "@reduxjs/toolkit";
import { addUserThunk, fetchAllUsersThunk } from "./userThunk";

const initialState = {
  user: null,
  accessToken: null,
  message: null,
  loading: false,
  error: null,
  success: false,
  users: [],
};

const addUserSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    resetAddUserState: () => ({ ...initialState }),
  },
  extraReducers: (builder) => {
    builder
      .addCase(addUserThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.message = null;
        state.success = false;
      })
      .addCase(addUserThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.message = action.payload.message;
        state.error = null;
        state.success = true;
      })
      .addCase(addUserThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
        state.success = false;
      });

    //fetch all users
    builder
      .addCase(fetchAllUsersThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(fetchAllUsersThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
        state.error = null;
        state.success = true;
      })
      .addCase(fetchAllUsersThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
        state.success = false;
      });
  },
});

export default addUserSlice.reducer;
export const { resetAddUserState } = addUserSlice.actions;
