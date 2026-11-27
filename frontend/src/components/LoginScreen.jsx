import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QrCode } from 'lucide-react';
import { apiUrl } from '../utils/api';
import { Alert, Button, Checkbox, Input } from './ui';
import { cx } from '../utils/format';

const CONFIG = {
  master: {
    endpoint: '/api/auth/admin/login',
    portalName: 'Master Portal',
    headline: 'Master Admin',
    role: 'System Administrator',
    blurb: 'Log in to manage the whole system: shops, admins, feedback and sales.',
    placeholder: 'admin@qrmenu.com',
    help: 'Need access? Contact the system owner.',
    forgot: 'Please contact the system owner to reset your password.',
    switchLabel: 'Login as Shop Admin (Branch Manager)',
    switchPath: '/login/shop',
    home: '/master/dashboard',
  },
  shop: {
    endpoint: '/api/auth/shop/login',
    portalName: 'Shop Portal',
    headline: 'Shop Admin',
    role: 'Branch Manager',
    blurb: 'Log in to manage your branch: menu items, tables, QR codes and orders.',
    placeholder: 'hello@yourshop.com',
    help: 'Need access? Contact your Master Admin.',
    forgot: 'Please contact your Master Admin to reset your password.',
    switchLabel: 'Login as Master Admin (System Administrator)',
    switchPath: '/login/master',
    home: '/shop/dashboard',
  },
};

/** Split-screen login from Figma ("Master Admin – Login" / "Shop Admin – Login"). */
const LoginScreen = ({ portal }) => {
  const cfg = CONFIG[portal];
  const navigate = useNavigate();
  const rememberKey = `rememberedEmail:${portal}`;
  const [formData, setFormData] = useState({
    email: localStorage.getItem(rememberKey) || '',
    password: '',
  });
  const [remember, setRemember] = useState(Boolean(localStorage.getItem(rememberKey)));
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      const response = await fetch(apiUrl(cfg.endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.msg || 'Login failed');

      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('userName', data.name);
      if (portal === 'shop') localStorage.setItem('shopId', data.shopId);

      if (remember) localStorage.setItem(rememberKey, formData.email);
      else localStorage.removeItem(rememberKey);

      navigate(cfg.home);
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? 'Cannot reach the server. Please try again.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  const darkPanel = (
    <div className="hidden lg:flex w-[600px] shrink-0 bg-side flex-col justify-between px-14 py-12">
      <div className="flex items-center gap-3">
        <div className="size-10 rounded-[10px] bg-brand flex items-center justify-center">
          <QrCode className="size-[22px] text-white" />
        </div>
        <div>
          <p className="text-[15px] leading-[22px] font-semibold text-white">QR Menu</p>
          <p className="text-xs text-side-text">{cfg.portalName}</p>
        </div>
      </div>
      <div className="flex flex-col gap-2.5">
        <p className="text-[44px] leading-[52px] font-bold text-white">{cfg.headline}</p>
        <p className="text-lg leading-[26px] font-semibold text-brand">{cfg.role}</p>
        <p className="text-sm text-side-text max-w-[420px]">{cfg.blurb}</p>
      </div>
      <p className="text-xs text-side-text">© {new Date().getFullYear()} QR Menu</p>
    </div>
  );

  return (
    <div className={cx('min-h-screen flex bg-page font-inter text-ink', portal === 'shop' && 'portal-shop')}>
      {portal === 'shop' && darkPanel}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-[380px] flex flex-col gap-5 animate-slideUp">
          {/* Compact brand for small screens where the dark panel is hidden */}
          <div className="lg:hidden flex items-center gap-3 mb-2">
            <div className="size-10 rounded-[10px] bg-brand flex items-center justify-center">
              <QrCode className="size-[22px] text-white" />
            </div>
            <div>
              <p className="text-[15px] font-semibold">QR Menu</p>
              <p className="text-xs text-ink-2">
                {cfg.headline} · {cfg.role}
              </p>
            </div>
          </div>

          <div className="pb-2">
            <h1 className="text-[28px] leading-9 font-bold">Welcome back</h1>
            <p className="text-sm text-ink-2 mt-1.5">Log in to your {cfg.portalName} account</p>
          </div>

          <Alert onClose={() => setError('')}>{error}</Alert>
          <Alert tone="success" onClose={() => setInfo('')}>{info}</Alert>

          <Input
            label="Email Address"
            type="email"
            name="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            placeholder={cfg.placeholder}
            required
            autoFocus={!formData.email}
          />
          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            required
            autoFocus={Boolean(formData.email)}
          />

          <div className="flex items-center justify-between">
            <Checkbox checked={remember} onChange={(e) => setRemember(e.target.checked)} label="Remember me" />
            <button
              type="button"
              onClick={() => setInfo(cfg.forgot)}
              className="text-[13px] text-brand hover:underline cursor-pointer"
            >
              Forgot password?
            </button>
          </div>

          <Button type="submit" loading={loading} className="w-full">
            {loading ? 'Logging in…' : 'Log In'}
          </Button>

          <div className="flex flex-col items-center gap-3.5 pt-1">
            <p className="text-xs text-ink-2">{cfg.help}</p>
            <Button variant="outline" size="sm" onClick={() => navigate(cfg.switchPath)}>
              {cfg.switchLabel}
            </Button>
          </div>
        </form>
      </div>
      {portal === 'master' && darkPanel}
    </div>
  );
};

export default LoginScreen;
