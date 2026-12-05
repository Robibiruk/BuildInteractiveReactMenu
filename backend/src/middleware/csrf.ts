import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import { CSRF_COOKIE } from '../lib/cookies.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function verifyOriginAndCsrf(req: Request, res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method)) return next();

  const origin = req.headers.origin;
  if (origin && origin !== env.APP_ORIGIN) {
    return res.status(403).json({ error: 'Invalid request origin' });
  }

  // Login and MFA verify are exempt from double-submit CSRF cookie (origin check still applies)
  if (
    req.path === '/auth/login' ||
    req.path === '/auth/mfa/verify'
  ) {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.headers['x-csrf-token'];
  if (!cookieToken || typeof headerToken !== 'string' || cookieToken !== headerToken) {
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }

  return next();
}
