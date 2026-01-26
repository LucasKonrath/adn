import React from 'react';
import { useCart } from '../context/CartContext';

const CartItem = ({ item }) => {
  const { updateItemQuantity, removeItem } = useCart();

  const handleQuantityChange = (e) => {
    const newQuantity = parseInt(e.target.value, 10);
    if (!isNaN(newQuantity) && newQuantity >= 0) {
      updateItemQuantity(item.product._id, newQuantity);
    }
  };

  const handleIncrement = () => {
    updateItemQuantity(item.product._id, item.quantity + 1);
  };

  const handleDecrement = () => {
    if (item.quantity > 1) {
      updateItemQuantity(item.product._id, item.quantity - 1);
    } else {
      removeItem(item.product._id); // Remove if quantity becomes 0
    }
  };

  const handleRemove = () => {
    removeItem(item.product._id);
  };

  return (
    <div className="cart-item">
      <img src={item.product.imageUrl} alt={item.product.name} />
      <div className="cart-item-details">
        <h4>{item.product.name}</h4>
        <p>${item.product.price.toFixed(2)} x {item.quantity}</p>
      </div>
      <div className="cart-item-actions">
        <button className="quantity-btn" onClick={handleDecrement}>-</button>
        <input
          type="number"
          value={item.quantity}
          onChange={handleQuantityChange}
          min="0"
        />
        <button className="quantity-btn" onClick={handleIncrement}>+</button>
        <button className="remove-btn" onClick={handleRemove}>Remove</button>
      </div>
    </div>
  );
};

export default CartItem;
