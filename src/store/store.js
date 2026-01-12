import { configureStore } from "@reduxjs/toolkit"
import watchlistReducer from "./watchListSlice"

export const store = configureStore({
  reducer: {
    watchlist: watchlistReducer,
  },
})
