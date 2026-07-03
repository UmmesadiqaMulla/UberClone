import React, { useEffect, useState } from 'react';
import API from '../services/api';

const EarningsHistory = ({ onClose }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalEarnings, setTotalEarnings] = useState(0);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await API.get('/rides/history');
        setHistory(res.data);
        
        // Sum earnings of completed rides
        const completedRides = res.data.filter(ride => ride.status === 'Completed');
        const sum = completedRides.reduce((total, ride) => total + ride.fare, 0);
        setTotalEarnings(sum);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch earnings history');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  return (
    <div className="glass-panel p-4 h-100 animate__animated animate__fadeIn">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom border-secondary border-opacity-25">
        <h4 className="text-light m-0" style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>Your Earnings History</h4>
        <button onClick={onClose} className="btn btn-premium-secondary btn-sm px-3 py-1">Back to Dashboard</button>
      </div>

      {/* Aggregate Stats Card */}
      {!loading && !error && (
        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <div className="glass-card p-3 d-flex align-items-center justify-content-between border-success border-opacity-20" style={{ background: 'rgba(16, 185, 129, 0.05)' }}>
              <div>
                <span className="text-secondary small d-block">TOTAL PARTNER EARNINGS</span>
                <span className="fs-2 fw-bold text-success">₹{totalEarnings}</span>
              </div>
              <div style={{ fontSize: '40px' }}>💰</div>
            </div>
          </div>
          <div className="col-md-6">
            <div className="glass-card p-3 d-flex align-items-center justify-content-between border-primary border-opacity-20" style={{ background: 'rgba(79, 70, 229, 0.05)' }}>
              <div>
                <span className="text-secondary small d-block">COMPLETED JOURNEYS</span>
                <span className="fs-2 fw-bold text-primary">{history.filter(r => r.status === 'Completed').length} rides</span>
              </div>
              <div style={{ fontSize: '40px' }}>🚙</div>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center py-5 text-secondary">
          <div className="spinner-border text-primary mb-3" role="status"></div>
          <p>Retrieving your earnings log...</p>
        </div>
      )}

      {error && (
        <div className="alert alert-danger border-0 text-light bg-danger bg-opacity-25" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && history.length === 0 && (
        <div className="text-center py-5 text-secondary">
          <span className="fs-1 mb-2 d-block">📭</span>
          <p>No trips completed yet. Set your status to Online to start accepting bookings!</p>
        </div>
      )}

      {!loading && !error && history.length > 0 && (
        <div className="d-flex flex-column gap-3 overflow-auto" style={{ maxHeight: '55vh' }}>
          {history.map((ride) => (
            <div key={ride._id} className="glass-card p-3 d-flex flex-column flex-md-row justify-content-between align-items-md-center">
              <div>
                <div className="d-flex align-items-center mb-2">
                  <span className={`badge ${
                    ride.status === 'Completed' ? 'bg-success' : 
                    ride.status === 'Cancelled' ? 'bg-danger' : 'bg-warning'
                  } me-2`}>{ride.status}</span>
                  <small className="text-muted">{new Date(ride.createdAt).toLocaleString()}</small>
                </div>
                <div className="small text-secondary">
                  <div>📍 <strong className="text-light">Pickup:</strong> {ride.pickup.address}</div>
                  <div className="mt-1">🏁 <strong className="text-light">Destination:</strong> {ride.destination.address}</div>
                </div>
              </div>
              <div className="text-md-end mt-3 mt-md-0">
                <div className="text-secondary small">YOUR SHARE</div>
                <h5 className="text-success fw-bold m-0">₹{ride.fare}</h5>
                <small className="text-muted d-block mt-1">Rider: {ride.riderId?.name}</small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EarningsHistory;
