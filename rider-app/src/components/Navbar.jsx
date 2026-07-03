import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice';
import { clearCurrentRide } from '../redux/rideSlice';
import { clearLocations } from '../redux/locationSlice';
import ThemeToggle from './ThemeToggle';

const Navbar = ({ onViewHistory }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCurrentRide());
    dispatch(clearLocations());
  };

  return (
    <nav className="navbar navbar-expand-lg px-3 py-2 mb-4 glass-panel" style={{ borderRadius: '0 0 16px 16px' }}>
      <div className="container-fluid">
        <a className="navbar-brand d-flex align-items-center" href="#/">
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-0.05em', color: 'var(--text-heading)' }}>
            UBER <span style={{ color: 'var(--accent-color)' }}>CLONE</span>
          </span>
          <span className="badge ms-2 text-uppercase" style={{ fontSize: '0.65rem', letterSpacing: '0.05em', background: 'var(--badge-secondary-bg)', color: 'var(--text-secondary)' }}>Rider</span>
        </a>
        <div className="d-flex align-items-center">
          <ThemeToggle />
          {user && (
            <>
              <span className="me-3 d-none d-sm-inline" style={{ color: 'var(--text-secondary)' }}>
                Hello, <strong style={{ color: 'var(--text-primary)' }}>{user.name}</strong>
              </span>
              <button 
                onClick={onViewHistory} 
                className="btn btn-premium-secondary btn-sm me-2 px-3"
                style={{ borderRadius: '8px' }}
              >
                Rides History
              </button>
              <button 
                onClick={handleLogout} 
                className="btn btn-sm px-3"
                style={{ borderRadius: '8px', background: 'var(--accent-danger)', color: '#fff', border: 'none' }}
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
