import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { authStart, authSuccess, authFailure, clearError } from '../redux/authSlice';
import API from '../services/api';

const Signup = ({ onSwitchToLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !phone || !password) return;

    dispatch(authStart());
    try {
      const response = await API.post('/auth/signup', { name, email, phone, password });
      dispatch(authSuccess(response.data));
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to sign up. Please try again.';
      dispatch(authFailure(errMsg));
    }
  };

  return (
    <div className="container d-flex align-items-center justify-content-center" style={{ minHeight: '80vh' }}>
      <div className="card glass-panel p-4 p-sm-5 w-100" style={{ maxWidth: '480px' }}>
        <div className="text-center mb-4">
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2.5rem', letterSpacing: '-0.05em' }}>
            UBER <span style={{ color: 'var(--accent-color)' }}>CLONE</span>
          </span>
          <p className="text-secondary mt-1">Join millions of riders around the world.</p>
        </div>

        <h3 className="mb-4 text-center" style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>Create Rider Account</h3>

        {error && (
          <div className="alert alert-danger border-0 text-light bg-danger bg-opacity-25 mb-4" role="alert" style={{ borderRadius: '8px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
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

          <div className="mb-3">
            <label className="form-label text-secondary small fw-bold">EMAIL ADDRESS</label>
            <input
              type="email"
              className="form-control custom-input w-100"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) dispatch(clearError());
              }}
              required
            />
          </div>

          <div className="mb-3">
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

          <div className="mb-4">
            <label className="form-label text-secondary small fw-bold">PASSWORD</label>
            <input
              type="password"
              className="form-control custom-input w-100"
              placeholder="•••••••• (Min. 6 characters)"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) dispatch(clearError());
              }}
              minLength="6"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-premium w-100 py-3 mb-3 d-flex align-items-center justify-content-center"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm role-status me-2" aria-hidden="true"></span>
                Creating Account...
              </>
            ) : 'Sign Up'}
          </button>
        </form>

        <div className="text-center mt-3">
          <span className="text-secondary">Already have an account? </span>
          <button 
            onClick={onSwitchToLogin} 
            className="btn btn-link text-decoration-none p-0 fw-semibold" 
            style={{ color: 'var(--accent-color)', outline: 'none', boxShadow: 'none' }}
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

export default Signup;
