import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export function NavBar() {
  const { isAuthenticated, email, logout } = useAuth();

  return (
    <nav className="nav-bar">
      <Link to="/" className="brand">
        DocEngine
      </Link>
      <div className="nav-links">
        <Link to="/">Search</Link>
        <Link to="/upload">Upload</Link>
        <Link to="/analytics">Analytics</Link>
        {isAuthenticated ? (
          <>
            <span className="nav-user">{email}</span>
            <button type="button" onClick={logout}>
              Log out
            </button>
          </>
        ) : (
          <Link to="/login">Log in</Link>
        )}
      </div>
    </nav>
  );
}
