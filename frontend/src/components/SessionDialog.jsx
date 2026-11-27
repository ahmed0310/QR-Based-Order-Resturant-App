import { useState } from 'react';
import { Ban, Clock } from 'lucide-react';
import { apiUrl } from '../utils/api';
import { touchActivity } from '../utils/session';
import { Alert, Button, Input } from './ui';

/**
 * Figma "Your session has expired": Leave, or log in again in place so the
 * page (and anything typed into it) stays as it was.
 */
const SessionDialog = ({ mode, portal, onLeave, onRestored, blockedMessage }) => {
  const [step, setStep] = useState('message'); // 'message' | 'login'
  const [email, setEmail] = useState(localStorage.getItem('userEmail') || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const blocked = mode === 'blocked';

  const login = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(apiUrl(portal === 'master' ? '/api/auth/admin/login' : '/api/auth/shop/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.msg || 'Login failed');
      if (data.role !== portal) throw new Error('This account belongs to a different portal.');
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('userName', data.name);
      localStorage.setItem('userEmail', email.trim().toLowerCase());
      if (data.shopId) localStorage.setItem('shopId', data.shopId);
      touchActivity();
      setPassword('');
      setStep('message');
      onRestored();
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? 'Cannot reach the server. Please try again.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#111827]/55 animate-fadeIn font-inter">
      <div role="alertdialog" aria-modal="true" aria-labelledby="session-title" className="w-full max-w-[440px] bg-surface rounded-2xl p-7 shadow-2xl animate-scaleIn">
        <div className={`size-[52px] rounded-full flex items-center justify-center mb-5 ${blocked ? 'bg-bad-tint text-bad' : 'bg-warn-tint text-warn'}`}>
          {blocked ? <Ban className="size-6" /> : <Clock className="size-6" />}
        </div>
        <h2 id="session-title" className="text-lg leading-[26px] font-semibold text-ink">
          {blocked ? 'This shop is blocked' : 'Your session has expired'}
        </h2>

        {step === 'message' || blocked ? (
          <>
            <p className="text-sm leading-5 text-ink-2 mt-2">
              {blocked
                ? `${blockedMessage || 'The Master Admin has blocked this shop.'} You have been signed out. Contact your Master Admin to restore access.`
                : 'For security you were logged out after 30 minutes without activity. Log in again — the changes you typed on this page are kept.'}
            </p>
            <div className="flex gap-3 mt-6">
              {blocked ? (
                <Button className="flex-1" onClick={onLeave} autoFocus>
                  Back to Login
                </Button>
              ) : (
                <>
                  <Button variant="outline" className="flex-1" onClick={onLeave}>
                    Leave
                  </Button>
                  <Button className="flex-1" onClick={() => setStep('login')} autoFocus>
                    Log In Again
                  </Button>
                </>
              )}
            </div>
          </>
        ) : (
          <form onSubmit={login} className="flex flex-col gap-4 mt-4">
            <Alert onClose={() => setError('')}>{error}</Alert>
            <Input label="Email Address" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus={!email} />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoFocus={Boolean(email)}
            />
            <div className="flex gap-3 mt-2">
              <Button variant="outline" className="flex-1" onClick={onLeave} disabled={loading}>
                Leave
              </Button>
              <Button type="submit" className="flex-1" loading={loading}>
                Log In
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default SessionDialog;
