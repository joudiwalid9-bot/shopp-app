import client from './client';

const data = (r) => r.data;

export const authApi = {
  register: (body) => client.post('/auth/register', body).then(data),
  login: (body) => client.post('/auth/login', body).then(data),
  me: () => client.get('/auth/me').then(data),
};

export const productApi = {
  list: (params) => client.get('/products', { params }).then(data),
  get: (id) => client.get(`/products/${id}`).then(data),
  create: (formData) => client.post('/products', formData).then(data),
  update: (id, formData) => client.put(`/products/${id}`, formData).then(data),
  remove: (id) => client.delete(`/products/${id}`).then(data),
  rate: (id, stars) => client.post(`/products/${id}/ratings`, { stars }).then(data),
  comments: (id, page) => client.get(`/products/${id}/comments`, { params: { page } }).then(data),
  addComment: (id, text) => client.post(`/products/${id}/comments`, { text }).then(data),
};

export const categoryApi = {
  list: () => client.get('/categories').then(data),
  create: (name) => client.post('/categories', { name }).then(data),
  update: (id, name) => client.put(`/categories/${id}`, { name }).then(data),
  remove: (id) => client.delete(`/categories/${id}`).then(data),
};

export const subCategoryApi = {
  list: () => client.get('/subcategories').then(data),
  create: (name, category) => client.post('/subcategories', { name, category }).then(data),
  update: (id, body) => client.put(`/subcategories/${id}`, body).then(data),
  remove: (id) => client.delete(`/subcategories/${id}`).then(data),
};

export const cartApi = {
  get: () => client.get('/cart').then(data),
  add: (body) => client.post('/cart', body).then(data),
  setItem: (itemId, quantity) => client.patch(`/cart/${itemId}`, { quantity }).then(data),
  removeItem: (itemId) => client.delete(`/cart/${itemId}`).then(data),
  clear: () => client.delete('/cart').then(data),
};

export const wishlistApi = {
  get: () => client.get('/wishlist').then(data),
  add: (product) => client.post('/wishlist', { product }).then(data),
  remove: (productId) => client.delete(`/wishlist/${productId}`).then(data),
};

export const orderApi = {
  place: (address) => client.post('/orders', { address }).then(data),
  mine: (page) => client.get('/orders/mine', { params: { page } }).then(data),
  all: (page) => client.get('/orders/admin', { params: { page } }).then(data),
  get: (id) => client.get(`/orders/${id}`).then(data),
  invoice: (id) => client.get(`/orders/${id}/invoice`, { responseType: 'blob' }).then(data),
  updateStatus: (id, status) => client.patch(`/orders/${id}/status`, { status }).then(data),
  cancel: (id) => client.patch(`/orders/${id}/cancel`).then(data),
};

export const dashboardApi = {
  get: () => client.get('/admin/dashboard').then(data),
};
