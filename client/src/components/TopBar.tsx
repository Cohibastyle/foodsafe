import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { HeartsBar } from './HeartsBar';

export function TopBar() {
  const { profile } = useAuth();
  const location = useLocation();
  if (!profile) return null;

  const navItems = [
    { to: '/learn', label: 'Learn', icon: '🏠' },
    { to: '/exam', label: 'Exam', icon: '📝' },
    { to: '/leaderboard', label: 'Ranks', icon: '🏆' },
    { to: '/profile', label: 'Profile', icon: '👤' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b-2 border-duo-grayLight bg-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/learn" className="flex items-center gap-2 text-xl font-extrabold text-duo-green">
          <span>🥦</span>
          <span className="hidden sm:inline">FoodSafe</span>
        </Link>
        <nav className="flex items-center gap-1">
          {navItems.map((item) => {
            const active = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-xl px-3 py-2 text-sm font-bold transition-colors ${
                  active ? 'bg-duo-grayLight text-duo-ink' : 'text-duo-gray hover:bg-gray-50'
                }`}
              >
                <span className="mr-1">{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 font-bold text-duo-orange" title="Streak">
            🔥 {profile.currentStreak}
          </span>
          <span className="hidden items-center gap-1 font-bold text-duo-gold sm:flex" title="XP">
            ⚡ {profile.xp}
          </span>
          <HeartsBar hearts={profile.hearts} maxHearts={profile.maxHearts} />
        </div>
      </div>
    </header>
  );
}
