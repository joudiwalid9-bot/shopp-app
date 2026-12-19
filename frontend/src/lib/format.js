// Small formatting helpers shared across the app.

export function imageUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;
  const base = import.meta.env.VITE_UPLOADS_URL || '';
  return base + path;
}

export function money(n) {
  const v = Number(n) || 0;
  return v.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function dateShort(d) {
  if (!d) return '';
  try {
    return new Date(d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  const out = parts.map((w) => (w[0] ? w[0].toUpperCase() : '')).join('');
  return out || '?';
}

// Map an order status to its CSS modifier class (see .status in app.css).
export function statusClass(status = '') {
  if (status === 'out for delivery') return 'out';
  return status.replace(/\s+/g, '-');
}

export const ORDER_STATUSES = [
  'received',
  'preparing',
  'out for delivery',
  'delivered',
  'cancelled',
];

// Statuses an admin can set. 'cancelled' is excluded — only the customer cancels.
export const ADMIN_STATUSES = ['received', 'preparing', 'out for delivery', 'delivered'];

// Ready-made options for the themed <Select> (built once, shared by the admin views).
export const ADMIN_STATUS_OPTIONS = ADMIN_STATUSES.map((s) => ({ value: s, label: s }));
