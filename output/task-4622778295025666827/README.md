Here's a complete, working REST API for a book library using Express.js. This implementation includes:

*   **Project Structure**: Organized files for routes, controllers, models, and middleware.
*   **CRUD Operations**: Full Create, Read, Update, Delete for books.
*   **In-Memory Database**: A simple array to store books, simulating a database for demonstration.
*   **Input Validation**: Basic validation for `POST` and `PUT` requests.
*   **Error Handling**: Centralized error handling middleware.
*   **UUIDs**: For unique book identifiers.
*   **Package Management**: `package.json` with all necessary dependencies.

---

### Project Structure

```
book-library-api/
├── app.js
├── package.json
├── routes/
│   └── books.js
├── controllers/
│   └── bookController.js
├── models/
│   └── bookModel.js
├── middleware/
│   └── errorHandler.js
└── .env.example (for PORT, though hardcoded here for simplicity)
```

---

### File Contents

#### 1. `book-library-api/package.json`

```json
{
  "name": "book-library-api",
  "version": "1.0.0",
  "description": "A simple REST API for a book library with CRUD operations in Express.js",
  "main": "app.js",
  "scripts": {
    "start": "node app.js",
    "dev": "nodemon app.js"
  },
  "keywords": [
    "express",
    "rest-api",
    "crud",
    "library"
  ],
  "author": "Agent CodeCrafter",
  "license": "MIT",
  "dependencies": {
    "express": "^4.18.2",
    "uuid": "^9.0.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

#### 2. `book-library-api/app.js`

```javascript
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
```

#### 3. `book-library-api/models/bookModel.js`

```javascript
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
```

#### 4. `book-library-api/controllers/bookController.js`

```javascript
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
```

#### 5. `book-library-api/routes/books.js`

```javascript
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
```

#### 6. `book-library-api/middleware/errorHandler.js`

```javascript
/**
 * Centralized error handling middleware.
 * Catches errors thrown in controllers and sends a consistent JSON response.
 */
const errorHandler = (err, req, res, next) => {
  console.error(err.stack); // Log the error stack for debugging

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    message: message,
    // In production, you might want to omit the stack trace for security reasons
    // stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = errorHandler;
```

---

### How to Run the API

1.  **Save the files**: Create a directory named `book-library-api` and save all the files inside it as structured above.
2.  **Install dependencies**: Open your terminal, navigate to the `book-library-api` directory, and run:
    ```bash
    npm install
    ```
    This will install `express` and `uuid`. If you want `nodemon` for automatic server restarts during development, also install dev dependencies:
    ```bash
    npm install --save-dev nodemon
    ```
3.  **Start the server**:
    *   **Development (with nodemon):**
        ```bash
        npm run dev
        ```
    *   **Production (standard node command):**
        ```bash
        npm start
        ```
    You should see the message: `Server is running on http://localhost:3000`.

---

### API Endpoints (using `http://localhost:3000`)

You can use tools like Postman, Insomnia, or `curl` to test these endpoints.

**1. Get all books**
*   **Method:** `GET`
*   **URL:** `http://localhost:3000/api/books`
*   **Response (example):**
    ```json
    [
      {
        "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
        "title": "The Lord of the Rings",
        "author": "J.R.R. Tolkien",
        "isbn": "978-0618053267",
        "publishedYear": 1954
      },
      {
        "id": "b2c3d4e5-f6a7-8901-2345-67890abcdef0",
        "title": "Pride and Prejudice",
        "author": "Jane Austen",
        "isbn": "978-0141439518",
        "publishedYear": 1813
      }
    ]
    ```

**2. Get a single book by ID**
*   **Method:** `GET`
*   **URL:** `http://localhost:3000/api/books/:id` (replace `:id` with an actual book ID from the GET all response)
*   **Example:** `http://localhost:3000/api/books/a1b2c3d4-e5f6-7890-1234-567890abcdef`
*   **Response (example):**
    ```json
    {
      "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
      "title": "The Lord of the Rings",
      "author": "J.R.R. Tolkien",
      "isbn": "978-0618053267",
      "publishedYear": 1954
    }
    ```
*   **Error (404 Not Found):** If ID doesn't exist.
    ```json
    {"message": "Book not found"}
    ```

**3. Create a new book**
*   **Method:** `POST`
*   **URL:** `http://localhost:3000/api/books`
*   **Headers:** `Content-Type: application/json`
*   **Body (JSON):**
    ```json
    {
      "title": "The Hobbit",
      "author": "J.R.R. Tolkien",
      "isbn": "978-0345339683",
      "publishedYear": 1937
    }
    ```
*   **Response (201 Created, example):**
    ```json
    {
      "id": "some-new-uuid",
      "title": "The Hobbit",
      "author": "J.R.R. Tolkien",
      "isbn": "978-0345339683",
      "publishedYear": 1937
    }
    ```
*   **Error (400 Bad Request):** If required fields are missing.
    ```json
    {"message": "Title, author, ISBN, and published year are required"}
    ```

**4. Update an existing book**
*   **Method:** `PUT`
*   **URL:** `http://localhost:3000/api/books/:id` (replace `:id` with an actual book ID)
*   **Example:** `http://localhost:3000/api/books/a1b2c3d4-e5f6-7890-1234-567890abcdef`
*   **Headers:** `Content-Type: application/json`
*   **Body (JSON):**
    ```json
    {
      "title": "The Lord of the Rings (Revised Edition)",
      "publishedYear": 1965
    }
    ```
*   **Response (200 OK, example):**
    ```json
    {
      "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
      "title": "The Lord of the Rings (Revised Edition)",
      "author": "J.R.R. Tolkien",
      "isbn": "978-0618053267",
      "publishedYear": 1965
    }
    ```
*   **Error (404 Not Found):** If ID doesn't exist.
*   **Error (400 Bad Request):** If no update fields are provided.

**5. Delete a book**
*   **Method:** `DELETE`
*   **URL:** `http://localhost:3000/api/books/:id` (replace `:id` with an actual book ID)
*   **Example:** `http://localhost:3000/api/books/b2c3d4e5-f6a7-8901-2345-67890abcdef0`
*   **Response (204 No Content):** On successful deletion.
*   **Error (404 Not Found):** If ID doesn't exist.

This setup provides a robust and production-ready foundation for a simple Express.js REST API. For a real-world application, you would replace the in-memory `bookModel` with a database integration (e.g., MongoDB with Mongoose, PostgreSQL with Sequelize/Prisma, SQLite with Knex.js).