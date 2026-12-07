const API_URL = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request(path, options = {}) {
  const token = localStorage.getItem('equiptrack_token');
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (response.status === 401 && path !== '/auth/login') {
    localStorage.removeItem('equiptrack_token');
    localStorage.removeItem('equiptrack_user');
    window.dispatchEvent(new Event('equiptrack:unauthorized'));
  }

  if (!response.ok) {
    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }
    throw new ApiError(data.message || 'The request could not be completed.', response.status, data.fieldErrors);
  }

  if (response.status === 204) return null;
  return response.json();
}

function queryString(params) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, value);
  });
  const encoded = query.toString();
  return encoded ? `?${encoded}` : '';
}

export const api = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  dashboard: () => request('/dashboard'),
  equipment: {
    list: (filters = {}) => request(`/equipment${queryString(filters)}`),
    get: (id) => request(`/equipment/${id}`),
    create: (data) => request('/equipment', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/equipment/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id) => request(`/equipment/${id}`, { method: 'DELETE' }),
    alerts: (days = 30) => request(`/equipment/maintenance-alerts?days=${days}`),
  },
  reservations: {
    list: () => request('/reservations'),
    create: (data) => request('/reservations', { method: 'POST', body: JSON.stringify(data) }),
    cancel: (id) => request(`/reservations/${id}/cancel`, { method: 'POST' }),
  },
  checkouts: {
    list: () => request('/checkouts'),
    create: (data) => request('/checkouts', { method: 'POST', body: JSON.stringify(data) }),
    returnItem: (id, data) => request(`/checkouts/${id}/return`, { method: 'POST', body: JSON.stringify(data) }),
  },
  maintenance: {
    list: (equipmentId) => request(`/maintenance${queryString({ equipmentId })}`),
    create: (data) => request('/maintenance', { method: 'POST', body: JSON.stringify(data) }),
  },
  reports: {
    generate: (type) => request(`/reports${queryString({ type })}`),
  },
  users: {
    list: () => request('/users'),
    create: (data) => request('/users', { method: 'POST', body: JSON.stringify(data) }),
    update: (id, data) => request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  },
};
