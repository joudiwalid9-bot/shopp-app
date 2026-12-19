import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="wrap page">
      <div className="empty" style={{ paddingTop: 100 }}>
        <p className="eyebrow">404</p>
        <h3>This rail is empty</h3>
        <p>The page you&rsquo;re after isn&rsquo;t here.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: 16 }}>
          Back home
        </Link>
      </div>
    </div>
  );
}
