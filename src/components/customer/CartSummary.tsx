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
    <div className="rounded-radius-card bg-cream border border-cream-secondary p-5 md:p-6 premium-shadow">
      <h3 className="mb-4 text-base md:text-lg font-display font-bold text-text-primary">
        Order Summary
      </h3>
      <div className="space-y-3 text-sm md:text-base">
        <div className="flex justify-between text-text-muted">
          <span>Subtotal</span>
          <span className="font-medium">{formatPrice(subtotal, currency)}</span>
        </div>
        <div className="flex justify-between text-text-muted">
          <span>Tax ({(taxRate * 100).toFixed(0)}%)</span>
          <span className="font-medium">{formatPrice(tax, currency)}</span>
        </div>
        <div className="border-t border-cream-secondary pt-3 mt-3">
          <div className="flex justify-between items-center">
            <span className="font-display font-bold text-text-primary">Total</span>
            <span className="font-accent font-bold text-xl md:text-2xl text-accent-gold">
              {formatPrice(total, currency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
