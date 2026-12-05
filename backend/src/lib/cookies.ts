import type { Request, Response } from 'express';
import { isProd } from '../config/env.js';

export const SESSION_COOKIE = isProd ? '__Host-admin_session' : 'admin_session';
export const CHALLENGE_COOKIE = 'admin_mfa_challenge';
export const CSRF_COOKIE = 'admin_csrf';

export function setSessionCookie(res: Response, rawToken: string) {
  res.cookie(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    path: '/',
    maxAge: 12 * 60 * 60 * 1000, // 12h max
  });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    path: '/',
  });
}

export function setChallengeCookie(res: Response, rawToken: string) {
  res.cookie(CHALLENGE_COOKIE, rawToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    path: '/api/admin/auth',
    maxAge: 5 * 60 * 1000, // 5m
  });
}

export function clearChallengeCookie(res: Response) {
  res.clearCookie(CHALLENGE_COOKIE, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'strict',
    path: '/api/admin/auth',
  });
}

export function setCsrfCookie(res: Response, token: string) {
  res.cookie(CSRF_COOKIE, token, {
    httpOnly: false,
    secure: isProd,
    sameSite: 'strict',
    path: '/',
    maxAge: 12 * 60 * 60 * 1000,
  });
}

export function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string') return fwd.split(',')[0].trim();
  return req.ip || 'unknown';
}
