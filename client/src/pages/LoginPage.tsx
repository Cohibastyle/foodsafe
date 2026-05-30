import { useState } from 'react';
import { api, ApiError } from '../api/client';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [devLink, setDevLink] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('sending');
    setDevLink(null);
    try {
      await api<{ ok: boolean; message: string }>('/auth/magic-link', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setStatus('sent');
      setMessage('Check your email for a sign-in link. In development, the link is printed in the server console.');
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-2 text-6xl">🥦</div>
        <h1 className="text-3xl font-extrabold text-duo-green">FoodSafe</h1>
        <p className="mt-2 text-duo-gray">
          The fun, free way to study for your <strong>Ontario Food Handler</strong> certificate.
        </p>

        {status === 'sent' ? (
          <div className="card mt-8 text-left">
            <p className="text-lg font-bold text-duo-ink">📬 Magic link sent!</p>
            <p className="mt-2 text-sm text-duo-gray">{message}</p>
            {devLink && (
              <a className="mt-3 block break-all text-sm font-semibold text-duo-blue" href={devLink}>
                {devLink}
              </a>
            )}
            <button className="btn-ghost mt-4 w-full" onClick={() => setStatus('idle')}>
              Use a different email
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="card mt-8 flex flex-col gap-4 text-left">
            <label className="text-sm font-bold uppercase text-duo-gray" htmlFor="email">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="rounded-2xl border-2 border-duo-grayLight px-4 py-3 text-lg outline-none focus:border-duo-blue"
            />
            <button className="btn-green w-full" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send me a magic link'}
            </button>
            {status === 'error' && <p className="text-sm font-semibold text-duo-red">{message}</p>}
            <p className="text-center text-xs text-duo-gray">
              No password needed. We'll email you a secure sign-in link.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
