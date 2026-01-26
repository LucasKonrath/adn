import React from 'react';
import { useCart } from '../context/CartContext';
import CartItem from './CartItem';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
  const { cart, loading, error, cartTotal, checkout } = useCart();
  const navigate = useNavigate();

  const handleCheckout = async () => {
    const success = await checkout();
    if (success) {
      // Optionally navigate to a confirmation page or clear cart
      navigate('/'); // Go back to product list after checkout
    }
  };

  if (loading) return <p>Loading cart...</p>;
  if (error) return <p>Error loading cart: {error.message}</p>;

  return (
    <div className="cart-container">
      <h1>Your Shopping Cart</h1>
      {cart && cart.items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <div>
            {cart && cart.items.map((item) => (
              <CartItem key={item.product._id} item={item} />
            ))}
          </div>
          <div className="cart-total">
            Total: ${cartTotal.toFixed(2)}
          </div>
          <button className="checkout-button" onClick={handleCheckout}>
            Proceed to Checkout
          </button>
        </>
      )}
    </div>
  );
};

export default Cart;
