import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { fetchCart, addItemToCartAPI, updateCartItemAPI, removeItemFromCartAPI, checkoutCartAPI } from '../api/api';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getCart = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchCart();
      setCart(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getCart();
  }, [getCart]);

  const addItem = async (productId, quantity = 1) => {
    try {
      const updatedCart = await addItemToCartAPI(productId, quantity);
      setCart(updatedCart);
      return true; // Indicate success
    } catch (err) {
      console.error("Failed to add item to cart:", err);
      setError(err);
      return false; // Indicate failure
    }
  };

  const updateItemQuantity = async (productId, quantity) => {
    try {
      const updatedCart = await updateCartItemAPI(productId, quantity);
      setCart(updatedCart);
    } catch (err) {
      console.error("Failed to update item quantity:", err);
      setError(err);
    }
  };

  const removeItem = async (productId) => {
    try {
      const updatedCart = await removeItemFromCartAPI(productId);
      setCart(updatedCart);
    } catch (err) {
      console.error("Failed to remove item from cart:", err);
      setError(err);
    }
  };

  const checkout = async () => {
      try {
          const result = await checkoutCartAPI();
          setCart(result.cart); // Backend clears the cart and returns it
          alert(result.msg);
          return true;
      } catch (err) {
          console.error("Checkout failed:", err);
          setError(err);
          alert("Checkout failed: " + (err.response?.data?.msg || err.message));
          return false;
      }
  };

  const cartTotal = cart?.items.reduce((acc, item) => acc + item.product.price * item.quantity, 0) || 0;

  return (
    <CartContext.Provider value={{ cart, loading, error, addItem, updateItemQuantity, removeItem, checkout, cartTotal, getCart }}>
      {children}
    </CartContext.Provider>
  );
};
