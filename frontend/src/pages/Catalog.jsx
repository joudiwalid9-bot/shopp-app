import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { productApi, categoryApi } from '../api';
import { ProductCard } from '../components/ProductCard';
import { Pagination } from '../components/Pagination';
import { Loading, Empty } from '../components/State';
import { IconClose } from '../components/Icons';

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page')) || 1;
  const category = params.get('category') || '';
  const subCategory = params.get('subCategory') || '';
  const search = params.get('search') || '';

  const [cats, setCats] = useState([]);
  const [result, setResult] = useState(null);

  useEffect(() => {
    categoryApi.list().then(setCats).catch(() => {});
  }, []);

  useEffect(() => {
    setResult(null);
    productApi
      .list({
        page,
        category: category || undefined,
        subCategory: subCategory || undefined,
        search: search || undefined,
      })
      .then(setResult)
      .catch(() => setResult({ data: [], totalPages: 0, total: 0, page: 1 }));
  }, [page, category, subCategory, search]);

  function update(next) {
    const merged = { category, subCategory, search, page: 1, ...next };
    const p = new URLSearchParams();
    if (merged.category) p.set('category', merged.category);
    if (merged.subCategory) p.set('subCategory', merged.subCategory);
    if (merged.search) p.set('search', merged.search);
    if (merged.page && merged.page > 1) p.set('page', merged.page);
    setParams(p);
  }

  const activeCat = cats.find((c) => c.id === category);
  const subs = activeCat?.subCategories || [];

  return (
    <div className="wrap page">
      <div className="section-head">
        <div>
          <p className="eyebrow">The rail</p>
          <h2>{search ? `Results for \u201c${search}\u201d` : 'Everything in stock'}</h2>
        </div>
        {result && <span className="mono muted">{result.total} pieces</span>}
      </div>

      <div className="row gap-s" style={{ flexWrap: 'wrap', marginBottom: subs.length ? 10 : 24 }}>
        <button
          className="chip"
          aria-pressed={!category && !subCategory}
          onClick={() => update({ category: '', subCategory: '' })}
        >
          All
        </button>
        {cats.map((c) => (
          <button
            key={c.id}
            className="chip"
            aria-pressed={category === c.id}
            onClick={() => update({ category: category === c.id ? '' : c.id, subCategory: '' })}
          >
            {c.name}
          </button>
        ))}
      </div>

      {subs.length > 0 && (
        <div className="row gap-s" style={{ flexWrap: 'wrap', marginBottom: 24 }}>
          {subs.map((s) => (
            <button
              key={s.id}
              className="chip"
              aria-pressed={subCategory === s.id}
              onClick={() => update({ subCategory: subCategory === s.id ? '' : s.id })}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}

      {search && (
        <div style={{ marginBottom: 20 }}>
          <button className="chip" aria-pressed="true" onClick={() => update({ search: '' })}>
            <IconClose size={14} /> Clear search
          </button>
        </div>
      )}

      {result === null ? (
        <Loading />
      ) : result.data.length === 0 ? (
        <Empty title="Nothing matches">
          <p>Try a different search or category.</p>
        </Empty>
      ) : (
        <>
          <div className="grid">
            {result.data.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <Pagination page={result.page} totalPages={result.totalPages} onPage={(n) => update({ page: n })} />
        </>
      )}
    </div>
  );
}
