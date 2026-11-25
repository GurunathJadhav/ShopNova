import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, LogOut, User as UserIcon } from 'lucide-react';
import {
  loginUser,
  logoutUser,
  signupUser,
  updateUserProfile,
} from '../services/authService';
import type { AuthUser } from '../types/auth';

interface AuthFormPageProps {
  mode: 'login' | 'signup';
  onSuccess: (user: AuthUser) => void;
  onSwitchMode: (mode: 'login' | 'signup') => void;
  onBackToShop: () => void;
}

export function AuthFormPage({
  mode,
  onSuccess,
  onSwitchMode,
  onBackToShop,
}: AuthFormPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const user =
        mode === 'signup'
          ? await signupUser({ name: name.trim(), email: email.trim(), password })
          : await loginUser({ email: email.trim(), password });
      onSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const isSignup = mode === 'signup';

  return (
    <div className="container auth-page">
      <button type="button" className="btn-link checkout-back-btn" onClick={onBackToShop}>
        <ArrowLeft size={16} />
        Back to Storefront
      </button>

      <div className="auth-card">
        <div className="checkout-card-header">
          <div>
            <span className="eyebrow">{isSignup ? 'Join Atelier' : 'Welcome Back'}</span>
            <h1 className="checkout-title">{isSignup ? 'Create Account' : 'Sign In'}</h1>
          </div>
          <UserIcon size={20} className="checkout-step-icon" aria-hidden="true" />
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="auth-form" noValidate>
          {isSignup && (
            <label className="checkout-field">
              <span>Full name</span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Alex Morgan"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
          )}

          <label className="checkout-field">
            <span>Email address</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="checkout-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && (
            <div className="checkout-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary checkout-submit-btn" disabled={submitting}>
            {submitting
              ? isSignup
                ? 'Creating Account...'
                : 'Signing In...'
              : isSignup
                ? 'Create Account'
                : 'Sign In'}
          </button>
        </form>

        <div className="auth-switch-row">
          <span>{isSignup ? 'Already have an account?' : 'New to Atelier?'}</span>
          <button
            type="button"
            className="btn-link"
            onClick={() => onSwitchMode(isSignup ? 'login' : 'signup')}
          >
            {isSignup ? 'Sign In' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ProfilePageProps {
  user: AuthUser | null;
  onUserUpdated: (user: AuthUser) => void;
  onLoggedOut: () => void;
  onNavigateAuth: (mode: 'login' | 'signup') => void;
  onViewOrders?: () => void;
  onBackToShop: () => void;
}

export function ProfilePage({
  user,
  onUserUpdated,
  onLoggedOut,
  onNavigateAuth,
  onViewOrders,
  onBackToShop,
}: ProfilePageProps) {
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setFullName(user?.fullName ?? '');
    setEmail(user?.email ?? '');
  }, [user]);

  if (!user) {
    return (
      <div className="container auth-page">
        <div className="catalog-empty" data-testid="profile-unauthenticated">
          <p className="catalog-empty-title">Sign in to view your profile</p>
          <p className="catalog-empty-hint">
            Access your saved details, preferences, and order history.
          </p>
          <div className="auth-empty-actions">
            <button type="button" className="btn-primary" onClick={() => onNavigateAuth('login')}>
              Sign In
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigateAuth('signup')}
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);

    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSaving(true);
    try {
      const updated = await updateUserProfile({
        fullName: fullName.trim(),
        email: email.trim(),
      });
      onUserUpdated(updated);
      setSavedNotice('Profile updated successfully.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logoutUser();
      onLoggedOut();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="container auth-page">
      <button type="button" className="btn-link checkout-back-btn" onClick={onBackToShop}>
        <ArrowLeft size={16} />
        Back to Storefront
      </button>

      <div className="auth-card profile-card" data-testid="profile-card">
        <div className="checkout-card-header">
          <div>
            <span className="eyebrow">Account</span>
            <h1 className="checkout-title">My Profile</h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {onViewOrders && (
              <button type="button" className="btn-secondary" onClick={onViewOrders}>
                My Orders
              </button>
            )}
            <span className="badge badge-success">{user.role}</span>
          </div>
        </div>

        <form onSubmit={(e) => void handleSave(e)} className="auth-form" noValidate>
          <label className="checkout-field">
            <span>Full name</span>
            <input
              type="text"
              name="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </label>

          <label className="checkout-field">
            <span>Email address</span>
            <input
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          {error && (
            <div className="checkout-error" role="alert">
              {error}
            </div>
          )}

          {savedNotice && (
            <div className="auth-success-banner" role="status">
              <CheckCircle2 size={16} />
              <span>{savedNotice}</span>
            </div>
          )}

          <div className="checkout-nav-actions is-split">
            <button
              type="button"
              className="btn-secondary"
              disabled={loggingOut}
              onClick={() => void handleLogout()}
            >
              <LogOut size={16} />
              {loggingOut ? 'Logging Out...' : 'Log Out'}
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
