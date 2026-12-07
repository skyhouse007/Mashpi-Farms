import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SignIn } from '@clerk/react';
import { api } from '../api';
import { setGuestSession } from '../guestAuth';
import { isClerkEnabled } from '../config/clerk';
import { clerkAppearance } from '../config/clerkAppearance';
import { ClerkAuthPage } from '../components/ClerkAuthPage';

export function LoginPage() {
  if (isClerkEnabled()) {
    return (
      <ClerkAuthPage>
        <SignIn
          routing="path"
          path="/login"
          signUpUrl="/sign-up"
          fallbackRedirectUrl="/"
          forceRedirectUrl="/"
          appearance={clerkAppearance}
        />
      </ClerkAuthPage>
    );
  }

  return <GuestLoginForm />;
}

function GuestLoginForm() {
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
      const { token, user } = await api.guestLogin(email, password);
      setGuestSession(token, user);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="section-pad max-w-md mx-auto">
      <p className="text-xs uppercase tracking-widest text-gold-500 mb-2">Welcome back</p>
      <h1 className="font-display text-4xl text-forest-950 mb-2">Log in</h1>
      <p className="text-sm text-forest-600 mb-8">Access your Mashpi bookings and profile.</p>
      <form onSubmit={handleSubmit} className="bg-white border border-sand-200 p-5 sm:p-8 space-y-4">
        <label className="block text-xs uppercase tracking-wide text-forest-600">
          Email
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full border border-sand-200 px-3 py-2 text-sm"
          />
        </label>
        <label className="block text-xs uppercase tracking-wide text-forest-600">
          Password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full border border-sand-200 px-3 py-2 text-sm"
          />
        </label>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Signing in…' : 'Log in'}
        </button>
      </form>
      <p className="text-sm text-forest-600 mt-6 text-center">
        New to Mashpi?{' '}
        <Link to="/sign-up" className="text-forest-900 border-b border-gold-400">
          Create an account
        </Link>
      </p>
    </div>
  );
}