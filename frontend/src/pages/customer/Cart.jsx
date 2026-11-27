import { ShoppingBag, Trash2 } from 'lucide-react';
import { useCustomer } from '../../customer/context';
import { dishImage, money } from '../../customer/helpers';
import { BottomNav, CenterState, OrderSummary, PageTitle, PrimaryButton, QtyStepper, Screen } from '../../components/customer/ui';

/* Figma: Customer Panel › Cart / Cart Empty */
const Cart = () => {
  const { base, cartLines, setQty, removeLine, subtotal, tax, total, taxRate } = useCustomer();

  return (
    <Screen>
      {cartLines.length === 0 ? (
        <CenterState
          icon={ShoppingBag}
          tone="plain"
          title="Your cart is empty"
          actions={
            <PrimaryButton to={`${base}/menu`} className="w-auto! self-center px-7">
              View Menu
            </PrimaryButton>
          }
        >
          Browse the menu and add something delicious.
        </CenterState>
      ) : (
        <div className="flex flex-col gap-4">
          <PageTitle className="mb-1">Your Cart</PageTitle>
          <ul className="flex flex-col gap-3">
            {cartLines.map((l) => (
              <li key={l.key} className="relative bg-c-surface border border-c-line rounded-[26px] min-h-[86px] pl-3.5 pr-4 py-3.5 flex items-center gap-3">
                <img src={dishImage(l.product)} alt="" className="size-[58px] rounded-full object-cover shrink-0" />
                <div className="flex-1 min-w-0 flex flex-col gap-2 pr-6">
                  <div>
                    <p className="text-[14px] leading-[18px] font-semibold truncate">{l.product.name}</p>
                    {l.notes && <p className="text-[11px] leading-[14px] text-c-grey truncate mt-0.5">“{l.notes}”</p>}
                  </div>
                  <QtyStepper size="sm" value={l.quantity} onChange={(q) => setQty(l.key, q)} label={`Quantity of ${l.product.name}`} />
                </div>
                <button
                  type="button"
                  onClick={() => removeLine(l.key)}
                  aria-label={`Remove ${l.product.name}`}
                  className="absolute top-3 right-3.5 size-7 rounded-full flex items-center justify-center text-c-grey hover:text-[#f87171] hover:bg-white/5 cursor-pointer"
                >
                  <Trash2 className="size-4" />
                </button>
                <span className="absolute bottom-3.5 right-4 text-[15px] leading-[18px] font-bold">{money(l.product.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <OrderSummary subtotal={subtotal} tax={tax} total={total} taxRate={taxRate} />
          <PrimaryButton to={`${base}/checkout`} className="mt-1">
            Proceed to Checkout
          </PrimaryButton>
        </div>
      )}
      <BottomNav />
    </Screen>
  );
};

export default Cart;
