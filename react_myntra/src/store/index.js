import {configureStore} from "@reduxjs/toolkit"
import bagSlice from "./bagSlice"
import fetchStatusSlice from "./fetchStatusSlice"
import itemSlice from "./itemsSlice"



const myntraStore = configureStore({
  reducer: {
    items: itemSlice.reducer,
    fetchStatus: fetchStatusSlice.reducer,
    bag: bagSlice.reducer
  }
})

export default myntraStore