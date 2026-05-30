import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, ApiError } from '../api/client';
import type { LessonDetail, QuizResult, AwardedBadge } from '../api/types';
import { AppShell } from '../components/AppShell';
import { Spinner } from '../components/Spinner';
import { HeartsBar } from '../components/HeartsBar';
import { BadgeToast } from '../components/BadgeToast';
import { useAuth } from '../auth/AuthContext';
import { celebrate } from '../lib/confetti';

export function QuizPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { profile, refresh } = useAuth();

  const { data: lesson, isLoading } = useQuery({
    queryKey: ['lesson', slug],
    queryFn: () => api<LessonDetail>(`/lessons/${slug}`),
    enabled: Boolean(slug),
  });

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [badges, setBadges] = useState<AwardedBadge[]>([]);
  const [error, setError] = useState<string | null>(null);

  const questions = lesson?.questions ?? [];
  const current = questions[index];
  const progress = useMemo(
    () => (questions.length ? Math.round((index / questions.length) * 100) : 0),
    [index, questions.length],
  );

  const submit = useMutation({
    mutationFn: (payload: { questionId: string; choiceId: string }[]) =>
      api<QuizResult>(`/quizzes/${lesson!.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: payload }),
      }),
    onSuccess: async (res) => {
      setResult(res);
      setBadges(res.newBadges);
      if (res.passed) celebrate();
      await Promise.all([refresh(), queryClient.invalidateQueries({ queryKey: ['modules'] })]);
    },
    onError: (err) => setError(err instanceof ApiError ? err.message : 'Could not submit quiz.'),
  });

  if (isLoading || !lesson) {
    return (
      <AppShell>
        <Spinner label="Loading quiz…" />
      </AppShell>
    );
  }

  if (profile && profile.hearts <= 0 && !result) {
    return (
      <AppShell>
        <div className="card text-center">
          <div className="text-5xl">💔</div>
          <h1 className="mt-3 text-xl font-extrabold text-duo-ink">Out of hearts</h1>
          <p className="mt-2 text-duo-gray">
            Your hearts refill over time
            {profile.nextHeartInMinutes != null ? ` — next one in ~${profile.nextHeartInMinutes} min.` : '.'}
          </p>
          <button className="btn-green mt-4" onClick={() => navigate('/learn')}>
            Back to path
          </button>
        </div>
      </AppShell>
    );
  }

  if (result) {
    return (
      <AppShell>
        <BadgeToast badges={badges} onClose={() => setBadges([])} />
        <div className="card text-center">
          <div className="text-6xl">{result.passed ? '🎉' : '💪'}</div>
          <h1 className="mt-3 text-2xl font-extrabold text-duo-ink">
            {result.passed ? 'Lesson passed!' : 'Keep practicing!'}
          </h1>
          <p className="mt-1 text-duo-gray">
            You scored {result.score} / {result.total}
            {result.xpGained > 0 && <span className="font-bold text-duo-gold"> · +{result.xpGained} XP</span>}
          </p>
          <div className="mt-3 flex justify-center">
            <HeartsBar hearts={result.hearts} maxHearts={result.maxHearts} />
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3">
          {questions.map((q) => {
            const r = result.results.find((x) => x.questionId === q.id);
            const chosen = q.choices.find((c) => c.id === r?.chosenId);
            const correct = q.choices.find((c) => c.id === r?.correctChoiceId);
            return (
              <div key={q.id} className={`card ${r?.isCorrect ? 'border-duo-green' : 'border-duo-red'}`}>
                <p className="font-bold text-duo-ink">{q.prompt}</p>
                <p className={`mt-2 text-sm font-semibold ${r?.isCorrect ? 'text-duo-green' : 'text-duo-red'}`}>
                  {r?.isCorrect ? '✅ Correct' : `❌ You chose: ${chosen?.text ?? '—'}`}
                </p>
                {!r?.isCorrect && <p className="text-sm font-semibold text-duo-green">Answer: {correct?.text}</p>}
                <p className="mt-1 text-sm text-duo-gray">{r?.explanation}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex gap-3">
          <button className="btn-ghost flex-1" onClick={() => window.location.reload()}>
            Try again
          </button>
          <button className="btn-green flex-1" onClick={() => navigate('/learn')}>
            Continue
          </button>
        </div>
      </AppShell>
    );
  }

  function choose(choiceId: string) {
    if (!current) return;
    setSelected(choiceId);
  }

  function next() {
    if (!current || !selected) return;
    const updated = { ...answers, [current.id]: selected };
    setAnswers(updated);
    setSelected(null);

    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
    } else {
      const payload = Object.entries(updated).map(([questionId, choiceId]) => ({ questionId, choiceId }));
      submit.mutate(payload);
    }
  }

  return (
    <AppShell>
      <div className="mb-5 flex items-center gap-3">
        <button onClick={() => navigate('/learn')} className="text-2xl text-duo-gray">
          ✕
        </button>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-duo-grayLight">
          <div className="h-full rounded-full bg-duo-green transition-all" style={{ width: `${progress}%` }} />
        </div>
        {profile && <HeartsBar hearts={profile.hearts} maxHearts={profile.maxHearts} />}
      </div>

      {current && (
        <motion.div key={current.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
          <p className="mb-1 text-sm font-bold uppercase text-duo-gray">
            Question {index + 1} of {questions.length}
          </p>
          <h1 className="mb-6 text-xl font-extrabold text-duo-ink">{current.prompt}</h1>
          <div className="flex flex-col gap-3">
            {current.choices.map((choice) => {
              const isSel = selected === choice.id;
              return (
                <button
                  key={choice.id}
                  onClick={() => choose(choice.id)}
                  className={`rounded-2xl border-2 px-4 py-4 text-left font-semibold transition-colors ${
                    isSel
                      ? 'border-duo-blue bg-blue-50 text-duo-blue'
                      : 'border-duo-grayLight bg-white text-duo-ink hover:border-duo-gray'
                  }`}
                >
                  {choice.text}
                </button>
              );
            })}
          </div>
        </motion.div>
      )}

      {error && <p className="mt-4 font-semibold text-duo-red">{error}</p>}

      <div className="sticky bottom-0 mt-8 border-t-2 border-duo-grayLight bg-white py-4">
        <button className="btn-green w-full" disabled={!selected || submit.isPending} onClick={next}>
          {submit.isPending ? 'Submitting…' : index + 1 < questions.length ? 'Check & continue' : 'Finish quiz'}
        </button>
      </div>
    </AppShell>
  );
}
