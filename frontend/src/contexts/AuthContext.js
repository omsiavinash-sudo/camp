import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from '../utils/axios';

const AuthContext = createContext();

// 5 minutes in milliseconds
const INACTIVITY_TIMEOUT = 5 * 60 * 1000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastActivity, setLastActivity] = useState(Date.now());

  const login = async (username, password) => {
    try {
      console.log('Making login request to:', axios.defaults.baseURL);
      const response = await axios.post(
        '/auth/login',
        { username, password },
        { withCredentials: true }
      );
      console.log('Login response:', response.data);
      setUser(response.data.user);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      localStorage.setItem('user', JSON.stringify(response.data.user));
      setLastActivity(Date.now());
    } catch (error) {
      if (error.response) {
        console.error('Login request failed:', error.response.status, error.response.data);
      } else {
        console.error('Login request failed:', error.message || error);
      }
      throw error;
    }
  };

  const logout = useCallback(() => {
    console.log('Logging out user...');
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }, []);

  // Update activity timestamp on user interaction
  const updateActivity = useCallback(() => {
    setLastActivity(Date.now());
  }, []);

  // On mount, restore user from localStorage if available
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
        console.log('User restored from localStorage');
      } catch (err) {
        console.error('Failed to parse stored user:', err);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  // Track user activity
  useEffect(() => {
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    
    events.forEach(event => {
      document.addEventListener(event, updateActivity);
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, updateActivity);
      });
    };
  }, [updateActivity]);

  // Check for inactivity
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      const timeSinceLastActivity = Date.now() - lastActivity;
      
      if (timeSinceLastActivity > INACTIVITY_TIMEOUT) {
        console.log('User inactive for 5 minutes, logging out...');
        alert('You have been logged out due to inactivity.');
        logout();
      }
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [user, lastActivity, logout]);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
