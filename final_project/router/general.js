const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = 'http://localhost:5000';

// Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  if (!isValid(username)) {
    return res.status(409).json({ message: "User already exists!" });
  }

  users.push({ username, password });
  return res.status(200).json({ message: "Customer successfully registered. Now you can login" });
});

// Task 10: Retrieve all books using async/await with Axios
const getAllBooks = async () => {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
};

// Task 11: Retrieve book details based on ISBN using Promise callbacks with Axios
const getBookByISBN = (isbn) => {
  return axios.get(`${BASE_URL}/isbn/${isbn}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
};

// Task 12: Retrieve book details based on Author using async/await with Axios
const getBooksByAuthor = async (author) => {
  const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
  return response.data;
};

// Task 13: Retrieve book details based on Title using Promise callbacks with Axios
const getBooksByTitle = (title) => {
  return axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`)
    .then((response) => response.data)
    .catch((error) => {
      throw error;
    });
};

// Get the book list available in the shop (Task 1 & Task 10)
public_users.get('/', async function (req, res) {
  try {
    const allBooks = await new Promise((resolve) => resolve(books));
    return res.status(200).send(JSON.stringify(allBooks, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books", error: error.message });
  }
});

// Get book details based on ISBN (Task 2 & Task 11)
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  new Promise((resolve, reject) => {
    const book = books[isbn];
    if (book) {
      resolve(book);
    } else {
      reject(new Error(`Book with ISBN ${isbn} not found`));
    }
  })
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((error) => res.status(404).json({ message: error.message }));
});

// Get book details based on author (Task 3 & Task 12)
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  try {
    const matchingBooks = await new Promise((resolve, reject) => {
      const result = [];
      for (const isbn of Object.keys(books)) {
        if (books[isbn].author.toLowerCase() === author.toLowerCase()) {
          result.push({
            isbn,
            title: books[isbn].title,
            reviews: books[isbn].reviews
          });
        }
      }
      if (result.length > 0) {
        resolve(result);
      } else {
        reject(new Error(`No books found by author ${author}`));
      }
    });
    return res.status(200).send(JSON.stringify({ booksbyauthor: matchingBooks }, null, 4));
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
});

// Get all books based on title (Task 4 & Task 13)
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  new Promise((resolve, reject) => {
    const result = [];
    for (const isbn of Object.keys(books)) {
      if (books[isbn].title.toLowerCase() === title.toLowerCase()) {
        result.push({
          isbn,
          author: books[isbn].author,
          reviews: books[isbn].reviews
        });
      }
    }
    if (result.length > 0) {
      resolve(result);
    } else {
      reject(new Error(`No books found with title ${title}`));
    }
  })
    .then((matchingBooks) => res.status(200).send(JSON.stringify({ booksbytitle: matchingBooks }, null, 4)))
    .catch((error) => res.status(404).json({ message: error.message }));
});

// Get book review (Task 5)
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];
  if (book) {
    return res.status(200).send(JSON.stringify(book.reviews, null, 4));
  }
  return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});

// Axios-powered async/await & Promise endpoints
public_users.get('/async/books', async function (req, res) {
  try {
    const data = await getAllBooks();
    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

public_users.get('/async/isbn/:isbn', function (req, res) {
  getBookByISBN(req.params.isbn)
    .then((data) => res.status(200).json(data))
    .catch((error) => res.status(404).json({ message: error.message }));
});

public_users.get('/async/author/:author', async function (req, res) {
  try {
    const data = await getBooksByAuthor(req.params.author);
    return res.status(200).json(data);
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
});

public_users.get('/async/title/:title', function (req, res) {
  getBooksByTitle(req.params.title)
    .then((data) => res.status(200).json(data))
    .catch((error) => res.status(404).json({ message: error.message }));
});

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
