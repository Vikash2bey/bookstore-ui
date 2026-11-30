import { useEffect, useState } from 'react';
import { cartApi } from '../api/services';
import { useAuth } from '../context/AuthContext';

const emptyCart = { items: [], totalAmount: 0 };

export default function useCartState() {
    const { isAuthenticated } = useAuth();
    const [cart, setCart] = useState(emptyCart);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!isAuthenticated) {
            return undefined;
        }

        const controller = new AbortController();

        Promise.resolve()
            .then(() => {
                if (controller.signal.aborted) {
                    return undefined;
                }
                setLoading(true);
                setError(null);
                return cartApi.get({ signal: controller.signal });
            })
            .then((nextCart) => {
                if (nextCart && !controller.signal.aborted) {
                    setCart(nextCart);
                }
            })
            .catch((requestError) => {
                if (!controller.signal.aborted) {
                    setError(requestError.message);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [isAuthenticated]);

    const updateCart = async (operation) => {
        setError(null);
        try {
            const nextCart = await operation();
            setCart(nextCart);
            return nextCart;
        } catch (requestError) {
            setError(requestError.message);
            throw requestError;
        }
    };

    const addItem = (bookId, quantity) =>
        updateCart(() => cartApi.addItem(bookId, quantity));
    const updateItem = (bookId, quantity) =>
        updateCart(() => cartApi.updateItem(bookId, quantity));
    const removeItem = (bookId) =>
        updateCart(() => cartApi.removeItem(bookId));
    const resetCart = () => {
        setCart(emptyCart);
        setLoading(false);
        setError(null);
    };
    const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

    return {
        cart,
        loading,
        error,
        itemCount,
        addItem,
        updateItem,
        removeItem,
        resetCart,
    };
}
