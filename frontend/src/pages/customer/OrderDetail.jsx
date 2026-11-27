import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, ClipboardList, Dice5, Star } from 'lucide-react';
import { useCustomer } from '../../customer/context';
import { useTrackedOrders } from '../../customer/useTrackedOrders';
import { minutesLeft, money, shortOrderId } from '../../customer/helpers';
import {
  BottomNav,
  CenterState,
  DisabledButton,
  ErrorNote,
  Loader,
  OutlineButton,
  PrimaryButton,
  ProgressTracker,
  Screen,
  StatusBadge,
} from '../../components/customer/ui';
import { cx } from '../../utils/format';

const MESSAGE = {
  pending: () => ({
    tone: 'brand',
    title: 'Order received',
    text: 'The kitchen has your order and will start on it shortly. Why not play a quick game while you wait?',
  }),
  preparing: (o) => ({
    tone: 'brand',
    title: 'Your food is being prepared',
    text: `Estimated time: about ${minutesLeft(o)} min. Why not play a quick game while you wait?`,
  }),
  ready: () => ({ tone: 'ok', title: 'Your order is ready', text: 'It is on its way to your table.' }),
  served: () => ({ tone: 'ok', title: 'Enjoy your meal!', text: 'Your order has been served to your table.' }),
  cancelled: () => ({ tone: 'bad', title: 'Order cancelled', text: 'This order was cancelled. Please speak to a member of staff if this is unexpected.' }),
};

/* Figma: Customer Panel › Order Detail (Preparing / Served) */
const OrderDetail = () => {
  const { orderId } = useParams();
  const { base, tokenFor, tableLabel } = useCustomer();
  const token = tokenFor(orderId);
  const refs = useMemo(() => (token ? [{ id: orderId, token }] : []), [orderId, token]);
  const { orders, loading, error, refresh } = useTrackedOrders(refs);
  const order = orders[0];

  if (!token || (!loading && !order && !error)) {
    return (
      <Screen>
        <CenterState icon={ClipboardList} tone="plain" title="Order not found" actions={<PrimaryButton to={`${base}/orders`}>View Your Orders</PrimaryButton>}>
          We couldn&apos;t find this order on this device.
        </CenterState>
        <BottomNav />
      </Screen>
    );
  }
  if (loading) {
    return (
      <Screen>
        <Loader label="Loading order…" />
        <BottomNav />
      </Screen>
    );
  }
  if (!order) {
    return (
      <Screen>
        <ErrorNote onRetry={refresh}>{error}</ErrorNote>
        <BottomNav />
      </Screen>
    );
  }

  const msg = (MESSAGE[order.status] || MESSAGE.pending)(order);
  const active = order.status !== 'served' && order.status !== 'cancelled';

  return (
    <Screen>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col items-center gap-2 text-center">
          <StatusBadge status={order.status} />
          <h1 className="font-display font-bold text-[22px] leading-7">Order {shortOrderId(order)}</h1>
          <p className="text-[16px] leading-[22px] text-c-grey">
            {tableLabel} · {order.shopName}
          </p>
        </div>

        {order.status !== 'cancelled' && <ProgressTracker status={order.status} />}

        <div
          role="status"
          className={cx(
            'rounded-3xl border px-5 py-[18px] flex flex-col items-center gap-1.5 text-center',
            msg.tone === 'brand' && 'bg-[rgba(247,147,30,0.08)] border-[rgba(247,147,30,0.35)]',
            msg.tone === 'ok' && 'bg-[rgba(74,222,128,0.07)] border-[rgba(74,222,128,0.35)]',
            msg.tone === 'bad' && 'bg-[rgba(248,113,113,0.08)] border-[rgba(248,113,113,0.4)]'
          )}
        >
          <p
            className={cx(
              'text-[15px] leading-5 font-semibold',
              msg.tone === 'brand' && 'text-c-primary',
              msg.tone === 'ok' && 'text-c-ok',
              msg.tone === 'bad' && 'text-[#f87171]'
            )}
          >
            {msg.title}
          </p>
          <p className="text-[16px] leading-[22px] text-c-grey">{msg.text}</p>
        </div>

        <section className="bg-c-surface border border-c-line rounded-3xl px-5 py-[18px] flex flex-col gap-3" aria-label="Order items">
          <h2 className="text-[14px] leading-[18px] font-semibold">Order items</h2>
          {order.items.map((it, i) => (
            <div key={i} className="flex items-start justify-between gap-3 text-[16px] leading-[22px]">
              <div className="min-w-0">
                <p className="text-white">
                  {it.quantity}× {it.name}
                </p>
                {it.notes && <p className="text-[12px] leading-[15px] text-c-grey mt-0.5">“{it.notes}”</p>}
              </div>
              <span className="text-c-grey whitespace-nowrap">{money(it.price * it.quantity)}</span>
            </div>
          ))}
          {order.notes && (
            <p className="text-[12px] leading-[15px] text-c-grey">
              <span className="text-c-light font-medium">Kitchen note:</span> {order.notes}
            </p>
          )}
          {order.tax > 0 && (
            <div className="flex items-center justify-between text-[16px] leading-[22px] text-c-grey">
              <span>Tax (5%)</span>
              <span>{money(order.tax)}</span>
            </div>
          )}
          <div className="h-px bg-c-light opacity-60" />
          <div className="flex items-center justify-between text-[15px] leading-5 font-semibold">
            <span>Total</span>
            <span>{money(order.totalAmount)}</span>
          </div>
        </section>

        {active && (
          <Link
            to={`${base}/play?order=${order._id}`}
            className="bg-c-surface border border-[rgba(247,147,30,0.45)] rounded-[22px] h-[68px] pl-3 pr-4 flex items-center gap-3.5 hover:bg-[#2a2a2a] transition focus-visible:outline-2 focus-visible:outline-c-primary"
          >
            <span className="size-11 rounded-[14px] bg-[rgba(247,147,30,0.14)] text-c-primary flex items-center justify-center shrink-0">
              <Dice5 className="size-6" strokeWidth={1.75} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] leading-[18px] font-semibold">Play Ludo while you wait</span>
              <span className="block text-[12px] leading-[15px] text-c-grey">Quick game · plays right here</span>
            </span>
            <span className="size-[34px] rounded-full bg-c-primary text-c-bg flex items-center justify-center shrink-0">
              <ArrowRight className="size-4" />
            </span>
          </Link>
        )}

        {order.status === 'served' ? (
          <>
            {order.feedbackGiven ? (
              <div className="h-12 rounded-3xl border border-[rgba(74,222,128,0.35)] bg-[rgba(74,222,128,0.07)] text-c-ok text-[15px] font-semibold flex items-center justify-center gap-2">
                <Check className="size-4" strokeWidth={2.5} /> Thanks for your feedback
              </div>
            ) : (
              <PrimaryButton to={`${base}/orders/${order._id}/feedback`}>
                <Star className="size-4 fill-current" /> Give Feedback
              </PrimaryButton>
            )}
            <OutlineButton to={`${base}/menu`}>Order More</OutlineButton>
          </>
        ) : order.status === 'cancelled' ? (
          <OutlineButton to={`${base}/menu`}>Back to Menu</OutlineButton>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <DisabledButton>Give Feedback</DisabledButton>
            <p className="text-[11px] leading-[14px] text-c-grey">Unlocks once your order is served</p>
          </div>
        )}
      </div>
      <BottomNav />
    </Screen>
  );
};

export default OrderDetail;
