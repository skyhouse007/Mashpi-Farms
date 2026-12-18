import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { safeRedirectPath } from '../lib/safeRedirect';
import { SignUp } from '@clerk/react';
import { api } from '../api';
import { setGuestSession } from '../guestAuth';
import { isClerkEnabled } from '../config/clerk';
import { clerkAppearance } from '../config/clerkAppearance';
import { ClerkAuthPage } from '../components/ClerkAuthPage';

export function SignUpPage() {
  const [searchParams] = useSearchParams();
  const redirectTo = safeRedirectPath(searchParams.get('redirect'));
  const signInTo = `/login?redirect=${encodeURIComponent(redirectTo)}`;

  if (isClerkEnabled()) {
    return (
      <ClerkAuthPage>
        <SignUp
          routing="path"
          path="/sign-up"
          signInUrl={signInTo}
          fallbackRedirectUrl={redirectTo}
          forceRedirectUrl={redirectTo}
          appearance={clerkAppearance}
        />
      </ClerkAuthPage>
    );
  }

  return <GuestSignUpForm redirectTo={redirectTo} signInTo={signInTo} />;
}

function GuestSignUpForm({ redirectTo, signInTo }: { redirectTo: string; signInTo: string }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { token, user } = await api.guestRegister(name, email, password);
      setGuestSession(token, user);
      navigate(redirectTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="section-pad max-w-md mx-auto">
      <p className="text-xs uppercase tracking-widest text-gold-500 mb-2">Join us</p>
      <h1 className="font-display text-4xl text-forest-950 mb-2">Sign up</h1>
      <p className="text-sm text-forest-600 mb-8">
        {redirectTo.startsWith('/reservations')
          ? 'Create an account to continue your cottage booking request.'
          : 'Create a guest account for faster cottage bookings.'}
      </p>
      <form onSubmit={handleSubmit} className="bg-white border border-sand-200 p-5 sm:p-8 space-y-4">
        <label className="block text-xs uppercase tracking-wide text-forest-600">
          Full name
          <input
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full border border-sand-200 px-3 py-2 text-sm"
          />
        </label>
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
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full border border-sand-200 px-3 py-2 text-sm"
          />
        </label>
        <p className="text-xs text-forest-500">At least 8 characters.</p>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Creating account…' : 'Sign up'}
        </button>
      </form>
      <p className="text-sm text-forest-600 mt-6 text-center">
        Already have an account?{' '}
        <Link to={signInTo} className="text-forest-900 border-b border-gold-400">
          Log in
        </Link>
      </p>
    </div>
  );
}