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
