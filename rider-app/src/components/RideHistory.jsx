import React, { useEffect, useState } from 'react';
import API from '../services/api';

const RideHistory = ({ onClose }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await API.get('/rides/history');
        setHistory(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch ride history');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  return (
    <div className="glass-panel p-4 h-100 animate__animated animate__fadeIn">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom border-secondary border-opacity-25">
        <h4 className="text-light m-0" style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>Your Rides History</h4>
        <button onClick={onClose} className="btn btn-premium-secondary btn-sm px-3 py-1">Back to Booking</button>
      </div>

      {loading && (
        <div className="text-center py-5 text-secondary">
          <div className="spinner-border text-success mb-3" role="status"></div>
          <p>Retrieving your ride history...</p>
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
          <p>You haven't booked any rides yet. Make your first request on the home screen!</p>
        </div>
      )}

      {!loading && !error && history.length > 0 && (
        <div className="d-flex flex-column gap-3 overflow-auto" style={{ maxHeight: '75vh' }}>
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
                <div className="text-secondary small">FARE PAID</div>
                <h5 className="text-success fw-bold m-0">₹{ride.fare}</h5>
                {ride.driverId && (
                  <small className="text-muted d-block mt-1">Driver: {ride.driverId.name}</small>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RideHistory;
