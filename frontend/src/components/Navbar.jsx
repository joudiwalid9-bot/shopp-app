import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import {
  IconSearch,
  IconHeart,
  IconBag,
  IconMenu,
  IconClose,
  IconLogout,
  IconChart,
  IconBox,
} from './Icons';
import { ThemeToggle } from './ThemeToggle';
import { NavSearch } from './NavSearch';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { initials } from '../lib/format';

export function Navbar() {
  const { isAuthed, isAdmin, user, logout } = useAuth();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();

  const [q, setQ] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function onDoc(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  function onSearch(e) {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/shop?search=${encodeURIComponent(term)}` : '/shop');
    setMobileOpen(false);
  }

  function doLogout() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  return (
    <header className="nav">
      <div className="wrap nav-inner">
        <Link to="/" className="brand" aria-label="Tag — home">
          <span className="brandmark" aria-hidden="true">
            T
          </span>
          Tag
        </Link>

        <nav className="nav-links" aria-label="Primary">
          {isAdmin ? (
            <NavLink to="/admin" className="nav-link">
              Dashboard
            </NavLink>
          ) : (
            <NavLink to="/shop" className="nav-link">
              Shop
            </NavLink>
          )}
        </nav>

        <NavSearch />

        <div className="nav-right">
          <ThemeToggle />

          {!isAdmin && (
            <>
              <Link to="/wishlist" className="iconbtn" aria-label="Wishlist">
                <IconHeart size={20} />
                {isAuthed && wishlist.count > 0 && (
                  <span className="count-badge">{wishlist.count}</span>
                )}
              </Link>

              <Link to="/cart" className="iconbtn" aria-label="Cart">
                <IconBag size={20} />
                {isAuthed && cart.count > 0 && <span className="count-badge">{cart.count}</span>}
              </Link>
            </>
          )}

          {isAuthed ? (
            <div style={{ position: 'relative' }} ref={menuRef}>
              <button
                className="menu-user"
                onClick={() => setMenuOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Account menu"
              >
                <span className="avatar">{initials(user.name)}</span>
              </button>
              {menuOpen && (
                <div className="dropdown" role="menu">
                  <div style={{ padding: '8px 11px' }}>
                    <div style={{ fontWeight: 600 }}>{user.name}</div>
                    <div className="muted" style={{ fontSize: '0.8rem' }}>
                      {user.email}
                    </div>
                  </div>
                  <hr className="divider" />
                  {isAdmin ? (
                    <Link to="/admin" role="menuitem" onClick={() => setMenuOpen(false)}>
                      <IconChart size={17} /> Dashboard
                    </Link>
                  ) : (
                    <Link to="/orders" role="menuitem" onClick={() => setMenuOpen(false)}>
                      <IconBox size={17} /> My orders
                    </Link>
                  )}
                  <button role="menuitem" onClick={doLogout}>
                    <IconLogout size={17} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-sm btn-primary" style={{ marginLeft: 4 }}>
              Sign in
            </Link>
          )}

          <button
            className="iconbtn nav-burger"
            aria-label="Menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <IconClose size={22} /> : <IconMenu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="wrap mobile-menu">
          <form
            className="nav-search"
            onSubmit={onSearch}
            role="search"
            style={{ display: 'flex' }}
          >
            <IconSearch size={17} />
            <input
              className="input"
              placeholder="Search…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              style={{ width: '100%' }}
              aria-label="Search products"
            />
          </form>
          {!isAdmin && (
            <NavLink to="/shop" className="nav-link" onClick={() => setMobileOpen(false)}>
              Shop
            </NavLink>
          )}
          {!isAdmin && (
            <>
              <NavLink to="/wishlist" className="nav-link" onClick={() => setMobileOpen(false)}>
                Wishlist
              </NavLink>
              <NavLink to="/cart" className="nav-link" onClick={() => setMobileOpen(false)}>
                Cart
              </NavLink>
            </>
          )}
          {isAuthed && !isAdmin && (
            <NavLink to="/orders" className="nav-link" onClick={() => setMobileOpen(false)}>
              My orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className="nav-link" onClick={() => setMobileOpen(false)}>
              Dashboard
            </NavLink>
          )}
          {!isAuthed && (
            <NavLink to="/login" className="nav-link" onClick={() => setMobileOpen(false)}>
              Sign in
            </NavLink>
          )}
        </div>
      )}
    </header>
  );
}
