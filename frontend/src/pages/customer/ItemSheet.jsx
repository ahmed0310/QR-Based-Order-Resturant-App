import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { capitalize, dishImage, money } from '../../customer/helpers';
import { LockedButton, PrimaryButton, QtyStepper } from '../../components/customer/ui';
import { AlertCircle } from 'lucide-react';

const NOTE_MAX = 150; // matches the API limit

/* Figma: Customer Panel › Item Detail (bottom sheet) */
const ItemSheet = ({ product, onClose, onAdd }) => {
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState('');
  const closeRef = useRef(null);
  const tooLong = notes.trim().length > NOTE_MAX;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center" role="dialog" aria-modal="true" aria-labelledby="item-title">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-black/[0.72] animate-fadeIn cursor-default" onClick={onClose} tabIndex={-1} />
      <div className="relative w-full max-w-[430px] max-h-[92dvh] overflow-y-auto no-scrollbar bg-c-sheet rounded-t-[28px] animate-sheetUp">
        <div className="relative h-60">
          <img src={dishImage(product)} alt="" className="size-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-c-sheet to-transparent" />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 size-9 rounded-full bg-black border border-white/[0.18] flex items-center justify-center text-white cursor-pointer hover:bg-black/80"
          >
            <X className="size-[18px]" />
          </button>
        </div>
        <form
          className="px-6 pt-4 pb-8 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (tooLong) return;
            onAdd(product._id, qty, notes);
          }}
        >
          <div className="flex flex-col gap-2">
            <h2 id="item-title" className="font-display font-bold text-[22px] leading-7">
              {product.name}
            </h2>
            {product.description && <p className="text-[13px] leading-[18px] text-c-grey">{product.description}</p>}
            <p className="text-[11px] leading-[14px] text-c-grey">
              {capitalize(product.category)} · {product.isVeg ? 'Vegetarian' : 'Non-vegetarian'}
            </p>
            {product.allergens && <p className="text-[11px] leading-[14px] text-c-grey">Allergens: {product.allergens}</p>}
          </div>
          <label className="flex flex-col gap-2">
            <span className="text-[12px] leading-[15px] font-medium text-white">Special instructions</span>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={400}
              placeholder="e.g. no onions"
              aria-invalid={tooLong ? true : undefined}
              aria-describedby="note-error"
              className={`h-12 rounded-3xl border bg-white/[0.03] px-5 text-[16px] text-white placeholder:text-c-grey outline-none focus:ring-0 focus:ring-offset-0 ${
                tooLong ? 'border-[#f87171] focus:border-[#f87171]' : 'border-c-light focus:border-c-primary'
              }`}
            />
            {tooLong && (
              <span id="note-error" role="alert" className="flex items-center gap-1.5 text-[12px] leading-[15px] text-[#f87171]">
                <AlertCircle className="size-3.5 shrink-0" />
                {notes.trim().length} of {NOTE_MAX} characters. Shorten your note to add to cart.
              </span>
            )}
          </label>
          <div className="flex items-center justify-between pt-1">
            <QtyStepper value={qty} onChange={setQty} />
            <span className="text-[17px] leading-[22px] font-bold">{money(product.price * qty)}</span>
          </div>
          {tooLong ? <LockedButton>Add to Cart</LockedButton> : <PrimaryButton type="submit">Add to Cart</PrimaryButton>}
        </form>
      </div>
    </div>
  );
};

export default ItemSheet;
