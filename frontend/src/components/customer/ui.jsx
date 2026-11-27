/* Customer panel building blocks – Figma "Customer Panel › Components". */
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { AlertCircle, Check, CheckCircle2, ClipboardList, Lock, Minus, Plus, ShoppingBag, Star, UtensilsCrossed, WifiOff } from 'lucide-react';
import { cx } from '../../utils/format';
import { initials, money, statusOf } from '../../customer/helpers';
import { useCustomer } from '../../customer/context';
import heroImg from '../../assets/customer/hero.jpg';

/* ---------- Buttons ---------- */
const btnBase =
  'h-12 w-full rounded-3xl flex items-center justify-center gap-2 text-[15px] leading-[19px] font-semibold transition active:scale-[0.98] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-c-primary';

const Clickable = ({ to, className, children, ...rest }) =>
  to ? (
    <Link to={to} className={className} {...rest}>
      {children}
    </Link>
  ) : (
    <button type="button" className={className} {...rest}>
      {children}
    </button>
  );

export const PrimaryButton = ({ className, disabled, loading, children, ...rest }) => (
  <Clickable
    className={cx(btnBase, 'c-gradient text-c-bg', disabled || loading ? 'opacity-50 pointer-events-none' : 'c-glow hover:brightness-105', className)}
    disabled={disabled || loading}
    {...rest}
  >
    {loading && <span className="size-4 rounded-full border-2 border-c-bg/30 border-t-c-bg animate-spin" />}
    {children}
  </Clickable>
);

export const OutlineButton = ({ className, children, ...rest }) => (
  <Clickable
    className={cx(btnBase, 'border border-c-primary bg-[rgba(247,147,30,0.08)] text-c-primary hover:bg-[rgba(247,147,30,0.14)]', className)}
    {...rest}
  >
    {children}
  </Clickable>
);

export const DisabledButton = ({ children }) => (
  <div className={cx(btnBase, 'bg-white/5 border border-c-line text-c-grey cursor-not-allowed')} aria-disabled="true">
    <Lock className="size-4" strokeWidth={2} />
    {children}
  </div>
);

/* ---------- Layout ---------- */
export const Screen = ({ className, children, nav = true }) => (
  <main className={cx('min-h-dvh px-6 pt-8 flex flex-col animate-fadeIn', nav ? 'pb-32' : 'pb-10', className)}>{children}</main>
);

export const PageTitle = ({ children, className }) => (
  <h1 className={cx('font-display font-bold text-[24px] leading-[30px] text-white', className)}>{children}</h1>
);

