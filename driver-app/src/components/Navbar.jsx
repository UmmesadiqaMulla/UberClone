import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/authSlice';
import { clearCurrentRide, setAvailability } from '../redux/driverRideSlice';
import ThemeToggle from './ThemeToggle';

const Navbar = ({ onViewHistory }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { available } = useSelector((state) => state.driverRide);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCurrentRide());
  };

  return (
    <nav className="navbar navbar-expand-lg px-3 py-2 mb-4 glass-panel" style={{ borderRadius: '0 0 16px 16px' }}>
      <div className="container-fluid">
        <a className="navbar-brand d-flex align-items-center" href="#/">
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-0.05em', color: 'var(--text-heading)' }}>
            UBER <span style={{ color: 'var(--accent-color)' }}>CLONE</span>
          </span>
          <span className="badge ms-2 text-uppercase" style={{ fontSize: '0.65rem', letterSpacing: '0.05em', background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)', color: '#fff' }}>Driver</span>
        </a>
        <div className="d-flex align-items-center">
          <ThemeToggle />
          {user && (
            <>
              <div className="d-flex align-items-center me-3">
                <span className={`online-pulse`} style={{ backgroundColor: available ? 'var(--accent-color)' : '#64748b' }}></span>
                <span className="d-none d-sm-inline" style={{ color: 'var(--text-secondary)' }}>
                  Driver: <strong style={{ color: 'var(--text-primary)' }}>{user.name}</strong> ({available ? 'Online' : 'Offline'})
                </span>
              </div>
              <button 
                onClick={onViewHistory} 
                className="btn btn-premium-secondary btn-sm me-2 px-3"
                style={{ borderRadius: '8px' }}
              >
                Earnings History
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
