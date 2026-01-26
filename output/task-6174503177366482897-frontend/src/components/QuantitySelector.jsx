// src/components/QuantitySelector.jsx
import React from 'react';

const QuantitySelector = ({ quantity, onIncrease, onDecrease, className = '' }) => {
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <button
        onClick={onDecrease}
        className="px-3 py-1 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-75 transition-colors duration-200"
        aria-label="Decrease quantity"
      >
        -
      </button>
      <span className="font-semibold text-lg w-8 text-center">{quantity}</span>
      <button
        onClick={onIncrease}
        className="px-3 py-1 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-75 transition-colors duration-200"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
};

export default QuantitySelector;
