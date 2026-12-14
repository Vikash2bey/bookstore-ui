import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import apiClient from '../api/httpClient';
import { AuthProvider } from '../context/AuthContext';
import BooksPage from '../pages/BooksPage';

beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(apiClient, 'get');
});

function renderBooks() {
    return render(
        <MemoryRouter><AuthProvider><BooksPage addItem={vi.fn()} /></AuthProvider></MemoryRouter>,
    );
}

describe('book listing states', () => {
    it('shows loading until the request resolves, then the empty state', async () => {
        let resolve;
        apiClient.get.mockReturnValue(new Promise((done) => { resolve = done; }));
        renderBooks();
        expect(screen.getByRole('status')).toHaveTextContent('Loading books...');
        resolve({ data: { success: true, data: [] } });
        expect(await screen.findByText('No books are available right now.')).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('shows the request error instead of the empty state', async () => {
        apiClient.get.mockRejectedValue(new Error('Catalog unavailable'));
        renderBooks();
        expect(await screen.findByRole('alert')).toHaveTextContent('Catalog unavailable');
        expect(screen.queryByText('No books are available right now.')).not.toBeInTheDocument();
    });

    it('renders books from the response envelope', async () => {
        apiClient.get.mockResolvedValue({
            data: {
                success: true,
                message: 'Books retrieved successfully',
                data: [{ id: 2, title: 'Clean Code', author: 'Robert C. Martin', price: 34.50, stock: 8, active: true }],
                timestamp: '2026-12-14T14:20:45.3175787',
            },
        });
        renderBooks();
        expect(await screen.findByText('Clean Code')).toBeInTheDocument();
        expect(screen.getByText('by Robert C. Martin')).toBeInTheDocument();
        expect(screen.getByText('8 in stock')).toBeInTheDocument();
    });

    it('continues to render a legacy array response', async () => {
        apiClient.get.mockResolvedValue({
            data: [{ id: 1, title: 'The Pragmatic Programmer', author: 'Andrew Hunt', price: 29.99, stock: 10 }],
        });
        renderBooks();
        expect(await screen.findByText('The Pragmatic Programmer')).toBeInTheDocument();
    });

    it('shows an error when the response reports failure', async () => {
        apiClient.get.mockResolvedValue({ data: { success: false, message: 'Catalog unavailable', data: [] } });
        renderBooks();
        expect(await screen.findByRole('alert')).toHaveTextContent('Catalog unavailable');
        expect(screen.queryByText('No books are available right now.')).not.toBeInTheDocument();
    });

    it('shows an error for an invalid books response', async () => {
        apiClient.get.mockResolvedValue({ data: { success: true, data: null } });
        renderBooks();
        expect(await screen.findByRole('alert')).toHaveTextContent('Invalid books response.');
        expect(screen.queryByText('No books are available right now.')).not.toBeInTheDocument();
    });
});
