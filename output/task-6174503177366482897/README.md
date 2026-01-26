As Architect Agent (Agent Blueprint), I will design and implement a complete e-commerce application featuring product listings and a shopping cart. This solution will comprise a Node.js/Express backend with MongoDB, and a React frontend.

---

## 1. System Architecture Diagram

Our e-commerce application will follow a client-server architecture. The frontend (React) will interact with the backend API (Node.js/Express), which in turn will communicate with a MongoDB database.

```mermaid
graph TD
    A[User/Browser] -->|Sends HTTP Requests| B(React Frontend);
    B -->|API Calls (e.g., /products, /cart)| C(Node.js/Express Backend);
    C -->|CRUD Operations| D[MongoDB Database];

    subgraph Frontend (React)
        B1(Product List)
        B2(Product Details)
        B3(Shopping Cart)
        B4(Header/Navigation)
        B --> B1
        B --> B2
        B --> B3
        B --> B4
    end

    subgraph Backend (Node.js/Express)
        C1(Product Routes/Controller)
        C2(Cart Routes/Controller)
        C3(Database Connection)
        C --> C1
        C --> C2
        C --> C3
    end

    subgraph Database (MongoDB)
        D1[Products Collection]
        D2[Carts Collection]
        D3[Users Collection (minimal)]
        D --> D1
        D --> D2
        D --> D3
    end
```

---

## 2. Project Structure

The project will be organized into two main directories: `backend` and `frontend`.

```
ecommerce-app/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── cartController.js
│   │   └── productController.js
│   ├── models/
│   │   ├── Cart.js
│   │   ├── Product.js
│   │   └── User.js
│   ├── routes/
│   │   ├── cartRoutes.js
│   │   └── productRoutes.js
│   ├── .env
│   ├── package.json
│   ├── server.js
│   └── seed.js
├── frontend/
│   ├── public/
│   │   └── vite.svg
│   ├── src/
│   │   ├── api/
│   │   │   └── api.js
│   │   ├── components/
│   │   │   ├── Cart.jsx
│   │   │   ├── CartItem.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   └── ProductList.jsx
│   │   ├── context/
│   │   │   └── CartContext.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env
│   ├── package.json
│   ├── README.md
│   └── vite.config.js
├── README.md
```

---

## 3. Complete Code Implementation

### Backend (Node.js/Express/MongoDB)

The backend will provide a RESTful API for managing products and shopping carts.

**1. `backend/package.json`**

```json
{
  "name": "ecommerce-backend",
  "version": "1.0.0",
  "description": "Backend for e-commerce application",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "seed": "node seed.js"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "mongoose": "^8.3.2"
  },
  "devDependencies": {
    "nodemon": "^3.1.0"
  }
}
```

**2. `backend/.env`**

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecommerce
```

**3. `backend/server.js`**

```javascript
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');

const app = express();

// Connect Database
connectDB();

// Middleware
app.use(cors()); // Allow all origins for development
app.use(express.json()); // Body parser

// Routes
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);

// Basic route
app.get('/', (req, res) => {
    res.send('E-commerce API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
```

**4. `backend/config/db.js`**

```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected...');
    } catch (err) {
        console.error(err.message);
        // Exit process with failure
        process.exit(1);
    }
};

module.exports = connectDB;
```

**5. `backend/models/Product.js`**

```javascript
const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    imageUrl: {
        type: String,
        required: true
    },
    stock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Product', ProductSchema);
```

**6. `backend/models/User.js`** (Minimal, just for cart association)

```javascript
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    // In a real app, this would have authentication fields (email, password hash, etc.)
    // For this demo, we just need a unique identifier for the cart.
    // We'll use a simple generated userId from the frontend for demonstration.
    userId: {
        type: String,
        required: true,
        unique: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', UserSchema);
```

**7. `backend/models/Cart.js`**

```javascript
const mongoose = require('mongoose');

const CartItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    }
}, { _id: false }); // Do not create an _id for subdocuments

const CartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true // Each user has only one cart
    },
    items: [CartItemSchema],
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update `updatedAt` field on save
CartSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Cart', CartSchema);
```

**8. `backend/controllers/productController.js`**

```javascript
const Product = require('../models/Product');

