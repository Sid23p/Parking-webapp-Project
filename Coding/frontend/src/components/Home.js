import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.reload();
  };

  return (
    <div className="home-container">
      <nav className="navbar">
        <h1>🚗 Parking Space Manager</h1>
        <div className="nav-links">
          {isAuthenticated ? (
            <>
              <span className="welcome-text">Welcome!</span>
              <Link to="/dashboard" className="btn-link">Dashboard</Link>
              <button onClick={handleLogout} className="btn-logout">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-link">Login</Link>
              <Link to="/register" className="btn-link primary">Sign Up</Link>
            </>
          )}
        </div>
      </nav>

      <div className="hero-section">
        <h2>Reserve Your Parking Space</h2>
        <p>Manage and book parking spots at the airport</p>
        {!isAuthenticated && (
          <div className="cta-buttons">
            <Link to="/register" className="btn-cta primary">Get Started</Link>
            <Link to="/login" className="btn-cta">Sign In</Link>
          </div>
        )}
      </div>

      <div className="features">
        <h3>Features</h3>
        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon">📅</span>
            <h4>Reserve Parking</h4>
            <p>Book your spot in advance</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">⏰</span>
            <h4>Time Management</h4>
            <p>Flexible booking times</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🔒</span>
            <h4>Secure Booking</h4>
            <p>Your reservation is protected</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;


