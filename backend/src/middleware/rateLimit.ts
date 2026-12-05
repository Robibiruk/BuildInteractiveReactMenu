import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { getClientIp } from '../lib/cookies.js';

export function rateLimit(opts: { prefix: string; max: number; windowMs: number }) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const ip = getClientIp(req);
    const key = `${opts.prefix}:${ip}`;
    const now = new Date();
    const resetAt = new Date(now.getTime() + opts.windowMs);

    try {
      const existing = await prisma.rateLimitBucket.findUnique({ where: { key } });

      if (!existing || existing.resetAt <= now) {
        await prisma.rateLimitBucket.upsert({
          where: { key },
          update: { count: 1, resetAt },
          create: { key, count: 1, resetAt },
        });
        return next();
      }

      if (existing.count >= opts.max) {
        const retrySec = Math.max(1, Math.ceil((existing.resetAt.getTime() - now.getTime()) / 1000));
        res.setHeader('Retry-After', String(retrySec));
        return res.status(429).json({ error: 'Too many attempts. Please try again later.' });
      }

      await prisma.rateLimitBucket.update({
        where: { key },
        data: { count: { increment: 1 } },
      });
      return next();
    } catch {
      return next();
    }
  };
}
