import apiClient from './httpClient';

function getResponseData(response) {
    const result = response.data;
    if (result && typeof result.success === 'boolean') {
        if (!result.success) {
            throw new Error(result.message || 'The request failed.');
        }
        if (!Object.hasOwn(result, 'data')) {
            throw new Error('Invalid API response.');
        }
        return result.data;
    }
    return result;
}

export const bookApi = {
    getAll: ({ signal } = {}) =>
        apiClient.get('/books', { signal }).then((response) => {
            const books = getResponseData(response);
            if (!Array.isArray(books)) {
                throw new Error('Invalid books response.');
            }
            return books;
        }),
};

export const authApi = {
    login: (credentials) => apiClient.post('/auth/login', credentials).then(getResponseData),
    register: (payload) => apiClient.post('/auth/register', payload).then(getResponseData),
};

export const cartApi = {
    get: ({ signal } = {}) => apiClient.get('/cart', { signal }).then(getResponseData),

    addItem: (bookId, quantity) =>
        apiClient.post('/cart/items', { bookId, quantity }).then(getResponseData),

    updateItem: (bookId, quantity) =>
        apiClient.put(`/cart/items/${bookId}`, { quantity }).then(getResponseData),

    removeItem: (bookId) => apiClient.delete(`/cart/items/${bookId}`).then(getResponseData),
};

export const orderApi = {
    checkout: (idempotencyKey) =>
        apiClient
            .post('/orders/checkout', null, { headers: { 'Idempotency-Key': idempotencyKey } })
            .then(getResponseData),
};

export const paymentApi = {
    pay: (orderId) =>
        apiClient
            .post(`/orders/${orderId}/pay`, null, { params: { paymentMethod: 'CARD' } })
            .then(getResponseData),
};