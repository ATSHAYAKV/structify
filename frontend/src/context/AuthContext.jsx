import React, { createContext, useState, useEffect, useCallback } from 'react';
import API from '../api/axios';

export const AuthContext = createContext();

/**
 * AuthProvider - manages user authentication state
 * Provides: user, token, loading, login, signup, logout, updateUser
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('structify_token'));
  const [loading, setLoading] = useState(true);

  // Load user data on mount if token exists
  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await API.get('/auth/me');
        setUser(data.data);
      } catch (error) {
        console.error('Failed to load user:', error);
        localStorage.removeItem('structify_token');
        localStorage.removeItem('structify_user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  /**
   * Login user
   */
  const login = async (email, password) => {
    const { data } = await API.post('/auth/login', { email, password });
    localStorage.setItem('structify_token', data.data.token);
    localStorage.setItem('structify_user', JSON.stringify(data.data));
    setToken(data.data.token);
    setUser(data.data);
    return data.data;
  };

  /**
   * Signup user
   */
  const signup = async (name, email, password) => {
    const { data } = await API.post('/auth/signup', { name, email, password });
    localStorage.setItem('structify_token', data.data.token);
    localStorage.setItem('structify_user', JSON.stringify(data.data));
    setToken(data.data.token);
    setUser(data.data);
    return data.data;
  };

  /**
   * Logout user
   */
  const logout = useCallback(async () => {
    try {
      await API.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('structify_token');
      localStorage.removeItem('structify_user');
      setToken(null);
      setUser(null);
    }
  }, []);

  /**
   * Update user in state
   */
  const updateUser = (userData) => {
    setUser(prev => ({ ...prev, ...userData }));
    localStorage.setItem('structify_user', JSON.stringify({ ...user, ...userData }));
  };

  const value = {
    user,
    token,
    loading,
    login,
    signup,
    logout,
    updateUser,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};