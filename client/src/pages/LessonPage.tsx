import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { api } from '../api/client';
import type { LessonDetail, AwardedBadge } from '../api/types';
import { AppShell } from '../components/AppShell';
import { Spinner } from '../components/Spinner';
import { BadgeToast } from '../components/BadgeToast';
import { useAuth } from '../auth/AuthContext';
import { celebrate } from '../lib/confetti';

function Flashcard({ front, back }: { front: string; back: string }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      onClick={() => setFlipped((f) => !f)}
      className="card flex min-h-[8rem] w-full flex-col items-center justify-center text-center transition-colors hover:border-duo-blue"
    >
      <span className="text-xs font-bold uppercase text-duo-gray">{flipped ? 'Answer' : 'Tap to flip'}</span>
      <span className="mt-2 text-lg font-semibold text-duo-ink">{flipped ? back : front}</span>
    </button>
  );
}

export function LessonPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { refresh } = useAuth();
  const [badges, setBadges] = useState<AwardedBadge[]>([]);

  const { data: lesson, isLoading } = useQuery({
    queryKey: ['lesson', slug],
    queryFn: () => api<LessonDetail>(`/lessons/${slug}`),
    enabled: Boolean(slug),
  });

  const complete = useMutation({
    mutationFn: (lessonId: string) =>
      api<{ xpGained: number; newBadges: AwardedBadge[] }>(`/lessons/${lessonId}/complete`, { method: 'POST' }),
    onSuccess: async (res) => {
      celebrate();
      setBadges(res.newBadges);
      await Promise.all([refresh(), queryClient.invalidateQueries({ queryKey: ['modules'] })]);
    },
  });

  if (isLoading || !lesson) {
    return (
      <AppShell>
        <Spinner label="Loading lesson…" />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <BadgeToast badges={badges} onClose={() => setBadges([])} />
      <div className="mb-4 flex items-center gap-2 text-sm font-bold text-duo-gray">
        <span>{lesson.module.icon}</span>
        <span>{lesson.module.title}</span>
      </div>
      <h1 className="mb-6 text-2xl font-extrabold text-duo-ink">{lesson.title}</h1>

      <div className="flex flex-col gap-5">
        {lesson.sections.map((section, i) => (
          <article key={i} className="card">
            <h2 className="mb-2 text-lg font-extrabold text-duo-green">{section.heading}</h2>
            <div className="prose-sm leading-relaxed text-duo-ink [&_li]:my-1 [&_strong]:text-duo-ink [&_ul]:ml-5 [&_ul]:list-disc">
              <ReactMarkdown>{section.body}</ReactMarkdown>
            </div>
          </article>
        ))}
      </div>

      {lesson.flashcards.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-lg font-extrabold text-duo-ink">🃏 Flashcards</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {lesson.flashcards.map((fc, i) => (
              <Flashcard key={i} front={fc.front} back={fc.back} />
            ))}
          </div>
        </div>
      )}

      <div className="sticky bottom-0 mt-8 border-t-2 border-duo-grayLight bg-white py-4">
        {lesson.status === 'COMPLETED' ? (
          <div className="flex items-center justify-between gap-3">
            <span className="font-bold text-duo-green">✅ Lesson complete</span>
            <button className="btn-green" onClick={() => navigate('/learn')}>
              Back to path
            </button>
          </div>
        ) : (
          <button
            className="btn-green w-full"
            disabled={complete.isPending}
            onClick={() => complete.mutate(lesson.id)}
          >
            {complete.isPending ? 'Saving…' : `Complete lesson (+${lesson.xpReward} XP)`}
          </button>
        )}
      </div>
    </AppShell>
  );
}
