import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '../lib/api';

export type AuthStatus = 'loading' | 'unauthenticated' | 'mfa_required' | 'authenticated';

export function useAdminAuth() {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [email, setEmail] = useState<string>('');

  const checkSession = useCallback(async () => {
    try {
      const res = await adminFetch('/api/auth/me');
      if (!res.ok) {
        setStatus('unauthenticated');
        return;
      }
      const data = await res.json();
      setEmail(data.email || '');
      setStatus(data.mfaVerified ? 'authenticated' : 'mfa_required');
    } catch {
      setStatus('unauthenticated');
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const logout = async () => {
    await adminFetch('/api/auth/logout', { method: 'POST' });
    setStatus('unauthenticated');
    setEmail('');
  };

  return { status, setStatus, email, setEmail, checkSession, logout };
}
