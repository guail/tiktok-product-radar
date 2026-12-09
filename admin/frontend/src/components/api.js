// src/api.js 或 src/components/api.js

// [!!] 请务必确认此导入路径相对于您 api.js 文件的位置是正确的
import apiClient from '../api/axiosConfig.js';

// [核心修改] 登录函数现在也使用 apiClient，不再写死 http 地址
export const loginUser = (username, password) => {
  const params = new URLSearchParams();
  params.append('username', username);
  params.append('password', password);
  // 请求相对路径 /token，它会自动变成 https://tiktok.app.xdo.icu/token
  return apiClient.post('/token', params);
};

// --- 商品池相关 ---
export const getProducts = (params = {}) =>
  apiClient.get('/api/products', { params });

export const addProduct = (payload) =>
  apiClient.post('/api/products', payload);

export const updateProductByPid = (pid, payload) =>
  apiClient.put(`/api/products/pid/${pid}`, payload);

export const deleteProduct = (productId) =>
  apiClient.delete(`/api/products/${productId}`);

export const getShops = () =>
  apiClient.get('/api/shops');

export const refreshImages = () => apiClient.post('/api/products/refresh-images');

export const batchUpdateSamples = () =>
  apiClient.post('/api/products/batch-update-samples');

// --- 样品库相关 ---
export const getSamples = (params = {}) =>
  apiClient.get('/api/samples', { params });

// --- 网页抓取 ---
export const scrapeProduct = (pid) =>
  apiClient.get(`/api/scrape-product/${pid}`);

// --- 用户管理 ---
export const registerUser = (payload) =>
  apiClient.post('/api/users/register', payload);

// --- 动态侧边栏页面管理 ---
export const getCustomPages = () =>
  apiClient.get('/api/custom-pages');

export const createCustomPage = (payload) =>
  apiClient.post('/api/custom-pages', payload);

export const deleteCustomPage = (pageId) =>
  apiClient.delete(`/api/custom-pages/${pageId}`);

// --- 文件上传相关 ---
export const uploadProductsFile = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return apiClient.post('/api/products/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const uploadSamplesFile = (file, addToPool) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('add_to_pool', addToPool);
  return apiClient.post('/api/samples/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};