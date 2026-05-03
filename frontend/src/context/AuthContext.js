import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [college, setCollege] = useState(null);
  const [role, setRole]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token     = localStorage.getItem('opticore_token');
    const savedRole = localStorage.getItem('opticore_role');
    const savedUser = localStorage.getItem('opticore_user');

    console.log('AuthContext init — token:', !!token, '| role:', savedRole);

    if (token && savedRole && savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setRole(savedRole);
        if (savedRole === 'college') {
          setCollege(parsed);
        } else {
          setUser(parsed);
        }
      } catch (_) {
        localStorage.clear();
      }
    }
    setLoading(false);
  }, []);

  const loginStudent = useCallback((token, userData) => {
    // Clear old data first
    localStorage.removeItem('opticore_token');
    localStorage.removeItem('opticore_role');
    localStorage.removeItem('opticore_user');

    // Set new data
    localStorage.setItem('opticore_token', token);
    localStorage.setItem('opticore_role', userData.role);
    localStorage.setItem('opticore_user', JSON.stringify(userData));
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    setCollege(null);
    setUser(userData);
    setRole(userData.role);
  }, []);

  const loginCollege = useCallback((token, collegeData) => {
    // Clear old data first
    localStorage.removeItem('opticore_token');
    localStorage.removeItem('opticore_role');
    localStorage.removeItem('opticore_user');

    // Set new data
    localStorage.setItem('opticore_token', token);
    localStorage.setItem('opticore_role', 'college');
    localStorage.setItem('opticore_user', JSON.stringify(collegeData));
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

    setUser(null);
    setCollege(collegeData);
    setRole('college');
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('opticore_token');
    localStorage.removeItem('opticore_role');
    localStorage.removeItem('opticore_user');
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    setCollege(null);
    setRole(null);
  }, []);

  const isAuthenticated = !!role;
  const isStudent       = role === 'student';
  const isCollege       = role === 'college';
  const isAdmin         = role === 'admin';
  const currentEntity   = isCollege ? college : user;

  return (
    <AuthContext.Provider value={{
      user, college, role, loading,
      isAuthenticated, isStudent, isCollege, isAdmin, currentEntity,
      loginStudent, loginCollege, logout,
      setUser, setCollege,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
