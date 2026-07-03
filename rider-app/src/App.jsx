import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import RideHistory from './components/RideHistory';

function App() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [authScreen, setAuthScreen] = useState('login'); // 'login' or 'signup'
  const [view, setView] = useState('dashboard'); // 'dashboard' or 'history'

  if (!isAuthenticated) {
    return (
      <div className="container-fluid min-vh-100 d-flex flex-column justify-content-center bg-primary" style={{ backgroundColor: 'var(--bg-primary)' }}>
        {authScreen === 'login' ? (
          <Login onSwitchToSignup={() => setAuthScreen('signup')} />
        ) : (
          <Signup onSwitchToLogin={() => setAuthScreen('login')} />
        )}
      </div>
    );
  }

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Navigation */}
      <Navbar onViewHistory={() => setView(view === 'history' ? 'dashboard' : 'history')} />

      {/* Main Pages Content */}
      <div className="container py-2 flex-grow-1">
        {view === 'dashboard' ? (
          <Home onViewHistory={() => setView('history')} />
        ) : (
          <RideHistory onClose={() => setView('dashboard')} />
        )}
      </div>
    </div>
  );
}

export default App;
