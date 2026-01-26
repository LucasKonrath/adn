import axios from 'axios';
import { v4 as uuidv4 } from 'uuid'; // For generating unique user IDs

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Function to get a unique user ID from localStorage or generate a new one
export const getFrontendUserId = () => {
  let userId = localStorage.getItem('frontendUserId');
  if (!userId) {
    userId = uuidv4();
    localStorage.setItem('frontendUserId', userId);
  }
  return userId;
};

// Product API calls
export const getProducts = async () => {
  try {
    const response = await api.get('/products');
    return response.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

export const getProductById = async (id) => {
  try {
    const response = await api.get(`/products/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching product with ID ${id}:`, error);
    throw error;
  }
};

// Cart API calls
export const fetchCart = async () => {
  try {
    const userId = getFrontendUserId();
    const response = await api.get(`/cart/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching cart:', error);
    throw error;
  }
};

export const addItemToCartAPI = async (productId, quantity) => {
  try {
    const userId = getFrontendUserId();
    const response = await api.post('/cart/add', { frontendUserId: userId, productId, quantity });
    return response.data;
  } catch (error) {
    console.error('Error adding item to cart:', error);
    throw error;
  }
};

export const updateCartItemAPI = async (productId, quantity) => {
  try {
    const userId = getFrontendUserId();
    const response = await api.put('/cart/update', { frontendUserId: userId, productId, quantity });
    return response.data;
  } catch (error) {
    console.error('Error updating cart item:', error);
    throw error;
  }
};

export const removeItemFromCartAPI = async (productId) => {
  try {
    const userId = getFrontendUserId();
    const response = await api.delete(`/cart/remove/${userId}/${productId}`);
    return response.data;
  } catch (error) {
    console.error('Error removing item from cart:', error);
    throw error;
  }
};

export const checkoutCartAPI = async () => {
    try {
        const userId = getFrontendUserId();
        const response = await api.post(`/cart/checkout/${userId}`);
        return response.data;
    } catch (error) {
        console.error('Error during checkout:', error);
        throw error;
    }
};
