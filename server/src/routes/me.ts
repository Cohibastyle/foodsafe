import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthedRequest } from '../middleware/auth.js';
import { refreshHearts, levelProgress, MAX_HEARTS, HEART_REGEN_MINUTES, computeHearts } from '../services/gamification.js';

export const meRouter = Router();

meRouter.use(requireAuth);

export async function buildProfile(userId: string) {
  let user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  user = await refreshHearts(user);

  const [badges, completedLessons, passedExam] = await Promise.all([
    prisma.userBadge.findMany({
      where: { userId },
      include: { badge: true },
      orderBy: { earnedAt: 'desc' },
    }),
    prisma.userLessonProgress.count({ where: { userId, status: 'COMPLETED' } }),
    prisma.attempt.findFirst({ where: { userId, type: 'EXAM', passed: true } }),
  ]);

  const progress = levelProgress(user.xp);

  // Minutes until the next heart regenerates (null if full).
  let nextHeartInMinutes: number | null = null;
  if (user.hearts < MAX_HEARTS) {
    const elapsed = (Date.now() - user.heartsUpdatedAt.getTime()) / 60000;
    nextHeartInMinutes = Math.max(0, Math.ceil(HEART_REGEN_MINUTES - (elapsed % HEART_REGEN_MINUTES)));
  }

  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    xp: user.xp,
    level: progress.level,
    levelProgress: {
      xpIntoLevel: progress.xpIntoLevel,
      xpForLevel: progress.xpForLevel,
      nextLevelXp: progress.nextLevelXp,
    },
    hearts: user.hearts,
    maxHearts: MAX_HEARTS,
    nextHeartInMinutes,
    currentStreak: user.currentStreak,
    longestStreak: user.longestStreak,
    lastActiveDate: user.lastActiveDate,
    completedLessons,
    examPassed: Boolean(passedExam),
    badges: badges.map((b) => ({
      slug: b.badge.slug,
      title: b.badge.title,
      description: b.badge.description,
      icon: b.badge.icon,
      earnedAt: b.earnedAt,
    })),
  };
}

meRouter.get('/', async (req: AuthedRequest, res) => {
  const profile = await buildProfile(req.userId!);
  res.json(profile);
});

const updateSchema = z.object({
  displayName: z.string().min(1).max(40),
});

meRouter.patch('/', async (req: AuthedRequest, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'displayName (1-40 chars) required' });
    return;
  }
  await prisma.user.update({
    where: { id: req.userId! },
    data: { displayName: parsed.data.displayName.trim() },
  });
  const profile = await buildProfile(req.userId!);
  res.json(profile);
});

export { computeHearts };
