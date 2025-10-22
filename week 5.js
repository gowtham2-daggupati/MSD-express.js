const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const booksFilePath = path.join(__dirname, 'books.json');

app.use(express.json());

// Ensure books.json file exists with initial data if not present
if (!fs.existsSync(booksFilePath)) {
  const initialBooks = [
    { id: 1, title: "Atomic Habits", author: "James Clear", available: true },
    { id: 2, title: "Deep Work", author: "Cal Newport", available: false }
  ];
  fs.writeFileSync(booksFilePath, JSON.stringify(initialBooks, null, 2));
}

// Helper function to read books from file
function readBooks() {
  try {
    const data = fs.readFileSync(booksFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Helper function to write books to file
function writeBooks(books) {
  fs.writeFileSync(booksFilePath, JSON.stringify(books, null, 2));
}

// GET /books → return all books
app.get('/books', (req, res) => {
  const books = readBooks();
  res.json(books);
});

// GET /books/available → return only available books
app.get('/books/available', (req, res) => {
  const books = readBooks();
  const availableBooks = books.filter(book => book.available === true);
  res.json(availableBooks);
});

// POST /books → add a new book
app.post('/books', (req, res) => {
  const { title, author, available } = req.body;
  if (typeof title !== 'string' || typeof author !== 'string' || typeof available !== 'boolean') {
    return res.status(400).json({ error: 'Invalid book data' });
  }

  const books = readBooks();
  const maxId = books.reduce((max, book) => (book.id > max ? book.id : max), 0);
  const newBook = { id: maxId + 1, title, author, available };

  books.push(newBook);
  writeBooks(books);

  res.status(201).json(newBook);
});

// PUT /books/:id → update a book by id
app.put('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  const { title, author, available } = req.body;
  if (
    (title && typeof title !== 'string') ||
    (author && typeof author !== 'string') ||
    (available !== undefined && typeof available !== 'boolean')
  ) {
    return res.status(400).json({ error: 'Invalid book data' });
  }

  const books = readBooks();
  const index = books.findIndex(book => book.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Book not found' });
  }

  const updatedBook = { ...books[index], ...req.body };
  books[index] = updatedBook;
  writeBooks(books);

  res.json(updatedBook);
});

// DELETE /books/:id → delete a book by id
app.delete('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }

  const books = readBooks();
  const index = books.findIndex(book => book.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Book not found' });
  }

  books.splice(index, 1);
  writeBooks(books);

  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Books API listening at http://localhost:${PORT}`);
});
