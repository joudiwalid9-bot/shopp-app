import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';

import { orderApi } from '../../api';
import { errMessage } from '../../api/client';
import { money, dateShort, ADMIN_STATUS_OPTIONS } from '../../lib/format';
import { Loading, Empty } from '../../components/State';
import { Pagination } from '../../components/Pagination';
import { AdminNav } from '../../components/AdminNav';
import { Select } from '../../components/Select';
import { useToast } from '../../context/ToastContext';

export default function AdminOrders() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [res, setRes] = useState(null);
  const [savingId, setSavingId] = useState(null);

  const load = useCallback(() => {
    setRes(null);
    orderApi
      .all(page)
      .then(setRes)
      .catch(() => setRes({ data: [], totalPages: 0, page: 1 }));
  }, [page]);
  useEffect(load, [load]);

  async function changeStatus(order, status) {
    if (status === order.status) return;
    setSavingId(order.id);
    try {
      const updated = await orderApi.updateStatus(order.id, status);
      setRes((r) => ({
        ...r,
        data: r.data.map((o) => (o.id === order.id ? { ...o, status: updated.status } : o)),
      }));
      toast.success(`Order #${order.id.slice(-6)} → ${updated.status}`);
    } catch (e) {
      toast.error(errMessage(e));
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="wrap page">
      <div className="section-head">
        <div>
          <p className="eyebrow">Admin</p>
          <h2>Customer orders</h2>
        </div>
        <AdminNav current="/admin/orders" />
      </div>

      {res === null ? (
        <Loading />
      ) : res.data.length === 0 ? (
        <Empty title="No orders yet">
          <p>Orders placed by customers will show up here.</p>
        </Empty>
      ) : (
        <>
          <div className="card table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Placed</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {res.data.map((o) => (
                  <tr key={o.id}>
                    <td className="mono">#{o.id.slice(-6)}</td>
                    <td>
                      <div className="stack">
                        <strong>{o.customer?.name || '—'}</strong>
                        <span className="muted mono" style={{ fontSize: '0.8rem' }}>
                          {o.customer?.email || ''}
                        </span>
                      </div>
                    </td>
                    <td>{dateShort(o.createdAt)}</td>
                    <td className="muted">{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                    <td className="mono">{money(o.totalPrice)}</td>
                    <td>
                      {o.status === 'cancelled' ? (
                        <span className="status cancelled">cancelled</span>
                      ) : (
                        <div style={{ width: 170 }}>
                          <Select
                            value={o.status}
                            onChange={(v) => changeStatus(o, v)}
                            options={ADMIN_STATUS_OPTIONS}
                            disabled={savingId === o.id}
                            ariaLabel={`Status for order ${o.id.slice(-6)}`}
                          />
                        </div>
                      )}
                    </td>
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
