import { Link } from 'react-router-dom';

import { IconChart, IconBag, IconBox, IconLayers } from './Icons';

// Consistent, icon'd cross-navigation shown on every admin page.
const TABS = [
  { to: '/admin', label: 'Dashboard', Icon: IconChart },
  { to: '/admin/orders', label: 'Orders', Icon: IconBag },
  { to: '/admin/products', label: 'Products', Icon: IconBox },
  { to: '/admin/categories', label: 'Categories', Icon: IconLayers },
];

// `current` is the path of the page rendering this, so it links to the others.
export function AdminNav({ current }) {
  return (
    <div className="row gap-s" style={{ flexWrap: 'wrap' }}>
      {TABS.filter((t) => t.to !== current).map(({ to, label, Icon }) => (
        <Link key={to} to={to} className="btn btn-sm btn-ghost">
          <Icon size={16} /> {label}
        </Link>
      ))}
    </div>
  );
}
