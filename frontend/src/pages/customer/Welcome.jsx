import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BellRing, CircleCheck, QrCode, ShoppingBag, Smartphone } from 'lucide-react';
import { useCustomer } from '../../customer/context';
import { api, store } from '../../customer/helpers';
import { ErrorNote, Hero, PrimaryButton } from '../../components/customer/ui';
import { cx } from '../../utils/format';

/* Figma: Customer Panel › Welcome */
const OptionCard = ({ primary, icon: Icon, title, pill, children, onClick, busy }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={busy}
    className={cx(
      'w-full text-left rounded-3xl p-[18px] flex items-center gap-3.5 transition active:scale-[0.985] cursor-pointer disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-c-primary',
      primary ? 'c-gradient c-glow text-c-bg' : 'bg-c-surface border border-c-line text-white hover:border-c-line-2'
    )}
  >
    <span
      className={cx(
        'size-[52px] rounded-2xl flex items-center justify-center shrink-0',
        primary ? 'bg-white/[0.22] text-white' : 'bg-[rgba(247,147,30,0.14)] text-c-primary'
      )}
    >
      <Icon className="size-6" strokeWidth={1.75} />
    </span>
    <span className="flex-1 min-w-0 flex flex-col gap-1">
      <span className="flex items-center gap-2 flex-wrap">
        <span className={cx('text-[15px] leading-5 font-semibold', primary ? 'text-c-bg' : 'text-white')}>{title}</span>
        <span
          className={cx(
            'px-2 py-0.5 rounded-full text-[10px] leading-3 font-bold tracking-[0.5px]',
            primary ? 'bg-c-bg text-white' : 'border border-c-primary text-c-primary'
          )}
        >
          {pill}
        </span>
      </span>
      <span className={cx('text-[13px] leading-[18px]', primary ? 'text-c-bg/80' : 'text-c-grey')}>{children}</span>
    </span>
    <span
      className={cx(
        'size-10 rounded-full flex items-center justify-center shrink-0',
        primary ? 'bg-white text-c-bg' : 'bg-c-bg border border-c-line text-c-primary'
      )}
    >
      {busy ? (
        <span className="size-4 rounded-full border-2 border-current/30 border-t-current animate-spin" />
      ) : (
        <ArrowRight className="size-[18px]" />
      )}
    </span>
  </button>
);

/* Figma "App-wide – First Use (Onboarding)", shown once per device */
const ONBOARDED_KEY = 'qr:onboarded';
const Onboarding = ({ shop, table, tableLabel, onDone }) => {
  const steps = [
    { icon: QrCode, title: '1. You scanned your table', body: `We already know you’re at ${tableLabel} — no sign-up needed.` },
    { icon: ShoppingBag, title: '2. Pick dishes, send to kitchen', body: 'Add items to your cart and place the order from your phone.' },
    { icon: CircleCheck, title: '3. Track it and relax', body: 'See when your food is being prepared and served. Play Ludo while you wait.' },
  ];
  return (
    <div className="min-h-dvh flex flex-col">
      <Hero shop={shop} table={table} className="pt-12 pb-14" />
      <section className="relative -mt-7 flex-1 bg-c-bg rounded-t-[28px] px-6 pt-7 pb-10 flex flex-col animate-slideUp" aria-labelledby="onboard-h">
        <h2 id="onboard-h" className="font-display font-bold text-[24px] leading-[30px]">
          Order in 3 easy steps
        </h2>
        <ol className="flex flex-col gap-5 mt-5">
          {steps.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex items-start gap-3.5">
              <span className="size-11 rounded-xl bg-[rgba(247,147,30,0.14)] text-c-primary flex items-center justify-center shrink-0">
                <Icon className="size-5" strokeWidth={1.75} />
              </span>
              <span>
                <span className="block text-[15px] leading-5 font-semibold">{title}</span>
                <span className="block text-[13px] leading-[18px] text-c-grey mt-1">{body}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-auto pt-10 flex flex-col items-center gap-4">
          <PrimaryButton onClick={() => onDone(true)}>Got it, show me the menu</PrimaryButton>
          <button type="button" onClick={() => onDone(false)} className="text-[15px] font-semibold text-c-primary cursor-pointer hover:brightness-110">
            Skip
          </button>
        </div>
      </section>
    </div>
  );
};

const Welcome = () => {
  const { shop, table, tableLabel, base, qrCode } = useCustomer();
  const navigate = useNavigate();
  const [calling, setCalling] = useState(false);
  const [error, setError] = useState('');
  const [onboarded, setOnboarded] = useState(() => store.get(ONBOARDED_KEY, false));

  if (!onboarded) {
    return (
      <Onboarding
        shop={shop}
        table={table}
        tableLabel={tableLabel}
        onDone={(toMenu) => {
          store.set(ONBOARDED_KEY, true);
          setOnboarded(true);
          if (toMenu) navigate(`${base}/menu`);
        }}
      />
    );
  }

  const callWaiter = async () => {
    setCalling(true);
    setError('');
    try {
      await api(`/api/customer/table/${encodeURIComponent(qrCode)}/call-waiter`, { method: 'POST' });
      navigate(`${base}/waiter`);
    } catch (err) {
      setError(err.message);
      setCalling(false);
    }
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <Hero shop={shop} table={table} className="pt-16 pb-16" />
      <section className="relative -mt-7 flex-1 bg-c-bg rounded-t-[28px] px-6 pt-7 pb-10 flex flex-col gap-4 animate-slideUp">
        <div className="text-center mb-1">
          <h2 className="font-display font-bold text-[22px] leading-7">Welcome to your table</h2>
          <p className="text-[13px] leading-[18px] text-c-grey mt-1">How would you like to be served today?</p>
        </div>
        <ErrorNote>{error}</ErrorNote>
        <OptionCard primary icon={Smartphone} title="Order from Your Table" pill="FASTEST" onClick={() => navigate(`${base}/menu`)}>
          Browse the menu, customise your dishes and send your order straight to the kitchen.
        </OptionCard>
        <OptionCard icon={BellRing} title="Call a Waiter" pill="ASSISTED" onClick={callWaiter} busy={calling}>
          Prefer the traditional way? We&apos;ll send a team member to {tableLabel} right away.
        </OptionCard>
        <p className="text-center text-[12px] leading-[15px] text-c-grey mt-1">You can switch between options at any time.</p>
      </section>
    </div>
  );
};

export default Welcome;
