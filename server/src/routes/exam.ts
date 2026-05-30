import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, type AuthedRequest } from '../middleware/auth.js';
import { applyActivity } from '../services/gamification.js';
import { evaluateBadges } from '../services/badges.js';

export const examRouter = Router();

examRouter.use(requireAuth);

const EXAM_QUESTION_COUNT = 30;
const EXAM_PASS_RATIO = 0.75;
const EXAM_PASS_XP = 200;
const EXAM_TIME_LIMIT_MINUTES = 40;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Start a timed exam: draws a random set of exam questions and creates an attempt.
examRouter.post('/start', async (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const pool = await prisma.question.findMany({
    where: { isExam: true },
    include: { choices: { orderBy: { order: 'asc' } } },
  });

  if (pool.length === 0) {
    res.status(503).json({ error: 'Exam not available yet' });
    return;
  }

  const selected = shuffle(pool).slice(0, Math.min(EXAM_QUESTION_COUNT, pool.length));

  const attempt = await prisma.attempt.create({
    data: { userId, type: 'EXAM', total: selected.length, startedAt: new Date() },
  });

  res.json({
    attemptId: attempt.id,
    timeLimitMinutes: EXAM_TIME_LIMIT_MINUTES,
    passRatio: EXAM_PASS_RATIO,
    total: selected.length,
    questions: selected.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      choices: shuffle(q.choices.map((c) => ({ id: c.id, text: c.text }))),
    })),
  });
});

const submitSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string(),
      choiceId: z.string().nullable(),
    }),
  ),
});

// Submit a timed exam attempt and grade it.
examRouter.post('/:attemptId/submit', async (req: AuthedRequest, res) => {
  const userId = req.userId!;
  const parsed = submitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'answers array required' });
    return;
  }

  const attempt = await prisma.attempt.findUnique({ where: { id: req.params.attemptId } });
  if (!attempt || attempt.userId !== userId || attempt.type !== 'EXAM') {
    res.status(404).json({ error: 'Exam attempt not found' });
    return;
  }
  if (attempt.finishedAt) {
    res.status(400).json({ error: 'This exam has already been submitted' });
    return;
  }

  const questionIds = parsed.data.answers.map((a) => a.questionId);
  const questions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    include: { choices: true },
  });
  const questionMap = new Map(questions.map((q) => [q.id, q]));

  let correctCount = 0;
  const results = [];
  for (const answer of parsed.data.answers) {
    const question = questionMap.get(answer.questionId);
    if (!question) continue;
    const correctChoice = question.choices.find((c) => c.isCorrect);
    const isCorrect = answer.choiceId != null && answer.choiceId === correctChoice?.id;
    if (isCorrect) correctCount += 1;

    await prisma.attemptAnswer.create({
      data: {
        attemptId: attempt.id,
        questionId: question.id,
        choiceId: answer.choiceId,
        correct: isCorrect,
      },
    });

    results.push({
      questionId: question.id,
      prompt: question.prompt,
      chosenId: answer.choiceId,
      correctChoiceId: correctChoice?.id ?? null,
      isCorrect,
      explanation: question.explanation,
    });
  }

  const total = attempt.total;
  const passed = total > 0 && correctCount / total >= EXAM_PASS_RATIO;

  await prisma.attempt.update({
    where: { id: attempt.id },
    data: { score: correctCount, passed, finishedAt: new Date() },
  });

  // Award XP for a passing exam only the first time the user passes.
  const priorPass = await prisma.attempt.findFirst({
    where: { userId, type: 'EXAM', passed: true, id: { not: attempt.id } },
  });
  const xpGained = passed && !priorPass ? EXAM_PASS_XP : passed ? 50 : 0;
  const user = await applyActivity(userId, { xpGained });
  const newBadges = await evaluateBadges(userId);

  res.json({
    score: correctCount,
    total,
    passed,
    passRatio: EXAM_PASS_RATIO,
    percentage: total > 0 ? Math.round((correctCount / total) * 100) : 0,
    xpGained,
    xp: user.xp,
    level: user.level,
    results,
    newBadges,
  });
});

// History of the user's exam attempts.
examRouter.get('/history', async (req: AuthedRequest, res) => {
  const attempts = await prisma.attempt.findMany({
    where: { userId: req.userId!, type: 'EXAM', finishedAt: { not: null } },
    orderBy: { finishedAt: 'desc' },
    take: 20,
  });
  res.json(
    attempts.map((a) => ({
      id: a.id,
      score: a.score,
      total: a.total,
      passed: a.passed,
      percentage: a.total > 0 ? Math.round((a.score / a.total) * 100) : 0,
      finishedAt: a.finishedAt,
    })),
  );
});
