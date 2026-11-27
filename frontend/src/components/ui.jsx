/*
 * Shared admin-portal UI kit, built from the Figma "Admin Portals" components
 * (Button, Input Field, Text Area, Badge, Stat Card, Dialog, Dropdown, Rating Stars…).
 * Colours come from the --qr-* tokens in index.css, so the same components render
 * with the Master (navy) or Shop (teal) theme depending on the portal wrapper class.
 */
import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, ChevronDown, Loader2, Search, Star, X } from 'lucide-react';
import { cx } from '../utils/format';


/* ---------------- Buttons ---------------- */
const BUTTON_VARIANTS = {
  primary: 'bg-brand text-white hover:bg-brand-hover',
  outline: 'bg-surface border border-line text-ink hover:bg-subtle',
  danger: 'bg-bad text-white hover:bg-red-700',
  tint: 'bg-brand-tint text-brand hover:brightness-95',
  'outline-danger': 'bg-surface border border-bad-tint text-bad hover:bg-bad-tint/50',
  'soft-warning': 'bg-warn-tint text-warn hover:brightness-95',
  'soft-danger': 'bg-bad-tint text-bad hover:brightness-95',
  'soft-success': 'bg-ok-tint text-ok hover:brightness-95',
};
const BUTTON_SIZES = {
  md: 'h-11 px-[18px] text-sm gap-2 rounded-[10px]',
  sm: 'h-9 px-3.5 text-sm gap-2 rounded-[10px]',
  xs: 'h-8 px-3 text-[13px] gap-1.5 rounded-lg',
};

export const Button = ({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  loading = false,
  className,
  children,
  type = 'button',
  ...props
}) => (
  <button
    type={type}
    className={cx(
      'inline-flex items-center justify-center font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
      BUTTON_VARIANTS[variant],
      BUTTON_SIZES[size],
      className
    )}
    disabled={loading || props.disabled}
    {...props}
  >
    {loading ? <Loader2 className="size-[18px] animate-spin" /> : Icon && <Icon className={size === 'xs' ? 'size-4' : 'size-[18px]'} />}
    {children}
  </button>
);

/* ---------------- Form fields ---------------- */
const fieldBase =
  'w-full bg-surface border border-line rounded-[10px] px-3.5 text-sm text-ink placeholder:text-ink-3 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 focus:ring-offset-0 disabled:bg-subtle disabled:text-ink-2';

export const Field = ({ label, required, helper, error, children, className }) => (
  <div className={cx('flex flex-col gap-2', className)}>
    {label && (
      <span className="text-sm font-medium text-ink leading-5">
        {label}
        {required && <span className="text-bad ml-1">*</span>}
      </span>
    )}
    {children}
    {error ? (
      <span className="flex items-center gap-1.5 text-xs text-bad" role="alert">
        <AlertCircle className="size-3.5 shrink-0" />
        {error}
      </span>
    ) : (
      helper && <span className="text-xs text-ink-2">{helper}</span>
    )}
  </div>
);

const fieldError = 'border-bad ring-2 ring-bad/15 focus:border-bad focus:ring-bad/20';

export const Input = ({ label, required, helper, error, className, inputClassName, ...props }) => (
  <Field label={label} required={required} helper={helper} error={error} className={className}>
    <input
      required={required}
      aria-invalid={error ? true : undefined}
      className={cx(fieldBase, 'h-11', error && fieldError, inputClassName)}
      {...props}
    />
  </Field>
);

export const TextArea = ({ label, required, helper, error, className, rows = 3, ...props }) => (
  <Field label={label} required={required} helper={helper} error={error} className={className}>
    <textarea
      required={required}
      rows={rows}
      aria-invalid={error ? true : undefined}
      className={cx(fieldBase, 'py-3 resize-none min-h-[62px]', error && fieldError)}
      {...props}
    />
  </Field>
);

export const Select = ({ label, required, error, className, children, ...props }) => (
  <Field label={label} required={required} error={error} className={className}>
    <div className="relative">
      <select
        required={required}
        aria-invalid={error ? true : undefined}
        className={cx(fieldBase, 'h-11 appearance-none pr-10 cursor-pointer', error && fieldError)}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="size-4 text-ink-2 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
    </div>
  </Field>
);

