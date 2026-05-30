import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthedRequest } from '../middleware/auth.js';
import { applyActivity, refreshHearts, MAX_HEARTS } from '../services/gamification.js';
import { evaluateBadges } from '../services/badges.js';

export const quizzesRouter = Router();

quizzesRouter.use(requireAuth);

const XP_PER_CORRECT = 10;
const QUIZ_PASS_RATIO = 0.7;

const submitSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string(),
        choiceId: z.string(),
      }),
    )
    .min(1),
});

// Submit a quiz for a lesson. Grades answers, awards XP, deducts hearts for wrong answers.
quizzesRouter.post('/:lessonId/submit', async (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const parsed = submitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'answers array required' });
    return;
  }

  const lesson = await prisma.lesson.findUnique({
    where: { id: req.params.lessonId },
    include: { questions: { include: { choices: true } } },
  });
  if (!lesson) {
    res.status(404).json({ error: 'Lesson not found' });
    return;
  }

  // Heart gate: a wrong answer costs a heart; block if user has none.
  let user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  user = await refreshHearts(user);
  if (user.hearts <= 0) {
    res.status(403).json({ error: 'Out of hearts. Wait for them to refill before trying again.' });
    return;
  }

  const questionMap = new Map(lesson.questions.map((q) => [q.id, q]));
  const answerMap = new Map(parsed.data.answers.map((a) => [a.questionId, a.choiceId]));

  const attempt = await prisma.attempt.create({
    data: { userId, type: 'QUIZ', lessonId: lesson.id, total: lesson.questions.length, startedAt: new Date() },
  });

  let correctCount = 0;
  const results = [];
  for (const question of lesson.questions) {
    const chosenId = answerMap.get(question.id) ?? null;
    const correctChoice = question.choices.find((c) => c.isCorrect);
    const isCorrect = chosenId != null && chosenId === correctChoice?.id;
    if (isCorrect) correctCount += 1;

    await prisma.attemptAnswer.create({
      data: { attemptId: attempt.id, questionId: question.id, choiceId: chosenId, correct: isCorrect },
    });

    results.push({
      questionId: question.id,
      chosenId,
      correctChoiceId: correctChoice?.id ?? null,
      isCorrect,
      explanation: question.explanation,
    });
  }

  const total = lesson.questions.length;
  const wrongCount = total - correctCount;
  const passed = total > 0 && correctCount / total >= QUIZ_PASS_RATIO;

  await prisma.attempt.update({
    where: { id: attempt.id },
    data: { score: correctCount, passed, finishedAt: new Date() },
  });

  // Update lesson progress (completed only when passed).
  const existing = await prisma.userLessonProgress.findUnique({
    where: { userId_lessonId: { userId, lessonId: lesson.id } },
  });
  const wasCompleted = existing?.status === 'COMPLETED';
  const bestScore = Math.max(existing?.bestScore ?? 0, correctCount);

  await prisma.userLessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId: lesson.id } },
    update: {
      status: passed ? 'COMPLETED' : existing?.status === 'COMPLETED' ? 'COMPLETED' : 'IN_PROGRESS',
      score: correctCount,
      bestScore,
      completedAt: passed && !wasCompleted ? new Date() : existing?.completedAt,
    },
    create: {
      userId,
      lessonId: lesson.id,
      status: passed ? 'COMPLETED' : 'IN_PROGRESS',
      score: correctCount,
      bestScore,
      completedAt: passed ? new Date() : null,
    },
  });

  // Award XP only for first-time pass; always reflect heart loss.
  const xpGained = passed && !wasCompleted ? correctCount * XP_PER_CORRECT + lesson.xpReward : passed ? correctCount * XP_PER_CORRECT : 0;
  const updated = await applyActivity(userId, { xpGained, heartsLost: wrongCount });
  const newBadges = await evaluateBadges(userId);

  res.json({
    score: correctCount,
    total,
    passed,
    xpGained,
    xp: updated.xp,
    level: updated.level,
    hearts: updated.hearts,
    maxHearts: MAX_HEARTS,
    currentStreak: updated.currentStreak,
    results,
    newBadges,
  });
});
