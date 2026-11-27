import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useCustomer } from '../../customer/context';
import { api } from '../../customer/helpers';
import { BottomNav, ErrorNote, OrderSummary, PageTitle, PrimaryButton, Screen } from '../../components/customer/ui';

/* Figma: Customer Panel › Checkout */
const Checkout = () => {
  const { base, qrCode, shop, tableLabel, cartLines, subtotal, tax, total, taxRate, clearCart, rememberOrder, reload } = useCustomer();
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  if (cartLines.length === 0 && !placing) return <Navigate to={`${base}/cart`} replace />;

  const placeOrder = async () => {
    setPlacing(true);
    setError('');
    try {
      const res = await api(`/api/customer/table/${encodeURIComponent(qrCode)}/orders`, {
        method: 'POST',
        body: {
          items: cartLines.map((l) => ({ productId: l.productId, quantity: l.quantity, notes: l.notes || undefined })),
          notes: notes.trim() || undefined,
        },
      });
      rememberOrder(res.order._id, res.accessToken);
      clearCart();
      navigate(`${base}/orders/${res.order._id}`, { replace: true, state: { justPlaced: true } });
    } catch (err) {
      setError(err.message);
      setPlacing(false);
      if (err.status === 400) reload(); // menu changed – refresh prices/availability
    }
  };

  return (
    <Screen>
      <div className="flex flex-col gap-4">
        <PageTitle className="mb-1">Checkout</PageTitle>
        <div className="bg-c-surface border border-c-line rounded-3xl px-5 py-4">
          <p className="text-[16px] leading-[22px] text-c-grey">Ordering for</p>
          <p className="text-[14px] leading-[18px] font-semibold mt-0.5">
            {tableLabel} · {shop.name}
          </p>
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-[12px] leading-[15px] font-medium">Special instructions for the kitchen</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
            rows={2}
            placeholder="Any allergies or requests for the whole order..."
            className="min-h-20 resize-none rounded-2xl border border-c-light bg-white/[0.04] px-4 py-3.5 text-[16px] leading-[22px] text-white placeholder:text-c-grey outline-none focus:border-c-primary focus:ring-0 focus:ring-offset-0"
          />
        </label>
        <OrderSummary subtotal={subtotal} tax={tax} total={total} taxRate={taxRate} />
        <ErrorNote>{error}</ErrorNote>
        <PrimaryButton onClick={placeOrder} loading={placing}>
          {placing ? 'Placing Order…' : 'Place Order'}
        </PrimaryButton>
        <p className="text-center text-[11px] leading-[14px] text-c-grey">Pay at the counter or to your waiter after your meal.</p>
      </div>
      <BottomNav />
    </Screen>
  );
};

export default Checkout;
