import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './lib/env.js';
import { authRouter } from './routes/auth.js';
import { meRouter } from './routes/me.js';
import { modulesRouter } from './routes/modules.js';
import { lessonsRouter } from './routes/lessons.js';
import { quizzesRouter } from './routes/quizzes.js';
import { examRouter } from './routes/exam.js';
import { leaderboardRouter } from './routes/leaderboard.js';
import { badgesRouter } from './routes/badges.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    }),
  );
  app.use(express.json());
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'foodsafe-api' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/me', meRouter);
  app.use('/api/modules', modulesRouter);
  app.use('/api/lessons', lessonsRouter);
  app.use('/api/quizzes', quizzesRouter);
  app.use('/api/exam', examRouter);
  app.use('/api/leaderboard', leaderboardRouter);
  app.use('/api/badges', badgesRouter);

  // Centralized error handler.
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Unhandled error:', err);
    if (res.headersSent) return;
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
