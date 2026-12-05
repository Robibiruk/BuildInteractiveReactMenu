import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { authenticator } from 'otplib';
import { prisma } from '../lib/prisma.js';
import { verifyPassword } from '../lib/password.js';
import { decryptSecret, generateRandomToken, sha256 } from '../lib/encryption.js';
import {
  CHALLENGE_COOKIE,
  clearChallengeCookie,
  clearSessionCookie,
  getClientIp,
  setChallengeCookie,
  setCsrfCookie,
  setSessionCookie,
} from '../lib/cookies.js';
import { recordAuditLog } from '../lib/audit.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(200),
});

const mfaVerifySchema = z.object({
  code: z.string().min(6).max(32),
});

// GET /api/admin/auth/me
authRouter.get('/me', requireAdmin, (req: Request, res: Response) => {
  const csrf = generateRandomToken(24);
  setCsrfCookie(res, csrf);
  res.json({ authenticated: true, user: req.adminUser });
});

// POST /api/admin/auth/login
authRouter.post(
  '/login',
  rateLimit({ prefix: 'login', max: 10, windowMs: 15 * 60 * 1000 }),
  async (req: Request, res: Response) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid email or password format' });
    }

    const email = parsed.data.email.trim().toLowerCase();
    const user = await prisma.adminUser.findUnique({ where: { email } });

    if (!user || !user.isActive) {
      await recordAuditLog({
        req,
        action: 'auth.login.failed',
        status: 'denied',
        metadata: { email, reason: 'unknown_or_inactive' },
      });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await verifyPassword(user.passwordHash, parsed.data.password);
    if (!valid) {
      await recordAuditLog({
        req,
        userId: user.id,
        action: 'auth.login.failed',
        status: 'denied',
        metadata: { reason: 'bad_password' },
      });
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!user.mfaEnabled) {
      return res.status(403).json({ error: 'MFA is not configured for this account' });
    }

    // Create short-lived MFA challenge (5m)
    const rawChallenge = generateRandomToken(32);
    await prisma.mfaChallenge.create({
      data: {
        tokenHash: sha256(rawChallenge),
        userId: user.id,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      },
    });

    setChallengeCookie(res, rawChallenge);
    await recordAuditLog({
      req,
      userId: user.id,
      action: 'auth.login.password_ok',
      status: 'ok',
    });

    return res.json({ status: 'mfa_required', email: user.email });
  }
);

// POST /api/admin/auth/mfa/verify
authRouter.post(
  '/mfa/verify',
  rateLimit({ prefix: 'mfa', max: 10, windowMs: 10 * 60 * 1000 }),
  async (req: Request, res: Response) => {
    const rawChallenge = req.cookies?.[CHALLENGE_COOKIE];
    if (!rawChallenge || typeof rawChallenge !== 'string') {
      return res.status(401).json({ error: 'MFA challenge expired. Please sign in again.' });
    }

    const parsed = mfaVerifySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid verification code' });
    }

    const challenge = await prisma.mfaChallenge.findUnique({
      where: { tokenHash: sha256(rawChallenge) },
      include: { user: { include: { mfa: true, recoveryCodes: { where: { usedAt: null } } } } },
    });

    if (!challenge || challenge.expiresAt <= new Date() || challenge.attempts >= 5) {
      if (challenge) {
        await prisma.mfaChallenge.delete({ where: { id: challenge.id } }).catch(() => {});
      }
      clearChallengeCookie(res);
      return res.status(401).json({ error: 'MFA challenge expired. Please sign in again.' });
    }

    const code = parsed.data.code.replace(/\s+/g, '');
    let verified = false;
    let usedRecoveryId: string | null = null;

    if (challenge.user.mfa) {
      const secret = decryptSecret(challenge.user.mfa.encryptedSecret);
      verified = authenticator.verify({ token: code, secret });
    }

    // Fallback: check single-use recovery codes
    if (!verified && code.length >= 8) {
      for (const rc of challenge.user.recoveryCodes) {
        if (await verifyPassword(rc.codeHash, code.toUpperCase())) {
          verified = true;
          usedRecoveryId = rc.id;
          break;
        }
      }
    }

    if (!verified) {
      await prisma.mfaChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      await recordAuditLog({
        req,
        userId: challenge.userId,
        action: 'auth.mfa.failed',
        status: 'denied',
      });
      return res.status(401).json({ error: 'Invalid authenticator or recovery code' });
    }

    if (usedRecoveryId) {
      await prisma.recoveryCode.update({
        where: { id: usedRecoveryId },
        data: { usedAt: new Date() },
      });
    }

    // Consume challenge & issue rotated session
    await prisma.mfaChallenge.delete({ where: { id: challenge.id } });
    clearChallengeCookie(res);

    const rawSession = generateRandomToken(32);
    const csrfToken = generateRandomToken(24);

    await prisma.adminSession.create({
      data: {
        tokenHash: sha256(rawSession),
        userId: challenge.user.id,
        ipAddress: getClientIp(req),
        userAgent: req.headers['user-agent']?.slice(0, 250) ?? null,
        expiresAt: new Date(Date.now() + 12 * 60 * 60 * 1000),
      },
    });

    setSessionCookie(res, rawSession);
    setCsrfCookie(res, csrfToken);

    await recordAuditLog({
      req,
      userId: challenge.user.id,
      action: usedRecoveryId ? 'auth.mfa.recovery_used' : 'auth.mfa.verified',
      status: 'ok',
    });

    return res.json({
      status: 'authenticated',
      user: {
        id: challenge.user.id,
        email: challenge.user.email,
        role: challenge.user.role,
        mfaEnabled: challenge.user.mfaEnabled,
      },
    });
  }
);

// POST /api/admin/auth/logout
authRouter.post('/logout', requireAdmin, async (req: Request, res: Response) => {
  if (req.adminSessionId) {
    await prisma.adminSession.delete({ where: { id: req.adminSessionId } }).catch(() => {});
  }
  clearSessionCookie(res);
  await recordAuditLog({
    req,
    userId: req.adminUser?.id,
    action: 'auth.logout',
    status: 'ok',
  });
  res.json({ ok: true });
});
