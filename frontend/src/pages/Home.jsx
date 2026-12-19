import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { productApi, categoryApi } from '../api';
import { ProductCard } from '../components/ProductCard';
import { Loading } from '../components/State';
import { IconArrowRight } from '../components/Icons';

export default function Home() {
  const [products, setProducts] = useState(null);
  const [cats, setCats] = useState([]);

  useEffect(() => {
    productApi
      .list({ page: 1 })
      .then((r) => setProducts(r.data))
      .catch(() => setProducts([]));
    categoryApi.list().then(setCats).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero wrap">
        <p className="eyebrow">Everyday clothing · no fuss</p>
        <h1>Clothes worth keeping on the rail.</h1>
        <p className="lede">
          A short, deliberate list of pieces we&rsquo;d actually wear. Pick your size, pay cash at
          the door.
        </p>
        <div className="hero-actions">
          <Link to="/shop" className="btn btn-primary">
            Browse the rail <IconArrowRight size={18} />
          </Link>
          <Link to="/shop" className="btn">
            See what&rsquo;s new
          </Link>
        </div>
        <p className="hero-figure">
          EST. {new Date().getFullYear()} — {products ? products.length : '—'} pieces in this drop
        </p>
      </section>

      {cats.length > 0 && (
        <section className="wrap">
          <div className="row gap-s" style={{ flexWrap: 'wrap' }}>
            {cats.map((c) => (
              <Link key={c.id} to={`/shop?category=${c.id}`} className="chip">
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="wrap page" style={{ paddingTop: 30 }}>
        <div className="section-head">
          <div>
            <p className="eyebrow">Latest</p>
            <h2>New on the rail</h2>
          </div>
          <Link to="/shop" className="btn btn-ghost btn-sm">
            All products <IconArrowRight size={16} />
          </Link>
        </div>

        {products === null ? (
          <Loading />
        ) : products.length === 0 ? (
          <p className="muted">Nothing here yet — check back soon.</p>
        ) : (
          <div className="grid">
            {products.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
