import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import type { ModuleSummary, LessonSummary } from '../api/types';
import { AppShell } from '../components/AppShell';
import { Spinner } from '../components/Spinner';
import { useAuth } from '../auth/AuthContext';
import { XPBar } from '../components/XPBar';

function lessonIcon(lesson: LessonSummary): string {
  if (lesson.status === 'COMPLETED') return '✅';
  if (lesson.locked) return '🔒';
  return lesson.type === 'QUIZ' ? '📝' : '📖';
}

function LessonNode({ lesson, offset }: { lesson: LessonSummary; offset: number }) {
  const base = 'flex h-20 w-20 items-center justify-center rounded-full border-b-4 text-3xl transition-transform';
  const style = lesson.locked
    ? 'border-duo-grayLight bg-duo-grayLight text-duo-gray cursor-not-allowed'
    : lesson.status === 'COMPLETED'
      ? 'border-duo-greenDark bg-duo-gold text-white hover:scale-105'
      : 'border-duo-greenDark bg-duo-green text-white hover:scale-105 animate-pulse';

  const node = (
    <div className="flex flex-col items-center gap-1" style={{ transform: `translateX(${offset}px)` }}>
      <div className={`${base} ${style}`}>{lessonIcon(lesson)}</div>
      <span className="max-w-[7rem] text-center text-xs font-bold text-duo-ink">{lesson.title}</span>
    </div>
  );

  if (lesson.locked) return node;
  const path = lesson.type === 'QUIZ' ? `/quiz/${lesson.slug}` : `/lesson/${lesson.slug}`;
  return <Link to={path}>{node}</Link>;
}

function ModuleSection({ mod, index }: { mod: ModuleSummary; index: number }) {
  const colors = ['bg-duo-green', 'bg-duo-blue', 'bg-duo-purple', 'bg-duo-orange'];
  const color = colors[index % colors.length];
  return (
    <section className="mb-10">
      <div className={`mb-6 flex items-center gap-3 rounded-2xl ${color} px-5 py-4 text-white`}>
        <span className="text-3xl">{mod.icon}</span>
        <div className="flex-1">
          <h2 className="text-lg font-extrabold">{mod.title}</h2>
          <p className="text-sm opacity-90">{mod.description}</p>
        </div>
        <span className="rounded-full bg-white/25 px-3 py-1 text-sm font-bold">
          {mod.completedLessons}/{mod.totalLessons}
        </span>
      </div>
      <div className="flex flex-col items-center gap-6">
        {mod.lessons.map((lesson, i) => (
          <LessonNode key={lesson.id} lesson={lesson} offset={Math.sin(i * 1.3) * 60} />
        ))}
      </div>
    </section>
  );
}

export function LearnPage() {
  const { profile } = useAuth();
  const { data: modules, isLoading } = useQuery({
    queryKey: ['modules'],
    queryFn: () => api<ModuleSummary[]>('/modules'),
  });

  return (
    <AppShell>
      {profile && (
        <div className="card mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold uppercase text-duo-gray">Level {profile.level}</p>
              <p className="text-2xl font-extrabold text-duo-ink">Hi, {profile.displayName}! 👋</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-duo-orange">🔥 {profile.currentStreak}-day streak</p>
              <p className="text-sm font-bold text-duo-gold">⚡ {profile.xp} XP</p>
            </div>
          </div>
          <div className="mt-3">
            <XPBar xpIntoLevel={profile.levelProgress.xpIntoLevel} xpForLevel={profile.levelProgress.xpForLevel} />
          </div>
        </div>
      )}

      {isLoading || !modules ? (
        <Spinner label="Loading your path…" />
      ) : (
        modules.map((mod, i) => <ModuleSection key={mod.id} mod={mod} index={i} />)
      )}

      <div className="card mt-4 text-center">
        <p className="text-lg font-extrabold text-duo-ink">Ready for the real thing? 🎓</p>
        <p className="mt-1 text-sm text-duo-gray">Take a timed sample exam to test your knowledge.</p>
        <Link to="/exam" className="btn-blue mt-4 inline-flex">
          Go to sample exam
        </Link>
      </div>
    </AppShell>
  );
}
