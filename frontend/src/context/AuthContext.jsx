import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if session exists on load
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await API.get('/auth/me');
        if (data.success) {
          setUser(data.user);
        }
      } catch (err) {
        console.log('No active session / login found on mount');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  // Login action
  const login = async (email, password) => {
    try {
      setLoading(true);
      const { data } = await API.post('/auth/login', { email, password });
      if (data.success) {
        setUser(data.user);
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.response?.data?.error || 'Login failed. Please check credentials.',
      };
    } finally {
      setLoading(false);
    }
  };

  // Register action
  const register = async (name, email, password, department, semester) => {
    try {
      setLoading(true);
      const { data } = await API.post('/auth/register', {
        name,
        email,
        password,
        department,
        semester: Number(semester),
      });
      return { success: true, message: data.message };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.response?.data?.error || 'Registration failed.',
      };
    } finally {
      setLoading(false);
    }
  };

  // Logout action
  const logout = async () => {
    try {
      await API.get('/auth/logout');
    } catch (error) {
      console.error('Logout API failed:', error.message);
    } finally {
      setUser(null);
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
  };

  // Update profile details
  const updateProfile = async (profileData) => {
    try {
      const { data } = await API.put('/users/profile', profileData);
      if (data.success) {
        setUser(data.user);
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || error.response?.data?.error || 'Failed to update profile.',
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
