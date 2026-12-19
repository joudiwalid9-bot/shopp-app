import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import { errMessage } from '../api/client';
import { imageUrl, money } from '../lib/format';
import { Loading, Empty } from '../components/State';

export default function Cart() {
  const { cart, loading, refresh, setQuantity, removeItem, clear } = useCart();
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function changeQty(it, next) {
    if (next < 1 || next === it.quantity) return;
    setBusyId(it.id);
    try {
      await setQuantity(it.id, next);
    } catch (e) {
      toast.error(errMessage(e) || 'Could not update the quantity');
    } finally {
      setBusyId(null);
    }
  }

  async function removeLine(it) {
    setBusyId(it.id);
    try {
      await removeItem(it.id);
      toast.success('Item removed');
    } catch {
      toast.error('Could not remove the item');
    } finally {
      setBusyId(null);
    }
  }

  async function onClear() {
    const ok = await confirm({
      title: 'Clear cart',
      message: 'Everything in your cart will be removed.',
      confirmLabel: 'Clear cart',
    });
    if (!ok) return;
    try {
      await clear();
      toast.success('Cart cleared');
    } catch {
      toast.error('Could not clear the cart');
    }
  }

  if (loading && cart.items.length === 0) return <Loading />;

  return (
    <div className="wrap page">
      <div className="section-head">
        <div>
          <p className="eyebrow">Your bag</p>
          <h2>Cart</h2>
        </div>
      </div>

      {cart.items.length === 0 ? (
        <Empty title="Your cart is empty">
          <Link to="/shop" className="btn btn-primary">
            Find something
          </Link>
        </Empty>
      ) : (
        <div className="cart-layout">
          <div>
            {cart.items.map((it) => (
              <div className="line-item" key={it.id}>
                <img src={imageUrl(it.image)} alt={it.name} />
                <div className="stack">
                  <strong>{it.name}</strong>
                  <span className="muted mono" style={{ fontSize: '0.85rem' }}>
                    Size {it.size} · {money(it.price)} each
                  </span>
                  <div className="qty-row">
                    <div className="qty">
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Decrease quantity"
                        onClick={() => changeQty(it, it.quantity - 1)}
                        disabled={busyId === it.id || it.quantity <= 1}
                      >
                        −
                      </button>
                      <span className="qty-val mono">{it.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        aria-label="Increase quantity"
                        onClick={() => changeQty(it, it.quantity + 1)}
                        disabled={busyId === it.id}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => removeLine(it)}
                      disabled={busyId === it.id}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <span className="mono">{money(it.price * it.quantity)}</span>
              </div>
            ))}
            <div className="row" style={{ marginTop: 16, gap: 10 }}>
              <button className="btn btn-danger btn-sm" onClick={onClear}>
                Clear cart
              </button>
              <Link to="/shop" className="btn btn-ghost btn-sm">
                Keep shopping
              </Link>
            </div>
          </div>

          <aside className="panel summary">
            <h3 style={{ marginBottom: 12 }}>Summary</h3>
            <div className="sum-row">
              <span>Items</span>
              <span className="mono">{cart.count}</span>
            </div>
            <div className="sum-row">
              <span>Payment</span>
              <span>Cash on delivery</span>
            </div>
            <div className="sum-row total">
              <span>Total</span>
              <span className="mono">{money(cart.totalPrice)}</span>
            </div>
            <button
              className="btn btn-primary btn-block"
              style={{ marginTop: 16 }}
              onClick={() => navigate('/checkout')}
            >
              Proceed to checkout
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
