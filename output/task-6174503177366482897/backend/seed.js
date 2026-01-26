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
