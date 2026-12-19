import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { orderApi } from '../api';
import { errMessage } from '../api/client';
import { money } from '../lib/format';
import { Empty } from '../components/State';

export default function Checkout() {
  const { cart, refresh, markEmptied } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [address, setAddress] = useState('');
  const [placing, setPlacing] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function placeOrder(e) {
    e.preventDefault();
    if (address.trim().length < 5) {
      setErr('Please enter a full delivery address (at least 5 characters).');
      return;
    }
    setErr('');
    setPlacing(true);
    try {
      const order = await orderApi.place(address.trim());
      markEmptied();
      toast.success('Order placed — cash on delivery');
      navigate(`/orders/${order.id}`);
    } catch (e2) {
      const m = errMessage(e2);
      setErr(m);
      toast.error(m);
    } finally {
      setPlacing(false);
    }
  }

  if (cart.items.length === 0) {
    return (
      <div className="wrap page">
        <Empty title="Your cart is empty">
          <Link to="/shop" className="btn btn-primary">
            Find something first
          </Link>
        </Empty>
      </div>
    );
  }

  return (
    <div className="wrap page">
      <div className="section-head">
        <div>
          <p className="eyebrow">Almost there</p>
          <h2>Checkout</h2>
        </div>
      </div>

      <div className="checkout-layout">
        <form onSubmit={placeOrder} className="panel">
          <h3 style={{ marginBottom: 4 }}>Delivery</h3>
          <p className="muted" style={{ marginBottom: 16, fontSize: '0.9rem' }}>
            We deliver and collect cash at the door. No card needed.
          </p>
          <div className="field">
            <label htmlFor="addr">Delivery address</label>
            <textarea
              id="addr"
              className="textarea"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, building, city — anything our courier needs."
            />
            {err && <span className="field-error">{err}</span>}
          </div>
          <div className="field" style={{ marginTop: 16 }}>
            <label>Payment</label>
            <div className="chip" aria-pressed="true" style={{ cursor: 'default', width: 'fit-content' }}>
              Cash on delivery
            </div>
          </div>
          <button className="btn btn-primary btn-block" style={{ marginTop: 20 }} disabled={placing}>
            {placing ? 'Placing order…' : `Place order · ${money(cart.totalPrice)}`}
          </button>
        </form>

        <aside className="panel summary">
          <h3 style={{ marginBottom: 12 }}>Your order</h3>
          {cart.items.map((it) => (
            <div className="sum-row" key={it.id}>
              <span>
                {it.name}{' '}
                <span className="muted mono">
                  ×{it.quantity} · {it.size}
                </span>
              </span>
              <span className="mono">{money(it.price * it.quantity)}</span>
            </div>
          ))}
          <div className="sum-row total">
            <span>Total</span>
            <span className="mono">{money(cart.totalPrice)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
