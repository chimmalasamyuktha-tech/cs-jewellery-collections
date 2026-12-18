import { ArrowRight, KeyRound, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { UserProfile } from '../types.ts';
import type { AppView } from './Header.tsx';

interface AuthViewProps {
  mode: 'login' | 'register';
  onAuthSuccess: (token: string, user: UserProfile) => void;
  onSwitchMode: (view: AppView) => void;
}

export function AuthView({ mode, onAuthSuccess, onSwitchMode }: AuthViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body =
        mode === 'login'
          ? { email, password }
          : { name, email, phone, city, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        setLoading(false);
        return;
      }
      onAuthSuccess(data.token, data.user);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/demo', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Demo sign-in failed.');
        setLoading(false);
        return;
      }
      onAuthSuccess(data.token, data.user);
    } catch {
      setError('Network error during demo sign-in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-14">
      <div className="bg-white border border-[#E6DCCB] rounded-lg p-8 sm:p-10 space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#8B621B] font-medium">
            Sri Anandha Client Vault
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-[#1E1612]">
            {mode === 'login' ? 'Sign In to Your Account' : 'Create Bridal Account'}
          </h1>
          <p className="mt-2 text-sm text-[#5A4A42]">
            {mode === 'login'
              ? 'Access your saved wishlist, cart, quiz coupons, and insured order tracking.'
              : 'Save bridal selections across sessions, earn 10% quiz coupons, and manage orders.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#4A3B34] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Meenakshi Ramanathan"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#4A3B34] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98401 00000"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4A3B34] mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Madurai, Tamil Nadu"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-[#4A3B34] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A3B34] mb-1.5">
              Password (minimum 6 characters)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
            />
          </div>

          {error && (
            <p className="text-xs text-[#9B1C2E] bg-[#FDF2F3] border border-[#F5C6CB] rounded p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18] disabled:opacity-60 transition-colors"
          >
            {mode === 'login' ? <KeyRound className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            <span>
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </span>
          </button>
        </form>

        <div className="pt-4 border-t border-[#E6DCCB] space-y-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleDemoLogin()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#F3EDE2] text-[#1E1612] border border-[#DFD3C0] rounded-md hover:bg-[#E7DEC9] transition-colors"
          >
            <span>Quick Test: Sign In as Demo Customer (Ananya Sundaram)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <p className="text-xs text-center text-[#5A4A42]">
            {mode === 'login' ? (
              <>
                New to Sri Anandha Jewelers?{' '}
                <button
                  type="button"
                  onClick={() => onSwitchMode('register')}
                  className="font-medium text-[#5C1222] underline"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => onSwitchMode('login')}
                  className="font-medium text-[#5C1222] underline"
                >
                  Sign in here
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
