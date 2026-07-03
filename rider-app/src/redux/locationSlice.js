import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  pickup: null,      // { address: '', lat: 0, lng: 0 }
  destination: null, // { address: '', lat: 0, lng: 0 }
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setPickup: (state, action) => {
      state.pickup = action.payload;
    },
    setDestination: (state, action) => {
      state.destination = action.payload;
    },
    clearLocations: (state) => {
      state.pickup = null;
      state.destination = null;
    }
  }
});

export const { setPickup, setDestination, clearLocations } = locationSlice.actions;
export default locationSlice.reducer;