export const Checkbox = ({ checked, onChange, label, name }) => (
  <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[13px] text-ink">
    <input type="checkbox" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
    <span
      className={cx(
        'size-[18px] rounded-[5px] border-[1.5px] flex items-center justify-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40',
        checked ? 'bg-brand border-brand' : 'bg-surface border-line'
      )}
    >
      {checked && <Check className="size-3 text-white" strokeWidth={3} />}
    </span>
    {label}
  </label>
);

export const SearchInput = ({ className, ...props }) => (
  <div className={cx('relative', className)}>
    <Search className="size-4 text-ink-3 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
    <input type="search" className={cx(fieldBase, 'h-10 pl-10')} {...props} />
  </div>
);

/* ---------------- Dropdown (Figma "Filter Dropdown") ---------------- */
export const Dropdown = ({ value, options, onChange, className, menuClassName, align = 'left' }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div ref={ref} className={cx('relative', className)}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cx(
          'h-10 w-full px-3 flex items-center justify-between gap-2 bg-surface border rounded-[10px] text-[13px] text-ink cursor-pointer transition-colors whitespace-nowrap',
          open ? 'border-brand ring-2 ring-brand/15' : 'border-line hover:bg-subtle'
        )}
      >
        {current?.label}
        <ChevronDown className={cx('size-4 transition-transform', open ? 'text-brand rotate-180' : 'text-ink-2')} />
      </button>
      {open && (
        <ul
          role="listbox"
          className={cx(
            'absolute z-30 mt-1.5 min-w-full w-max bg-surface border border-line rounded-[10px] p-1.5 shadow-lg animate-scaleIn',
            align === 'right' ? 'right-0' : 'left-0',
            menuClassName
          )}
        >
          {options.map((o) => {
            const selected = o.value === value;
            return (
              <li key={o.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className={cx(
                    'w-full flex items-center justify-between gap-6 px-2.5 py-2 rounded-lg text-[13px] text-left cursor-pointer',
                    selected ? 'bg-brand-tint text-brand' : 'text-ink hover:bg-subtle'
                  )}
                >
                  {o.label}
                  {selected && <Check className="size-4" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

/* ---------------- Badge ---------------- */
const BADGE_TONES = {
  success: 'bg-ok-tint text-ok',
  danger: 'bg-bad-tint text-bad',
  info: 'bg-info-tint text-info',
  warning: 'bg-warn-tint text-warn',
  veg: 'bg-veg-tint text-veg',
  neutral: 'bg-subtle text-ink-2',
  brand: 'bg-brand-tint text-brand',
};

export const Badge = ({ tone = 'success', dot = true, children, className }) => (
  <span
    className={cx(
      'inline-flex items-center gap-1.5 px-2.5 py-[3px] rounded-full text-xs font-medium leading-4 whitespace-nowrap',
      BADGE_TONES[tone],
      className
    )}
  >
    {dot && <span className="size-1.5 rounded-full bg-current" />}
    {children}
  </span>
);

/* ---------------- Cards ---------------- */
export const Card = ({ className, children, ...props }) => (
  <div className={cx('bg-surface border border-line rounded-[14px] shadow-card', className)} {...props}>
    {children}
  </div>
);

const ICON_TONES = {
  brand: 'bg-brand-tint text-brand',
  success: 'bg-ok-tint text-ok',
  danger: 'bg-bad-tint text-bad',
  info: 'bg-info-tint text-info',
  warning: 'bg-warn-tint text-warn',
};

export const IconTile = ({ icon: Icon, tone = 'brand', size = 'md', className }) => (
  <div
    className={cx(
      'shrink-0 flex items-center justify-center',
      size === 'lg' ? 'size-12 rounded-xl' : size === 'sm' ? 'size-10 rounded-[10px]' : 'size-11 rounded-xl',
      ICON_TONES[tone],
      className
    )}
  >
    <Icon className={size === 'sm' ? 'size-5' : 'size-[22px]'} />
  </div>
);

export const StatCard = ({ label, value, sub, icon, tone = 'brand', loading }) => (
  <Card className="p-5 flex items-center justify-between gap-4 min-w-0">
    <div className="flex flex-col gap-1.5 min-w-0">
      <p className="text-[13px] leading-[18px] text-ink-2">{label}</p>
      <p className="text-[28px] leading-[34px] font-bold text-ink truncate">
        {loading ? <span className="inline-block h-7 w-14 rounded bg-subtle animate-pulse align-middle" /> : value}
      </p>
      {sub && <p className="text-xs text-ink-3">{sub}</p>}
    </div>
    <IconTile icon={icon} tone={tone} size="lg" />
  </Card>
);

/* ---------------- Page header ---------------- */
export const PageHeader = ({ icon, title, subtitle, actions }) => (
  <div className="flex flex-wrap items-start justify-between gap-4">
    <div className="flex items-start gap-4 min-w-0">
      {icon && <IconTile icon={icon} tone="brand" className="mt-0.5" />}
      <div className="min-w-0">
        <h1 className="text-[28px] leading-9 font-bold text-ink">{title}</h1>
        {subtitle && <p className="text-sm text-ink-2 mt-1">{subtitle}</p>}
      </div>
    </div>
    {actions && <div className="flex items-center gap-3 flex-wrap">{actions}</div>}
  </div>
);

/* ---------------- Dialog (Figma "Dialog") ---------------- */
const DIALOG_TONES = {
  success: 'bg-ok-tint text-ok',
  danger: 'bg-bad-tint text-bad',
  warning: 'bg-warn-tint text-warn',
  brand: 'bg-brand-tint text-brand',
};

export const Dialog = ({
  open,
  onClose,
  icon: Icon,
  tone = 'success',
  title,
  description,
  confirmLabel = 'Done',
  confirmVariant = 'primary',
  confirmIcon,
  onConfirm,
  cancelLabel,
  loading,
}) => {
  useEffect(() => {
    if (!open) return undefined;
    const esc = (e) => e.key === 'Escape' && !loading && onClose?.();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [open, onClose, loading]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-[#111827]/55 animate-fadeIn"
      onMouseDown={(e) => e.target === e.currentTarget && !loading && onClose?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="w-full max-w-[440px] bg-surface rounded-2xl p-7 shadow-2xl animate-scaleIn font-inter"
      >
        {Icon && (
          <div className={cx('size-[52px] rounded-full flex items-center justify-center mb-5', DIALOG_TONES[tone])}>
            <Icon className="size-6" />
          </div>
        )}
        <h2 id="dialog-title" className="text-lg leading-[26px] font-semibold text-ink">
          {title}
        </h2>
        {description && <p className="text-sm leading-5 text-ink-2 mt-2">{description}</p>}
        <div className="flex gap-3 mt-6">
          {cancelLabel && (
            <Button variant="outline" className="flex-1" onClick={onClose} disabled={loading}>
              {cancelLabel}
            </Button>
          )}
          <Button
            variant={confirmVariant}
            icon={confirmIcon}
            className="flex-1"
            loading={loading}
            onClick={onConfirm || onClose}
            autoFocus
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};

/* ---------------- Inline alert ---------------- */
const ALERT_TONES = {
  danger: 'bg-bad-tint/60 border-bad/25 text-bad',
  success: 'bg-ok-tint border-ok/25 text-ok',
  warning: 'bg-warn-tint border-warn/30 text-warn',
  info: 'bg-info-tint border-info/25 text-info',
};

export const Alert = ({ tone = 'danger', title, children, onClose, action, icon: Icon = tone === 'success' ? CheckCircle2 : AlertCircle }) =>
  children || title ? (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cx('flex items-start gap-3 px-4 py-3 rounded-[10px] border text-sm animate-slideDown', ALERT_TONES[tone])}
    >
      <Icon className="size-[18px] shrink-0 mt-px" />
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cx(title && 'text-ink-2 text-[13px] mt-0.5')}>{children}</div>}
      </div>
      {action}
      {onClose && (
        <button type="button" onClick={onClose} className="shrink-0 opacity-70 hover:opacity-100 cursor-pointer" aria-label="Dismiss">
          <X className="size-4" />
        </button>
      )}
    </div>
  ) : null;

/* ---------------- Notice (Figma top-right toast with Undo / Retry) ---------------- */
export const Notice = ({ notice, onClose }) => {
  useEffect(() => {
    if (!notice || notice.sticky) return undefined;
    const t = setTimeout(onClose, notice.duration || 6000);
    return () => clearTimeout(t);
  }, [notice, onClose]);

  if (!notice) return null;
  const danger = notice.tone === 'danger';
  const Icon = danger ? AlertCircle : CheckCircle2;
  return (
    <div
      key={notice.id}
      role={danger ? 'alert' : 'status'}
      className={cx(
        'fixed top-5 right-5 z-[70] w-[calc(100%-40px)] max-w-[360px] bg-surface rounded-xl border shadow-xl p-4 flex gap-3 animate-slideDown font-inter',
        danger ? 'border-bad/30' : 'border-line'
      )}
    >
      <Icon className={cx('size-5 shrink-0 mt-px', danger ? 'text-bad' : 'text-ok')} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-ink">{notice.title}</p>
        {notice.description && <p className="text-xs text-ink-2 mt-0.5">{notice.description}</p>}
        {notice.action && (
          <button
            type="button"
            onClick={() => {
              notice.action.onClick();
              onClose();
            }}
            className="mt-1.5 text-[13px] font-semibold text-brand hover:underline cursor-pointer"
          >
            {notice.action.label}
          </button>
        )}
      </div>
      <button type="button" onClick={onClose} aria-label="Dismiss" className="self-start text-ink-2 hover:text-ink cursor-pointer">
        <X className="size-4" />
      </button>
    </div>
  );
};


/* ---------------- Toast ---------------- */
export const Toast = ({ message, icon: Icon = Check }) =>
  message ? (
    <div
      role="status"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] flex items-center gap-2.5 bg-ink text-white text-sm font-medium px-4 py-3 rounded-xl shadow-xl animate-slideUp"
    >
      <span className="size-5 rounded-full bg-ok flex items-center justify-center">
        <Icon className="size-3.5" strokeWidth={3} />
      </span>
      {message}
    </div>
  ) : null;

/* ---------------- Rating stars ---------------- */
export const Stars = ({ value = 0, size = 16, className }) => (
  <span className={cx('inline-flex items-center gap-0.5', className)} aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <Star
        key={i}
        style={{ width: size, height: size }}
        className={i <= Math.round(value) ? 'text-star fill-star' : 'text-line fill-transparent'}
      />
    ))}
  </span>
);

/* ---------------- Empty / loading states ---------------- */
export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center text-center py-14 px-6">
    {Icon && <IconTile icon={Icon} tone="brand" size="lg" className="mb-4" />}
    <p className="text-[15px] font-semibold text-ink">{title}</p>
    {description && <p className="text-[13px] text-ink-2 mt-1 max-w-sm">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const Spinner = ({ label = 'Loading…' }) => (
  <div className="flex items-center justify-center gap-3 py-16 text-ink-2 text-sm">
    <Loader2 className="size-5 animate-spin text-brand" />
    {label}
  </div>
);

/* Placeholder rows while a table loads (Figma "Loading" states) */
export const SkeletonRows = ({ rows = 5, label }) => (
  <div className="p-5 flex flex-col gap-3" role="status" aria-label={label || 'Loading'}>
    {label && (
      <p className="flex items-center gap-2 text-[13px] text-ink-2 mb-1">
        <Loader2 className="size-4 animate-spin text-brand" />
        {label}
      </p>
    )}
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="grid grid-cols-[1.2fr_1fr_1.4fr_0.6fr_0.8fr] gap-6 py-2">
        {[0, 1, 2, 3, 4].map((c) => (
          <span key={c} className="h-3.5 rounded bg-subtle animate-pulse" />
        ))}
      </div>
    ))}
  </div>
);
