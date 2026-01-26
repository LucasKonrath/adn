// src/components/CartItem.jsx
import React from 'react';
import { useCartStore } from '../store/cartStore';
import { formatCurrency } from '../utils/formatCurrency';
import QuantitySelector from './QuantitySelector';
import { Link } from 'react-router-dom';

const CartItem = ({ item }) => {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);

  const handleIncrease = () => {
    updateQuantity(item.id, item.quantity + 1);
  };

  const handleDecrease = () => {
    updateQuantity(item.id, item.quantity - 1);
  };

  const handleRemove = () => {
    removeFromCart(item.id);
  };

  return (
    <div className="flex items-center bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 mb-4">
      <Link to={`/products/${item.id}`} className="flex-shrink-0 w-24 h-24 mr-4">
        <img
          src={item.imageUrl}
          alt={item.name}
          className="w-full h-full object-cover rounded-md"
        />
      </Link>

      <div className="flex-grow">
        <Link to={`/products/${item.id}`} className="text-lg font-semibold text-gray-800 hover:text-purple-700 transition-colors duration-200">
          {item.name}
        </Link>
        <p className="text-gray-600 text-sm">{formatCurrency(item.price)} each</p>
        <div className="flex items-center mt-2 space-x-4">
          <QuantitySelector
            quantity={item.quantity}
            onIncrease={handleIncrease}
            onDecrease={handleDecrease}
          />
          <button
            onClick={handleRemove}
            className="text-red-600 hover:text-red-800 text-sm font-medium transition-colors duration-200"
            aria-label={`Remove ${item.name} from cart`}
          >
            Remove
          </button>
        </div>
      </div>

      <div className="text-right ml-4">
        <span className="text-xl font-bold text-purple-700">
          {formatCurrency(item.price * item.quantity)}
        </span>
      </div>
    </div>
  );
};

export default CartItem;
