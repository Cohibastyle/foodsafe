import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import type { BadgeState } from '../api/types';
import { AppShell } from '../components/AppShell';
import { Spinner } from '../components/Spinner';
import { XPBar } from '../components/XPBar';
import { HeartsBar } from '../components/HeartsBar';
import { useAuth } from '../auth/AuthContext';

export function ProfilePage() {
  const { profile, logout, refresh, applyProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.displayName ?? '');
  const [saving, setSaving] = useState(false);

  const { data: badges, isLoading } = useQuery({
    queryKey: ['badges'],
    queryFn: () => api<BadgeState[]>('/badges'),
  });

  if (!profile) return null;

  async function save() {
    setSaving(true);
    try {
      const updated = await api<typeof profile>('/me', {
        method: 'PATCH',
        body: JSON.stringify({ displayName: name }),
      });
      if (updated) applyProfile(updated);
      await refresh();
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  const earnedCount = badges?.filter((b) => b.earned).length ?? 0;

  return (
    <AppShell>
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-duo-green text-3xl text-white">
            {profile.displayName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            {editing ? (
              <div className="flex flex-col gap-2">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={40}
                  className="rounded-xl border-2 border-duo-grayLight px-3 py-2 font-bold outline-none focus:border-duo-blue"
                />
                <div className="flex gap-2">
                  <button className="btn-green px-3 py-1 text-sm" disabled={saving} onClick={save}>
                    Save
                  </button>
                  <button className="btn-ghost px-3 py-1 text-sm" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-xl font-extrabold text-duo-ink">{profile.displayName}</h1>
                <p className="text-sm text-duo-gray">{profile.email}</p>
                <button className="mt-1 text-sm font-bold text-duo-blue" onClick={() => setEditing(true)}>
                  Edit name
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-4">
          <p className="text-sm font-bold uppercase text-duo-gray">Level {profile.level}</p>
          <XPBar xpIntoLevel={profile.levelProgress.xpIntoLevel} xpForLevel={profile.levelProgress.xpForLevel} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon="⚡" label="Total XP" value={profile.xp} />
        <Stat icon="🔥" label="Streak" value={`${profile.currentStreak}d`} />
        <Stat icon="🏆" label="Best streak" value={`${profile.longestStreak}d`} />
        <Stat icon="📚" label="Lessons" value={profile.completedLessons} />
      </div>

      <div className="card mt-4 flex items-center justify-between">
        <span className="font-bold text-duo-ink">Hearts</span>
        <div className="flex items-center gap-2">
          <HeartsBar hearts={profile.hearts} maxHearts={profile.maxHearts} />
          {profile.nextHeartInMinutes != null && (
            <span className="text-xs font-semibold text-duo-gray">+1 in ~{profile.nextHeartInMinutes}m</span>
          )}
        </div>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-lg font-extrabold text-duo-ink">
          🏅 Achievements <span className="text-sm font-bold text-duo-gray">({earnedCount}/{badges?.length ?? 0})</span>
        </h2>
        {isLoading || !badges ? (
          <Spinner />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {badges.map((b) => (
              <div
                key={b.slug}
                className={`card flex flex-col items-center text-center ${b.earned ? 'border-duo-gold' : 'opacity-50'}`}
                title={b.description}
              >
                <span className="text-4xl grayscale-0" style={{ filter: b.earned ? 'none' : 'grayscale(1)' }}>
                  {b.icon}
                </span>
                <span className="mt-1 text-sm font-extrabold text-duo-ink">{b.title}</span>
                <span className="text-xs text-duo-gray">{b.description}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <button className="btn-ghost mt-8 w-full" onClick={logout}>
        Sign out
      </button>
    </AppShell>
  );
}

function Stat({ icon, label, value }: { icon: string; label: string; value: string | number }) {
  return (
    <div className="card items-center text-center">
      <div className="text-2xl">{icon}</div>
      <div className="text-xl font-extrabold text-duo-ink">{value}</div>
      <div className="text-xs font-bold uppercase text-duo-gray">{label}</div>
    </div>
  );
}
