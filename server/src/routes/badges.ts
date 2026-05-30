import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthedRequest } from '../middleware/auth.js';

export const badgesRouter = Router();

badgesRouter.use(requireAuth);

// All badges with earned state for the current user.
badgesRouter.get('/', async (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const [badges, earned] = await Promise.all([
    prisma.badge.findMany({ orderBy: { order: 'asc' } }),
    prisma.userBadge.findMany({ where: { userId } }),
  ]);
  const earnedMap = new Map(earned.map((e) => [e.badgeId, e.earnedAt]));

  res.json(
    badges.map((b) => ({
      slug: b.slug,
      title: b.title,
      description: b.description,
      icon: b.icon,
      earned: earnedMap.has(b.id),
      earnedAt: earnedMap.get(b.id) ?? null,
    })),
  );
});
