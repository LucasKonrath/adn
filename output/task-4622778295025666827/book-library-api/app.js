const express = require('express');
const bookRoutes = require('./routes/books');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Basic route for health check
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Welcome to the Book Library API!' });
});

// Book routes
app.use('/api/books', bookRoutes);

// Centralized Error Handling Middleware
app.use(errorHandler);

// Handle 404 Not Found
app.use((req, res, next) => {
  res.status(404).json({ message: 'Resource not found' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
