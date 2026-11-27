import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { CheckCircle2, LogOut, Menu, QrCode, X } from 'lucide-react';
import { Dialog } from './ui';
import SessionDialog from './SessionDialog';
import { IDLE_LIMIT_MS, SESSION_EXPIRED, SHOP_BLOCKED, clearSession, idleFor, installSessionWatch, touchActivity } from '../utils/session';
import { cx } from '../utils/format';

/**
 * Sidebar shell shared by the Master and Shop portals (Figma "Sidebar" component).
 * `portal` = 'master' | 'shop' switches the colour theme and copy.
 */
const AdminLayout = ({ portal, navItems, loginPath, roleLabel }) => {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoutStep, setLogoutStep] = useState(null); // null | 'confirm' | 'done'
  const userName = localStorage.getItem('userName') || roleLabel;
  const portalName = portal === 'master' ? 'Master Portal' : 'Shop Portal';

  // null | { mode: 'expired' | 'blocked', message? }. Opening the portal after
  // 30+ idle minutes starts in the expired state.
  const [session, setSession] = useState(() =>
    localStorage.getItem('token') && idleFor() > IDLE_LIMIT_MS ? { mode: 'expired' } : null
  );
  const sessionRef = useRef(session);
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  /* Session watch: 401s, blocked shop, and 30 minutes of inactivity */
  useEffect(() => {
    installSessionWatch();
    if (sessionRef.current) clearSession();
    else touchActivity();

    const expire = () => {
      if (sessionRef.current) return;
      sessionRef.current = { mode: 'expired' };
      clearSession();
      setSession({ mode: 'expired' });
    };
    const onBlocked = (e) => {
      sessionRef.current = { mode: 'blocked' };
      clearSession();
      setSession({ mode: 'blocked', message: e.detail });
    };
    let last = 0;
    const onActivity = () => {
      if (sessionRef.current || Date.now() - last < 10000) return;
      last = Date.now();
      touchActivity();
    };
    const timer = setInterval(() => {
      if (localStorage.getItem('token') && idleFor() > IDLE_LIMIT_MS) expire();
    }, 30000);
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true }));
    window.addEventListener(SESSION_EXPIRED, expire);
    window.addEventListener(SHOP_BLOCKED, onBlocked);
    return () => {
      clearInterval(timer);
      events.forEach((ev) => window.removeEventListener(ev, onActivity));
      window.removeEventListener(SESSION_EXPIRED, expire);
      window.removeEventListener(SHOP_BLOCKED, onBlocked);
    };
  }, []);

  const confirmLogout = () => {
    clearSession();
    setLogoutStep('done');
  };

  const finishLogout = () => {
    setLogoutStep(null);
    navigate(loginPath, { replace: true });
  };

  return (
    <div className={cx('min-h-screen bg-page font-inter text-ink', portal === 'shop' && 'portal-shop')}>
      {/* Mobile top bar */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-40 h-16 bg-side flex items-center justify-between px-4">
        <Brand portalName={portalName} />
        <button
          type="button"
          onClick={() => setSidebarOpen((o) => !o)}
          className="p-2 rounded-lg text-side-strong hover:bg-side-hover cursor-pointer"
          aria-label="Toggle navigation"
        >
          {sidebarOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={cx(
          'fixed top-0 left-0 z-50 h-full w-60 bg-side flex flex-col transition-transform duration-300',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0'
        )}
      >
        <div className="p-5">
          <Brand portalName={portalName} />
        </div>
        <div className="h-px bg-side-line" />

        <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1" aria-label={portalName}>
          {navItems.map(({ path, label, icon: Icon, end }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cx(
                  'flex items-center gap-3 h-11 px-3 rounded-[10px] text-sm font-medium transition-colors',
                  isActive ? 'bg-brand text-white' : 'text-side-text hover:bg-side-hover hover:text-side-strong'
                )
              }
            >
              <Icon className="size-5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="h-px bg-side-line" />
        <div className="p-4 flex flex-col gap-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-10 rounded-full bg-brand flex items-center justify-center text-white text-[15px] font-semibold shrink-0">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-side-strong truncate">{userName}</p>
              <p className="text-xs text-side-text">{roleLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLogoutStep('confirm')}
            className="h-11 w-full flex items-center justify-center gap-2 rounded-[10px] bg-side-hover border border-side-line text-side-strong text-sm font-semibold hover:brightness-125 transition cursor-pointer"
          >
            <LogOut className="size-[18px]" />
            Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="lg:ml-60 pt-16 lg:pt-0 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1280px] mx-auto">
          <Outlet />
        </div>
      </main>

      {session && (
        <SessionDialog
          mode={session.mode}
          blockedMessage={session.message}
          portal={portal}
          onLeave={() => {
            setSession(null);
            navigate(loginPath, { replace: true });
          }}
          onRestored={() => {
            sessionRef.current = null;
            setSession(null);
          }}
        />
      )}
      <Dialog
        open={logoutStep === 'confirm'}
        onClose={() => setLogoutStep(null)}
        icon={LogOut}
        tone="warning"
        title={`Log out of ${portalName}?`}
        description={
          portal === 'master'
            ? 'You will need to sign in again to manage shops, admins and reports.'
            : 'You will need to sign in again to manage your menu, tables and orders.'
        }
        cancelLabel="Cancel"
        confirmLabel="Log Out"
        onConfirm={confirmLogout}
      />
      <Dialog
        open={logoutStep === 'done'}
        onClose={finishLogout}
        icon={CheckCircle2}
        tone="success"
        title="Logged out"
        description="You have been logged out successfully."
        confirmLabel="Done"
      />
    </div>
  );
};

export const Brand = ({ portalName }) => (
  <div className="flex items-center gap-3">
    <div className="size-10 rounded-[10px] bg-brand flex items-center justify-center">
      <QrCode className="size-[22px] text-white" />
    </div>
    <div>
      <p className="text-[15px] leading-[22px] font-semibold text-white">QR Menu</p>
      <p className="text-xs text-side-text">{portalName}</p>
    </div>
  </div>
);

export default AdminLayout;
