const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');

// GET all books
router.get('/', bookController.getAllBooks);

// GET a single book by ID
router.get('/:id', bookController.getBookById);

// POST a new book
router.post('/', bookController.createBook);

// PUT (update) an existing book by ID
router.put('/:id', bookController.updateBook);

// DELETE a book by ID
router.delete('/:id', bookController.deleteBook);

module.exports = router;
