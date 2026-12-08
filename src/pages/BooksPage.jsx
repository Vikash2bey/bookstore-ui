import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookApi } from '../api/services';
import BookCard from '../components/BookCard';
import { EmptyState, LoadingState } from '../components/PageState';
import { useAuth } from '../context/AuthContext';

export default function BooksPage({ addItem, cartError }) {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notice, setNotice] = useState(null);
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const controller = new AbortController();

        bookApi.getAll({ signal: controller.signal })
            .then((data) => setBooks(data))
            .catch((err) => {
                if (!controller.signal.aborted) {
                    setError(err.message);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, []);

    useEffect(() => {
        if (!notice) return undefined;

        const timeoutId = window.setTimeout(() => setNotice(null), 2000);
        return () => window.clearTimeout(timeoutId);
    }, [notice]);

    const handleAdd = async (bookId, quantity) => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        setError(null);
        try {
            await addItem(bookId, quantity);
            setNotice('Added to cart.');
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) {
        return <LoadingState>Loading books...</LoadingState>;
    }

    return (
        <section>
            <h1>Browse Books</h1>
            {error && <div className="alert alert--error" role="alert">{error}</div>}
            {cartError && <div className="alert alert--error" role="alert">{cartError}</div>}
            {notice && <div className="alert alert--success" role="status">{notice}</div>}
            <div className="grid">
                {books.map((book) => (
                    <BookCard key={book.id} book={book} onAdd={handleAdd} />
                ))}
            </div>
            {books.length === 0 && !error && <EmptyState>No books are available right now.</EmptyState>}
        </section>
    );
}