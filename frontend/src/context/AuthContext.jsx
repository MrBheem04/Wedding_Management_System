import React, { createContext, useState, useEffect } from 'react';
import api from '../api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on mount
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('accessToken');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      
      if (data.status === 'success') {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
      }
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed';
    }
  };

  const verifyOtp = async (tempUserId, otp) => {
    try {
      const { data } = await api.post('/auth/verify-otp', { tempUserId, otp });
      if (data.status === 'success') {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
      }
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Invalid OTP';
    }
  };

  const resendOtp = async (tempUserId) => {
    try {
      const { data } = await api.post('/auth/resend-otp', { tempUserId });
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Resend failed';
    }
  };

  const register = async (name, email, password, role) => {
    try {
      const { data } = await api.post('/auth/register', { name, email, password, role });
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed';
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      setUser(null);
    }
  };

  const forgotPassword = async (email) => {
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Forgot password request failed';
    }
  };

  const resetPassword = async (email, otp, password) => {
    try {
      const { data } = await api.post('/auth/reset-password', { email, otp, password });
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Reset password failed';
    }
  };

  const updateProfile = async (name, profileImageFile, removeProfileImage = false) => {
    try {
      const formData = new FormData();
      if (name) formData.append('name', name);
      if (profileImageFile) formData.append('profileImage', profileImageFile);
      if (removeProfileImage) formData.append('removeProfileImage', removeProfileImage);

      const { data } = await api.post('/main/profile/edit', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (data.status === 'success') {
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
      }
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Profile update failed';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        verifyOtp,
        resendOtp,
        register,
        logout,
        forgotPassword,
        resetPassword,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
