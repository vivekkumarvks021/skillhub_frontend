import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";

import { baseApi } from "@/services/baseApi";

import chatReducer from "@/features/connect/chat/store/chatSlice";

export const store = configureStore({
  reducer: {
    // RTK Query state
    [baseApi.reducerPath]: baseApi.reducer,

    // Chat real-time state
    chat: chatReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),

  devTools: import.meta.env.DEV,
});

setupListeners(store.dispatch);
