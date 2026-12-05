import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { recordAuditLog } from '../lib/audit.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { asyncHandler } from '../lib/asyncHandler.js';

export const adminContentRouter = Router();

adminContentRouter.use(requireAdmin);

const SAFE_KEY_RE = /^[a-zA-Z0-9_-]{1,64}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const saveContentSchema = z.record(z.string(), z.unknown());

// GET /api/admin/content
adminContentRouter.get('/content', asyncHandler(async (_req: Request, res: Response) => {
  const rows = await prisma.siteContent.findMany();
  const content: Record<string, unknown> = {};
  for (const row of rows) {
    content[row.key] = row.data;
  }
  res.json({ content });
}));

// PUT /api/admin/content
adminContentRouter.put('/content', asyncHandler(async (req: Request, res: Response) => {
  const parsed = saveContentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid content payload' });
  }

  const updatedKeys: string[] = [];

  for (const [key, data] of Object.entries(parsed.data)) {
    if (!SAFE_KEY_RE.test(key) || FORBIDDEN_KEYS.has(key)) {
      return res.status(400).json({ error: `Invalid section key: ${key}` });
    }

    await prisma.siteContent.upsert({
      where: { key },
      update: { data: data as object },
      create: { key, data: data as object },
    });
    updatedKeys.push(key);
  }

  await recordAuditLog({
    req,
    userId: req.adminUser?.id,
    action: 'content.updated',
    status: 'ok',
    metadata: { sections: updatedKeys },
  });

  return res.json({ ok: true, updatedKeys });
}));

// GET /api/admin/sessions
adminContentRouter.get('/sessions', asyncHandler(async (req: Request, res: Response) => {
  const sessions = await prisma.adminSession.findMany({
    where: { userId: req.adminUser!.id, expiresAt: { gt: new Date() } },
    orderBy: { lastSeenAt: 'desc' },
  });

  res.json({
    sessions: sessions.map((s) => ({
      id: s.id,
      device: s.userAgent?.slice(0, 60) || 'Unknown device',
      ip: s.ipAddress || 'unknown',
      lastSeen: s.lastSeenAt.toISOString(),
      expiresAt: s.expiresAt.toISOString(),
      current: s.id === req.adminSessionId,
    })),
  });
}));

// DELETE /api/admin/sessions/:id
adminContentRouter.delete('/sessions/:id', asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (id === req.adminSessionId) {
    return res.status(400).json({ error: 'Cannot revoke the current active session. Use Sign out instead.' });
  }

  const deleted = await prisma.adminSession.deleteMany({
    where: { id, userId: req.adminUser!.id },
  });

  if (deleted.count === 0) {
    return res.status(404).json({ error: 'Session not found' });
  }

  await recordAuditLog({
    req,
    userId: req.adminUser?.id,
    action: 'auth.session.revoked',
    status: 'ok',
    metadata: { revokedSessionId: id },
  });

  return res.json({ ok: true });
}));

// GET /api/admin/audit-logs
adminContentRouter.get('/audit-logs', asyncHandler(async (_req: Request, res: Response) => {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  res.json({
    logs: logs.map((l) => ({
      id: l.id,
      timestamp: l.createdAt.toISOString().replace('T', ' ').slice(0, 19),
      action: l.action,
      status: l.status,
      ip: l.ipAddress || 'unknown',
      detail: l.metadata ? JSON.stringify(l.metadata) : '',
    })),
  });
}));
