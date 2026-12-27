import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../api';
import { setToken } from '../../auth';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionExpired = searchParams.get('session') === 'expired';
  const nextAfterLogin = searchParams.get('next');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { token } = await api.adminPasscodeLogin(passcode);
      setToken(token);
      const destination =
        nextAfterLogin && nextAfterLogin.startsWith('/admin') ? nextAfterLogin : '/admin/dashboard';
      navigate(destination, { replace: true });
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
          {sessionExpired && (
            <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 px-3 py-2 mb-4" role="status">
              Your admin session ended. Sign in again with your passcode.
            </p>
          )}
          <label className="block text-xs uppercase tracking-wide text-forest-600 mb-6">
            Passcode
            <input
              type="password"
              required
              autoComplete="current-password"
              inputMode="numeric"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="mt-2 w-full border border-sand-200 px-3 py-2"
            />
          </label>
          {error && <p className="text-sm text-red-700 mb-4">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <Link to="/" className="block text-center text-sm text-sand-200/80 mt-6 hover:text-sand-50">
          ← Back to website
        </Link>
      </div>
    </div>
  );
}