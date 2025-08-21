import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';

export default function BookDetails() {
  const { id } = useParams();
  const [book, setBook] = useState();
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    api.get(`/books/${id}`)
      .then(res => setBook(res.data))
      .catch(err => { console.error(err); setError('Could not load book.'); })
      .finally(() => setLoading(false));

  useEffect(() => { setLoading(true); load(); }, [id]);

  if (loading) return <div className="container"><p className="muted">Loading…</p></div>;
  if (error)   return <div className="container"><p className="error">{error}</p></div>;
  if (!book)   return <div className="container"><p>Not found. <Link to="/">&larr; Back</Link></p></div>;

  const handleCreate = async (payload) => { await api.post(`/books/${id}/reviews`, payload); await load(); };
  const handleUpdate = async (rid, payload) => { await api.put(`/books/${id}/reviews/${rid}`, payload); setEditingId(null); await load(); };
  const handleDelete = async (rid) => { if (!confirm('Delete this review?')) return; await api.delete(`/books/${id}/reviews/${rid}`); await load(); };

  return (
    <div className="container">
      <Link to="/" className="back-link">&larr; Back</Link>

      {/* Header card */}
      <div className="details-card">
        <div className="details-left">
          <div className="cover-lg">
            <img
              src={book.coverUrl || '/images/placeholder.jpg'}
              alt={`${book.title} cover`}
              loading="lazy"
            />
          </div>
        </div>

        <div className="details-right">
          <h1 className="details-title">{book.title}</h1>
          <p className="muted">{book.author}</p>

          <div className="stats-row">
            <div className="stat-chip">⭐ {book.rating ?? 0}</div>
            <div className="stat-chip">{book.reviews?.length ?? 0} review(s)</div>
            {book.price != null && <div className="stat-chip price-chip">${book.price}</div>}
          </div>

          <div className="divider" />

          <h2 className="section-title">Add a Review</h2>
          <ReviewForm
            initial={{ user: '', stars: 5, comment: '' }}
            onSubmit={handleCreate}
            submitText="Submit"
          />
        </div>
      </div>

      {/* Reviews */}
      <section className="reviews-section">
        <h2 className="section-title">Reviews</h2>

        {!book.reviews?.length && <p className="muted">No reviews yet. Be the first!</p>}

        <div className="reviews-list">
          {book.reviews?.map(r => (
            <div key={r.id} className="review-item">
              {editingId === r.id ? (
                <ReviewForm
                  initial={{ user: r.user, stars: r.stars, comment: r.comment }}
                  onSubmit={(payload) => handleUpdate(r.id, payload)}
                  onCancel={() => setEditingId(null)}
                  submitText="Update"
                />
              ) : (
                <>
                  <div className="review-head">
                    <strong>{r.user}</strong>
                    <span className="review-stars">{renderStars(r.stars)}</span>
                  </div>
                  {r.comment && <p className="review-text">{r.comment}</p>}
                  <div className="row">
                    <button onClick={() => setEditingId(r.id)}>Edit</button>
                    <button className="danger" onClick={() => handleDelete(r.id)}>Delete</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function renderStars(n) {
  const full = '⭐'.repeat(Number(n) || 0);
  const empty = '☆'.repeat(Math.max(0, 5 - (Number(n) || 0)));
  return full + empty;
}

function ReviewForm({ initial, onSubmit, onCancel, submitText = 'Submit' }) {
  const [user, setUser] = useState(initial?.user || '');
  const [stars, setStars] = useState(initial?.stars || 5);
  const [comment, setComment] = useState(initial?.comment || '');
  const [err, setErr] = useState('');

  const handle = async (e) => {
    e.preventDefault();
    setErr('');
    if (!user.trim()) return setErr('Please enter your name.');
    if (stars < 1 || stars > 5) return setErr('Rating must be 1–5.');
    await onSubmit({ user: user.trim(), stars: Number(stars), comment: comment.trim() });
    setUser(''); setStars(5); setComment('');
  };

  return (
    <form className="form card" onSubmit={handle}>
      {err && <p className="error">{err}</p>}

      <div className="form-grid">
        <label className="form-field">
          <span className="label">Your name</span>
          <input value={user} onChange={e => setUser(e.target.value)} placeholder="e.g., Ali" />
        </label>

        <label className="form-field">
          <span className="label">Rating</span>
          <select value={stars} onChange={e => setStars(Number(e.target.value))}>
            {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>

        <label className="form-field form-span">
          <span className="label">Comment</span>
          <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="What did you think?" />
        </label>
      </div>

      <div className="row">
        <button type="submit" className="primary">{submitText}</button>
        {onCancel && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
