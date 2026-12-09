// src/api.js

export const BACKEND_URL = 'http://127.0.0.1:8000'; // 【新增】定义后端地址常量

console.log('[Debug] api.js has been loaded. Attempting to import apiClient...');
import apiClient from './api/axiosConfig';

export const loginUser = (username, password) => {
  const params = new URLSearchParams();
  params.append('username', username);
  params.append('password', password);
  return apiClient.post('/api/token', params);
};

export const registerUser = (userData) => {
    return apiClient.post('/api/users/', userData);
};

export const getProducts = (params) => {
  return apiClient.get('/api/products', { params });
};

export const addProduct = (productData) => {
  return apiClient.post('/api/products', productData);
};

export const updateProductByPid = (pid, productData) => {
  return apiClient.put(`/api/products/pid/${pid}`, productData);
};

export const deleteProduct = (productId) => {
  return apiClient.delete(`/api/products/${productId}`);
};

export const refreshImages = () => {
  return apiClient.post('/api/products/refresh-images');
};

export const batchUpdateSamples = () => {
  return apiClient.post('/api/products/batch-update-samples');
};

export const getUniqueShops = () => {
  return apiClient.get('/api/shops');
};

export const scrapeProduct = (pid) =>
  apiClient.get(`/api/products/scrape/${pid}`);


export const uploadProductsFile = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return apiClient.post('/api/products/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const getSamples = (params) => {
  return apiClient.get('/api/samples', { params });
};

export const uploadSamplesFile = (file, addToPool) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('add_to_pool', addToPool);
    return apiClient.post('/api/samples/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};


// Custom Pages API
export const getCustomPages = () => {
  return apiClient.get('/api/custom-pages');
};

export const createCustomPage = (pageData) => {
  return apiClient.post('/api/custom-pages', pageData);
};

export const deleteCustomPage = (pageId) => {
  return apiClient.delete(`/api/custom-pages/${pageId}`);
};