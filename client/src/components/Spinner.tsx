export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-duo-gray">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-duo-grayLight border-t-duo-green" />
      {label && <p className="font-semibold">{label}</p>}
    </div>
  );
}
