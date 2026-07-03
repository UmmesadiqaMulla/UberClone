import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  setPendingRides, 
  addPendingRide, 
  removePendingRide, 
  setCurrentRide, 
  updateRideStatus, 
  clearCurrentRide, 
  setAvailability, 
  rideActionStart, 
  rideActionFailure 
} from '../redux/driverRideSlice';
import { MAP_CENTER } from '../utils/locations';
import API from '../services/api';
import { initiateSocketConnection, disconnectSocket, getSocket } from '../services/socket';
import InteractiveMap from '../components/InteractiveMap';

const Dashboard = ({ onViewHistory }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { pendingRides, currentRide, available, loading, error } = useSelector((state) => state.driverRide);
  
  // Real-time tracking
  const [driverLoc, setDriverLoc] = useState({ lat: MAP_CENTER[0], lng: MAP_CENTER[1] });
  const simulationIntervalRef = useRef(null);

  // 1. Fetch active ride and pending rides on mount
  useEffect(() => {
    const fetchDriverData = async () => {
      dispatch(rideActionStart());
      try {
        // First check active ride
        const activeRes = await API.get('/rides/driver/active');
        if (activeRes.data) {
          dispatch(setCurrentRide(activeRes.data));
          dispatch(setAvailability(false)); // busy
          
          // Connect socket
          initiateSocketConnection(user.id);
          const socket = getSocket();
          if (socket) {
            socket.emit('join_ride_room', activeRes.data._id);
          }
        } else {
          dispatch(setCurrentRide(null));
          // If no active ride, and online, fetch pending requests
          if (available) {
            const pendingRes = await API.get('/rides/pending');
            dispatch(setPendingRides(pendingRes.data));
          }
        }
      } catch (err) {
        dispatch(rideActionFailure(err.response?.data?.message || 'Failed to fetch driver data'));
      }
    };

    if (user) {
      fetchDriverData();
    }
  }, [user, available, dispatch]);

  // 2. Setup Sockets for Pending requests & Ride state
  useEffect(() => {
    let socket;
    if (user) {
      socket = initiateSocketConnection(user.id);

      // Listen for global pending ride offers (only show if online & not busy)
      socket.on('new_ride_request', (ride) => {
        console.log('New ride request broadcast:', ride);
        if (available && !currentRide) {
          dispatch(addPendingRide(ride));
        }
      });

      // Listen for ride claimed by another driver
      socket.on('ride_taken', (rideId) => {
        console.log('Ride claimed by another driver:', rideId);
        dispatch(removePendingRide(rideId));
      });

      // Listen for rider cancels
      socket.on('ride_status_updated', (updatedRide) => {
        if (updatedRide.status === 'Cancelled') {
          alert('The rider cancelled this ride.');
          dispatch(clearCurrentRide());
          dispatch(setAvailability(true));
          clearInterval(simulationIntervalRef.current);
        }
      });
    }

    return () => {
      if (socket) {
        socket.off('new_ride_request');
        socket.off('ride_taken');
        socket.off('ride_status_updated');
      }
    };
  }, [user, available, currentRide, dispatch]);

  // 3. Telemetry Simulation Loop
  useEffect(() => {
    const socket = getSocket();
    if (!currentRide) {
      clearInterval(simulationIntervalRef.current);
      return;
    }

    if (currentRide.status === 'Accepted') {
      // Simulate driver driving to pickup point
      // Start location is slightly offset from pickup (e.g. Hubli Centroid or nearby)
      const startLat = currentRide.pickup.lat + 0.005;
      const startLng = currentRide.pickup.lng - 0.005;
      const destLat = currentRide.pickup.lat;
      const destLng = currentRide.pickup.lng;

      setDriverLoc({ lat: startLat, lng: startLng });
      let step = 0;
      const totalSteps = 8;

      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = setInterval(() => {
        step++;
        const ratio = step / totalSteps;
        const currentLat = startLat + (destLat - startLat) * ratio;
        const currentLng = startLng + (destLng - startLng) * ratio;
        
        const loc = { lat: currentLat, lng: currentLng };
        setDriverLoc(loc);

        // Emit location via sockets to the rider
        if (socket) {
          socket.emit('driver_location_update', { rideId: currentRide._id, ...loc });
        }

        if (step >= totalSteps) {
          clearInterval(simulationIntervalRef.current);
          console.log('Driver arrived at pickup point');
        }
      }, 2000);
    } 
    
    else if (currentRide.status === 'Started') {
      // Simulate driver driving to destination point
      const startLat = currentRide.pickup.lat;
      const startLng = currentRide.pickup.lng;
      const destLat = currentRide.destination.lat;
      const destLng = currentRide.destination.lng;

      setDriverLoc({ lat: startLat, lng: startLng });
      let step = 0;
      const totalSteps = 10;

      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = setInterval(() => {
        step++;
        const ratio = step / totalSteps;
        const currentLat = startLat + (destLat - startLat) * ratio;
        const currentLng = startLng + (destLng - startLng) * ratio;
        
        const loc = { lat: currentLat, lng: currentLng };
        setDriverLoc(loc);

        // Emit location via sockets to the rider
        if (socket) {
          socket.emit('driver_location_update', { rideId: currentRide._id, ...loc });
        }

        if (step >= totalSteps) {
          clearInterval(simulationIntervalRef.current);
          console.log('Driver arrived at destination');
        }
      }, 2000);
    }

    return () => clearInterval(simulationIntervalRef.current);
  }, [currentRide?.status, currentRide?._id]);

  // Toggle Availability
  const handleToggleAvailability = async () => {
    dispatch(rideActionStart());
    try {
      const nextState = !available;
      const res = await API.put('/rides/driver/availability', { available: nextState });
      dispatch(setAvailability(res.data.available));
      if (!nextState) {
        dispatch(setPendingRides([]));
      } else {
        // Fetch pending requests immediately
        const pendingRes = await API.get('/rides/pending');
        dispatch(setPendingRides(pendingRes.data));
      }
    } catch (err) {
      dispatch(rideActionFailure(err.response?.data?.message || 'Failed to update availability'));
    }
  };

  // Accept Ride
  const handleAcceptRide = async (rideId) => {
    dispatch(rideActionStart());
    try {
      const res = await API.put(`/rides/accept/${rideId}`);
      dispatch(setCurrentRide(res.data));
      dispatch(setAvailability(false)); // Offline while busy
      
      // Join ride socket room
      const socket = getSocket();
      if (socket) {
        socket.emit('join_ride_room', res.data._id);
      }
    } catch (err) {
      dispatch(rideActionFailure(err.response?.data?.message || 'Failed to accept ride'));
    }
  };

  // Start Ride
  const handleStartRide = async () => {
    if (!currentRide) return;
    dispatch(rideActionStart());
    try {
      const res = await API.put(`/rides/start/${currentRide._id}`);
      dispatch(setCurrentRide(res.data));
    } catch (err) {
      dispatch(rideActionFailure(err.response?.data?.message || 'Failed to start ride'));
    }
  };

  // Complete Ride
  const handleCompleteRide = async () => {
    if (!currentRide) return;
    dispatch(rideActionStart());
    try {
      await API.put(`/rides/complete/${currentRide._id}`);
      dispatch(clearCurrentRide());
      dispatch(setAvailability(true)); // Go back online
      alert('Ride completed successfully!');
    } catch (err) {
      dispatch(rideActionFailure(err.response?.data?.message || 'Failed to complete ride'));
    }
  };

  // Cancel Ride
  const handleCancelRide = async () => {
    if (!currentRide) return;
    dispatch(rideActionStart());
    try {
      await API.put(`/rides/cancel/${currentRide._id}`);
      dispatch(clearCurrentRide());
      dispatch(setAvailability(true)); // Go back online
      clearInterval(simulationIntervalRef.current);
    } catch (err) {
      dispatch(rideActionFailure(err.response?.data?.message || 'Failed to cancel ride'));
    }
  };

  return (
    <div className="container-fluid px-md-4">
      {error && (
        <div className="alert alert-danger border-0 text-light bg-danger bg-opacity-25" role="alert" style={{ borderRadius: '10px' }}>
          {error}
        </div>
      )}

      <div className="row g-4" style={{ minHeight: 'calc(100vh - 120px)' }}>
        
        {/* Left Panel: Availability & Ride Controls */}
        <div className="col-lg-4 col-md-5 order-2 order-md-1">
          <div className="glass-panel p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              {/* Availability Section */}
              <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom border-secondary border-opacity-25">
                <div>
                  <h5 className="m-0 text-light" style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>Go Online / Offline</h5>
                  <span className="text-secondary small">Toggle to receive ride requests</span>
                </div>
                <div className="form-check form-switch fs-4">
                  <input 
                    className="form-check-input bg-dark border-secondary cursor-pointer" 
                    type="checkbox" 
                    role="switch" 
                    id="availabilitySwitch"
                    checked={available}
                    onChange={handleToggleAvailability}
                    disabled={!!currentRide || loading}
                    style={{ cursor: 'pointer' }}
                  />
                </div>
              </div>

              {/* Conditional States */}
              {!currentRide ? (
                // 1. Available/Offline list of requests
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="text-light m-0" style={{ fontFamily: 'var(--font-display)' }}>Incoming Requests</h5>
                    <span className="badge bg-secondary">{pendingRides.length} available</span>
                  </div>

                  {!available ? (
                    <div className="text-center py-5 text-secondary">
                      <span className="fs-1 mb-2 d-block">📴</span>
                      <p>You are currently Offline. Turn on the switch to start receiving ride bookings.</p>
                    </div>
                  ) : pendingRides.length === 0 ? (
                    <div className="text-center py-5 text-secondary animate__animated animate__pulse animate__infinite">
                      <span className="fs-1 mb-2 d-block">📡</span>
                      <p>Waiting for riders to book in Hubli...</p>
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3 overflow-auto" style={{ maxHeight: '420px' }}>
                      {pendingRides.map((ride) => (
                        <div key={ride._id} className="glass-card animate__animated animate__fadeIn">
                          <div className="d-flex justify-content-between mb-2">
                            <span className="fw-bold text-light">{ride.riderId?.name || 'Rider'}</span>
                            <span className="fw-bold text-success">₹{ride.fare}</span>
                          </div>
                          <div className="small text-secondary mb-3">
                            <div>📍 <strong className="text-light">Pickup:</strong> {ride.pickup.address}</div>
                            <div className="mt-1">🏁 <strong className="text-light">Dest:</strong> {ride.destination.address}</div>
                          </div>
                          <button
                            onClick={() => handleAcceptRide(ride._id)}
                            className="btn btn-premium w-100 py-2 btn-sm"
                            style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)', boxShadow: '0 4px 10px rgba(79, 70, 229, 0.25)' }}
                            disabled={loading}
                          >
                            Accept Ride
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                // 2. Active accepted ride execution states
                <div className="animate__animated animate__fadeIn">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="text-light m-0" style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>Active Ride</h5>
                    <span className="badge bg-warning text-dark px-3 py-2 text-uppercase">{currentRide.status}</span>
                  </div>

                  <div className="glass-card p-3 mb-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div>
                        <span className="text-secondary small d-block">RIDER</span>
                        <strong className="text-light fs-5">{currentRide.riderId?.name || 'Rider Partner'}</strong>
                      </div>
                      <div className="text-end">
                        <span className="text-secondary small d-block">FARE</span>
                        <strong className="text-success fs-5">₹{currentRide.fare}</strong>
                      </div>
                    </div>
                    <div className="text-secondary small mb-2">📞 Phone: <strong className="text-light">{currentRide.riderId?.phone}</strong></div>
                  </div>

                  <h6 className="text-secondary small fw-bold mb-3">NAVIGATION ROUTE</h6>
                  <div className="glass-card p-3 mb-4 small text-secondary">
                    <div className="mb-2">📍 <strong className="text-light">From:</strong> {currentRide.pickup.address}</div>
                    <div>🏁 <strong className="text-light">To:</strong> {currentRide.destination.address}</div>
                  </div>

                  {currentRide.status === 'Accepted' && (
                    <div className="alert alert-info border-0 text-light bg-info bg-opacity-25 mb-4 text-center py-3">
                      🚗 Driving to Rider's pickup point. The location is simulating in real-time.
                    </div>
                  )}

                  {currentRide.status === 'Started' && (
                    <div className="alert alert-success border-0 text-light bg-success bg-opacity-25 mb-4 text-center py-3">
                      🗺️ Trip is active. Driving to destination. Telemetry updates are sending.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            {currentRide && (
              <div className="d-flex flex-column gap-2 mt-4 pt-4 border-top border-secondary border-opacity-25">
                {currentRide.status === 'Accepted' && (
                  <button
                    onClick={handleStartRide}
                    className="btn btn-premium w-100 py-3"
                    disabled={loading}
                  >
                    Start Ride / Journey
                  </button>
                )}

                {currentRide.status === 'Started' && (
                  <button
                    onClick={handleCompleteRide}
                    className="btn btn-premium w-100 py-3"
                    style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.25)' }}
                    disabled={loading}
                  >
                    Complete Ride
                  </button>
                )}

                {['Accepted', 'Started'].includes(currentRide.status) && (
                  <button
                    onClick={handleCancelRide}
                    className="btn btn-premium-danger w-100 py-3 mt-2"
                    disabled={loading}
                  >
                    Cancel Journey
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Leaflet Live Map */}
        <div className="col-lg-8 col-md-7 order-1 order-md-2" style={{ minHeight: '400px' }}>
          <InteractiveMap 
            pickup={currentRide?.pickup} 
            destination={currentRide?.destination} 
            driverLocation={driverLoc} 
          />
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