// @route   GET /api/products
// @desc    Get all products
// @access  Public
exports.getProducts = async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   GET /api/products/:id
// @desc    Get product by ID
// @access  Public
exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ msg: 'Product not found' });
        }

        res.json(product);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Product not found' });
        }
        res.status(500).send('Server Error');
    }
};

// @route   POST /api/products
// @desc    Create a product (for admin/seeding purposes)
// @access  Private (in a real app)
exports.createProduct = async (req, res) => {
    const { name, description, price, imageUrl, stock } = req.body;

    try {
        const newProduct = new Product({
            name,
            description,
            price,
            imageUrl,
            stock
        });

        const product = await newProduct.save();
        res.status(201).json(product);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
```

**9. `backend/controllers/cartController.js`**

```javascript
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const User = require('../models/User'); // Import User model

// Helper function to get or create a user
const getOrCreateUser = async (frontendUserId) => {
    let user = await User.findOne({ userId: frontendUserId });
    if (!user) {
        user = new User({ userId: frontendUserId });
        await user.save();
    }
    return user;
};

// Helper function to get or create a cart
const getOrCreateCart = async (userId) => {
    let cart = await Cart.findOne({ user: userId }).populate('items.product', 'name price imageUrl');
    if (!cart) {
        cart = new Cart({ user: userId, items: [] });
        await cart.save();
    }
    return cart;
};

// @route   GET /api/cart/:frontendUserId
// @desc    Get user's cart
// @access  Public (identified by frontendUserId)
exports.getCart = async (req, res) => {
    const { frontendUserId } = req.params;

    try {
        const user = await getOrCreateUser(frontendUserId);
        const cart = await getOrCreateCart(user._id);
        res.json(cart);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   POST /api/cart/add
// @desc    Add item to cart
// @access  Public (identified by frontendUserId)
exports.addItemToCart = async (req, res) => {
    const { frontendUserId, productId, quantity } = req.body;

    try {
        const user = await getOrCreateUser(frontendUserId);
        let cart = await getOrCreateCart(user._id);

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ msg: 'Product not found' });
        }
        if (product.stock < quantity) {
            return res.status(400).json({ msg: 'Not enough stock available' });
        }

        const existingItemIndex = cart.items.findIndex(
            (item) => item.product.toString() === productId
        );

        if (existingItemIndex > -1) {
            // Update quantity if item already exists
            cart.items[existingItemIndex].quantity += quantity;
        } else {
            // Add new item
            cart.items.push({ product: productId, quantity });
        }

        await cart.save();
        // Re-populate to send back product details
        cart = await cart.populate('items.product', 'name price imageUrl');
        res.json(cart);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   PUT /api/cart/update
// @desc    Update item quantity in cart
// @access  Public (identified by frontendUserId)
exports.updateCartItem = async (req, res) => {
    const { frontendUserId, productId, quantity } = req.body;

    try {
        const user = await getOrCreateUser(frontendUserId);
        let cart = await getOrCreateCart(user._id);

        const existingItemIndex = cart.items.findIndex(
            (item) => item.product.toString() === productId
        );

        if (existingItemIndex === -1) {
            return res.status(404).json({ msg: 'Item not found in cart' });
        }

        if (quantity <= 0) {
            // If quantity is 0 or less, remove the item
            cart.items.splice(existingItemIndex, 1);
        } else {
            const product = await Product.findById(productId);
            if (!product) {
                return res.status(404).json({ msg: 'Product not found' });
            }
            if (product.stock < quantity) {
                return res.status(400).json({ msg: 'Not enough stock available' });
            }
            cart.items[existingItemIndex].quantity = quantity;
        }

        await cart.save();
        cart = await cart.populate('items.product', 'name price imageUrl');
        res.json(cart);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   DELETE /api/cart/remove/:frontendUserId/:productId
// @desc    Remove item from cart
// @access  Public (identified by frontendUserId)
exports.removeItemFromCart = async (req, res) => {
    const { frontendUserId, productId } = req.params;

    try {
        const user = await getOrCreateUser(frontendUserId);
        let cart = await getOrCreateCart(user._id);

        const initialLength = cart.items.length;
        cart.items = cart.items.filter(
            (item) => item.product.toString() !== productId
        );

        if (cart.items.length === initialLength) {
            return res.status(404).json({ msg: 'Item not found in cart' });
        }

        await cart.save();
        cart = await cart.populate('items.product', 'name price imageUrl');
        res.json(cart);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @route   POST /api/cart/checkout/:frontendUserId
// @desc    Process checkout (placeholder)
// @access  Public (identified by frontendUserId)
exports.checkoutCart = async (req, res) => {
    const { frontendUserId } = req.params;

    try {
        const user = await getOrCreateUser(frontendUserId);
        let cart = await getOrCreateCart(user._id);

        if (cart.items.length === 0) {
            return res.status(400).json({ msg: 'Cart is empty' });
        }

        // --- Placeholder for actual checkout logic ---
        // 1. Validate stock for all items
        // 2. Create an order
        // 3. Deduct stock from products
        // 4. Clear the cart

        console.log(`Processing checkout for user ${frontendUserId} with cart:`, cart.items);

        // For now, just clear the cart after "checkout"
        cart.items = [];
        await cart.save();

        res.json({ msg: 'Checkout successful!', cart });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
```

**10. `backend/routes/productRoutes.js`**

```javascript
const express = require('express');
const router = express.Router();
const { getProducts, getProductById, createProduct } = require('../controllers/productController');

router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/', createProduct); // For seeding/admin, in a real app would need auth

module.exports = router;
```

**11. `backend/routes/cartRoutes.js`**

```javascript
const express = require('express');
const router = express.Router();
const {
    getCart,
    addItemToCart,
    updateCartItem,
    removeItemFromCart,
    checkoutCart
} = require('../controllers/cartController');

router.get('/:frontendUserId', getCart);
router.post('/add', addItemToCart);
router.put('/update', updateCartItem);
router.delete('/remove/:frontendUserId/:productId', removeItemFromCart);
router.post('/checkout/:frontendUserId', checkoutCart);

module.exports = router;
```

**12. `backend/seed.js`** (To populate initial products)

```javascript
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const User = require('./models/User'); // Also clear users for a clean start
const Cart = require('./models/Cart'); // Also clear carts for a clean start

const products = [
    {
        name: 'Wireless Bluetooth Headphones',
        description: 'High-quality sound with noise cancellation and comfortable earcups. Up to 20 hours battery life.',
        price: 99.99,
        imageUrl: 'https://via.placeholder.com/150/FF0000/FFFFFF?text=Headphones',
        stock: 50
    },
    {
        name: 'Smartwatch with Heart Rate Monitor',
        description: 'Track your fitness, receive notifications, and monitor your heart rate. Water-resistant design.',
        price: 149.99,
        imageUrl: 'https://via.placeholder.com/150/0000FF/FFFFFF?text=Smartwatch',
        stock: 30
    },
    {
        name: 'Portable Bluetooth Speaker',
        description: 'Compact and powerful speaker with rich bass and clear highs. IPX7 waterproof rating.',
        price: 49.99,
        imageUrl: 'https://via.placeholder.com/150/00FF00/FFFFFF?text=Speaker',
        stock: 75
    },
    {
        name: 'Laptop Stand with Cooling Fan',
        description: 'Ergonomic design for comfortable typing and improved posture. Built-in fan prevents overheating.',
        price: 34.99,
        imageUrl: 'https://via.placeholder.com/150/FFFF00/000000?text=LaptopStand',
        stock: 100
    },
    {
        name: 'USB-C Hub 7-in-1',
        description: 'Expand your laptop\'s connectivity with HDMI, USB 3.0, SD card reader, and more.',
        price: 29.99,
        imageUrl: 'https://via.placeholder.com/150/FF00FF/FFFFFF?text=USBCHub',
        stock: 120
    }
];

const seedDB = async () => {
    await connectDB();
    try {
        await Product.deleteMany({});
        await User.deleteMany({}); // Clear existing users
        await Cart.deleteMany({}); // Clear existing carts
        await Product.insertMany(products);
        console.log('Database seeded with products!');
    } catch (err) {
        console.error('Error seeding database:', err);
        process.exit(1);
    } finally {
        mongoose.disconnect();
    }
};

seedDB();
```

---

### Frontend (React/Vite)

The frontend will be a single-page application built with React, using `react-router-dom` for navigation and `axios` for API calls.

**1. `frontend/package.json`**

```json
{
  "name": "ecommerce-frontend",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "eslint . --ext js,jsx --report-unused-disable-directives --max-warnings 0",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.6.8",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.3",
    "uuid": "^9.0.1"
  },
  "devDependencies": {
    "@types/react": "^18.2.66",
    "@types/react-dom": "^18.2.22",
    "@vitejs/plugin-react": "^4.2.1",
    "eslint": "^8.57.0",
    "eslint-plugin-react": "^7.34.1",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-react-refresh": "^0.4.6",
    "vite": "^5.2.0"
  }
}
```

**2. `frontend/.env`**

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

**3. `frontend/vite.config.js`**

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
})
```

**4. `frontend/public/README.md`** (Just for completeness, no content needed)

**5. `frontend/src/index.css`** (Basic styling)

```css
:root {
  font-family: Inter, system-ui, Avenir, Helvetica, Arial, sans-serif;
  line-height: 1.5;
  font-weight: 400;

  color-scheme: light dark;
  color: rgba(255, 255, 255, 0.87);
  background-color: #242424;

  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  margin: 0;
  display: flex;
  place-items: center;
  min-width: 320px;
  min-height: 100vh;
  background-color: #f4f4f4;
  color: #333;
}

#root {
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem;
  text-align: center;
  width: 100%;
}

h1 {
  font-size: 3.2em;
  line-height: 1.1;
  color: #333;
}

button {
  border-radius: 8px;
  border: 1px solid transparent;
  padding: 0.6em 1.2em;
  font-size: 1em;
  font-weight: 500;
  font-family: inherit;
  background-color: #007bff;
  cursor: pointer;
  transition: border-color 0.25s;
  color: white;
  margin: 0 5px;
}
button:hover {
  border-color: #646cff;
  background-color: #0056b3;
}
button:focus,
button:focus-visible {
  outline: 4px auto -webkit-focus-ring-color;
}

nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background-color: #333;
  color: white;
  margin-bottom: 2rem;
  border-radius: 8px;
}

nav a {
  color: white;
  text-decoration: none;
  margin: 0 1rem;
  font-weight: bold;
}

nav a:hover {
  text-decoration: underline;
}

.product-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.product-card {
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 15px;
  text-align: left;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.product-card img {
  max-width: 100%;
  height: 180px;
  object-fit: cover;
  border-radius: 4px;
  margin-bottom: 10px;
}

.product-card h3 {
  margin-top: 0;
  color: #333;
}

.product-card p {
  color: #666;
  font-size: 0.9em;
  margin-bottom: 10px;
  flex-grow: 1; /* Allows description to take available space */
}

.product-card .price {
  font-size: 1.2em;
  font-weight: bold;
  color: #007bff;
  margin-bottom: 10px;
}

.cart-container {
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  text-align: left;
}

.cart-item {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.cart-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.cart-item img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
  margin-right: 15px;
}

.cart-item-details {
  flex-grow: 1;
}

.cart-item-details h4 {
  margin: 0 0 5px 0;
  color: #333;
}

.cart-item-details p {
  margin: 0;
  color: #666;
}

.cart-item-actions {
  display: flex;
  align-items: center;
}

.cart-item-actions input {
  width: 50px;
  padding: 5px;
  margin: 0 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  text-align: center;
  color: #333; /* Ensure input text is visible */
}

.cart-total {
  text-align: right;
  margin-top: 20px;
  font-size: 1.5em;
  font-weight: bold;
  color: #333;
}

.checkout-button {
  width: 100%;
  padding: 10px;
  font-size: 1.2em;
  margin-top: 20px;
}

/* Specific styling for quantity buttons */
.quantity-btn {
    background-color: #6c757d; /* Grey */
    border: none;
    padding: 5px 10px;
    font-size: 1em;
}
.quantity-btn:hover {
    background-color: #5a6268;
}

.remove-btn {
    background-color: #dc3545; /* Red */
    border: none;
    padding: 5px 10px;
    font-size: 1em;
}
.remove-btn:hover {
    background-color: #c82333;
}
```

**6. `frontend/src/main.jsx`**

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import { CartProvider } from './context/CartContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <CartProvider>
        <App />
      </CartProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
```

**7. `frontend/src/App.jsx`**

```jsx
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import ProductList from './components/ProductList';
import Cart from './components/Cart';
import './App.css'; // You can keep this for any app-wide styles

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<ProductList />} />
        <Route path="/cart" element={<Cart />} />
        {/* Add more routes here, e.g., product details */}
      </Routes>
    </>
  );
}

export default App;
```

**8. `frontend/src/api/api.js`**

```javascript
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
```

**9. `frontend/src/context/CartContext.jsx`**

```jsx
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
```

**10. `frontend/src/components/Header.jsx`**

```jsx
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
```

**11. `frontend/src/components/ProductCard.jsx`**

```jsx
import React from 'react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addItem } = useCart();

  const handleAddToCart = async () => {
    const success = await addItem(product._id, 1);
    if (success) {
      alert(`${product.name} added to cart!`);
    } else {
      alert(`Failed to add ${product.name} to cart.`);
    }
  };

  return (
    <div className="product-card">
      <img src={product.imageUrl} alt={product.name} />
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <p className="price">${product.price.toFixed(2)}</p>
      <button onClick={handleAddToCart} disabled={product.stock === 0}>
        {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
      </button>
    </div>
  );
};

export default ProductCard;
```

**12. `frontend/src/components/ProductList.jsx`**

```jsx
import React, { useState, useEffect } from 'react';
import { getProducts } from '../api/api';
import ProductCard from './ProductCard';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) return <p>Loading products...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <div>
      <h1>Products</h1>
      <div className="product-list">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default ProductList;
```

**13. `frontend/src/components/Cart.jsx`**

```jsx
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
```

**14. `frontend/src/components/CartItem.jsx`**

```jsx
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
```

---

## 4. Setup and Run Instructions

Follow these steps to get the e-commerce application up and running.

### Prerequisites

1.  **Node.js and npm/yarn:** Ensure you have Node.js (v14 or higher recommended) and a package manager (npm or yarn) installed.
2.  **MongoDB:**
    *   **Local Installation:** Install MongoDB locally (refer to MongoDB documentation for your OS).
    *   **Docker (Recommended for ease):**
        ```bash
        docker run -d -p 27017:27017 --name mongodb mongo
        ```
        This will run a MongoDB instance on port `27017`.

### Steps

**1. Clone the repository (or create the directory structure manually):**

```bash
# Create the main project directory
mkdir ecommerce-app
cd ecommerce-app

# Create backend and frontend directories
mkdir backend frontend
```

**2. Backend Setup**

Navigate into the `backend` directory:

```bash
cd backend
```

*   **Create files:** Create all files as specified in the "Backend" section above (`package.json`, `.env`, `server.js`, `config/db.js`, `models/*.js`, `controllers/*.js`, `routes/*.js`, `seed.js`).
*   **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```
*   **Seed the database:** This will populate your MongoDB with initial product data and clear any existing users/carts.
    ```bash
    npm run seed
    # or
    yarn seed
    ```
*   **Start the backend server:**
    ```bash
    npm run dev
    # or
    yarn dev
    ```
    The server should start on `http://localhost:5000`. You should see "MongoDB Connected..." and "Server running on port 5000" in your console.

**3. Frontend Setup**

Open a **new terminal** and navigate into the `frontend` directory:

```bash
cd ../frontend
```

*   **Create files:** Create all files as specified in the "Frontend" section above (`package.json`, `.env`, `vite.config.js`, `public/vite.svg` (or any placeholder image), `src/main.jsx`, `src/App.jsx`, `src/index.css`, `src/api/api.js`, `src/components/*.jsx`, `src/context/CartContext.jsx`).
*   **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```
*   **Start the frontend development server:**
    ```bash
    npm run dev
    # or
    yarn dev
    ```
    The frontend application should open in your browser, usually at `http://localhost:5173`.

### Usage

1.  **Browse Products:** You will see a list of products on the homepage.
2.  **Add to Cart:** Click the "Add to Cart" button on any product. You'll get an alert confirming the addition.
3.  **View Cart:** Click the "Cart" link in the header to see items in your shopping cart.
4.  **Manage Cart:** In the cart, you can:
    *   Adjust item quantities using the `+` and `-` buttons or by typing in the input field.
    *   Remove items using the "Remove" button.
5.  **Checkout:** Click "Proceed to Checkout". This will simulate a checkout, clear your cart, and alert "Checkout successful!".

---

This completes the full implementation of your e-commerce application with product listings and a shopping cart, providing a solid foundation for further development.