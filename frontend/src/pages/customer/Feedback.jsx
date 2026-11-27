import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { AlertCircle, Check } from 'lucide-react';
import { useCustomer } from '../../customer/context';
import { useTrackedOrders } from '../../customer/useTrackedOrders';
import { api, shortOrderId } from '../../customer/helpers';
import { CenterState, Chip, ErrorNote, Loader, LockedButton, OutlineButton, PrimaryButton, Screen, StarRating } from '../../components/customer/ui';

const TAGS = ['Taste', 'Presentation', 'Speed', 'Friendly staff', 'Value for money'];
const ASPECTS = [
  { key: 'foodRating', label: 'Food quality' },
  { key: 'serviceRating', label: 'Service' },
  { key: 'ambienceRating', label: 'Ambience' },
];

/* Figma: Customer Panel › Feedback / Feedback Sent */
const Feedback = () => {
  const { orderId } = useParams();
  const { base, shop, tokenFor, tableLabel } = useCustomer();
  const token = tokenFor(orderId);
  const refs = useMemo(() => (token ? [{ id: orderId, token }] : []), [orderId, token]);
  const { orders, loading } = useTrackedOrders(refs);
  const order = orders[0];

  const [rating, setRating] = useState(0);
  const [aspects, setAspects] = useState({ foodRating: 0, serviceRating: 0, ambienceRating: 0 });
  const [tags, setTags] = useState([]);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [needRating, setNeedRating] = useState(false);

  const detail = `${base}/orders/${orderId}`;

  if (sent) {
    return (
      <Screen nav={false}>
        <CenterState
          icon={Check}
          tone="ok"
          title="Thank you!"
          actions={
            <>
              <PrimaryButton to={`${base}/menu`}>Back to Menu</PrimaryButton>
              <OutlineButton to={`${base}/orders`}>View Orders</OutlineButton>
            </>
          }
        >
          Your feedback has been sent to {shop.name}.
        </CenterState>
      </Screen>
    );
  }
  if (!token) return <Navigate to={`${base}/orders`} replace />;
  if (loading) return <Loader />;
  if (!order || order.status !== 'served' || order.feedbackGiven) return <Navigate to={detail} replace />;

  const toggleTag = (t) => setTags((cur) => (cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t]));

  const submit = async () => {
    if (!rating) {
      setNeedRating(true); // Figma C-10 "No Rating Yet (Validation)"
      return;
    }
    setSending(true);
    setError('');
    try {
      await api(`/api/customer/orders/${orderId}/feedback`, {
        method: 'POST',
        token,
        body: {
          rating,
          ...Object.fromEntries(Object.entries(aspects).filter(([, v]) => v > 0)),
          tags,
          comment: comment.trim() || undefined,
        },
      });
      setSent(true);
    } catch (err) {
      if (err.status === 409) setSent(true);
      else setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen nav={false} className="pt-7 gap-3.5">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="px-3 py-[5px] rounded-xl bg-white/[0.07] text-c-grey text-[11px] leading-[15px] font-semibold tracking-[1.5px] uppercase">
          {shortOrderId(order)} · {tableLabel}
        </span>
        <h1 className="font-display font-bold text-[22px] leading-7">How was your meal?</h1>
        <p className="text-[16px] leading-[22px] text-c-grey">Your feedback helps {shop.name} serve you better.</p>
      </div>

      <section className="bg-c-surface border border-c-line rounded-3xl p-5 flex flex-col items-center gap-2.5">
        <StarRating
          value={rating}
          onChange={(v) => {
            setRating(v);
            setNeedRating(false);
          }}
          label="Overall experience"
        />
        {needRating && !rating ? (
          <p role="alert" className="flex items-center gap-1.5 text-[13px] leading-[17px] text-[#f87171]">
            <AlertCircle className="size-4 shrink-0" /> Choose a star rating to send feedback.
          </p>
        ) : (
          <p className="text-[12px] leading-[15px] text-c-grey">Tap a star to rate your overall experience</p>
        )}
      </section>

      <section className="bg-c-surface border border-c-line rounded-3xl px-5 py-[18px] flex flex-col gap-3.5">
        {ASPECTS.map((a) => (
          <div key={a.key} className="flex items-center justify-between gap-3">
            <span className="text-[16px] leading-[22px]">{a.label}</span>
            <StarRating size="sm" value={aspects[a.key]} onChange={(v) => setAspects((s) => ({ ...s, [a.key]: v }))} label={a.label} />
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-2.5">
        <h2 className="text-[14px] leading-[18px] font-semibold">What did you enjoy?</h2>
        <div className="flex flex-wrap gap-2">
          {TAGS.map((t) => (
            <Chip key={t} selected={tags.includes(t)} onClick={() => toggleTag(t)}>
              {t}
            </Chip>
          ))}
        </div>
      </section>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={1000}
        rows={2}
        aria-label="Tell us more"
        placeholder="Tell us more (optional)…"
        className="min-h-20 resize-none rounded-2xl border border-c-light bg-white/[0.04] px-4 py-3.5 text-[16px] leading-[22px] text-white placeholder:text-c-grey outline-none focus:border-c-primary focus:ring-0 focus:ring-offset-0"
      />

      <ErrorNote>{error}</ErrorNote>

      <div className="flex flex-col items-center gap-3">
        {rating ? (
          <PrimaryButton onClick={submit} loading={sending}>
            Submit Feedback
          </PrimaryButton>
        ) : (
          <LockedButton onClick={submit}>Submit Feedback</LockedButton>
        )}
        <Link to={detail} className="text-[16px] leading-[22px] text-c-grey underline hover:text-c-light">
          Skip for now
        </Link>
      </div>
    </Screen>
  );
};

export default Feedback;
