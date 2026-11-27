import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BellRing, Smartphone } from 'lucide-react';
import { useCustomer } from '../../customer/context';
import { api } from '../../customer/helpers';
import { ErrorNote, Hero } from '../../components/customer/ui';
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

const Welcome = () => {
  const { shop, table, tableLabel, base, qrCode } = useCustomer();
  const navigate = useNavigate();
  const [calling, setCalling] = useState(false);
  const [error, setError] = useState('');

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
