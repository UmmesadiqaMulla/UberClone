import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import driverRideReducer from './driverRideSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    driverRide: driverRideReducer,
  },
});

export default store;
