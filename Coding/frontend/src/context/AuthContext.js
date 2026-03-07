import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  const isAuthenticated = !!token;

  const fetchProfile = async (authToken) => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_API_URL}/api/profile`, {
        headers: { Authorization: authToken },
      });

      if (res.data?.success && res.data.user) {
        setUser(res.data.user);
      }
    } catch (err) {
      // Swallow profile errors in context; UI can still function with token-only auth.
      // eslint-disable-next-line no-console
      console.error('Profile fetch error:', err);
    }
  };

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      axios.defaults.headers.common['Authorization'] = storedToken;
      fetchProfile(storedToken);
    }
  }, []);

  const login = (newToken, userData = null) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('token', newToken);
    axios.defaults.headers.common['Authorization'] = newToken;
    fetchProfile(newToken);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  const updateRewardPoints = (points) => {
    setUser((prev) => (prev ? { ...prev, rewardPoints: points } : prev));
  };

  const value = {
    token,
    user,
    isAuthenticated,
    login,
    logout,
    updateRewardPoints,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};


