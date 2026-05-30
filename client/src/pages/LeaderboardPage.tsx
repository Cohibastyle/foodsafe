import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import type { Leaderboard } from '../api/types';
import { AppShell } from '../components/AppShell';
import { Spinner } from '../components/Spinner';

function medal(rank: number): string {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return `${rank}`;
}

export function LeaderboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => api<Leaderboard>('/leaderboard'),
  });

  return (
    <AppShell>
      <h1 className="mb-1 text-2xl font-extrabold text-duo-ink">🏆 Leaderboard</h1>
      <p className="mb-5 text-sm text-duo-gray">Top learners by XP. Keep studying to climb the ranks!</p>

      {isLoading || !data ? (
        <Spinner />
      ) : (
        <>
          {!data.leaders.some((l) => l.isMe) && (
            <div className="card mb-4 flex items-center gap-3 border-duo-blue">
              <span className="w-8 text-center font-extrabold text-duo-ink">{medal(data.me.rank)}</span>
              <span className="flex-1 font-bold text-duo-ink">{data.me.displayName} (you)</span>
              <span className="font-bold text-duo-gold">⚡ {data.me.xp}</span>
            </div>
          )}
          <div className="flex flex-col gap-2">
            {data.leaders.map((l) => (
              <div
                key={l.id}
                className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 ${
                  l.isMe ? 'border-duo-blue bg-blue-50' : 'border-duo-grayLight bg-white'
                }`}
              >
                <span className="w-8 text-center text-lg font-extrabold text-duo-ink">{medal(l.rank)}</span>
                <div className="flex-1">
                  <p className="font-bold text-duo-ink">
                    {l.displayName} {l.isMe && <span className="text-sm text-duo-blue">(you)</span>}
                  </p>
                  <p className="text-xs font-semibold text-duo-gray">Level {l.level} · 🔥 {l.currentStreak}</p>
                </div>
                <span className="font-extrabold text-duo-gold">⚡ {l.xp}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </AppShell>
  );
}
