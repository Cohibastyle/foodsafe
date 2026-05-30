import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthedRequest } from '../middleware/auth.js';

export const modulesRouter = Router();

modulesRouter.use(requireAuth);

// Skill-tree: all modules with their lessons and the user's progress/lock state.
modulesRouter.get('/', async (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const [modules, progress] = await Promise.all([
    prisma.module.findMany({
      orderBy: { order: 'asc' },
      include: {
        lessons: {
          orderBy: { order: 'asc' },
          include: { _count: { select: { questions: true, flashcards: true, sections: true } } },
        },
      },
    }),
    prisma.userLessonProgress.findMany({ where: { userId } }),
  ]);

  const progressByLesson = new Map(progress.map((p) => [p.lessonId, p]));

  let previousModuleComplete = true;
  const result = modules.map((mod) => {
    const lessons = mod.lessons.map((lesson, idx) => {
      const lp = progressByLesson.get(lesson.id);
      const prevLesson = idx > 0 ? mod.lessons[idx - 1] : null;
      const prevComplete = prevLesson
        ? progressByLesson.get(prevLesson.id)?.status === 'COMPLETED'
        : previousModuleComplete;
      return {
        id: lesson.id,
        slug: lesson.slug,
        title: lesson.title,
        type: lesson.type,
        order: lesson.order,
        xpReward: lesson.xpReward,
        counts: {
          questions: lesson._count.questions,
          flashcards: lesson._count.flashcards,
          sections: lesson._count.sections,
        },
        status: lp?.status ?? 'NOT_STARTED',
        bestScore: lp?.bestScore ?? null,
        locked: !prevComplete,
      };
    });

    const moduleComplete = lessons.length > 0 && lessons.every((l) => l.status === 'COMPLETED');
    const moduleLocked = !previousModuleComplete;
    const completedCount = lessons.filter((l) => l.status === 'COMPLETED').length;
    previousModuleComplete = moduleComplete;

    return {
      id: mod.id,
      slug: mod.slug,
      title: mod.title,
      description: mod.description,
      icon: mod.icon,
      order: mod.order,
      locked: moduleLocked,
      complete: moduleComplete,
      completedLessons: completedCount,
      totalLessons: lessons.length,
      lessons,
    };
  });

  res.json(result);
});
