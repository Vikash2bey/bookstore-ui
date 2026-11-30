import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderApi } from '../api/services';
import { formatCurrency } from '../utils/format';

export default function CartPage({
    cart,
    loading,
    cartError,
    updateItem,
    removeItem,
    resetCart,
}) {
    const [error, setError] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [updatingCart, setUpdatingCart] = useState(false);
    const submitting = useRef(false);
    const updating = useRef(false);
    const idempotencyKey = useRef(null);
    const navigate = useNavigate();

    const handleCartUpdate = async (action) => {
        if (updating.current || submitting.current) return;

        updating.current = true;
        setUpdatingCart(true);
        setError(null);
        try {
            await action();
        } catch (err) {
            setError(err.message);
        } finally {
            updating.current = false;
            setUpdatingCart(false);
        }
    };

    const handleQuantityChange = (bookId, quantity) => {
        if (quantity < 1) return;
        return handleCartUpdate(() => updateItem(bookId, quantity));
    };

    const handleRemoveItem = (bookId) => handleCartUpdate(() => removeItem(bookId));

    const handleCheckout = async () => {
        if (submitting.current || updating.current || cart.items.length === 0) return;

        submitting.current = true;
        setProcessing(true);
        setError(null);
        try {
            idempotencyKey.current ??= crypto.randomUUID();
            const order = await orderApi.checkout(idempotencyKey.current);
            resetCart();
            navigate('/payment', { state: { order } });
        } catch (err) {
            setError(err.message);
        } finally {
            submitting.current = false;
            setProcessing(false);
        }
    };

    const displayedError = error || cartError;

    if (cart.items.length === 0) {
        return (
            <section>
                <h1>Your Cart</h1>
                {displayedError && <div className="alert alert--error" role="alert">{displayedError}</div>}
                {loading
                    ? <p className="state" role="status">Loading your cart...</p>
                    : !displayedError && <p className="state">Your cart is empty.</p>}
            </section>
        );
    }

    return (
        <section>
            <h1>Your Cart</h1>
            {displayedError && <div className="alert alert--error" role="alert">{displayedError}</div>}
            <table className="cart-table">
                <thead>
                    <tr>
                        <th>Book</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Line total</th>
                        <th aria-label="Actions" />
                    </tr>
                </thead>
                <tbody>
                    {cart.items.map((item) => (
                        <tr key={item.bookId}>
                            <td>
                                <strong>{item.title}</strong>
                                <div className="muted">by {item.author}</div>
                            </td>
                            <td>{formatCurrency(item.unitPrice)}</td>
                            <td>
                                <div className="qty">
                                    <button
                                        type="button"
                                        className="btn btn--plusminus"
                                        onClick={() => handleQuantityChange(item.bookId, item.quantity - 1)}
                                        disabled={item.quantity <= 1 || updatingCart || processing}
                                        aria-label={`Decrease quantity of ${item.title}`}
                                    >
                                        -
                                    </button>
                                    <span>{item.quantity}</span>
                                    <button
                                        type="button"
                                        className="btn btn--plusminus"
                                        onClick={() => handleQuantityChange(item.bookId, item.quantity + 1)}
                                        disabled={updatingCart || processing}
                                        aria-label={`Increase quantity of ${item.title}`}
                                    >
                                        +
                                    </button>
                                </div>
                            </td>
                            <td>{formatCurrency(item.lineTotal)}</td>
                            <td>
                                <button
                                    type="button"
                                    className="btn btn--danger"
                                    onClick={() => handleRemoveItem(item.bookId)}
                                    disabled={updatingCart || processing}
                                    aria-label={`Remove ${item.title} from cart`}
                                >
                                    Remove
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="cart-summary">
                <span>Subtotal</span>
                <strong>{formatCurrency(cart.totalAmount)}</strong>
            </div>

            <button
                type="button"
                className="btn btn--primary btn--lg"
                onClick={handleCheckout}
                disabled={processing || updatingCart}
            >
                {processing ? 'Checking out...' : 'Checkout'}
            </button>
        </section>
    );
}
