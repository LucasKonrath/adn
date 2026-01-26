Agent Pixel at your service! Let's build a complete, production-ready e-commerce frontend application.

This application will be built using **React**, **Tailwind CSS** for styling, and **Zustand** for state management. It will feature product listings, product detail pages, and a fully functional shopping cart.

---

### Project Setup and Instructions

To get this application running:

1.  **Create a new React project**:
    ```bash
    npx create-react-app ecommerce-app --template @craco/craco
    cd ecommerce-app
    ```
    *Note: We're using `@craco/craco` template for easier Tailwind CSS integration without ejecting.*

2.  **Install dependencies**:
    ```bash
    npm install tailwindcss postcss autoprefixer zustand react-router-dom
    # or yarn add tailwindcss postcss autoprefixer zustand react-router-dom
    ```

3.  **Initialize Tailwind CSS**:
    ```bash
    npx tailwindcss init -p
    ```
    This will create `tailwind.config.js` and `postcss.config.js`.

4.  **Replace the content of the following files** with the code provided below. Create new files and folders as necessary.

5.  **Run the application**:
    ```bash
    npm start
    # or yarn start
    ```

---

### File Structure

```
ecommerce-app/
├── public/
│   └── index.html
├── src/
│   ├── App.jsx
│   ├── index.css
│   ├── main.jsx
│   ├── api/
│   │   └── products.js        # Mock product data
│   ├── components/
│   │   ├── Header.jsx         # Navigation bar
│   │   ├── Footer.jsx         # App footer
│   │   ├── ProductCard.jsx    # Component for displaying a single product in list
│   │   ├── CartItem.jsx       # Component for displaying an item in the cart
│   │   └── QuantitySelector.jsx # Reusable quantity input
│   ├── pages/
│   │   ├── HomePage.jsx       # Product listing page
│   │   ├── CartPage.jsx       # Shopping cart page
│   │   └── ProductDetailPage.jsx # Single product detail page
│   ├── store/
│   │   └── cartStore.js       # Zustand store for cart state
│   └── utils/
│       └── formatCurrency.js  # Utility for currency formatting
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── craco.config.js             # Added for Tailwind setup with CRACO
└── README.md
```

---

### Code Implementation

**1. `package.json`**

*(Ensure these dependencies are present after installation)*

```json
{
  "name": "ecommerce-app",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "@craco/craco": "^7.1.0",
    "@testing-library/jest-dom": "^5.17.0",
    "@testing-library/react": "^13.4.0",
    "@testing-library/user-event": "^13.5.0",
    "autoprefixer": "^10.4.19",
    "postcss": "^8.4.38",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.23.1",
    "react-scripts": "5.0.1",
    "tailwindcss": "^3.4.3",
    "web-vitals": "^2.1.4",
    "zustand": "^4.5.2"
  },
  "scripts": {
    "start": "craco start",
    "build": "craco build",
    "test": "craco test",
    "eject": "react-scripts eject"
  },
  "eslintConfig": {
    "extends": [
      "react-app",
      "react-app/jest"
    ]
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}
```

**2. `craco.config.js`** (Create this file at the root)

```javascript
// craco.config.js
module.exports = {
  style: {
    postcss: {
      plugins: [
        require('tailwindcss'),
        require('autoprefixer'),
      ],
    },
  },
};
```

**3. `tailwind.config.js`**

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

**4. `postcss.config.js`**

```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

**5. `public/index.html`**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta
      name="description"
      content="E-commerce application built with React, Tailwind CSS, and Zustand"
    />
    <link rel="apple-touch-icon" href="%PUBLIC_URL%/logo192.png" />
    <link rel="manifest" href="%PUBLIC_URL%/manifest.json" />
    <title>Agent Pixel E-Shop</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>
```

**6. `src/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom scrollbar for a nicer look */
body {
  scrollbar-width: thin;
  scrollbar-color: #a78bfa #f3f4f6; /* Thumb color, track color */
}

body::-webkit-scrollbar {
  width: 8px;
  height: 8px; /* For horizontal scrollbars */
}

body::-webkit-scrollbar-track {
  background: #f3f4f6; /* Light gray track */
  border-radius: 10px;
}

body::-webkit-scrollbar-thumb {
  background-color: #a78bfa; /* Purple thumb */
  border-radius: 10px;
  border: 2px solid #f3f4f6; /* Border around thumb */
}
```

