// src/pages/CartPage.jsx
import React from 'react';
import { useCartStore } from '../store/cartStore';
import { formatCurrency } from '../utils/formatCurrency';
import CartItem from '../components/CartItem';
import { Link } from 'react-router-dom';

const CartPage = () => {
  const cartItems = useCartStore((state) => state.cartItems);
  const totalItems = useCartStore((state) => state.getTotalItems());
  const totalPrice = useCartStore((state) => state.getTotalPrice());
  const clearCart = useCartStore((state) => state.clearCart);

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty. Add some items before checking out!');
      return;
    }
    alert(`Proceeding to checkout with ${formatCurrency(totalPrice)} for ${totalItems} items. (This is a demo checkout)`);
    clearCart(); // Clear cart after "checkout"
  };

  return (
    <div className="container mx-auto p-6 my-8">
      <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">
        Your Shopping Cart
      </h1>

      {cartItems.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <p className="text-2xl text-gray-700 mb-4">Your cart is empty.</p>
          <Link
            to="/"
            className="inline-block px-6 py-3 bg-purple-600 text-white text-lg font-semibold rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-colors duration-300"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {cartItems.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}
          </div>

          <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md h-fit sticky top-24">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 border-b pb-3">Order Summary</h2>
            <div className="flex justify-between items-center text-lg text-gray-700 mb-2">
              <span>Total Items:</span>
              <span className="font-semibold">{totalItems}</span>
            </div>
            <div className="flex justify-between items-center text-lg text-gray-700 mb-4 border-b pb-4">
              <span>Subtotal:</span>
              <span className="font-semibold">{formatCurrency(totalPrice)}</span>
            </div>
            <div className="flex justify-between items-center text-3xl font-bold text-purple-700 mb-6">
              <span>Order Total:</span>
              <span>{formatCurrency(totalPrice)}</span>
            </div>
            <button
              onClick={handleCheckout}
              className="w-full px-6 py-3 bg-green-600 text-white text-xl font-semibold rounded-lg hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-300 transition-colors duration-300 mb-4"
            >
              Proceed to Checkout
            </button>
            <button
              onClick={clearCart}
              className="w-full px-6 py-3 bg-red-500 text-white text-lg font-semibold rounded-lg hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-300 transition-colors duration-300"
            >
              Clear Cart
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
