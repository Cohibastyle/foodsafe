import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthedRequest } from '../middleware/auth.js';
import { applyActivity } from '../services/gamification.js';
import { evaluateBadges } from '../services/badges.js';

export const lessonsRouter = Router();

lessonsRouter.use(requireAuth);

// Get a single lesson's content. Quiz questions are returned WITHOUT correct flags.
lessonsRouter.get('/:slug', async (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const lesson = await prisma.lesson.findUnique({
    where: { slug: req.params.slug },
    include: {
      module: true,
      sections: { orderBy: { order: 'asc' } },
      flashcards: { orderBy: { order: 'asc' } },
      questions: {
        orderBy: { difficulty: 'asc' },
        include: { choices: { orderBy: { order: 'asc' } } },
      },
    },
  });

  if (!lesson) {
    res.status(404).json({ error: 'Lesson not found' });
    return;
  }

  const progress = await prisma.userLessonProgress.findUnique({
    where: { userId_lessonId: { userId, lessonId: lesson.id } },
  });

  res.json({
    id: lesson.id,
    slug: lesson.slug,
    title: lesson.title,
    type: lesson.type,
    xpReward: lesson.xpReward,
    module: { slug: lesson.module.slug, title: lesson.module.title, icon: lesson.module.icon },
    status: progress?.status ?? 'NOT_STARTED',
    bestScore: progress?.bestScore ?? null,
    sections: lesson.sections.map((s) => ({ heading: s.heading, body: s.bodyMarkdown })),
    flashcards: lesson.flashcards.map((f) => ({ front: f.front, back: f.back })),
    questions: lesson.questions.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      choices: q.choices.map((c) => ({ id: c.id, text: c.text })),
    })),
  });
});

// Mark a STUDY or FLASHCARD lesson as completed and award XP (once).
lessonsRouter.post('/:id/complete', async (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const lesson = await prisma.lesson.findUnique({ where: { id: req.params.id } });
  if (!lesson) {
    res.status(404).json({ error: 'Lesson not found' });
    return;
  }

  const existing = await prisma.userLessonProgress.findUnique({
    where: { userId_lessonId: { userId, lessonId: lesson.id } },
  });
  const firstCompletion = existing?.status !== 'COMPLETED';

  await prisma.userLessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId: lesson.id } },
    update: { status: 'COMPLETED', completedAt: new Date() },
    create: { userId, lessonId: lesson.id, status: 'COMPLETED', completedAt: new Date() },
  });

  const xpGained = firstCompletion ? lesson.xpReward : 0;
  const user = await applyActivity(userId, { xpGained });
  const newBadges = await evaluateBadges(userId);

  res.json({
    completed: true,
    xpGained,
    xp: user.xp,
    level: user.level,
    currentStreak: user.currentStreak,
    newBadges,
  });
});
