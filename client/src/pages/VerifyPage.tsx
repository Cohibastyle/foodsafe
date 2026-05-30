import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api, ApiError, setToken } from '../api/client';
import { useAuth } from '../auth/AuthContext';

export function VerifyPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const token = params.get('token');
    const uid = params.get('uid');
    if (!token || !uid) {
      setError('This sign-in link is incomplete.');
      return;
    }

    (async () => {
      try {
        const res = await api<{ token: string }>('/auth/verify', {
          method: 'POST',
          body: JSON.stringify({ token, uid }),
        });
        setToken(res.token);
        await refresh();
        navigate('/learn', { replace: true });
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Could not verify this link.');
      }
    })();
  }, [params, navigate, refresh]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      {error ? (
        <div className="card max-w-sm">
          <div className="text-4xl">😕</div>
          <p className="mt-3 font-bold text-duo-ink">{error}</p>
          <button className="btn-green mt-4 w-full" onClick={() => navigate('/login', { replace: true })}>
            Back to sign in
          </button>
        </div>
      ) : (
        <>
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-duo-grayLight border-t-duo-green" />
          <p className="mt-4 font-bold text-duo-gray">Signing you in…</p>
        </>
      )}
    </div>
  );
}
