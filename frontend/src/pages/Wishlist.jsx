import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { imageUrl } from '../lib/format';
import { PriceTag } from '../components/PriceTag';
import { Stars } from '../components/Stars';
import { Empty } from '../components/State';
import { IconTrash } from '../components/Icons';

export default function Wishlist() {
  const { wishlist, remove, refresh } = useWishlist();
  const toast = useToast();

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function onRemove(productId) {
    try {
      await remove(productId);
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Could not remove that item');
    }
  }

  return (
    <div className="wrap page">
      <div className="section-head">
        <div>
          <p className="eyebrow">Saved</p>
          <h2>Wishlist</h2>
        </div>
      </div>

      {wishlist.products.length === 0 ? (
        <Empty title="Nothing saved yet">
          <Link to="/shop" className="btn btn-primary">
            Browse the rail
          </Link>
        </Empty>
      ) : (
        <div className="grid">
          {wishlist.products.map((p) => (
            <article className="pcard" key={p.id}>
              <Link to={`/product/${p.id}`} className="pcard-media" aria-label={p.name}>
                {p.image ? (
                  <img src={imageUrl(p.image)} alt={p.name} loading="lazy" />
                ) : (
                  <div className="skeleton" style={{ height: '100%' }} />
                )}
              </Link>
              <button
                className="pcard-wish"
                aria-label="Remove from wishlist"
                onClick={() => onRemove(p.id)}
              >
                <IconTrash size={17} />
              </button>
              <div className="pcard-body">
                {p.subCategory?.name && <span className="pcard-cat">{p.subCategory.name}</span>}
                <Link to={`/product/${p.id}`} className="pcard-name">
                  {p.name}
                </Link>
                <div className="row gap-s">
                  <Stars value={p.ratingAverage || 0} size={14} />
                  <span className="rating-meta">
                    {p.ratingCount ? `(${p.ratingCount})` : 'No ratings'}
                  </span>
                </div>
                <div className="pcard-foot">
                  <PriceTag amount={p.price} />
                  <Link to={`/product/${p.id}`} className="btn btn-sm">
                    View
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
