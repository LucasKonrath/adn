// src/pages/ProductDetailPage.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductById } from '../api/products';
import { useCartStore } from '../store/cartStore';
import { formatCurrency } from '../utils/formatCurrency';
import QuantitySelector from '../components/QuantitySelector';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const addToCart = useCartStore((state) => state.addToCart);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await getProductById(id);
        setProduct(data);
      } catch (err) {
        setError('Product not found or an error occurred.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
      alert(`${quantity}x ${product.name} added to cart!`);
      navigate('/cart'); // Optionally navigate to cart after adding
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-160px)]">
        <div className="text-xl text-gray-700">Loading product details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-160px)]">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-160px)]">
        <div className="text-xl text-gray-700">Product not found.</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 my-8 bg-white rounded-lg shadow-lg">
      <div className="flex flex-col md:flex-row gap-8">
        <div className="md:w-1/2">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-auto object-cover rounded-lg shadow-md"
          />
        </div>
        <div className="md:w-1/2 flex flex-col justify-center">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{product.name}</h1>
          <p className="text-gray-700 text-lg mb-6 leading-relaxed">{product.description}</p>
          <p className="text-5xl font-bold text-purple-700 mb-6">
            {formatCurrency(product.price)}
          </p>

          <div className="flex items-center space-x-4 mb-6">
            <span className="text-xl font-semibold text-gray-800">Quantity:</span>
            <QuantitySelector
              quantity={quantity}
              onIncrease={() => setQuantity((prev) => prev + 1)}
              onDecrease={() => setQuantity((prev) => Math.max(1, prev - 1))}
            />
          </div>

          <button
            onClick={handleAddToCart}
            className="w-full md:w-auto px-8 py-4 bg-purple-600 text-white text-xl font-semibold rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-colors duration-300 transform hover:scale-105"
          >
            Add to Cart
          </button>
        </div>
      </div>
      <div className="mt-12 border-t pt-8 border-gray-200">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">More Details</h2>
        <ul className="list-disc list-inside text-gray-700 text-lg space-y-2">
            <li>High-quality materials for durability.</li>
            <li>Advanced features for optimal performance.</li>
            <li>1-year manufacturer warranty included.</li>
            <li>Free shipping on orders over $50.</li>
        </ul>
      </div>
    </div>
  );
};

export default ProductDetailPage;
