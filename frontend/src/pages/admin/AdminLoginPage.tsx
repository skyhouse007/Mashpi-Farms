import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { setToken } from '../../auth';

const skipAuth = import.meta.env.VITE_ADMIN_SKIP_AUTH === 'true';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { token } = await api.login(email, password);
      setToken(token);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-forest-950 px-6">
      <div className="w-full max-w-md">
        <form
          onSubmit={handleSubmit}
          className="bg-white p-10 border border-sand-200 shadow-2xl"
        >
          <h1 className="font-display text-3xl text-forest-950 mb-2">Admin</h1>
          <p className="text-sm text-forest-600 mb-6">Mashpi Farms — sign in at /admin</p>
          <label className="block text-xs uppercase tracking-wide text-forest-600 mb-4">
            Email
            <input
              type="email"
              required={!skipAuth}
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border border-sand-200 px-3 py-2"
            />
          </label>
          <label className="block text-xs uppercase tracking-wide text-forest-600 mb-6">
            Password
            <input
              type="password"
              required={!skipAuth}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full border border-sand-200 px-3 py-2"
            />
          </label>
          {error && <p className="text-sm text-red-700 mb-4">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        {skipAuth && (
          <div className="mt-6 bg-white/10 border border-sand-200/30 p-6 text-sand-100 text-sm">
            <p className="mb-3">
              No admin account yet? In local dev you can open the panel without signing in. Before production,
              turn off <code className="text-xs bg-white/20 px-1">VITE_ADMIN_SKIP_AUTH</code> and set{' '}
              <code className="text-xs bg-white/20 px-1">ADMIN_EMAIL</code> /{' '}
              <code className="text-xs bg-white/20 px-1">ADMIN_PASSWORD</code> in backend, then run{' '}
              <code className="text-xs bg-white/20 px-1">npm run seed</code>.
            </p>
            <Link
              to="/admin/dashboard"
              className="btn-outline border-sand-100 text-sand-50 hover:bg-sand-50 hover:text-forest-950 w-full text-center"
            >
              Continue without login (dev)
            </Link>
          </div>
        )}

        <Link to="/" className="block text-center text-sm text-sand-200/80 mt-6 hover:text-sand-50">
          ← Back to website
        </Link>
      </div>
    </div>
  );
}