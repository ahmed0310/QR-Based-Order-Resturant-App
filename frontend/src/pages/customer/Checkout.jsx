import { useCallback, useState } from 'react';
import { ChefHat } from 'lucide-react';
import { useSnack } from '../../customer/useSnack';
import { Navigate, useNavigate } from 'react-router-dom';
import { useCustomer } from '../../customer/context';
import { api } from '../../customer/helpers';
import { BottomNav, ConfirmDialog, OrderSummary, PageTitle, PrimaryButton, Screen, Snackbar } from '../../components/customer/ui';
import { money } from '../../customer/helpers';

/* Figma: Customer Panel › Checkout */
const Checkout = () => {
  const { base, qrCode, shop, tableLabel, cartLines, cartCount, subtotal, tax, total, taxRate, clearCart, rememberOrder, reload } = useCustomer();
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [snack, showSnack, closeSnack] = useSnack();
  const closeConfirm = useCallback(() => setConfirming(false), []);

  if (cartLines.length === 0 && !placing) return <Navigate to={`${base}/cart`} replace />;

  const placeOrder = async () => {
    setConfirming(false);
    setPlacing(true);
    closeSnack();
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
      // Figma C-06 "Order Failed (Error)": the cart stays, Retry is one tap away
      setPlacing(false);
      setFailed(true);
      showSnack({
        tone: 'error',
        sticky: true,
        text: err.status ? err.message : 'Your order wasn’t sent — no internet. Your cart is saved.',
        action: { label: 'Retry', onClick: placeOrder },
      });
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
        <PrimaryButton onClick={() => (failed ? placeOrder() : setConfirming(true))} loading={placing}>
          {placing ? 'Placing order…' : failed ? 'Try Again' : 'Place Order'}
        </PrimaryButton>
        <p className="text-center text-[11px] leading-[14px] text-c-grey">Pay at the counter or to your waiter after your meal.</p>
      </div>
      <ConfirmDialog
        open={confirming}
        icon={ChefHat}
        title="Send order to the kitchen?"
        cancelLabel="Review Order"
        confirmLabel="Send Order"
        onCancel={closeConfirm}
        onConfirm={placeOrder}
      >
        {cartCount} item{cartCount === 1 ? '' : 's'} · Total {money(total)}. You pay your waiter after the meal. You can’t edit the order once the kitchen accepts it.
      </ConfirmDialog>
      <Snackbar snack={snack} onClose={closeSnack} />
      <BottomNav />
    </Screen>
  );
};

export default Checkout;
