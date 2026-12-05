import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { sha256 } from '../lib/encryption.js';
import { SESSION_COOKIE, clearSessionCookie } from '../lib/cookies.js';

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  role: string;
  mfaEnabled: boolean;
}

declare global {
  namespace Express {
    interface Request {
      adminUser?: AuthenticatedAdmin;
      adminSessionId?: string;
    }
  }
}

const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const rawToken = req.cookies?.[SESSION_COOKIE];
  if (!rawToken || typeof rawToken !== 'string') {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const tokenHash = sha256(rawToken);
  const session = await prisma.adminSession.findUnique({
    where: { tokenHash },
    include: { user: true },
  });

  const now = new Date();
  if (
    !session ||
    !session.user.isActive ||
    session.expiresAt <= now ||
    now.getTime() - session.lastSeenAt.getTime() > IDLE_TIMEOUT_MS
  ) {
    if (session) {
      await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => {});
    }
    clearSessionCookie(res);
    return res.status(401).json({ error: 'Session expired' });
  }

  await prisma.adminSession.update({
    where: { id: session.id },
    data: { lastSeenAt: now },
  });

  req.adminSessionId = session.id;
  req.adminUser = {
    id: session.user.id,
    email: session.user.email,
    role: session.user.role,
    mfaEnabled: session.user.mfaEnabled,
  };

  return next();
}