export const BottomNav = () => {
  const { base, cartCount } = useCustomer();
  const { pathname } = useLocation();
  const items = [
    { to: `${base}/menu`, label: 'Menu', icon: UtensilsCrossed },
    { to: `${base}/cart`, label: 'Cart', icon: ShoppingBag, badge: cartCount, match: [`${base}/cart`, `${base}/checkout`] },
    { to: `${base}/orders`, label: 'Orders', icon: ClipboardList },
  ];
  return (
    <nav
      aria-label="Main"
      className="fixed z-30 left-1/2 -translate-x-1/2 w-[calc(100%-48px)] max-w-[342px] h-16 px-12 rounded-[32px] bg-[rgba(28,28,28,0.97)] border border-c-line flex items-center justify-between"
      style={{ bottom: 'calc(24px + env(safe-area-inset-bottom, 0px))', filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.35))' }}
    >
      {items.map(({ to, label, icon: Icon, badge, match }) => (
        <NavLink
          key={label}
          to={to}
          aria-label={label}
          className={({ isActive }) => {
            const active = isActive || match?.some((m) => pathname.startsWith(m));
            return cx(
              'relative size-10 rounded-full flex items-center justify-center transition',
              active ? 'c-gradient c-glow text-c-bg' : 'text-white hover:bg-white/5'
            );
          }}
        >
          <Icon className="size-5" strokeWidth={1.75} />
          {badge > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-white text-c-bg text-[10px] leading-[18px] font-bold text-center">
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );
};

/* ---------- Brand ---------- */
export const Logo = ({ name, size = 88 }) => (
  <div
    className="rounded-full bg-[#15110c] border-[3px] border-c-primary flex items-center justify-center shrink-0 c-card-shadow"
    style={{ width: size, height: size }}
  >
    <div
      className="rounded-full border border-[#b8843e] flex items-center justify-center"
      style={{ width: size * 0.727, height: size * 0.727, backgroundImage: 'linear-gradient(180deg, #3a2a16, #17120c)' }}
    >
      <span className="font-display font-bold c-gold-text" style={{ fontSize: size * 0.27, lineHeight: 1 }}>
        {initials(name)}
      </span>
    </div>
  </div>
);

export const TableChip = ({ label }) => (
  <span className="inline-flex items-center gap-2 h-8 px-3.5 rounded-2xl bg-[rgba(247,147,30,0.12)] border border-[rgba(247,147,30,0.5)] text-c-primary text-[11px] leading-[15px] font-semibold tracking-[1.5px] uppercase">
    <span className="size-2 rounded-full bg-c-primary" />
    {label}
  </span>
);

export const GradientBar = ({ width = 84 }) => <span className="block h-[3px] rounded-full c-gradient" style={{ width }} />;

/** Hero photo header with logo, shop name, tagline and table chip. */
export const Hero = ({ shop, table, className, children }) => (
  <header className={cx('relative overflow-hidden', className)}>
    <img src={heroImg} alt="" className="absolute inset-0 size-full object-cover" />
    <div
      className="absolute inset-0"
      style={{ backgroundImage: 'linear-gradient(180deg, rgba(20,20,20,0.55) 0%, rgba(20,20,20,0.72) 55%, #141414 100%)' }}
    />
    <div className="relative flex flex-col items-center text-center gap-3 px-6">
      <Logo name={shop?.name} />
      <h1 className="font-display font-bold text-[34px] leading-[41px] text-white mt-1">{shop?.name}</h1>
      <GradientBar />
      <p className="font-display italic text-[13px] leading-[17px] text-c-light">Experience Fine Dining at Your Table</p>
      {table && <TableChip label={table.name || `Table ${table.tableNumber}`} />}
      {children}
    </div>
  </header>
);

/* ---------- Commerce ---------- */
export const QtyStepper = ({ value, onChange, min = 1, max = 50, size = 'lg', label = 'Quantity' }) => {
  const lg = size === 'lg';
  const btn = cx(
    'flex items-center justify-center rounded-full text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer transition',
    lg ? 'size-10' : 'size-7'
  );
  return (
    <div
      role="group"
      aria-label={label}
      className={cx('flex items-center justify-between border border-c-light shrink-0', lg ? 'w-[120px] h-11 rounded-[22px] px-0.5' : 'w-[92px] h-[30px] rounded-[15px]')}
    >
      <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label="Decrease">
        <Minus className={lg ? 'size-4' : 'size-3.5'} />
      </button>
      <span className={cx('text-white font-semibold tabular-nums', lg ? 'text-[15px]' : 'text-[13px]')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="Increase">
        <Plus className={lg ? 'size-4' : 'size-3.5'} />
      </button>
    </div>
  );
};

export const OrderSummary = ({ subtotal, tax, total, taxRate = 0.05 }) => (
  <section className="bg-c-surface border border-c-line rounded-3xl px-5 py-[18px] flex flex-col gap-3">
    <h2 className="font-display font-bold text-[15px] leading-5 text-white">Order Summary</h2>
    <Row label="Subtotal" value={money(subtotal)} />
    <Row label={`Tax (${Math.round(taxRate * 100)}%)`} value={money(tax)} />
    <div className="h-px bg-c-line" />
    <div className="flex items-center justify-between">
      <span className="font-display font-bold text-[15px] text-white">Total</span>
      <span className="text-[17px] leading-[22px] font-bold text-c-primary">{money(total)}</span>
    </div>
  </section>
);

const Row = ({ label, value }) => (
  <div className="flex items-center justify-between text-[16px] leading-[22px]">
    <span className="text-c-grey">{label}</span>
    <span className="text-white text-[13px] font-semibold">{value}</span>
  </div>
);

/* ---------- Status ---------- */
const BADGE = {
  received: 'bg-[rgba(247,147,30,0.3)] text-[#ffe2bf]',
  preparing: 'bg-[rgba(247,147,30,0.22)] text-c-primary',
  ready: 'bg-[rgba(74,222,128,0.16)] text-c-ok',
  served: 'text-white',
  cancelled: 'bg-[rgba(248,113,113,0.16)] text-[#f87171]',
};
export const StatusBadge = ({ status, className }) => {
  const s = statusOf(status);
  return (
    <span className={cx('inline-flex px-2.5 py-1 rounded-[11px] text-[11px] leading-[14px] font-semibold whitespace-nowrap', BADGE[s.tone], className)}>
      {s.label}
    </span>
  );
};

const STEPS = ['Received', 'Preparing', 'Ready', 'Served'];
export const ProgressTracker = ({ status }) => {
  const current = statusOf(status).step;
  return (
    <ol className="bg-c-surface border border-c-line rounded-[26px] px-6 py-5 flex items-start justify-between" aria-label="Order progress">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const isCurrent = n === current;
        return (
          <li key={label} className="flex flex-col items-center gap-2" aria-current={isCurrent ? 'step' : undefined}>
            <span
              className={cx(
                'size-9 rounded-full flex items-center justify-center text-[14px] font-semibold',
                done && 'c-gradient text-c-bg',
                isCurrent && 'bg-c-bg border-2 border-white text-white',
                !done && !isCurrent && 'bg-[#f2f2f2] border-[1.5px] border-[#9a9a9a] text-[#8a8a8a]'
              )}
            >
              {done ? <Check className="size-[18px]" strokeWidth={2.5} /> : n}
            </span>
            <span className={cx('text-[11px] leading-[14px]', done || isCurrent ? 'text-white' : 'text-c-grey')}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
};

/* ---------- Feedback ---------- */
const RATING_WORDS = ['', 'Poor', 'Fair', 'Good', 'Great!', 'Excellent!'];
export const StarRating = ({ value, onChange, size = 'lg', label }) => {
  const lg = size === 'lg';
  return (
    <div className="flex flex-col items-center gap-2.5">
      <div role="radiogroup" aria-label={label} className={cx('flex', lg ? 'gap-2' : 'gap-[5px]')}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => onChange(n)}
            className="cursor-pointer transition active:scale-90 focus-visible:outline-2 focus-visible:outline-c-primary rounded"
          >
            <Star
              className={cx(lg ? 'size-[38px]' : 'size-5', n <= value ? 'fill-c-primary text-c-primary' : 'text-[#6b6b6b]')}
              strokeWidth={1.5}
            />
          </button>
        ))}
      </div>
      {lg && <p className="text-[15px] leading-5 font-semibold text-white min-h-5">{RATING_WORDS[value] || ' '}</p>}
    </div>
  );
};

export const Chip = ({ selected, onClick, children }) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    className={cx(
      'px-4 py-2 rounded-[17px] border text-[14px] leading-[18px] font-medium cursor-pointer transition',
      selected ? 'bg-[rgba(247,147,30,0.16)] border-c-primary text-c-primary' : 'border-c-line-2 text-c-light hover:border-c-grey'
    )}
  >
    {children}
  </button>
);

/* ---------- States ---------- */
export const CenterState = ({ icon: Icon, tone = 'brand', title, children, actions }) => (
  <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 px-2 py-10 animate-scaleIn">
    {Icon && (
      <div
        className={cx(
          'size-[84px] rounded-full flex items-center justify-center mb-2 border',
          tone === 'ok' && 'bg-[rgba(74,222,128,0.12)] border-[rgba(74,222,128,0.45)] text-c-ok',
          tone === 'brand' && 'bg-[rgba(247,147,30,0.14)] border-[rgba(247,147,30,0.45)] text-c-primary',
          tone === 'danger' && 'bg-[rgba(248,113,113,0.12)] border-[rgba(248,113,113,0.45)] text-[#f87171]',
          tone === 'plain' && 'border-transparent text-c-light size-12 mb-0'
        )}
      >
        <Icon className={tone === 'plain' ? 'size-7' : 'size-9'} strokeWidth={1.75} />
      </div>
    )}
    <h2 className="font-display font-bold text-[22px] leading-7 text-white">{title}</h2>
    {children && <div className="text-[16px] leading-[22px] text-c-grey max-w-[320px]">{children}</div>}
    {actions && <div className="w-full flex flex-col gap-3 mt-4">{actions}</div>}
  </div>
);

export const Loader = ({ label = 'Loading…' }) => (
  <div className="flex-1 min-h-[50dvh] flex flex-col items-center justify-center gap-3 text-c-grey text-[13px]" role="status">
    <span className="size-8 rounded-full border-[3px] border-c-line border-t-c-primary animate-spin" />
    {label}
  </div>
);

export const ErrorNote = ({ children, onRetry }) =>
  children ? (
    <div role="alert" className="rounded-2xl border border-[rgba(248,113,113,0.4)] bg-[rgba(248,113,113,0.08)] px-4 py-3 text-[13px] text-[#fca5a5] flex items-start justify-between gap-3">
      <span>{children}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="text-white font-semibold underline cursor-pointer shrink-0">
          Retry
        </button>
      )}
    </div>
  ) : null;

