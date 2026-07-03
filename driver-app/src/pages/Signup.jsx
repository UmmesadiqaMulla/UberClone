import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { authStart, authSuccess, authFailure, clearError } from '../redux/authSlice';
import API from '../services/api';

const Signup = ({ onSwitchToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('UberGo');
  const [licenseNumber, setLicenseNumber] = useState('');

  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !phone || !password || !vehicleNumber || !vehicleType || !licenseNumber) return;

    dispatch(authStart());
    try {
      const response = await API.post('/auth/driver/signup', {
        name,
        email,
        phone,
        password,
        vehicleNumber,
        vehicleType,
        licenseNumber
      });
      dispatch(authSuccess(response.data));
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to register as driver. Please try again.';
      dispatch(authFailure(errMsg));
    }
  };

  return (
    <div className="container d-flex align-items-center justify-content-center py-5" style={{ minHeight: '80vh' }}>
      <div className="card glass-panel p-4 p-sm-5 w-100" style={{ maxWidth: '600px' }}>
        <div className="text-center mb-4">
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2.5rem', letterSpacing: '-0.05em' }}>
            UBER <span style={{ color: 'var(--accent-color)' }}>CLONE</span>
          </span>
          <p className="text-secondary mt-1">Register vehicle details and start earning.</p>
        </div>

        <h3 className="mb-4 text-center" style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>Driver Registration</h3>

        {error && (
          <div className="alert alert-danger border-0 text-light bg-danger bg-opacity-25 mb-4" role="alert" style={{ borderRadius: '8px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label text-secondary small fw-bold">FULL NAME</label>
              <input
                type="text"
                className="form-control custom-input w-100"
                placeholder="John Doe"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) dispatch(clearError());
                }}
                required
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label text-secondary small fw-bold">EMAIL ADDRESS</label>
              <input
                type="email"
                className="form-control custom-input w-100"
                placeholder="driver@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) dispatch(clearError());
                }}
                required
              />
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label text-secondary small fw-bold">PHONE NUMBER</label>
              <input
                type="tel"
                className="form-control custom-input w-100"
                placeholder="+91 XXXXX XXXXX"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (error) dispatch(clearError());
                }}
                required
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label text-secondary small fw-bold">PASSWORD</label>
              <input
                type="password"
                className="form-control custom-input w-100"
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) dispatch(clearError());
                }}
                minLength="6"
                required
              />
            </div>
          </div>

          <hr className="my-4 border-secondary opacity-25" />
          <h5 className="mb-3 text-light" style={{ fontFamily: 'var(--font-display)' }}>Vehicle & License Details</h5>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label text-secondary small fw-bold">VEHICLE NUMBER</label>
              <input
                type="text"
                className="form-control custom-input w-100"
                placeholder="KA-25-M-1234"
                value={vehicleNumber}
                onChange={(e) => {
                  setVehicleNumber(e.target.value);
                  if (error) dispatch(clearError());
                }}
                required
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label text-secondary small fw-bold">VEHICLE TYPE</label>
              <select
                className="form-select custom-input w-100"
                value={vehicleType}
                onChange={(e) => {
                  setVehicleType(e.target.value);
                  if (error) dispatch(clearError());
                }}
                style={{ appearance: 'auto' }}
                required
              >
                <option value="UberGo" style={{ background: '#111115' }}>UberGo (Hatchback)</option>
                <option value="UberXL" style={{ background: '#111115' }}>UberXL (Sedan/SUV)</option>
                <option value="Auto" style={{ background: '#111115' }}>Auto (Three-wheeler)</option>
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label text-secondary small fw-bold">DRIVING LICENSE NUMBER</label>
            <input
              type="text"
              className="form-control custom-input w-100"
              placeholder="DL-XXXXXXXXXXXXX"
              value={licenseNumber}
              onChange={(e) => {
                setLicenseNumber(e.target.value);
                if (error) dispatch(clearError());
              }}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-premium w-100 py-3 mb-3 d-flex align-items-center justify-content-center"
            style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)', boxShadow: '0 4px 14px rgba(79, 70, 229, 0.25)' }}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Registering Partner...
              </>
            ) : 'Create Partner Account'}
          </button>
        </form>

        <div className="text-center mt-3">
          <span className="text-secondary">Already a partner? </span>
          <button 
            onClick={onSwitchToLogin} 
            className="btn btn-link text-decoration-none p-0 fw-semibold" 
            style={{ color: '#4f46e5', outline: 'none', boxShadow: 'none' }}
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

export default Signup;
