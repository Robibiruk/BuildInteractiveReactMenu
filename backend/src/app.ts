export const logger = console;
import express from 'express';
import cookieParser from 'cookie-parser';
import { authRouter } from './routes/auth.js';
import { publicContentRouter } from './routes/publicContent.js';
import { adminContentRouter } from './routes/adminContent.js';
import { verifyOriginAndCsrf } from './middleware/csrf.js';
import { requireAdmin } from './middleware/requireAdmin.js';

export const app = express();

app.set('trust proxy', 1);
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
app.use('/api', publicContentRouter);
app.use('/api/admin', verifyOriginAndCsrf, requireAdmin, adminContentRouter);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});
