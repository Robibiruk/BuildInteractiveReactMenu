import React, { useState } from 'react';
import { adminFetch } from '../lib/api';

interface Props {
  onVerified: () => void;
}

export const AdminMfa: React.FC<Props> = ({ onVerified }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await adminFetch('/api/auth/mfa/verify', {
        method: 'POST',
        body: JSON.stringify({ code: code.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Invalid verification code');
        return;
      }
      onVerified();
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
              <p className="adm-brand-kicker">Two-Factor Security</p>
              <h1 className="adm-auth-title">Verify Identity</h1>
            </div>
          </div>

          <p className="adm-auth-sub">
            Enter the 6-digit code from your authenticator app or a single-use backup recovery code.
          </p>

          {error && <div className="adm-alert adm-alert--error">{error}</div>}

          <form className="adm-form" onSubmit={handleSubmit}>
            <div className="adm-field">
              <label className="adm-label" htmlFor="adm-mfa">Authenticator / Recovery Code</label>
              <input
                id="adm-mfa"
                type="text"
                inputMode="numeric"
                className="adm-input"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                autoComplete="one-time-code"
                autoFocus
                required
              />
            </div>

            <button
              type="submit"
              className="adm-btn adm-btn--primary adm-btn--full"
              disabled={submitting}
            >
              {submitting ? 'Checking…' : 'Verify & Enter'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
