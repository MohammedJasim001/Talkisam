import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./login/loginSlice";
import userReducer from "./user/userSlice";
import messageReducer from "./messages/messageSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    user: userReducer,
    message: messageReducer,
  },
});
