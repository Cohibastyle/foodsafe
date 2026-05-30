import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { ExamStart, ExamResult, AwardedBadge } from '../api/types';
import { AppShell } from '../components/AppShell';
import { Spinner } from '../components/Spinner';
import { BadgeToast } from '../components/BadgeToast';
import { useAuth } from '../auth/AuthContext';
import { celebrate } from '../lib/confetti';

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function ExamPage() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [exam, setExam] = useState<ExamStart | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [badges, setBadges] = useState<AwardedBadge[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useMutation({
    mutationFn: () => api<ExamStart>('/exam/start', { method: 'POST' }),
    onSuccess: (data) => {
      setExam(data);
      setSecondsLeft(data.timeLimitMinutes * 60);
    },
  });

  const submit = useMutation({
    mutationFn: (payload: { attemptId: string; answers: { questionId: string; choiceId: string | null }[] }) =>
      api<ExamResult>(`/exam/${payload.attemptId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers: payload.answers }),
      }),
    onSuccess: async (res) => {
      if (timerRef.current) clearInterval(timerRef.current);
      setResult(res);
      setBadges(res.newBadges);
      if (res.passed) celebrate();
      await refresh();
    },
  });

  function finish() {
    if (!exam || submit.isPending || result) return;
    const payload = exam.questions.map((q) => ({ questionId: q.id, choiceId: answers[q.id] ?? null }));
    submit.mutate({ attemptId: exam.attemptId, answers: payload });
  }

  // Countdown timer
  useEffect(() => {
    if (!exam || result) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          finish();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam, result]);

  // Intro screen
  if (!exam && !result) {
    return (
      <AppShell>
        <div className="card text-center">
          <div className="text-6xl">📝</div>
          <h1 className="mt-3 text-2xl font-extrabold text-duo-ink">Sample Exam</h1>
          <p className="mt-2 text-duo-gray">
            A timed practice exam modelled on the Ontario Food Handler certification test. Answer the questions before
            time runs out. Pass mark: <strong>75%</strong>.
          </p>
          <ul className="mx-auto mt-4 max-w-xs space-y-1 text-left text-sm font-semibold text-duo-ink">
            <li>⏱️ Timed — about 40 minutes</li>
            <li>❓ ~30 multiple-choice questions</li>
            <li>🎓 No hearts used — answer freely</li>
          </ul>
          <button className="btn-green mt-6 w-full" disabled={start.isPending} onClick={() => start.mutate()}>
            {start.isPending ? 'Preparing…' : 'Start sample exam'}
          </button>
          <button className="btn-ghost mt-3 w-full" onClick={() => navigate('/learn')}>
            Back to learning
          </button>
        </div>
      </AppShell>
    );
  }

  if (start.isPending || (!exam && !result)) {
    return (
      <AppShell>
        <Spinner label="Loading exam…" />
      </AppShell>
    );
  }

  // Result screen
  if (result) {
    return (
      <AppShell>
        <BadgeToast badges={badges} onClose={() => setBadges([])} />
        <div className={`card text-center ${result.passed ? 'border-duo-green' : 'border-duo-red'}`}>
          <div className="text-6xl">{result.passed ? '🎓' : '📚'}</div>
          <h1 className="mt-3 text-2xl font-extrabold text-duo-ink">
            {result.passed ? 'You passed!' : 'Not quite yet'}
          </h1>
          <p className="mt-1 text-4xl font-extrabold text-duo-ink">{result.percentage}%</p>
          <p className="mt-1 text-duo-gray">
            {result.score} / {result.total} correct · pass mark {Math.round(result.passRatio * 100)}%
          </p>
          {result.xpGained > 0 && <p className="mt-1 font-bold text-duo-gold">+{result.xpGained} XP</p>}
        </div>

        <div className="mt-5 flex flex-col gap-3">
          {result.results.map((r) => (
            <div key={r.questionId} className={`card ${r.isCorrect ? 'border-duo-green' : 'border-duo-red'}`}>
              <p className="font-bold text-duo-ink">{r.prompt}</p>
              <p className={`mt-1 text-sm font-semibold ${r.isCorrect ? 'text-duo-green' : 'text-duo-red'}`}>
                {r.isCorrect ? '✅ Correct' : '❌ Incorrect'}
              </p>
              <p className="mt-1 text-sm text-duo-gray">{r.explanation}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex gap-3">
          <button
            className="btn-ghost flex-1"
            onClick={() => {
              setExam(null);
              setResult(null);
              setAnswers({});
              setIndex(0);
            }}
          >
            Retake
          </button>
          <button className="btn-green flex-1" onClick={() => navigate('/learn')}>
            Done
          </button>
        </div>
      </AppShell>
    );
  }

  // Active exam
  const current = exam!.questions[index];
  const answeredCount = Object.keys(answers).length;
  const lowTime = secondsLeft <= 60;

  return (
    <AppShell>
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-bold text-duo-gray">
          Question {index + 1} / {exam!.questions.length}
        </span>
        <span className={`rounded-xl px-3 py-1 font-extrabold ${lowTime ? 'bg-red-50 text-duo-red' : 'text-duo-ink'}`}>
          ⏱️ {formatTime(secondsLeft)}
        </span>
      </div>

      <div className="mb-5 h-3 w-full overflow-hidden rounded-full bg-duo-grayLight">
        <div
          className="h-full rounded-full bg-duo-blue transition-all"
          style={{ width: `${Math.round(((index + 1) / exam!.questions.length) * 100)}%` }}
        />
      </div>

      <h1 className="mb-6 text-xl font-extrabold text-duo-ink">{current.prompt}</h1>
      <div className="flex flex-col gap-3">
        {current.choices.map((choice) => {
          const isSel = answers[current.id] === choice.id;
          return (
            <button
              key={choice.id}
              onClick={() => setAnswers((a) => ({ ...a, [current.id]: choice.id }))}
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

      <div className="mt-8 flex items-center gap-3">
        <button className="btn-ghost" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>
          Back
        </button>
        {index + 1 < exam!.questions.length ? (
          <button className="btn-blue flex-1" onClick={() => setIndex((i) => i + 1)}>
            Next
          </button>
        ) : (
          <button className="btn-green flex-1" disabled={submit.isPending} onClick={finish}>
            {submit.isPending ? 'Submitting…' : `Submit exam (${answeredCount}/${exam!.questions.length})`}
          </button>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-duo-gray">
        You can navigate between questions. The exam auto-submits when time runs out.
      </p>
    </AppShell>
  );
}
