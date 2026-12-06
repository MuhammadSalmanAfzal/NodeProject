# Express Book Reviews (`expressBookReviews`)

Backend REST API for a book review application built with **Node.js**, **Express**, **express-session**, **JWT**, and **Axios**.

## Endpoints

- `GET /` — Retrieve all books
- `GET /isbn/:isbn` — Retrieve book details by ISBN
- `GET /author/:author` — Retrieve books by author
- `GET /title/:title` — Retrieve books by title
- `GET /review/:isbn` — Retrieve reviews for a book by ISBN
- `POST /register` — Register a new customer
- `POST /customer/login` — Log in and receive a session-backed JWT
- `PUT /customer/auth/review/:isbn` — Add or update a review (authenticated)
- `DELETE /customer/auth/review/:isbn` — Delete the logged-in user's review (authenticated)
