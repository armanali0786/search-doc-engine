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
          <SpikeMark size={20} color="#50ab76" />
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
            {/* MongoDB User Profile Pill Button */}
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                backgroundColor: '#ffffff',
                border: '1px solid var(--color-hairline-strong)',
                borderRadius: '9999px',
                padding: '4px 14px 4px 5px',
                cursor: 'pointer',
                boxShadow: 'rgba(0, 30, 43, 0.08) 0px 2px 6px 0px',
                transition: 'all 0.15s ease',
              }}
            >
              {/* Avatar Circle in Bright MongoDB Green */}
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: '#50ab76',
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
                    backgroundColor: '#00684A',
                    border: '1.5px solid #ffffff',
                  }}
                />
              </div>

              {/* User Email */}
              <span
                style={{
                  fontSize: '0.85rem',
                  color: '#001E2B',
                  fontWeight: 600,
                  maxWidth: '180px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {email}
              </span>

              {/* Dropdown Arrow */}
              <span style={{ fontSize: '0.75rem', color: '#5C6F84' }}>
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
                  width: '270px',
                  backgroundColor: '#ffffff',
                  border: '1px solid var(--color-hairline)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'rgba(0, 30, 43, 0.12) 0px 12px 24px -4px',
                  padding: '1.25rem',
                  zIndex: 1000,
                }}
              >
                {/* User Info Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--color-hairline)' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      backgroundColor: '#50ab76',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '1.15rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {initial}
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#001E2B', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {email}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#00684A', fontWeight: 600 }}>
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
                      padding: '9px 12px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: '#001E2B',
                      textDecoration: 'none',
                      borderRadius: '8px',
                      backgroundColor: '#E6F7ED',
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
                      padding: '9px 12px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: '#001E2B',
                      textDecoration: 'none',
                      borderRadius: '8px',
                      backgroundColor: '#F9FBFA',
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
                      padding: '9px 12px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: '#001E2B',
                      textDecoration: 'none',
                      borderRadius: '8px',
                      backgroundColor: '#F9FBFA',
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
                    backgroundColor: '#FFEBEB',
                    color: '#E11D48',
                    border: '1px solid #FFC2C2',
                    borderRadius: '9999px',
                    fontWeight: 700,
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
            <Link to="/register" className="btn-primary" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>
              Try DocEngine
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
