import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';

import { productApi } from '../api';
import { errMessage } from '../api/client';
import { imageUrl, dateShort } from '../lib/format';
import { Stars, RatingInput } from '../components/Stars';
import { PriceTag } from '../components/PriceTag';
import { Loading, Empty } from '../components/State';
import { Pagination } from '../components/Pagination';
import { IconHeart } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';

export default function ProductDetail() {
  const { id } = useParams();
  const { isAuthed, isAdmin } = useAuth();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [adding, setAdding] = useState(false);
  const [myRating, setMyRating] = useState(0);
  const [rating, setRating] = useState(false);

  const [comments, setComments] = useState(null);
  const [cpage, setCpage] = useState(1);
  const [text, setText] = useState('');
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    setProduct(null);
    setNotFound(false);
    setCpage(1);
    productApi.get(id).then(setProduct).catch(() => setNotFound(true));
  }, [id]);

  const loadComments = useCallback(
    (page) => {
      setComments(null);
      productApi
        .comments(id, page)
        .then(setComments)
        .catch(() => setComments({ data: [], totalPages: 0, page: 1 }));
    },
    [id]
  );
  useEffect(() => {
    loadComments(cpage);
  }, [loadComments, cpage]);

  async function addToCart() {
    if (!isAuthed) {
      toast.info('Sign in to start a cart');
      return;
    }
    setAdding(true);
    try {
      await add(product.id, 1, product.size);
      toast.success('Added to cart');
    } catch (e) {
      toast.error(errMessage(e, 'Could not add to cart'));
    } finally {
      setAdding(false);
    }
  }

  async function rate(stars) {
    if (!isAuthed) {
      toast.info('Sign in to rate');
      return;
    }
    setRating(true);
    try {
      const res = await productApi.rate(product.id, stars);
      setMyRating(res.yourRating);
      setProduct((p) => ({ ...p, ratingAverage: res.ratingAverage, ratingCount: res.ratingCount }));
      toast.success('Thanks for rating');
    } catch (e) {
      toast.error(errMessage(e));
    } finally {
      setRating(false);
    }
  }

  async function onWish() {
    if (!isAuthed) {
      toast.info('Sign in to save items');
      return;
    }
    try {
      await toggle(product.id);
    } catch {
      toast.error('Could not update wishlist');
    }
  }

  async function postComment(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setPosting(true);
    try {
      await productApi.addComment(product.id, text.trim());
      setText('');
      if (cpage === 1) loadComments(1);
      else setCpage(1);
      toast.success('Comment posted');
    } catch (e2) {
      toast.error(errMessage(e2));
    } finally {
      setPosting(false);
    }
  }

  if (notFound)
    return (
      <div className="wrap page">
        <Empty title="We couldn't find that piece">
          <Link to="/shop" className="btn">
            Back to the rail
          </Link>
        </Empty>
      </div>
    );
  if (!product) return <Loading />;

  const soldOut = product.status === 'unavailable' || product.stock <= 0;
  const wished = has(product.id);

  return (
    <div className="wrap page">
      <div className="pdp">
        <div className="pdp-media">
          {product.image ? (
            <img src={imageUrl(product.image)} alt={product.name} />
          ) : (
            <div className="skeleton" style={{ height: '100%' }} />
          )}
        </div>

        <div className="stack gap-m">
          {product.subCategory?.name && <p className="eyebrow">{product.subCategory.name}</p>}
          <h1>{product.name}</h1>

          <div className="row gap-s">
            <Stars value={product.ratingAverage || 0} />
            <span className="rating-meta">
              {product.ratingAverage || 0} · {product.ratingCount} rating
              {product.ratingCount === 1 ? '' : 's'}
            </span>
          </div>

          <div className="row gap-m" style={{ marginTop: 4 }}>
            <PriceTag amount={product.price} size="lg" />
            <span className={`status ${soldOut ? 'cancelled' : 'delivered'}`}>
              {soldOut ? 'Sold out' : `In stock · ${product.stock}`}
            </span>
          </div>

          <p className="muted" style={{ maxWidth: '52ch' }}>
            {product.description || 'No description for this piece yet.'}
          </p>

          <div className="stack gap-s">
            <span className="eyebrow">Size</span>
            <div className="sizes">
              <span className="size" aria-pressed="true">
                {product.size}
              </span>
            </div>
          </div>

          {isAdmin ? (
            <div className="row gap-s" style={{ marginTop: 8, flexWrap: 'wrap' }}>
              <Link to="/admin/products" className="btn btn-primary">
                Manage in admin
              </Link>
            </div>
          ) : (
            <div className="row gap-s" style={{ marginTop: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" disabled={soldOut || adding} onClick={addToCart}>
                {soldOut ? 'Sold out' : adding ? 'Adding…' : 'Add to cart'}
              </button>
              <button className="btn" aria-pressed={wished} onClick={onWish}>
                <IconHeart size={18} filled={wished} /> {wished ? 'Saved' : 'Save'}
              </button>
            </div>
          )}

          <hr className="divider" style={{ margin: '12px 0' }} />

          {!isAdmin && (
            <div className="stack gap-s">
              <span className="eyebrow">Rate this piece</span>
              <RatingInput value={myRating} onRate={rate} disabled={rating} />
              {!isAuthed && (
                <span className="muted" style={{ fontSize: '0.85rem' }}>
                  Sign in to leave a rating.
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <section style={{ marginTop: 56 }}>
        <div className="section-head">
          <div>
            <p className="eyebrow">Talk</p>
            <h2>Comments</h2>
          </div>
        </div>

        {!isAuthed ? (
          <p className="muted" style={{ marginBottom: 16 }}>
            <Link to="/login" className="chip">
              Sign in to comment
            </Link>
          </p>
        ) : !isAdmin ? (
          <form onSubmit={postComment} className="panel" style={{ marginBottom: 24 }}>
            <div className="field">
              <label htmlFor="c">Leave a comment</label>
              <textarea
                id="c"
                className="textarea"
                value={text}
                maxLength={1000}
                onChange={(e) => setText(e.target.value)}
                placeholder="How does it fit? Worth it?"
              />
            </div>
            <div className="row" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
              <button className="btn btn-primary" disabled={posting || !text.trim()}>
                {posting ? 'Posting…' : 'Post comment'}
              </button>
            </div>
          </form>
        ) : null}

        {comments === null ? (
          <Loading />
        ) : comments.data.length === 0 ? (
          <p className="muted">No comments yet. Be the first.</p>
        ) : (
          <>
            <div>
              {comments.data.map((c) => (
                <div className="comment" key={c.id}>
                  <span className="avatar">{(c.user?.name || '?').slice(0, 1).toUpperCase()}</span>
                  <div className="stack">
                    <div className="row gap-s">
                      <strong>{c.user?.name || 'Someone'}</strong>
                      <span className="meta">{dateShort(c.createdAt)}</span>
                    </div>
                    <p>{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <Pagination page={comments.page} totalPages={comments.totalPages} onPage={setCpage} />
          </>
        )}
      </section>
    </div>
  );
}
