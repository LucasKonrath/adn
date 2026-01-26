// src/store/cartStore.js
import { create } from 'zustand';

export const useCartStore = create((set) => ({
  cartItems: [],

  // Adds an item to the cart or increases its quantity if it already exists
  addToCart: (product, quantity = 1) =>
    set((state) => {
      const existingItemIndex = state.cartItems.findIndex(
        (item) => item.id === product.id
      );

      if (existingItemIndex > -1) {
        // Item exists, update quantity
        const updatedCartItems = state.cartItems.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
        return { cartItems: updatedCartItems };
      } else {
        // Item does not exist, add new item
        return { cartItems: [...state.cartItems, { ...product, quantity }] };
      }
    }),

  // Removes an item completely from the cart
  removeFromCart: (productId) =>
    set((state) => ({
      cartItems: state.cartItems.filter((item) => item.id !== productId),
    })),

  // Updates the quantity of a specific item
  updateQuantity: (productId, newQuantity) =>
    set((state) => {
      if (newQuantity <= 0) {
        return {
          cartItems: state.cartItems.filter((item) => item.id !== productId),
        };
      }
      return {
        cartItems: state.cartItems.map((item) =>
          item.id === productId ? { ...item, quantity: newQuantity } : item
        ),
      };
    }),

  // Clears all items from the cart
  clearCart: () => set({ cartItems: [] }),

  // Calculates the total number of items in the cart
  getTotalItems: () =>
    useCartStore.getState().cartItems.reduce((total, item) => total + item.quantity, 0),

  // Calculates the total price of all items in the cart
  getTotalPrice: () =>
    useCartStore.getState().cartItems.reduce((total, item) => total + item.price * item.quantity, 0),
}));
