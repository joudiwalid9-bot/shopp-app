import { Navigate, useLocation } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import { Loading } from './State';

export function ProtectedRoute({ children }) {
  const { isAuthed, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!isAuthed) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}

export function AdminRoute({ children }) {
  const { isAuthed, isAdmin, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!isAuthed) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

// Registered customers only. Admins manage the shop but can't shop, so they're
// redirected to their dashboard.
export function CustomerRoute({ children }) {
  const { isAuthed, isAdmin, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Loading />;
  if (!isAuthed) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  return children;
}