/* Locked button (Figma "Button Disabled"): looks disabled, but a tap still
   explains why – used where validation has to be shown. */
export const LockedButton = ({ children, onClick, type = 'button' }) => (
  <button type={type} onClick={onClick} aria-disabled="true" className={cx(btnBase, 'bg-white/5 border border-c-line text-c-grey')}>
    <Lock className="size-4" strokeWidth={2} />
    {children}
  </button>
);

/* ---------- Overlays ---------- */
/** Figma "Overlay – Remove Item / Confirm Order / Leave Game" dialogs. */
export const ConfirmDialog = ({ open, icon: Icon, danger, title, children, cancelLabel, confirmLabel, onCancel, onConfirm }) => {
  const cancelRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    cancelRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
      <button type="button" aria-label="Close" tabIndex={-1} className="absolute inset-0 bg-black/70 animate-fadeIn cursor-default" onClick={onCancel} />
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" className="relative w-full max-w-[342px] bg-c-surface border border-c-line rounded-3xl p-6 c-card-shadow animate-scaleIn">
        {Icon && (
          <span className={cx('size-12 rounded-full flex items-center justify-center mb-4', danger ? 'bg-[rgba(248,113,113,0.14)] text-[#f87171]' : 'bg-[rgba(247,147,30,0.14)] text-c-primary')}>
            <Icon className="size-[22px]" strokeWidth={1.75} />
          </span>
        )}
        <h2 id="confirm-title" className="font-display font-bold text-[22px] leading-7 text-white">
          {title}
        </h2>
        {children && <p className="text-[15px] leading-[21px] text-c-grey mt-2">{children}</p>}
        <div className="flex gap-3 mt-5">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className={cx(btnBase, 'flex-1 border border-c-primary bg-[rgba(247,147,30,0.08)] text-c-primary hover:bg-[rgba(247,147,30,0.14)]')}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={cx(btnBase, 'flex-1', danger ? 'bg-[#c62828] text-white hover:bg-[#b71c1c]' : 'c-gradient c-glow text-c-bg')}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

/** Figma snackbar ("Item added / removed" with Undo, "Order wasn’t sent" with Retry). */
export const Snackbar = ({ snack, onClose, raised = true }) => {
  useEffect(() => {
    if (!snack || snack.sticky) return undefined;
    const t = setTimeout(onClose, snack.duration || 4000);
    return () => clearTimeout(t);
  }, [snack, onClose]);
  if (!snack) return null;
  const error = snack.tone === 'error';
  const Icon = error ? AlertCircle : CheckCircle2;
  return (
    <div
      key={snack.id}
      role={error ? 'alert' : 'status'}
      className={cx(
        'fixed z-40 left-1/2 -translate-x-1/2 w-[calc(100%-48px)] max-w-[342px] rounded-2xl bg-c-surface px-4 py-3 flex items-center gap-3 c-card-shadow animate-slideUp border',
        error ? 'border-[rgba(248,113,113,0.5)]' : 'border-[rgba(74,222,128,0.45)]'
      )}
      style={{ bottom: raised ? 'calc(100px + env(safe-area-inset-bottom, 0px))' : 24 }}
    >
      <Icon className={cx('size-5 shrink-0', error ? 'text-[#f87171]' : 'text-c-ok')} strokeWidth={2} />
      <p className="flex-1 text-[14px] leading-[18px] text-white">{snack.text}</p>
      {snack.action && (
        <button
          type="button"
          onClick={() => {
            snack.action.onClick();
            onClose();
          }}
          className="text-[15px] font-semibold text-c-primary cursor-pointer shrink-0 hover:brightness-110"
        >
          {snack.action.label}
        </button>
      )}
    </div>
  );
};

/** Figma C-03 "Home – Offline" banner. */
export const OfflineBanner = ({ children = 'You’re offline. Showing the last saved menu — you can add to cart and order when you reconnect.' }) => (
  <div role="status" className="mx-6 rounded-2xl border border-[rgba(247,147,30,0.55)] bg-[#3a2a12] px-4 py-3 flex items-start gap-3 text-[14px] leading-[18px] text-white">
    <WifiOff className="size-5 text-c-primary shrink-0 mt-px" strokeWidth={1.75} />
    <span>{children}</span>
  </div>
);
