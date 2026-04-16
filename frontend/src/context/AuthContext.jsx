import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userType, setUserType] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchUser = async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
      setUserType(res.data.userType);
    } catch (error) {
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, isPartner = false) => {
    try {
      const endpoint = isPartner ? '/auth/partner/login' : '/auth/login';
      const res = await api.post(endpoint, { email, password });
      
      localStorage.setItem('token', res.data.token);
      
      if (isPartner) {
        const type = 'partner';
        setUser(res.data.partner);
        setUserType(type);
        return { success: true, userType: type, user: res.data.partner };
      } else {
        const type = res.data.userType || res.data.user?.role || 'user';
        setUser(res.data.user);
        setUserType(type);
        return { success: true, userType: type, user: res.data.user };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  };

  const adminLogin = async (email, password) => {
    try {
      const res = await api.post('/auth/admin/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      setUserType('admin');
      return { success: true, userType: 'admin', user: res.data.user };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Admin login failed'
      };
    }
  };

  const register = async (userData, isPartner = false) => {
    try {
      const endpoint = isPartner ? '/auth/partner/register' : '/auth/register';
      const res = await api.post(endpoint, userData);
      
      localStorage.setItem('token', res.data.token);
      
      if (isPartner) {
        setUser(res.data.partner);
        setUserType('partner');
      } else {
        setUser(res.data.user);
        setUserType('user');
      }
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setUserType(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      userType,
      loading,
      login,
      adminLogin,
      register,
      logout,
      fetchUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};


