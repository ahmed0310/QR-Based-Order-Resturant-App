import { formatPrice } from '../../utils/formatPrice'

interface CartSummaryProps {
  subtotal: number
  tax: number
  total: number
  currency: string
  taxRate: number
}

export function CartSummary({
  subtotal,
  tax,
  total,
  currency,
  taxRate,
}: CartSummaryProps) {
  return (
    <div className="rounded-3xl bg-dark-card border border-dark-secondary p-5 md:p-6 shadow-card">
      <h3 className="mb-4 text-base md:text-lg font-display font-bold text-white">
        Order Summary
      </h3>
      <div className="space-y-3 text-sm md:text-base">
        <div className="flex justify-between text-text-muted">
          <span>Subtotal</span>
          <span className="font-medium text-white">{formatPrice(subtotal, currency)}</span>
        </div>
        <div className="flex justify-between text-text-muted">
          <span>Tax ({(taxRate * 100).toFixed(0)}%)</span>
          <span className="font-medium text-white">{formatPrice(tax, currency)}</span>
        </div>
        <div className="border-t border-dark-secondary pt-3 mt-3">
          <div className="flex justify-between items-center">
            <span className="font-display font-bold text-white">Total</span>
            <span className="font-accent font-bold text-xl md:text-2xl text-warm-amber">
              {formatPrice(total, currency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
