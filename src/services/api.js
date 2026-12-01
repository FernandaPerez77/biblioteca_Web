import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://proyecto-idgs9-v1.onrender.com',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const appToken = import.meta.env.VITE_API_APP_TOKEN;
    if (appToken) {
      config.headers['x-api-token'] = appToken;
    }

    const userToken = localStorage.getItem('userToken');
    if (userToken) {
      config.headers.Authorization = `Bearer ${userToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';

    // 401: Limpiar sesión y redirigir a Login (excepto si falló el mismo Login)
    if (status === 401 && !url.includes('/auth/login')) {
      localStorage.removeItem('userToken');
      localStorage.removeItem('userData');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      return Promise.reject(new Error('Sesión expirada. Inicia sesión nuevamente.'));
    }

    // 403: Acceso restringido por rol
    if (status === 403) {
      alert('Acceso restringido: no tienes permisos para realizar esta acción.');
      return Promise.reject(new Error('Acceso restringido (403).'));
    }

    const data = error.response?.data || {};
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      const detalle = data.errors.map((e) => `${e.campo}: ${e.mensaje}`).join('\n');
      return Promise.reject(new Error(detalle));
    }

    const mensaje = data.message || data.error || `Error HTTP ${status || 'de red'}`;
    return Promise.reject(new Error(mensaje));
  }
);

// --- Servicios de Usuarios (Solo ADMIN) ---

export const getUsers = (filters = {}) => {
  const params = {};
  if (filters.search) params.search = filters.search;
  if (filters.rol) params.rol = filters.rol;
  if (filters.activo !== '' && filters.activo !== undefined) {
    params.activo = filters.activo;
  }
  return api.get('/api/users', { params });
};

export const updateUserRole = (id, rol) => {
  return api.patch(`/api/users/${id}/role`, { rol });
};

export const updateUserStatus = (id, activo) => {
  return api.patch(`/api/users/${id}/status`, { activo });
};