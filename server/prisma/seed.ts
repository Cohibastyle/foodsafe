import { PrismaClient } from '@prisma/client';
import { modules, extraExamQuestions, badges } from './content.js';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding FoodSafe database...');

  // Clear existing content (idempotent reseed). Order matters for FKs.
  await prisma.attemptAnswer.deleteMany();
  await prisma.attempt.deleteMany();
  await prisma.userLessonProgress.deleteMany();
  await prisma.choice.deleteMany();
  await prisma.question.deleteMany();
  await prisma.flashcard.deleteMany();
  await prisma.studySection.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();
  await prisma.userBadge.deleteMany();
  await prisma.badge.deleteMany();

  // Badges
  for (const b of badges) {
    await prisma.badge.create({ data: b });
  }
  console.log(`  ✓ ${badges.length} badges`);

  let moduleOrder = 1;
  for (const mod of modules) {
    const createdModule = await prisma.module.create({
      data: {
        slug: mod.slug,
        title: mod.title,
        description: mod.description,
        icon: mod.icon,
        order: moduleOrder++,
      },
    });

    // Study lesson (sections + flashcards live here)
    const studyLesson = await prisma.lesson.create({
      data: {
        moduleId: createdModule.id,
        slug: `${mod.slug}-study`,
        title: mod.study.title,
        order: 1,
        type: 'STUDY',
        xpReward: 20,
        sections: {
          create: mod.study.sections.map((s, i) => ({
            order: i + 1,
            heading: s.heading,
            bodyMarkdown: s.body,
          })),
        },
        flashcards: {
          create: mod.study.flashcards.map((f, i) => ({
            order: i + 1,
            front: f.front,
            back: f.back,
          })),
        },
      },
    });

    // Quiz lesson
    const quizLesson = await prisma.lesson.create({
      data: {
        moduleId: createdModule.id,
        slug: `${mod.slug}-quiz`,
        title: mod.quiz.title,
        order: 2,
        type: 'QUIZ',
        xpReward: 30,
      },
    });

    for (const q of mod.quiz.questions) {
      await prisma.question.create({
        data: {
          moduleId: createdModule.id,
          lessonId: quizLesson.id,
          prompt: q.prompt,
          explanation: q.explanation,
          difficulty: q.difficulty,
          isExam: q.isExam ?? false,
          choices: {
            create: q.choices.map((c, i) => ({ text: c.text, isCorrect: c.correct ?? false, order: i + 1 })),
          },
        },
      });
    }

    console.log(`  ✓ Module "${mod.title}" (${mod.quiz.questions.length} quiz questions)`);
    void studyLesson;
  }

  // Extra exam-only questions
  for (const { moduleSlug, question } of extraExamQuestions) {
    const mod = await prisma.module.findUniqueOrThrow({ where: { slug: moduleSlug } });
    await prisma.question.create({
      data: {
        moduleId: mod.id,
        prompt: question.prompt,
        explanation: question.explanation,
        difficulty: question.difficulty,
        isExam: true,
        choices: {
          create: question.choices.map((c, i) => ({ text: c.text, isCorrect: c.correct ?? false, order: i + 1 })),
        },
      },
    });
  }
  console.log(`  ✓ ${extraExamQuestions.length} extra exam questions`);

  const examCount = await prisma.question.count({ where: { isExam: true } });
  console.log(`Seed complete. Exam pool size: ${examCount} questions.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
