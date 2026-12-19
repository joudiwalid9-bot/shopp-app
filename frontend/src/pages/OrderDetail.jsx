import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

import { orderApi } from '../api';
import { errMessage } from '../api/client';
import { imageUrl, money, dateShort, statusClass, ADMIN_STATUS_OPTIONS } from '../lib/format';
import { Loading, Empty } from '../components/State';
import { IconDownload, IconChevronLeft } from '../components/Icons';
import { Select } from '../components/Select';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { useAuth } from '../context/AuthContext';

// The customer can cancel only before the order ships (server enforces this too).
const CANCEL_BLOCKED = ['out for delivery', 'delivered', 'cancelled'];

export default function OrderDetail() {
  const { id } = useParams();
  const toast = useToast();
  const confirm = useConfirm();
  const { isAdmin, user } = useAuth();

  const [order, setOrder] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setOrder(null);
    setNotFound(false);
    orderApi.get(id).then(setOrder).catch(() => setNotFound(true));
  }, [id]);

  async function downloadInvoice() {
    setDownloading(true);
    try {
      const blob = await orderApi.invoice(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(errMessage(e, 'Could not load the invoice'));
    } finally {
      setDownloading(false);
    }
  }

  async function changeStatus(status) {
    if (status === order.status) return;
    setBusy(true);
    try {
      const updated = await orderApi.updateStatus(id, status);
      setOrder(updated);
      toast.success(`Status set to ${updated.status}`);
    } catch (e) {
      toast.error(errMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    const ok = await confirm({
      title: 'Cancel order',
      message: 'This order will be cancelled. This cannot be undone.',
      confirmLabel: 'Cancel order',
      cancelLabel: 'Keep order',
    });
    if (!ok) return;
    setBusy(true);
    try {
      const updated = await orderApi.cancel(id);
      setOrder(updated);
      toast.success('Order cancelled');
    } catch (e) {
      toast.error(errMessage(e));
    } finally {
      setBusy(false);
    }
  }

  // Admins have their own orders list; the customer route would bounce them to the dashboard.
  const ordersPath = isAdmin ? '/admin/orders' : '/orders';

  if (notFound)
    return (
      <div className="wrap page">
        <Empty title="Order not found">
          <Link to={ordersPath} className="btn">
            Back to orders
          </Link>
        </Empty>
      </div>
    );
  if (!order) return <Loading />;

  // Only the order's owner (the customer) may cancel — never an admin.
  const isOwner = order.customer ? order.customer.id === user?.id : true;
  const canCancel = isOwner && !CANCEL_BLOCKED.includes(order.status);

  return (
    <div className="wrap page">
      <Link to={ordersPath} className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
        <IconChevronLeft size={16} /> All orders
      </Link>

      <div className="spread" style={{ marginBottom: 20, alignItems: 'flex-start' }}>
        <div>
          <p className="eyebrow">Order #{order.id.slice(-6)}</p>
          <h2>Placed {dateShort(order.createdAt)}</h2>
        </div>
        <span className={`status ${statusClass(order.status)}`}>{order.status}</span>
      </div>

      <div className="cart-layout">
        <div className="panel">
          {order.items.map((it, i) => (
            <div className="line-item" key={i}>
              <img src={imageUrl(it.image)} alt={it.name} />
              <div className="stack">
                <strong>{it.name}</strong>
                <span className="muted mono" style={{ fontSize: '0.85rem' }}>
                  Size {it.size} · Qty {it.quantity}
                </span>
              </div>
              <span className="mono">{money(it.price * it.quantity)}</span>
            </div>
          ))}
        </div>

        <aside className="panel summary">
          <h3 style={{ marginBottom: 12 }}>Details</h3>
          <p className="muted" style={{ fontSize: '0.8rem', marginBottom: 2 }}>
            Delivery to
          </p>
          <p style={{ marginBottom: 12 }}>{order.address}</p>
          {order.customer && (
            <div className="sum-row">
              <span>Customer</span>
              <span className="mono" style={{ fontSize: '0.82rem' }}>
                {order.customer.email}
              </span>
            </div>
          )}
          <div className="sum-row">
            <span>Payment</span>
            <span>{order.paymentMethod}</span>
          </div>
          <div className="sum-row total">
            <span>Total</span>
            <span className="mono">{money(order.totalPrice)}</span>
          </div>

          {isAdmin &&
            (order.status === 'cancelled' ? (
              <p className="muted" style={{ marginTop: 16, fontSize: '0.85rem' }}>
                This order was cancelled by the customer and can&rsquo;t be changed.
              </p>
            ) : (
              <div className="field" style={{ marginTop: 16 }}>
                <label>Update status (admin)</label>
                <Select
                  value={order.status}
                  onChange={(v) => changeStatus(v)}
                  options={ADMIN_STATUS_OPTIONS}
                  disabled={busy}
                  ariaLabel="Update order status"
                />
              </div>
            ))}

          <button
            className="btn btn-block"
            style={{ marginTop: 16 }}
            onClick={downloadInvoice}
            disabled={downloading}
          >
            <IconDownload size={18} /> {downloading ? 'Preparing…' : 'Download invoice'}
          </button>
          {canCancel && (
            <button
              className="btn btn-danger btn-block"
              style={{ marginTop: 10 }}
              disabled={busy}
              onClick={cancel}
            >
              Cancel order
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
