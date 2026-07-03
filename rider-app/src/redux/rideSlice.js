import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentRide: null,
  history: [],
  loading: false,
  error: null,
};

const rideSlice = createSlice({
  name: 'ride',
  initialState,
  reducers: {
    rideActionStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    rideActionFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    setCurrentRide: (state, action) => {
      state.loading = false;
      state.currentRide = action.payload;
      state.error = null;
    },
    updateRideStatus: (state, action) => {
      if (state.currentRide) {
        state.currentRide.status = action.payload.status;
        if (action.payload.driverId) {
          state.currentRide.driverId = action.payload.driverId;
        }
      }
    },
    clearCurrentRide: (state) => {
      state.currentRide = null;
    },
    setHistory: (state, action) => {
      state.loading = false;
      state.history = action.payload;
      state.error = null;
    }
  }
});

export const {
  rideActionStart,
  rideActionFailure,
  setCurrentRide,
  updateRideStatus,
  clearCurrentRide,
  setHistory
} = rideSlice.actions;

export default rideSlice.reducer;
