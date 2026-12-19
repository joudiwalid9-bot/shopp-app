import { money } from '../lib/format';

// The signature hang-tag price stamp.
export function PriceTag({ amount, size }) {
  return <span className={`tag${size === 'lg' ? ' lg' : ''}`}>{money(amount)}</span>;
}
