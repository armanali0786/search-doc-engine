import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { SpikeMark } from './SpikeMark.js';

export function NavBar() {
  const { isAuthenticated, email, logout } = useAuth();
  const location = useLocation();

  return (
    <header className="top-nav">
      <Link to="/" className="brand-group">
        <span className="spike-mark">
          <SpikeMark size={18} color="#cc785c" />
        </span>
        <span className="brand-name">DocEngine</span>
      </Link>

      <nav className="nav-center">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
          Home
        </Link>
        <Link to="/upload" className={`nav-link ${location.pathname === '/upload' ? 'active' : ''}`}>
          Upload
        </Link>
        <Link to="/search" className={`nav-link ${location.pathname === '/search' ? 'active' : ''}`}>
          Search
        </Link>
        <Link to="/analytics" className={`nav-link ${location.pathname === '/analytics' ? 'active' : ''}`}>
          Analytics
        </Link>
        <Link to="/engineering" className={`nav-link ${location.pathname === '/engineering' ? 'active' : ''}`}>
          Engineering
        </Link>
      </nav>

      <div className="nav-right">
        {isAuthenticated ? (
          <>
            <span className="nav-user-chip">{email}</span>
            <button type="button" onClick={logout} className="btn-secondary" style={{ padding: '6px 14px', fontSize: '0.85rem' }}>
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">
              Sign in
            </Link>
            <Link to="/register" className="btn-primary" style={{ padding: '6px 16px', fontSize: '0.85rem' }}>
              Try DocEngine
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
