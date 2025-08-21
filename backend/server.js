const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const { randomUUID } = require('crypto');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());              // allow frontend to call this API
app.use(express.json());      // parse JSON bodies

const DATA_PATH = path.join(__dirname, 'data', 'books.json');

function readData() {
  if (!fs.existsSync(DATA_PATH)) return [];
  const raw = fs.readFileSync(DATA_PATH, 'utf-8');
  try { return JSON.parse(raw); } catch { return []; }
}
function writeData(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8');
}
function recalcRating(book) {
  if (!book.reviews || book.reviews.length === 0) {
    book.rating = book.rating || 0;
    book.reviewCount = 0;
  } else {
    const avg = book.reviews.reduce((s, r) => s + Number(r.stars || 0), 0) / book.reviews.length;
    book.rating = Number(avg.toFixed(2));
    book.reviewCount = book.reviews.length;
  }
}

// GET /books — list all books (summary, now includes coverUrl & price)
app.get('/books', (req, res) => {
  const books = readData();
  books.forEach(recalcRating);
  res.json(
    books.map(({ id, title, author, rating, reviewCount, coverUrl, price }) => ({
      id,
      title,
      author,
      rating,
      reviewCount,
      coverUrl: coverUrl || null,
      price: price ?? null
    }))
  );
});

// GET /books/:id — full book + reviews
app.get('/books/:id', (req, res) => {
  const books = readData();
  const book = books.find(b => String(b.id) === req.params.id);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  recalcRating(book);
  res.json(book);
});

// POST /books/:id/reviews — add review (ask for user name, no login)
app.post('/books/:id/reviews', (req, res) => {
  const { user, stars, comment } = req.body || {};
  if (!user || !String(user).trim()) return res.status(400).json({ error: 'User name is required' });
  const s = Number(stars);
  if (!Number.isFinite(s) || s < 1 || s > 5) return res.status(400).json({ error: 'Stars must be 1-5' });

  const books = readData();
  const book = books.find(b => String(b.id) === req.params.id);
  if (!book) return res.status(404).json({ error: 'Book not found' });

  const review = {
    id: randomUUID(),
    user: String(user).trim(),
    stars: s,
    comment: String(comment || '').trim(),
    createdAt: new Date().toISOString()
  };
  book.reviews = book.reviews || [];
  book.reviews.push(review);
  recalcRating(book);
  writeData(books);
  res.status(201).json(review);
});

// PUT /books/:id/reviews/:reviewId — edit review
app.put('/books/:id/reviews/:reviewId', (req, res) => {
  const { user, stars, comment } = req.body || {};
  const books = readData();
  const book = books.find(b => String(b.id) === req.params.id);
  if (!book) return res.status(404).json({ error: 'Book not found' });

  const review = (book.reviews || []).find(r => r.id === req.params.reviewId);
  if (!review) return res.status(404).json({ error: 'Review not found' });

  if (user !== undefined) review.user = String(user).trim();
  if (comment !== undefined) review.comment = String(comment).trim();
  if (stars !== undefined) {
    const s = Number(stars);
    if (!Number.isFinite(s) || s < 1 || s > 5) return res.status(400).json({ error: 'Stars must be 1-5' });
    review.stars = s;
  }
  review.updatedAt = new Date().toISOString();
  recalcRating(book);
  writeData(books);
  res.json(review);
});

// DELETE /books/:id/reviews/:reviewId — delete review
app.delete('/books/:id/reviews/:reviewId', (req, res) => {
  const books = readData();
  const book = books.find(b => String(b.id) === req.params.id);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  const before = (book.reviews || []).length;
  book.reviews = (book.reviews || []).filter(r => r.id !== req.params.reviewId);
  if (book.reviews.length === before) return res.status(404).json({ error: 'Review not found' });
  recalcRating(book);
  writeData(books);
  res.status(204).end();
});

app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
