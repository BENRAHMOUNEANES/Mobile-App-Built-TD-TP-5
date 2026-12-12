import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FALLBACK_IMAGE } from '../constants/theme';

const API_OVERRIDE_KEY = 'dztech_api_url_override';
export const TOKEN_STORAGE_KEY = 'dztech_jwt_token';

const HOSTED_API_URL = 'https://tp-3-build-an-e-commerce-backend.onrender.com';

/**
 * Resolve default API base URL:
 * 1. EXPO_PUBLIC_API_URL from .env (hosted Render URL or local LAN IP)
 * 2. Live hosted Render backend fallback so the app works out of the box
 */
export const getDefaultApiUrl = () => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && envUrl.trim()) {
    return envUrl.trim().replace(/\/+$/, '');
  }
  return HOSTED_API_URL;
};

let currentBaseUrl = getDefaultApiUrl();

const apiClient = axios.create({
  baseURL: currentBaseUrl,
  timeout: 45000, // Allow time for Render free-tier cold start wake-up
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getApiBaseUrl = () => currentBaseUrl;

export const setApiBaseUrl = async (newUrl) => {
  const cleaned = (newUrl || '').trim().replace(/\/+$/, '');
  if (!cleaned) {
    currentBaseUrl = getDefaultApiUrl();
    apiClient.defaults.baseURL = currentBaseUrl;
    await AsyncStorage.removeItem(API_OVERRIDE_KEY);
    return currentBaseUrl;
  }
  currentBaseUrl = cleaned;
  apiClient.defaults.baseURL = currentBaseUrl;
  await AsyncStorage.setItem(API_OVERRIDE_KEY, currentBaseUrl);
  return currentBaseUrl;
};

export const initApiConfig = async () => {
  try {
    const saved = await AsyncStorage.getItem(API_OVERRIDE_KEY);
    if (saved && saved.trim()) {
      currentBaseUrl = saved.trim().replace(/\/+$/, '');
      apiClient.defaults.baseURL = currentBaseUrl;
    }
  } catch {
    // Ignore storage read error and use default URL
  }
  return currentBaseUrl;
};

// Request interceptor: automatically attach JWT Bearer token if present
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: extract clean human-readable messages from API/network errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'Une erreur réseau est survenue. Vérifiez votre connexion au serveur.';

    if (error.response) {
      const data = error.response.data || {};
      if (Array.isArray(data.errors) && data.errors.length > 0) {
        message = data.errors.map((e) => e.message).join('\n');
      } else if (data.message) {
        message = data.message;
      } else {
        message = `Erreur serveur (HTTP ${error.response.status})`;
      }
    } else if (error.code === 'ECONNABORTED') {
      message = 'Le serveur met trop de temps à répondre (délai dépassé).';
    } else if (error.request) {
      message = `Impossible de joindre le serveur (${currentBaseUrl}).`;
    }

    const formattedError = new Error(message);
    formattedError.status = error.response?.status || 0;
    formattedError.raw = error;
    return Promise.reject(formattedError);
  }
);

export const normalizeProduct = (p) => ({
  ...p,
  id: p.id || p._id,
  image: p.image || p.imageUrl || FALLBACK_IMAGE,
  rating: typeof p.rating === 'number' ? p.rating : 5.0,
  reviews: typeof p.reviews === 'number' ? p.reviews : 0,
  stock: typeof p.stock === 'number' ? p.stock : 0,
});

// ==================== Health Endpoint ====================
export const checkHealth = async () => {
  const res = await apiClient.get('/api/health');
  return res.data;
};

// ==================== Product Endpoints ====================
export const fetchProducts = async ({ category, search } = {}) => {
  const params = {};
  if (category && category !== 'All') params.category = category;
  if (search && search.trim()) params.search = search.trim();

  const res = await apiClient.get('/api/products', { params });
  const list = Array.isArray(res.data?.data) ? res.data.data : [];
  return list.map(normalizeProduct);
};

export const fetchProductById = async (id) => {
  const res = await apiClient.get(`/api/products/${id}`);
  return normalizeProduct(res.data?.data);
};

export const createProduct = async (productData) => {
  const res = await apiClient.post('/api/products', productData);
  return normalizeProduct(res.data?.data);
};

export const updateProduct = async (id, productData) => {
  const res = await apiClient.put(`/api/products/${id}`, productData);
  return normalizeProduct(res.data?.data);
};

export const deleteProduct = async (id) => {
  const res = await apiClient.delete(`/api/products/${id}`);
  return res.data;
};

// ==================== Auth Endpoints ====================
export const loginApi = async (email, password) => {
  const res = await apiClient.post('/api/auth/login', { email, password });
  return res.data?.data; // { token, user }
};

export const registerApi = async (name, email, password) => {
  const res = await apiClient.post('/api/auth/register', { name, email, password });
  return res.data?.data; // { user }
};

export const fetchMeApi = async () => {
  const res = await apiClient.get('/api/auth/me');
  return res.data?.data?.user;
};

export default apiClient;
