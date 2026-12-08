import { createAsyncThunk } from "@reduxjs/toolkit";
import { createUserApi, getAllUsersApi } from "./userApi";

export const addUserThunk = createAsyncThunk(
  "user/addUser",
  async (userData, { rejectWithValue }) => {
    try {
      const { data } = await createUserApi(userData);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add user.",
      );
    }
  },
);

export const fetchAllUsersThunk = createAsyncThunk(
  "user/fetchAllUsers",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await getAllUsersApi();
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch users.",
      );
    }
  },
);
