import type { Request } from 'express';
import { prisma } from './prisma.js';
import { getClientIp } from './cookies.js';

export async function recordAuditLog(params: {
  req: Request;
  userId?: string | null;
  action: string;
  status?: 'ok' | 'warn' | 'denied';
  metadata?: Record<string, unknown>;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId ?? null,
        action: params.action,
        status: params.status ?? 'ok',
        ipAddress: getClientIp(params.req),
        userAgent: params.req.headers['user-agent']?.slice(0, 250) ?? null,
        metadata: (params.metadata ?? {}) as object,
      },
    });
  } catch {
    // Audit write failure should never crash auth flow
  }
}
