import { Router, type Request, type Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../lib/asyncHandler.js';

export const publicContentRouter = Router();

publicContentRouter.get('/content', asyncHandler(async (_req: Request, res: Response) => {
  const rows = await prisma.siteContent.findMany();
  const content: Record<string, unknown> = {};
  for (const row of rows) {
    content[row.key] = row.data;
  }
  res.json({ content });
}));
