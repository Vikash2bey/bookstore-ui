import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bookApi } from '../api/services';
import { AuthProvider } from '../context/AuthContext';
import BooksPage from '../pages/BooksPage';

vi.mock('../api/services', () => ({ bookApi: { getAll: vi.fn() } }));

beforeEach(() => vi.resetAllMocks());

function renderBooks() {
    return render(
        <MemoryRouter><AuthProvider><BooksPage addItem={vi.fn()} /></AuthProvider></MemoryRouter>,
    );
}

describe('book listing states', () => {
    it('shows loading until the request resolves, then the empty state', async () => {
        let resolve;
        bookApi.getAll.mockReturnValue(new Promise((done) => { resolve = done; }));
        renderBooks();
        expect(screen.getByRole('status')).toHaveTextContent('Loading books...');
        resolve([]);
        expect(await screen.findByText('No books are available right now.')).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('shows the request error instead of the empty state', async () => {
        bookApi.getAll.mockRejectedValue(new Error('Catalog unavailable'));
        renderBooks();
        expect(await screen.findByRole('alert')).toHaveTextContent('Catalog unavailable');
        expect(screen.queryByText('No books are available right now.')).not.toBeInTheDocument();
    });
});
