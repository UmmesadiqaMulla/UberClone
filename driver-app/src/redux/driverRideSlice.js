import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  pendingRides: [],
  currentRide: null,
  history: [],
  available: true,
  loading: false,
  error: null,
};

const driverRideSlice = createSlice({
  name: 'driverRide',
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
    setPendingRides: (state, action) => {
      state.pendingRides = action.payload;
      state.loading = false;
    },
    addPendingRide: (state, action) => {
      // Check if ride is already in list
      const exists = state.pendingRides.some(ride => ride._id === action.payload._id);
      if (!exists) {
        state.pendingRides.unshift(action.payload);
      }
    },
    removePendingRide: (state, action) => {
      state.pendingRides = state.pendingRides.filter(ride => ride._id !== action.payload);
    },
    setCurrentRide: (state, action) => {
      state.currentRide = action.payload;
      state.loading = false;
      state.error = null;
    },
    updateRideStatus: (state, action) => {
      if (state.currentRide && state.currentRide._id === action.payload._id) {
        state.currentRide.status = action.payload.status;
      }
    },
    clearCurrentRide: (state) => {
      state.currentRide = null;
    },
    setAvailability: (state, action) => {
      state.available = action.payload;
    },
    setHistory: (state, action) => {
      state.history = action.payload;
      state.loading = false;
      state.error = null;
    }
  }
});

export const {
  rideActionStart,
  rideActionFailure,
  setPendingRides,
  addPendingRide,
  removePendingRide,
  setCurrentRide,
  updateRideStatus,
  clearCurrentRide,
  setAvailability,
  setHistory
} = driverRideSlice.actions;

export default driverRideSlice.reducer;
