import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { IconSearch } from './Icons';
import { productApi } from '../api';
import { imageUrl, money } from '../lib/format';

// Centered nav search with a debounced live typeahead: each keystroke (after a
// 300ms pause) queries the backend, which regex-matches the product name.
export function NavSearch() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  // Debounced fetch. The cleanup cancels a pending timer and ignores a stale
  // in-flight response, so results never arrive out of order.
  useEffect(() => {
    const term = q.trim();
    if (!term) {
      setResults([]);
      setLoading(false);
      return undefined;
    }
    let ignore = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await productApi.list({ search: term });
        if (!ignore) setResults(res.data.slice(0, 6));
      } catch {
        if (!ignore) setResults([]);
      } finally {
        if (!ignore) setLoading(false);
      }
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [q]);

  // Close the dropdown on an outside click.
  useEffect(() => {
    function onDoc(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  function onSubmit(e) {
    e.preventDefault();
    const term = q.trim();
    setOpen(false);
    navigate(term ? `/shop?search=${encodeURIComponent(term)}` : '/shop');
  }

  function pick(id) {
    setOpen(false);
    setQ('');
    navigate(`/product/${id}`);
  }

  const term = q.trim();

  return (
    <div className="nav-search-wrap" ref={boxRef}>
      <form className="nav-search" onSubmit={onSubmit} role="search">
        <IconSearch size={17} />
        <input
          className="input"
          placeholder="Search the rail…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          aria-label="Search products"
        />
      </form>

      {open && term && (
        <div className="search-pop" role="listbox" aria-label="Search results">
          {loading && results.length === 0 ? (
            <div className="search-empty">Searching…</div>
          ) : results.length === 0 ? (
            <div className="search-empty">No matches for “{term}”.</div>
          ) : (
            results.map((p) => (
              <button
                key={p.id}
                type="button"
                className="search-item"
                role="option"
                aria-selected="false"
                onClick={() => pick(p.id)}
              >
                {p.image ? (
                  <img src={imageUrl(p.image)} alt="" className="search-thumb" />
                ) : (
                  <span className="search-thumb" />
                )}
                <span className="search-item-name">{p.name}</span>
                <span className="search-item-price">{money(p.price)}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
