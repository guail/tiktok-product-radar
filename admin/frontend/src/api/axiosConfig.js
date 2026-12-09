// src/api/axiosConfig.js

import axios from 'axios';

// 使用 Vite 提供的环境变量来获取后端的 URL
// 这会读取你在 .env 文件里设置的值
const baseURL = import.meta.env.VITE_API_BASE_URL;

const apiClient = axios.create({
  baseURL: baseURL, // <-- 使用动态获取的 URL
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;