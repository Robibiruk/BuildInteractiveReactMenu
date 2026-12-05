import React, { useState } from 'react';
import { adminFetch } from '../lib/api';

interface Props {
  onSuccess: (mfaRequired: boolean, email: string) => void;
}

export const AdminLogin: React.FC<Props> = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await adminFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Invalid credentials');
        return;
      }
      onSuccess(Boolean(data.mfaRequired), email.trim());
    } catch {
      setError('Unable to reach authentication server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="adm-root" data-adm-theme="dark">
      <div className="adm-auth-wrap">
        <div className="adm-auth-card">
          <div className="adm-auth-brand">
            <img src="/favicon-48.png" alt="ATI Coffee" className="adm-brand-mark adm-brand-mark--img" />
            <div>
              <p className="adm-brand-kicker">ATI Coffee</p>
              <h1 className="adm-auth-title">Owner Portal</h1>
            </div>
          </div>

          <p className="adm-auth-sub">
            Sign in with your administrator credentials to manage menu items, hero content, and shop details.
          </p>

          {error && <div className="adm-alert adm-alert--error">{error}</div>}

          <form className="adm-form" onSubmit={handleSubmit}>
            <div className="adm-field">
              <label className="adm-label" htmlFor="adm-email">Email</label>
              <input
                id="adm-email"
                type="email"
                className="adm-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@aticoffee.et"
                autoComplete="username"
                required
              />
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="adm-password">Password</label>
              <input
                id="adm-password"
                type="password"
                className="adm-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className="adm-btn adm-btn--primary adm-btn--full"
              disabled={submitting}
            >
              {submitting ? 'Verifying…' : 'Continue'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
