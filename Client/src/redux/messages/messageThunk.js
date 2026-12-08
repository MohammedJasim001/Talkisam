import { createAsyncThunk } from "@reduxjs/toolkit";
import { fetchMessagesApi } from "./messageApi";

export const messageThunk = createAsyncThunk(
  "messages/fetch",
  async (userId, { rejectWithValue }) => {
    try {
      const { data } = await fetchMessagesApi(userId);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch messages.",
      );
    }
  },
);
