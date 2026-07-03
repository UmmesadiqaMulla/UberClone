import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  setCurrentRide, 
  updateRideStatus, 
  clearCurrentRide, 
  setHistory, 
  rideActionStart, 
  rideActionFailure 
} from '../redux/rideSlice';
import { setPickup, setDestination, clearLocations } from '../redux/locationSlice'; // wait, it's defined in ./redux/locationSlice or ../redux/locationSlice? Let's check locationSlice path.
import { HUBLI_LOCATIONS, calculateDistance, calculateFare } from '../utils/locations';
import API from '../services/api';
import { initiateSocketConnection, disconnectSocket, getSocket } from '../services/socket';
import InteractiveMap from '../components/InteractiveMap';

const Home = ({ onViewHistory }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { currentRide, loading, error } = useSelector((state) => state.ride);
  
  // Location States
  const [pickupInput, setPickupInput] = useState('');
  const [destInput, setDestInput] = useState('');
  const [pickupLoc, setPickupLoc] = useState(null);
  const [destLoc, setDestLoc] = useState(null);
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [destSuggestions, setDestSuggestions] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState('UberGo');
  
  // Real-time tracking
  const [driverLocation, setDriverLocation] = useState(null);
  const [calculatedDistanceKm, setCalculatedDistanceKm] = useState(0);
  const [estimatedFare, setEstimatedFare] = useState(0);

  // Active inputs blur handlers
  const pickupRef = useRef();
  const destRef = useRef();

  // 1. Fetch current active ride on mount
  useEffect(() => {
    const fetchActiveRide = async () => {
      dispatch(rideActionStart());
      try {
        const res = await API.get('/rides/rider/active');
        if (res.data) {
          dispatch(setCurrentRide(res.data));
          setPickupLoc(res.data.pickup);
          setDestLoc(res.data.destination);
          
          // Join socket room
          initiateSocketConnection(user.id);
          const socket = getSocket();
          if (socket) {
            socket.emit('join_ride_room', res.data._id);
          }
        } else {
          dispatch(setCurrentRide(null));
        }
      } catch (err) {
        dispatch(rideActionFailure(err.response?.data?.message || 'Failed to fetch ride status'));
      }
    };

    if (user) {
      fetchActiveRide();
    }
  }, [user, dispatch]);

  // 2. Initialize Socket listeners for active ride
  useEffect(() => {
    let socket;
    if (user && currentRide) {
      socket = initiateSocketConnection(user.id);
      
      socket.emit('join_ride_room', currentRide._id);

      socket.on('ride_status_updated', (updatedRide) => {
        console.log('Ride status updated from socket:', updatedRide);
        dispatch(setCurrentRide(updatedRide));
        
        if (updatedRide.status === 'Completed') {
          // Display alert and clear after a few seconds
          setTimeout(() => {
            dispatch(clearCurrentRide());
            setPickupLoc(null);
            setDestLoc(null);
            setPickupInput('');
            setDestInput('');
            setDriverLocation(null);
          }, 5000);
        } else if (updatedRide.status === 'Cancelled') {
          alert('Your ride was cancelled.');
          dispatch(clearCurrentRide());
          setPickupLoc(null);
          setDestLoc(null);
          setPickupInput('');
          setDestInput('');
          setDriverLocation(null);
        }
      });

      socket.on('driver_location_changed', (loc) => {
        console.log('Driver moved to:', loc);
        setDriverLocation(loc);
      });
    }

    return () => {
      if (socket) {
        socket.off('ride_status_updated');
        socket.off('driver_location_changed');
      }
    };
  }, [user, currentRide, dispatch]);

  // Handle Autocomplete
  const handlePickupSearch = (val) => {
    setPickupInput(val);
    if (!val.trim()) {
      setPickupSuggestions([]);
      return;
    }
    const filtered = HUBLI_LOCATIONS.filter(loc => 
      loc.address.toLowerCase().includes(val.toLowerCase())
    );
    setPickupSuggestions(filtered);
  };

  const handleDestSearch = (val) => {
    setDestInput(val);
    if (!val.trim()) {
      setDestSuggestions([]);
      return;
    }
    const filtered = HUBLI_LOCATIONS.filter(loc => 
      loc.address.toLowerCase().includes(val.toLowerCase())
    );
    setDestSuggestions(filtered);
  };

  const selectPickup = (loc) => {
    setPickupLoc(loc);
    setPickupInput(loc.address);
    setPickupSuggestions([]);
    
    if (destLoc) {
      const dist = calculateDistance(loc.lat, loc.lng, destLoc.lat, destLoc.lng);
      setCalculatedDistanceKm(dist);
      setEstimatedFare(calculateFare(dist, selectedVehicle));
    }
  };

  const selectDest = (loc) => {
    setDestLoc(loc);
    setDestInput(loc.address);
    setDestSuggestions([]);
    
    if (pickupLoc) {
      const dist = calculateDistance(pickupLoc.lat, pickupLoc.lng, loc.lat, loc.lng);
      setCalculatedDistanceKm(dist);
      setEstimatedFare(calculateFare(dist, selectedVehicle));
    }
  };

  // Recalculate fare when vehicle changes
  useEffect(() => {
    if (pickupLoc && destLoc) {
      const dist = calculateDistance(pickupLoc.lat, pickupLoc.lng, destLoc.lat, destLoc.lng);
      setEstimatedFare(calculateFare(dist, selectedVehicle));
    }
  }, [selectedVehicle, pickupLoc, destLoc]);

  // Book Ride Call
  const handleBookRide = async () => {
    if (!pickupLoc || !destLoc) return;
    
    dispatch(rideActionStart());
    try {
      const rideData = {
        pickup: pickupLoc,
        destination: destLoc,
        fare: estimatedFare
      };
      const res = await API.post('/rides/book', rideData);
      dispatch(setCurrentRide(res.data));
      
      // Hook up socket
      const socket = initiateSocketConnection(user.id);
      if (socket) {
        socket.emit('join_ride_room', res.data._id);
      }
    } catch (err) {
      dispatch(rideActionFailure(err.response?.data?.message || 'Failed to book ride'));
    }
  };

  // Cancel Ride Call
  const handleCancelRide = async () => {
    if (!currentRide) return;
    
    dispatch(rideActionStart());
    try {
      await API.put(`/rides/cancel/${currentRide._id}`);
      dispatch(clearCurrentRide());
      setPickupLoc(null);
      setDestLoc(null);
      setPickupInput('');
      setDestInput('');
      setDriverLocation(null);
    } catch (err) {
      dispatch(rideActionFailure(err.response?.data?.message || 'Failed to cancel ride'));
    }
  };

  // Close Autocomplete on Click Outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickupRef.current && !pickupRef.current.contains(event.target)) {
        setPickupSuggestions([]);
      }
      if (destRef.current && !destRef.current.contains(event.target)) {
        setDestSuggestions([]);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="container-fluid px-md-4">
      {error && (
        <div className="alert alert-danger border-0 text-light bg-danger bg-opacity-25" role="alert" style={{ borderRadius: '10px' }}>
          {error}
        </div>
      )}

      <div className="row g-4" style={{ minHeight: 'calc(100vh - 120px)' }}>
        
        {/* Left Side: Ride Booking Controls */}
        <div className="col-lg-4 col-md-5 order-2 order-md-1">
          <div className="glass-panel p-4 h-100 d-flex flex-column justify-content-between">
            
            {!currentRide ? (
              // 1. Choose location and vehicles state
              <div>
                <h4 className="mb-4 text-light" style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>Where are you going?</h4>
                
                {/* Pickup Autocomplete */}
                <div className="mb-3 position-relative" ref={pickupRef}>
                  <label className="form-label text-secondary small fw-bold">PICKUP ADDRESS</label>
                  <input
                    type="text"
                    className="form-control custom-input"
                    placeholder="Search pickup location in Hubli..."
                    value={pickupInput}
                    onChange={(e) => handlePickupSearch(e.target.value)}
                  />
                  {pickupSuggestions.length > 0 && (
                    <div className="autocomplete-dropdown">
                      {pickupSuggestions.map((loc, idx) => (
                        <div key={idx} className="autocomplete-item text-light" onClick={() => selectPickup(loc)}>
                          📍 {loc.address}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Destination Autocomplete */}
                <div className="mb-4 position-relative" ref={destRef}>
                  <label className="form-label text-secondary small fw-bold">DESTINATION ADDRESS</label>
                  <input
                    type="text"
                    className="form-control custom-input"
                    placeholder="Search destination in Hubli..."
                    value={destInput}
                    onChange={(e) => handleDestSearch(e.target.value)}
                  />
                  {destSuggestions.length > 0 && (
                    <div className="autocomplete-dropdown">
                      {destSuggestions.map((loc, idx) => (
                        <div key={idx} className="autocomplete-item text-light" onClick={() => selectDest(loc)}>
                          🏁 {loc.address}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Estimations & Vehicle Selector */}
                {pickupLoc && destLoc && (
                  <div className="glass-card mb-4 animate__animated animate__fadeIn">
                    <div className="d-flex justify-content-between mb-3 text-secondary small">
                      <span>ESTIMATED DISTANCE</span>
                      <strong className="text-light">{calculatedDistanceKm.toFixed(2)} km</strong>
                    </div>

                    <label className="form-label text-secondary small fw-bold mb-2">SELECT RIDE OPTION</label>
                    <div className="d-flex flex-column gap-2">
                      <div 
                        onClick={() => setSelectedVehicle('UberGo')}
                        className={`d-flex align-items-center justify-content-between p-3 rounded-3 cursor-pointer border ${selectedVehicle === 'UberGo' ? 'border-success bg-success bg-opacity-10' : 'border-secondary bg-transparent'}`}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="d-flex align-items-center">
                          <span style={{ fontSize: '24px', marginRight: '12px' }}>🚗</span>
                          <div>
                            <div className="fw-bold text-light">UberGo</div>
                            <div className="text-secondary small" style={{ fontSize: '0.75rem' }}>Affordable compact cars</div>
                          </div>
                        </div>
                        <div className="fw-bold text-success">₹{calculateFare(calculatedDistanceKm, 'UberGo')}</div>
                      </div>

                      <div 
                        onClick={() => setSelectedVehicle('UberXL')}
                        className={`d-flex align-items-center justify-content-between p-3 rounded-3 cursor-pointer border ${selectedVehicle === 'UberXL' ? 'border-success bg-success bg-opacity-10' : 'border-secondary bg-transparent'}`}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="d-flex align-items-center">
                          <span style={{ fontSize: '24px', marginRight: '12px' }}>🚙</span>
                          <div>
                            <div className="fw-bold text-light">UberXL</div>
                            <div className="text-secondary small" style={{ fontSize: '0.75rem' }}>Spacious SUVs and Sedans</div>
                          </div>
                        </div>
                        <div className="fw-bold text-success">₹{calculateFare(calculatedDistanceKm, 'UberXL')}</div>
                      </div>

                      <div 
                        onClick={() => setSelectedVehicle('Auto')}
                        className={`d-flex align-items-center justify-content-between p-3 rounded-3 cursor-pointer border ${selectedVehicle === 'Auto' ? 'border-success bg-success bg-opacity-10' : 'border-secondary bg-transparent'}`}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="d-flex align-items-center">
                          <span style={{ fontSize: '24px', marginRight: '12px' }}>🛺</span>
                          <div>
                            <div className="fw-bold text-light">Auto</div>
                            <div className="text-secondary small" style={{ fontSize: '0.75rem' }}>Speedy local rickshaws</div>
                          </div>
                        </div>
                        <div className="fw-bold text-success">₹{calculateFare(calculatedDistanceKm, 'Auto')}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              // 2. Booking states (Pending / Accepted / Started / Completed)
              <div className="h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <h4 className="m-0 text-light" style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>Ride Progress</h4>
                    <span className={`badge ${
                      currentRide.status === 'Pending' ? 'bg-warning text-dark' : 
                      currentRide.status === 'Accepted' ? 'bg-primary' : 
                      currentRide.status === 'Started' ? 'bg-success' : 'bg-secondary'
                    } text-uppercase px-3 py-2`} style={{ borderRadius: '8px', fontSize: '0.75rem' }}>
                      {currentRide.status}
                    </span>
                  </div>

                  {currentRide.status === 'Pending' && (
                    <div className="text-center py-5">
                      <div className="radar-pulse mb-4">
                        <span style={{ fontSize: '32px' }}>🚗</span>
                      </div>
                      <h5 className="text-light">Requesting Ride...</h5>
                      <p className="text-secondary small px-3">We are looking for available driver partners near {currentRide.pickup.address.split(',')[0]} in Hubli.</p>
                    </div>
                  )}

                  {currentRide.status === 'Accepted' && (
                    <div className="animate__animated animate__fadeIn">
                      <div className="glass-card mb-4 text-center py-4 bg-primary bg-opacity-10 border-primary border-opacity-20">
                        <div style={{ fontSize: '40px' }} className="mb-2">👨‍✈️</div>
                        <h5 className="text-light fw-bold">Driver is arriving!</h5>
                        <p className="text-secondary small m-0">The driver is currently heading towards your pickup point.</p>
                      </div>

                      <h6 className="text-secondary small fw-bold mb-3">ASSIGNED PARTNER DETAILS</h6>
                      <div className="glass-card p-3 mb-3">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <div className="fw-bold text-light">{currentRide.driverId?.name || 'Driver Partner'}</div>
                            <div className="text-secondary small">📞 {currentRide.driverId?.phone}</div>
                          </div>
                          <div className="text-end">
                            <span className="badge bg-secondary mb-1 text-uppercase">{currentRide.driverId?.vehicleType}</span>
                            <div className="text-light small fw-bold">{currentRide.driverId?.vehicleNumber}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentRide.status === 'Started' && (
                    <div className="animate__animated animate__fadeIn">
                      <div className="glass-card mb-4 text-center py-4 bg-success bg-opacity-10 border-success border-opacity-20">
                        <div style={{ fontSize: '40px' }} className="mb-2">🗺️</div>
                        <h5 className="text-success fw-bold">Trip in Progress</h5>
                        <p className="text-secondary small m-0">Wishing you a safe and comfortable ride to {currentRide.destination.address.split(',')[0]}.</p>
                      </div>

                      <h6 className="text-secondary small fw-bold mb-3">YOUR TRIP DETAILS</h6>
                      <div className="glass-card p-3 mb-3">
                        <div className="mb-2 text-secondary small">FROM: <strong className="text-light">{currentRide.pickup.address}</strong></div>
                        <div className="text-secondary small">TO: <strong className="text-light">{currentRide.destination.address}</strong></div>
                      </div>
                    </div>
                  )}

                  {currentRide.status === 'Completed' && (
                    <div className="text-center py-5 animate__animated animate__zoomIn">
                      <div style={{ fontSize: '64px' }} className="mb-3">🎉</div>
                      <h4 className="text-success fw-bold">You Have Arrived!</h4>
                      <p className="text-secondary">Thank you for riding with us. Your fare has been processed.</p>
                      <div className="glass-panel p-4 my-4 d-inline-block w-100">
                        <span className="text-secondary d-block small">TOTAL FARE PAID</span>
                        <span style={{ fontSize: '36px', color: 'var(--accent-color)', fontWeight: 800 }}>₹{currentRide.fare}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Cancel Ride Action */}
                {['Pending', 'Accepted'].includes(currentRide.status) && (
                  <button 
                    onClick={handleCancelRide}
                    className="btn btn-premium-danger w-100 py-3 mt-4"
                    disabled={loading}
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            )}

            {/* Bottom Actions */}
            {!currentRide && (
              <div className="mt-4 border-top border-secondary border-opacity-25 pt-4">
                <button
                  onClick={handleBookRide}
                  className="btn btn-premium w-100 py-3 mb-2"
                  disabled={!pickupLoc || !destLoc || loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Booking...
                    </>
                  ) : 'Request Uber Clone'}
                </button>
              </div>
            )}

          </div>
        </div>

        {/* Right Side: Map Display */}
        <div className="col-lg-8 col-md-7 order-1 order-md-2" style={{ minHeight: '400px' }}>
          <InteractiveMap 
            pickup={pickupLoc} 
            destination={destLoc} 
            driverLocation={driverLocation} 
          />
        </div>

      </div>
    </div>
  );
};

export default Home;
