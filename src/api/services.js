import apiClient from './httpClient';

export const bookApi = {
    getAll: ({ signal } = {}) =>
        apiClient.get('/books', { signal }).then((response) => response.data),
};

export const authApi = {
    login: (credentials) => apiClient.post('/auth/login', credentials).then((response) => response.data),
    register: (payload) => apiClient.post('/auth/register', payload).then((response) => response.data),
};

export const cartApi = {
    get: ({ signal } = {}) => apiClient.get('/cart', { signal }).then((response) => response.data),

    addItem: (bookId, quantity) =>
        apiClient.post('/cart/items', { bookId, quantity }).then((response) => response.data),

    updateItem: (bookId, quantity) =>
        apiClient.put(`/cart/items/${bookId}`, { quantity }).then((response) => response.data),

    removeItem: (bookId) => apiClient.delete(`/cart/items/${bookId}`).then((response) => response.data),
};

export const orderApi = {
    checkout: (idempotencyKey) =>
        apiClient
            .post('/orders/checkout', null, { headers: { 'Idempotency-Key': idempotencyKey } })
            .then((response) => response.data),
};

export const paymentApi = {
    pay: (orderId) =>
        apiClient
            .post(`/orders/${orderId}/pay`, null, { params: { paymentMethod: 'CARD' } })
            .then((response) => response.data),
};