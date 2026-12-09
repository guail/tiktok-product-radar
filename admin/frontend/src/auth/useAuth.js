// src/auth/useAuth.js
import { useContext } from 'react';
import { AuthContext } from './AuthContext';

// 创建一个自定义 Hook，方便其他组件使用 context
export const useAuth = () => {
  return useContext(AuthContext);
};