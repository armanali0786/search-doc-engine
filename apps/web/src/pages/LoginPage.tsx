import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SpikeMark } from '../components/SpikeMark.js';
import { useAuth } from '../hooks/useAuth.js';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setError(null);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  }

  return (
    <div className="container-editorial">
      <div className="auth-page-wrapper">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <SpikeMark size={32} color="#00ED64" />
          <h1 style={{ marginTop: '0.75rem', fontSize: '2.5rem', marginBottom: '0.25rem' }}>Welcome Back</h1>
          <p className="text-muted" style={{ fontSize: '0.95rem' }}>
            Sign in to access DocEngine document indexing &amp; search.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary" style={{ height: '46px', marginTop: '0.5rem', width: '100%' }}>
            Sign in
          </button>
        </form>

        {error && <p className="error-text" style={{ textAlign: 'center', marginTop: '1rem' }}>{error}</p>}

        <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#00684A', fontWeight: 600, textDecoration: 'none' }}>
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
