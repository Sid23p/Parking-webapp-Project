import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Home.css';
import { useAuth } from '../context/AuthContext';

const BASE_RATE_PER_HOUR = 10; // must mirror backend pricing

function Dashboard() {
  const { isAuthenticated, token, user, updateRewardPoints } = useAuth();
  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reservingId, setReservingId] = useState(null);
  const [reportingId, setReportingId] = useState(null);

  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [estimatedFare, setEstimatedFare] = useState(null);

  const fetchSpaces = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/parking/spaces`);
      if (res.data.success) {
        setSpaces(res.data.spaces);
      } else {
        setError('Failed to load parking spaces.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load parking spaces.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpaces();
  }, []);

  // Recalculate estimated fare when times change
  useEffect(() => {
    if (!startTime || !endTime) {
      setEstimatedFare(null);
      return;
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
      setEstimatedFare(null);
      return;
    }

    const msDiff = end.getTime() - start.getTime();
    const hours = Math.ceil(msDiff / (1000 * 60 * 60));
    setEstimatedFare(BASE_RATE_PER_HOUR * hours);
  }, [startTime, endTime]);

  const handleReserve = async (spaceId) => {
    if (!isAuthenticated) return;

    if (!startTime || !endTime) {
      setError('Please select start and end times before reserving.');
      return;
    }

    setReservingId(spaceId);
    setError('');
    try {
      await axios.post(
        `${process.env.REACT_APP_API_URL}/api/parking/reserve/${spaceId}`,
        { startTime, endTime },
        {
          headers: { Authorization: token },
        }
      );
      await fetchSpaces();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reserve space.');
    } finally {
      setReservingId(null);
    }
  };

  const handleReport = async (spaceId) => {
    if (!isAuthenticated) return;

    setReportingId(spaceId);
    setError('');
    try {
      const res = await axios.post(
        `${process.env.REACT_APP_API_URL}/api/parking/report/${spaceId}`,
        null,
        {
          headers: { Authorization: token },
        }
      );

      if (res.data?.success && typeof res.data.rewardPoints === 'number') {
        updateRewardPoints(res.data.rewardPoints);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to report space.');
    } finally {
      setReportingId(null);
    }
  };

  return (
    <div className="home-container">
      <nav className="navbar">
        <h1>Parking Dashboard</h1>
        {isAuthenticated && (
          <div className="nav-links">
            <span className="welcome-text">
              Reward Points: {user?.rewardPoints ?? 0}
            </span>
          </div>
        )}
      </nav>

      <div className="hero-section">
        <h2>Available Parking Spaces</h2>
        <p>View and reserve parking spaces in real time.</p>
      </div>

      {isAuthenticated && (
        <div className="features" style={{ marginTop: '1rem' }}>
          <h3>Reservation Details</h3>
          <div className="features-grid">
            <div className="feature-card">
              <label htmlFor="startTime">Start Time</label>
              <input
                id="startTime"
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="feature-card">
              <label htmlFor="endTime">End Time</label>
              <input
                id="endTime"
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
            <div className="feature-card">
              <h4>Estimated Fare</h4>
              {estimatedFare != null ? (
                <p>{estimatedFare} (units)</p>
              ) : (
                <p>Select valid times to see fare</p>
              )}
            </div>
          </div>
        </div>
      )}

      {loading && <p>Loading spaces...</p>}
      {error && <div className="error-message">{error}</div>}

      {!loading && !error && (
        <div className="features">
          <h3>Spaces</h3>
          <div className="features-grid">
            {spaces.map((space) => (
              <div key={space._id} className="feature-card">
                <h4>{space.zone}</h4>
                <p>Status: {space.isAvailable ? 'Available' : 'Reserved'}</p>
                {isAuthenticated && space.isAvailable && (
                  <button
                    className="btn-cta primary"
                    onClick={() => handleReserve(space._id)}
                    disabled={reservingId === space._id}
                  >
                    {reservingId === space._id ? 'Reserving...' : 'Reserve'}
                  </button>
                )}
                {!space.isAvailable && (
                  <p className="welcome-text">Reserved</p>
                )}
                {isAuthenticated && (
                  <button
                    className="btn-link"
                    onClick={() => handleReport(space._id)}
                    disabled={reportingId === space._id}
                  >
                    {reportingId === space._id ? 'Reporting...' : 'Report Empty Space'}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;


