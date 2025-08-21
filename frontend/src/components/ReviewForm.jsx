import { useState } from 'react';

export default function ReviewForm({ initial, onSubmit, onCancel, submitText = 'Submit' }) {
  const [user, setUser] = useState(initial?.user || '');
  const [stars, setStars] = useState(initial?.stars || 5);
  const [comment, setComment] = useState(initial?.comment || '');
  const [error, setError] = useState('');

  const handle = async (e) => {
    e.preventDefault();
    setError('');
    if (!user.trim()) { setError('Please enter your name.'); return; }
    if (stars < 1 || stars > 5) { setError('Stars must be 1-5.'); return; }
    await onSubmit({ user: user.trim(), stars: Number(stars), comment: comment.trim() });
    setUser(''); setStars(5); setComment('');
  };

  return (
    <form className="card" onSubmit={handle}>
      {error && <p className="error">{error}</p>}
      <label>
        Your name
        <input value={user} onChange={e => setUser(e.target.value)} placeholder="e.g., Ali" />
      </label>
      <label>
        Rating
        <select value={stars} onChange={e => setStars(Number(e.target.value))}>
          {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <label>
        Comment
        <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="What did you think?" />
      </label>
      <div className="row">
        <button type="submit">{submitText}</button>
        {onCancel && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
