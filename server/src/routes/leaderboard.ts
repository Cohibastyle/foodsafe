import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthedRequest } from '../middleware/auth.js';

export const leaderboardRouter = Router();

leaderboardRouter.use(requireAuth);

// All-time leaderboard by XP, plus the requesting user's rank.
leaderboardRouter.get('/', async (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const top = await prisma.user.findMany({
    orderBy: [{ xp: 'desc' }, { createdAt: 'asc' }],
    take: 50,
    select: { id: true, displayName: true, xp: true, level: true, currentStreak: true },
  });

  const me = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { id: true, displayName: true, xp: true, level: true, currentStreak: true },
  });
  const higher = await prisma.user.count({ where: { xp: { gt: me.xp } } });

  res.json({
    leaders: top.map((u, idx) => ({
      rank: idx + 1,
      id: u.id,
      displayName: u.displayName,
      xp: u.xp,
      level: u.level,
      currentStreak: u.currentStreak,
      isMe: u.id === userId,
    })),
    me: { rank: higher + 1, ...me },
  });
});
