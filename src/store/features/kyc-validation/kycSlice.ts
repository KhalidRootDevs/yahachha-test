import { createSlice, PayloadAction } from '@reduxjs/toolkit'

const initialState: any = []

const addressSlice = createSlice({
  name: 'address',
  initialState,
  reducers: {
    // Replace the entire address list
    setAddress: (state, action: PayloadAction<any>) => {
      return action.payload
    },

    // Add a single address
    addAddress: (state, action: PayloadAction<any>) => {
      state.push(action.payload)
    },

    // Clear all addresses
    clearAddress: () => {
      return []
    },

    // Remove an address by id
    removeAddress: (state, action: PayloadAction<string>) => {
      return state.filter((addr: any) => addr.id !== action.payload)
    }
  }
})

export const { setAddress, addAddress, clearAddress, removeAddress } = addressSlice.actions
export const addressReducer = addressSlice.reducer
