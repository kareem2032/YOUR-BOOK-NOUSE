import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

export default function BookList() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | top | reviewed

  useEffect(() => {
    api.get('/books')
      .then(res => setBooks(res.data))
      .catch(err => {
        console.error(err);
        setError('Could not load books. Is the backend running?');
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let out = books;
    const q = search.trim().toLowerCase();
    if (q) {
      out = out.filter(b => `${b.title} ${b.author}`.toLowerCase().includes(q));
    }
    if (filter === 'top') {
      out = [...out].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    } else if (filter === 'reviewed') {
      out = [...out].sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0));
    }
    return out;
  }, [books, search, filter]);

  return (
    <>
      <Header />
      <Hero
        value={search}
        onChange={setSearch}
        onSubmit={() => {/* no-op; instant filter */}}
      />

      <div className="container">
        <div className="pill-row">
          <button className={pillCls(filter === 'all')} onClick={() => setFilter('all')}>All</button>
          <button className={pillCls(filter === 'top')} onClick={() => setFilter('top')}>Top rated</button>
          <button className={pillCls(filter === 'reviewed')} onClick={() => setFilter('reviewed')}>Most reviewed</button>
        </div>

        {loading && <p className="muted">Loading…</p>}
        {error && <p className="error">{error}</p>}
        {!loading && !error && (
          filtered.length === 0 ? (
            <p className="muted">No books match your search.</p>
          ) : (
            <div className="pro-grid">
              {filtered.map(b => <BookCard key={b.id} book={b} />)}
            </div>
          )
        )}
      </div>
    </>
  );
}

function Header() {
  return (
    <header className="pro-header">
      <div className="header-center">
        <img src="/images/logo.png" alt="BookNest" className="logo-img" />
      </div>
    </header>
  );
}




function Hero({ value, onChange }) {
  return (
    <section className="hero" role="banner" aria-label="Discover">
      <div className="hero-bg" />
      <div className="hero-inner">
        <h1>Books that speak to you ...<br />Dive in... </h1>
        <p className="muted">Welcome to your reading escape.</p>
        <div className="search-row">
          <input
            className="search-input"
            value={value}
            placeholder="Search books or authors…"
            onChange={e => onChange(e.target.value)}
          />
          <button className="primary">Search</button>
        </div>
      </div>
    </section>
  );
}

function BookCard({ book }) {
  const cover = book.coverUrl || '/images/placeholder.jpg';
  return (
    <Link to={`/books/${book.id}`} className="book-card">
      <div className="cover-wrap">
        <img src={cover} alt={`${book.title} cover`} loading="lazy" />
        {book.price != null && <span className="price">${book.price}</span>}
      </div>
      <div className="meta">
        <h3 className="title">{book.title}</h3>
        <p className="author">{book.author}</p>
        <p className="rating">⭐ {book.rating ?? 0} ({book.reviewCount ?? 0})</p>
      </div>
    </Link>
  );
}

function pillCls(active) {
  return active ? 'pill active' : 'pill';
}
