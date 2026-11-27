import { Link } from 'react-router-dom';
import { ChevronRight, ClipboardList } from 'lucide-react';
import { useCustomer } from '../../customer/context';
import { useTrackedOrders } from '../../customer/useTrackedOrders';
import { money, orderTime, shortOrderId } from '../../customer/helpers';
import { BottomNav, CenterState, ErrorNote, Loader, PageTitle, PrimaryButton, Screen, StatusBadge } from '../../components/customer/ui';

/* Figma: Customer Panel › Orders */
const Orders = () => {
  const { base, myOrders, tableLabel } = useCustomer();
  const { orders, loading, error, refresh } = useTrackedOrders(myOrders);

  return (
    <Screen>
      {loading ? (
        <Loader label="Loading your orders…" />
      ) : orders.length === 0 && !error ? (
        <CenterState
          icon={ClipboardList}
          title="No orders yet"
          actions={
            <PrimaryButton to={`${base}/menu`} className="w-auto! self-center px-7">
              Browse Menu
            </PrimaryButton>
          }
        >
          Orders you place from {tableLabel} will appear here so you can track them.
        </CenterState>
      ) : (
        <div className="flex flex-col gap-4">
          <PageTitle className="mb-1">Your Orders</PageTitle>
          <ErrorNote onRetry={refresh}>{error}</ErrorNote>
          <ul className="flex flex-col gap-3">
            {orders.map((o) => (
              <li key={o._id}>
                <Link
                  to={`${base}/orders/${o._id}`}
                  className="bg-c-surface border border-c-line rounded-[26px] min-h-[72px] px-5 py-4 flex items-center gap-3 hover:border-c-line-2 transition focus-visible:outline-2 focus-visible:outline-c-primary"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[15px] leading-5 font-semibold">{shortOrderId(o)}</span>
                      <StatusBadge status={o.status} />
                    </div>
                    <p className="text-[12px] leading-[15px] text-c-grey mt-1">
                      {tableLabel} · {orderTime(o.createdAt)}
                    </p>
                  </div>
                  <span className="text-[14px] leading-[18px] font-bold whitespace-nowrap">{money(o.totalAmount)}</span>
                  <ChevronRight className="size-[18px] text-c-grey shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <BottomNav />
    </Screen>
  );
};

export default Orders;
