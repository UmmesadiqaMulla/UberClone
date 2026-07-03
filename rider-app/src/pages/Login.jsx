import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { authStart, authSuccess, authFailure, clearError } from '../redux/authSlice';
import API from '../services/api';

const Login = ({ onSwitchToSignup }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    dispatch(authStart());
    try {
      const response = await API.post('/auth/login', { email, password });
      dispatch(authSuccess(response.data));
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to login. Please check your credentials.';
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
          <p className="text-secondary mt-1">Book your ride in seconds. Safe. Reliable.</p>
        </div>

        <h3 className="mb-4 text-center" style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>Rider Sign In</h3>

        {error && (
          <div className="alert alert-danger border-0 text-light bg-danger bg-opacity-25 mb-4" role="alert" style={{ borderRadius: '8px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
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

          <div className="mb-4">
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
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Signing In...
              </>
            ) : 'Sign In'}
          </button>
        </form>

        <div className="text-center mt-3">
          <span className="text-secondary">Don't have an account? </span>
          <button 
            onClick={onSwitchToSignup} 
            className="btn btn-link text-decoration-none p-0 fw-semibold" 
            style={{ color: 'var(--accent-color)', outline: 'none', boxShadow: 'none' }}
          >
            Create an Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
