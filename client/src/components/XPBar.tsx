export function XPBar({ xpIntoLevel, xpForLevel }: { xpIntoLevel: number; xpForLevel: number }) {
  const pct = xpForLevel > 0 ? Math.min(100, Math.round((xpIntoLevel / xpForLevel) * 100)) : 100;
  return (
    <div className="w-full">
      <div className="h-3 w-full overflow-hidden rounded-full bg-duo-grayLight">
        <div className="h-full rounded-full bg-duo-gold transition-all" style={{ width: `${pct}%` }} />
      </div>
      {xpForLevel > 0 && (
        <p className="mt-1 text-xs font-semibold text-duo-gray">
          {xpIntoLevel} / {xpForLevel} XP to next level
        </p>
      )}
    </div>
  );
}