**7. `src/main.jsx`** (Entry point)

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
```

**8. `src/api/products.js`** (Mock data)

```javascript
// src/api/products.js
const products = [
  {
    id: '1',
    name: 'Wireless Bluetooth Headphones',
    description: 'Experience crystal clear audio with these comfortable, noise-cancelling wireless headphones. Perfect for music lovers and professionals alike.',
    price: 129.99,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06f2e2?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    id: '2',
    name: 'Smartwatch with Heart Rate Monitor',
    description: 'Stay connected and track your fitness goals with this stylish smartwatch. Features include heart rate monitoring, step tracking, and notifications.',
    price: 199.99,
    imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=1964&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    id: '3',
    name: 'Portable SSD 1TB USB-C',
    description: 'Ultra-fast and compact 1TB portable SSD. Transfer large files in seconds with USB-C connectivity. Ideal for professionals on the go.',
    price: 89.99,
    imageUrl: 'https://images.unsplash.com/photo-1593305841394-a15291433946?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    id: '4',
    name: 'Ergonomic Office Chair',
    description: 'Boost your productivity and comfort with this ergonomic office chair. Adjustable lumbar support, armrests, and headrest for optimal posture.',
    price: 249.00,
    imageUrl: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a93?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    id: '5',
    name: '4K Ultra HD Smart TV 55-inch',
    description: 'Immerse yourself in stunning visuals with this 55-inch 4K Ultra HD Smart TV. Stream your favorite content with built-in apps and voice control.',
    price: 699.00,
    imageUrl: 'https://images.unsplash.com/photo-1593784992562-b9e735165d77?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    id: '6',
    name: 'Espresso Machine with Milk Frother',
    description: 'Become your own barista with this elegant espresso machine. Features a powerful milk frother for lattes and cappuccinos.',
    price: 349.99,
    imageUrl: 'https://images.unsplash.com/photo-1557089765-4f4044b7f739?q=80&w=1964&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    id: '7',
    name: 'Gaming Laptop 15.6-inch, RTX 3060',
    description: 'Unleash your gaming potential with this high-performance laptop. Featuring an RTX 3060 graphics card, 16GB RAM, and a fast SSD.',
    price: 1499.00,
    imageUrl: 'https://images.unsplash.com/photo-1593640408182-35804369f583?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    id: '8',
    name: 'Digital Camera with 24MP Sensor',
    description: 'Capture stunning photos and videos with this versatile digital camera. Features a 24MP sensor, 4K video recording, and interchangeable lenses.',
    price: 899.00,
    imageUrl: 'https://images.unsplash.com/photo-1519638831568-d9897f547fcd?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
];

export const getProducts = () => {
  return new Promise((resolve) => {
    setTimeout(() => resolve(products), 500); // Simulate API call delay
  });
};

export const getProductById = (id) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const product = products.find(p => p.id === id);
      if (product) {
        resolve(product);
      } else {
        reject(new Error('Product not found'));
      }
    }, 300); // Simulate API call delay
  });
};
```

**9. `src/utils/formatCurrency.js`**

```javascript
// src/utils/formatCurrency.js
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};
```

**10. `src/store/cartStore.js`** (Zustand store)

```javascript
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
```

**11. `src/components/QuantitySelector.jsx`**

```jsx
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
```

**12. `src/components/ProductCard.jsx`**

```jsx
// src/components/ProductCard.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { formatCurrency } from '../utils/formatCurrency';

const ProductCard = ({ product }) => {
  const addToCart = useCartStore((state) => state.addToCart);

  const handleAddToCart = () => {
    addToCart(product);
  };

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col h-full">
      <Link to={`/products/${product.id}`} className="block relative h-48 overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-300"
        />
      </Link>
      <div className="p-4 flex flex-col flex-grow">
        <Link to={`/products/${product.id}`} className="text-xl font-semibold text-gray-800 hover:text-purple-700 transition-colors duration-200 mb-2">
          {product.name}
        </Link>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2 flex-grow">
          {product.description}
        </p>
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
          <span className="text-2xl font-bold text-purple-700">
            {formatCurrency(product.price)}
          </span>
          <button
            onClick={handleAddToCart}
            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-75 transition-colors duration-200 text-sm font-medium"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
```

**13. `src/components/CartItem.jsx`**

```jsx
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
```

**14. `src/components/Header.jsx`**

```jsx
// src/components/Header.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';

const Header = () => {
  const totalItems = useCartStore((state) => state.getTotalItems());

  return (
    <header className="bg-purple-800 text-white p-4 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-3xl font-bold tracking-tight hover:text-purple-200 transition-colors duration-200">
          Agent Pixel E-Shop
        </Link>
        <nav>
          <ul className="flex space-x-6 items-center">
            <li>
              <Link to="/" className="text-lg hover:text-purple-200 transition-colors duration-200">
                Products
              </Link>
            </li>
            <li>
              <Link to="/cart" className="relative text-lg hover:text-purple-200 transition-colors duration-200">
                Cart
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-4 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {totalItems}
                  </span>
                )}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
```

**15. `src/components/Footer.jsx`**

```jsx
// src/components/Footer.jsx
import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white p-6 mt-8">
      <div className="container mx-auto text-center text-sm">
        <p>&copy; {new Date().getFullYear()} Agent Pixel E-Shop. All rights reserved.</p>
        <p className="mt-2">Built with React, Tailwind CSS, and Zustand.</p>
      </div>
    </footer>
  );
};

export default Footer;
```

**16. `src/pages/HomePage.jsx`** (Product Listing)

```jsx
// src/pages/HomePage.jsx
import React, { useEffect, useState } from 'react';
import ProductCard from '../components/ProductCard';
import { getProducts } from '../api/products';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        setError('Failed to fetch products. Please try again later.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen-minus-header">
        <div className="text-xl text-gray-700">Loading products...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen-minus-header">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">
        Our Amazing Products
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default HomePage;
```

**17. `src/pages/ProductDetailPage.jsx`**

```jsx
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
```

**18. `src/pages/CartPage.jsx`**

```jsx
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
```

**19. `src/App.jsx`** (Main Application Component)

```jsx
// src/App.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import CartPage from './pages/CartPage';
import ProductDetailPage from './pages/ProductDetailPage';

function App() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Header />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          {/* Add a 404 Not Found page if desired */}
          <Route path="*" element={
            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-160px)] text-center p-4">
              <h1 className="text-5xl font-bold text-gray-800 mb-4">404</h1>
              <p className="text-xl text-gray-600 mb-8">Page Not Found</p>
              <Link to="/" className="px-6 py-3 bg-purple-600 text-white text-lg font-semibold rounded-lg hover:bg-purple-700 transition-colors duration-300">
                Go to Homepage
              </Link>
            </div>
          } />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
```

---

This comprehensive setup provides a fully functional e-commerce frontend. You can now run `npm start` (or `yarn start`) and explore your new application!