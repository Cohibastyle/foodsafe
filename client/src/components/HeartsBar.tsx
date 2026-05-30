export function HeartsBar({ hearts, maxHearts }: { hearts: number; maxHearts: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${hearts} of ${maxHearts} hearts`}>
      {Array.from({ length: maxHearts }).map((_, i) => (
        <span key={i} className={i < hearts ? 'text-duo-red' : 'text-duo-grayLight'}>
          {i < hearts ? '❤️' : '🤍'}
        </span>
      ))}
    </div>
  );
}
