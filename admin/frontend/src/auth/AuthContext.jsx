// src/auth/AuthContext.jsx
import React, { createContext, useState, useContext } from 'react';
import { loginUser } from '../api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));

  const login = async (username, password) => {
    const response = await loginUser(username, password);
    
    const { access_token } = response.data;
    const userData = JSON.parse(atob(access_token.split('.')[1]));
    const userInfo = { username: userData.sub, role: userData.role };

    setToken(access_token);
    setUser(userInfo);
    
    localStorage.setItem('token', access_token);
    localStorage.setItem('user', JSON.stringify(userInfo));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // vvv 关键修正：确保 value 对象中包含了 token vvv
  const value = {
    token,
    user,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};