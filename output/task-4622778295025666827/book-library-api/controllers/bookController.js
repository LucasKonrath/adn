const bookModel = require('../models/bookModel');

/**
 * Get all books.
 * GET /api/books
 */
exports.getAllBooks = (req, res) => {
  try {
    const books = bookModel.getAll();
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving books', error: error.message });
  }
};

/**
 * Get a single book by ID.
 * GET /api/books/:id
 */
exports.getBookById = (req, res) => {
  try {
    const { id } = req.params;
    const book = bookModel.getById(id);

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.status(200).json(book);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving book', error: error.message });
  }
};

/**
 * Create a new book.
 * POST /api/books
 */
exports.createBook = (req, res, next) => {
  try {
    const { title, author, isbn, publishedYear } = req.body;

    // Basic validation
    if (!title || !author || !isbn || !publishedYear) {
      const error = new Error('Title, author, ISBN, and published year are required');
      error.statusCode = 400;
      throw error; // Pass to error handling middleware
    }

    const newBook = bookModel.create({ title, author, isbn, publishedYear });
    res.status(201).json(newBook);
  } catch (error) {
    next(error); // Pass error to the next middleware (errorHandler)
  }
};

/**
 * Update an existing book.
 * PUT /api/books/:id
 */
exports.updateBook = (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, author, isbn, publishedYear } = req.body;

    // Basic validation for update fields
    if (!title && !author && !isbn && !publishedYear) {
      const error = new Error('At least one field (title, author, isbn, publishedYear) is required for update');
      error.statusCode = 400;
      throw error;
    }

    const updatedBook = bookModel.update(id, { title, author, isbn, publishedYear });

    if (!updatedBook) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.status(200).json(updatedBook);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a book by ID.
 * DELETE /api/books/:id
 */
exports.deleteBook = (req, res) => {
  try {
    const { id } = req.params;
    const isDeleted = bookModel.remove(id);

    if (!isDeleted) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.status(204).send(); // No content to send back for a successful deletion
  } catch (error) {
    res.status(500).json({ message: 'Error deleting book', error: error.message });
  }
};
