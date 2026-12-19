import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { orderApi } from '../api';
import { money, dateShort, statusClass } from '../lib/format';
import { Loading, Empty } from '../components/State';
import { Pagination } from '../components/Pagination';

export default function Orders() {
  const [page, setPage] = useState(1);
  const [res, setRes] = useState(null);

  useEffect(() => {
    setRes(null);
    orderApi
      .mine(page)
      .then(setRes)
      .catch(() => setRes({ data: [], totalPages: 0, page: 1 }));
  }, [page]);

  return (
    <div className="wrap page">
      <div className="section-head">
        <div>
          <p className="eyebrow">History</p>
          <h2>My orders</h2>
        </div>
      </div>

      {res === null ? (
        <Loading />
      ) : res.data.length === 0 ? (
        <Empty title="No orders yet">
          <Link to="/shop" className="btn btn-primary">
            Start shopping
          </Link>
        </Empty>
      ) : (
        <>
          <div className="card table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Placed</th>
                  <th>Items</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {res.data.map((o) => (
                  <tr key={o.id}>
                    <td className="mono">#{o.id.slice(-6)}</td>
                    <td>{dateShort(o.createdAt)}</td>
                    <td className="muted">{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                    <td>
                      <span className={`status ${statusClass(o.status)}`}>{o.status}</span>
                    </td>
                    <td className="mono">{money(o.totalPrice)}</td>
                    <td>
                      <Link to={`/orders/${o.id}`} className="btn btn-sm">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={res.page} totalPages={res.totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
