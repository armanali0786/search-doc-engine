import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { SpikeMark } from './SpikeMark.js';

export function NavBar() {
  const { isAuthenticated, email, logout } = useAuth();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initial = email ? email.charAt(0).toUpperCase() : 'U';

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
          <div ref={dropdownRef} style={{ position: 'relative' }}>
            {/* User Profile Pill Button */}
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                backgroundColor: '#ffffff',
                border: '1px solid var(--color-border)',
                borderRadius: '24px',
                padding: '4px 12px 4px 5px',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                transition: 'all 0.15s ease',
              }}
            >
              {/* Avatar Circle */}
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#cc785c',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                {initial}
                {/* Active Indicator Dot */}
                <span
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#10b981',
                    border: '1.5px solid #ffffff',
                  }}
                />
              </div>

              {/* User Email */}
              <span
                style={{
                  fontSize: '0.85rem',
                  color: '#141413',
                  fontWeight: 500,
                  maxWidth: '180px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {email}
              </span>

              {/* Dropdown Arrow */}
              <span style={{ fontSize: '0.75rem', color: '#71717a' }}>
                {dropdownOpen ? '▲' : '▼'}
              </span>
            </button>

            {/* Profile Dropdown Menu Card */}
            {dropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  width: '260px',
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: '0 12px 32px rgba(0,0,0,0.12)',
                  padding: '1.25rem',
                  zIndex: 1000,
                  animation: 'fadeIn 0.15s ease-out',
                }}
              >
                {/* User Info Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--color-border)' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: '#cc785c',
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '1.1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {initial}
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#141413', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {email}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#71717a' }}>
                      🟢 Active Developer
                    </span>
                  </div>
                </div>

                {/* Profile Links & Quick Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1rem' }}>
                  <Link
                    to="/upload"
                    onClick={() => setDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      padding: '8px 10px',
                      fontSize: '0.85rem',
                      color: '#141413',
                      textDecoration: 'none',
                      borderRadius: '6px',
                      backgroundColor: '#faf9f5',
                    }}
                  >
                    📁 My Uploaded Documents
                  </Link>

                  <Link
                    to="/analytics"
                    onClick={() => setDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      padding: '8px 10px',
                      fontSize: '0.85rem',
                      color: '#141413',
                      textDecoration: 'none',
                      borderRadius: '6px',
                      backgroundColor: '#faf9f5',
                    }}
                  >
                    📊 Telemetry &amp; Metrics
                  </Link>

                  <Link
                    to="/engineering"
                    onClick={() => setDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.6rem',
                      padding: '8px 10px',
                      fontSize: '0.85rem',
                      color: '#141413',
                      textDecoration: 'none',
                      borderRadius: '6px',
                      backgroundColor: '#faf9f5',
                    }}
                  >
                    🧠 CS Engineering Portal
                  </Link>
                </div>

                {/* Logout Action */}
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  style={{
                    width: '100%',
                    padding: '9px 14px',
                    backgroundColor: '#fee2e2',
                    color: '#991b1b',
                    border: '1px solid #fca5a5',
                    borderRadius: '6px',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'background-color 0.15s ease',
                  }}
                >
                  🚪 Log out
                </button>
              </div>
            )}
          </div>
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
