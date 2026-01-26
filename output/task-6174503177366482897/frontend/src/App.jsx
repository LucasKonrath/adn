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
