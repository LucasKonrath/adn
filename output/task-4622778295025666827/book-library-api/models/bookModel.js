const { v4: uuidv4 } = require('uuid');

// This array simulates our database
const books = [
  {
    id: uuidv4(),
    title: 'The Lord of the Rings',
    author: 'J.R.R. Tolkien',
    isbn: '978-0618053267',
    publishedYear: 1954,
  },
  {
    id: uuidv4(),
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    isbn: '978-0141439518',
    publishedYear: 1813,
  },
];

/**
 * Retrieves all books.
 * @returns {Array} An array of book objects.
 */
exports.getAll = () => {
  return books;
};

/**
 * Retrieves a book by its ID.
 * @param {string} id - The unique ID of the book.
 * @returns {Object|undefined} The book object if found, otherwise undefined.
 */
exports.getById = (id) => {
  return books.find((book) => book.id === id);
};

/**
 * Creates a new book.
 * @param {Object} newBookData - The data for the new book (title, author, isbn, publishedYear).
 * @returns {Object} The newly created book object with an ID.
 */
exports.create = (newBookData) => {
  const newBook = { id: uuidv4(), ...newBookData };
  books.push(newBook);
  return newBook;
};

/**
 * Updates an existing book.
 * @param {string} id - The ID of the book to update.
 * @param {Object} updateData - The data to update (title, author, isbn, publishedYear).
 * @returns {Object|undefined} The updated book object if found, otherwise undefined.
 */
exports.update = (id, updateData) => {
  const bookIndex = books.findIndex((book) => book.id === id);
  if (bookIndex === -1) {
    return undefined;
  }
  books[bookIndex] = { ...books[bookIndex], ...updateData, id: id }; // Ensure ID remains the same
  return books[bookIndex];
};

/**
 * Deletes a book by its ID.
 * @param {string} id - The ID of the book to delete.
 * @returns {boolean} True if the book was deleted, false otherwise.
 */
exports.remove = (id) => {
  const initialLength = books.length;
  // Filter out the book with the given ID
  const updatedBooks = books.filter((book) => book.id !== id);
  // If the length changed, a book was removed
  if (updatedBooks.length < initialLength) {
    // This is a simplified way to "update" the global array,
    // in a real app, you'd modify the original array or a persistent store.
    // For in-memory, we can reassign or use splice.
    // Let's use splice for direct modification of the original `books` array.
    const bookIndex = books.findIndex((book) => book.id === id);
    if (bookIndex !== -1) {
      books.splice(bookIndex, 1);
      return true;
    }
    return false;
  }
  return false;
};
