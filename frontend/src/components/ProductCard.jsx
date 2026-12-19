import { Link, useNavigate } from 'react-router-dom';

import { IconHeart } from './Icons';
import { Stars } from './Stars';
import { PriceTag } from './PriceTag';
import { imageUrl } from '../lib/format';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';

export function ProductCard({ product }) {
  const { isAuthed, isAdmin } = useAuth();
  const { has, toggle } = useWishlist();
  const toast = useToast();
  const navigate = useNavigate();

  const wished = has(product.id);
  const soldOut = product.status === 'unavailable' || product.stock <= 0;
  const category = product.subCategory?.name;

  async function onWish(e) {
    e.preventDefault();
    if (!isAuthed) {
      navigate('/login');
      return;
    }
    try {
      await toggle(product.id);
    } catch {
      toast.error('Could not update your wishlist');
    }
  }

  return (
    <article className="pcard">
      <Link to={`/product/${product.id}`} className="pcard-media" aria-label={product.name}>
        {product.image ? (
          <img src={imageUrl(product.image)} alt={product.name} loading="lazy" />
        ) : (
          <div className="skeleton" style={{ height: '100%' }} />
        )}
        {soldOut && (
          <div className="pcard-oos">
            <span>Sold out</span>
          </div>
        )}
      </Link>

      {!isAdmin && (
        <button
          className="pcard-wish"
          aria-pressed={wished}
          aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
          onClick={onWish}
        >
          <IconHeart size={18} filled={wished} />
        </button>
      )}

      <div className="pcard-body">
        {category && <span className="pcard-cat">{category}</span>}
        <Link to={`/product/${product.id}`} className="pcard-name">
          {product.name}
        </Link>
        <div className="row gap-s">
          <Stars value={product.ratingAverage || 0} size={14} />
          <span className="rating-meta">
            {product.ratingCount ? `(${product.ratingCount})` : 'No ratings yet'}
          </span>
        </div>
        <div className="pcard-foot">
          <PriceTag amount={product.price} />
          <span className="pcard-cat">Size {product.size}</span>
        </div>
      </div>
    </article>
  );
}
