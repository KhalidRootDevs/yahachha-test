import { RootState } from '@/store'
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface AuthState {
  openDropdownId: string | null
}

const initialState: AuthState = {
  openDropdownId: null
}

const dropdownSlice = createSlice({
  name: 'dropdown',
  initialState,
  reducers: {
    openDropdown: (state, action: PayloadAction<string>) => {
      state.openDropdownId = action.payload
    },
    closeDropdown: state => {
      state.openDropdownId = null
    }
  }
})

export const { openDropdown, closeDropdown } = dropdownSlice.actions
export const dropdownReducer = dropdownSlice.reducer
export const selectOpenDropdownId = (state: RootState) => state?.dropdown?.openDropdownId
