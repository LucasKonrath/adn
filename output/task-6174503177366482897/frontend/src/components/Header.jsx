import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Header = () => {
  const { cart } = useCart();
  const totalItems = cart?.items.reduce((acc, item) => acc + item.quantity, 0) || 0;

  return (
    <nav>
      <Link to="/">My E-commerce Shop</Link>
      <div>
        <Link to="/cart">Cart ({totalItems})</Link>
      </div>
    </nav>
  );
};

export default Header;
