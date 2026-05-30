import { prisma } from '../lib/prisma.js';

export interface AwardedBadge {
  slug: string;
  title: string;
  description: string;
  icon: string;
}

/**
 * Evaluate all badge criteria for a user and award any newly earned badges.
 * Returns the list of badges awarded in this call (for UI celebration).
 */
export async function evaluateBadges(userId: string): Promise<AwardedBadge[]> {
  const [user, completedLessons, passedExams, perfectQuizzes, totalModules, completedByModule, allBadges, ownedBadges] =
    await Promise.all([
      prisma.user.findUniqueOrThrow({ where: { id: userId } }),
      prisma.userLessonProgress.count({ where: { userId, status: 'COMPLETED' } }),
      prisma.attempt.count({ where: { userId, type: 'EXAM', passed: true } }),
      prisma.attempt.count({ where: { userId, type: 'QUIZ', passed: true, score: { gt: 0 } } }),
      prisma.module.count(),
      prisma.module.findMany({
        select: {
          id: true,
          lessons: { select: { id: true } },
        },
      }),
      prisma.badge.findMany(),
      prisma.userBadge.findMany({ where: { userId }, select: { badgeId: true } }),
    ]);

  // Determine how many modules are fully completed.
  const completedLessonIds = new Set(
    (
      await prisma.userLessonProgress.findMany({
        where: { userId, status: 'COMPLETED' },
        select: { lessonId: true },
      })
    ).map((p) => p.lessonId),
  );
  const fullyCompletedModules = completedByModule.filter(
    (m) => m.lessons.length > 0 && m.lessons.every((l) => completedLessonIds.has(l.id)),
  ).length;

  // Check for a perfect quiz (all answers correct).
  const perfectQuiz = await prisma.attempt.findFirst({
    where: { userId, type: 'QUIZ', finishedAt: { not: null } },
    select: { score: true, total: true },
    orderBy: { score: 'desc' },
  });
  const hasPerfectQuiz = Boolean(perfectQuiz && perfectQuiz.total > 0 && perfectQuiz.score === perfectQuiz.total);

  const criteria: Record<string, boolean> = {
    'first-lesson': completedLessons >= 1,
    'streak-7': user.currentStreak >= 7 || user.longestStreak >= 7,
    'perfect-quiz': hasPerfectQuiz || perfectQuizzes > 0 ? hasPerfectQuiz : false,
    'module-master': fullyCompletedModules >= 1,
    'all-modules': totalModules > 0 && fullyCompletedModules >= totalModules,
    'exam-passed': passedExams >= 1,
    'level-5': user.level >= 5,
    'level-10': user.level >= 10,
  };

  const owned = new Set(ownedBadges.map((b) => b.badgeId));
  const awarded: AwardedBadge[] = [];

  for (const badge of allBadges) {
    if (owned.has(badge.id)) continue;
    if (criteria[badge.slug]) {
      try {
        await prisma.userBadge.create({ data: { userId, badgeId: badge.id } });
        awarded.push({
          slug: badge.slug,
          title: badge.title,
          description: badge.description,
          icon: badge.icon,
        });
      } catch {
        // Unique constraint race — already owned, ignore.
      }
    }
  }

  return awarded;
}
