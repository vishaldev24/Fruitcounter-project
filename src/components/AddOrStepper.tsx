import { Minus, Plus, Trash2 } from 'lucide-react';

export const MAX_QTY_PER_UNIT = 25;

interface AddOrStepperProps {
  quantity: number;
  label?: string;
  size?: 'sm' | 'md';
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove?: () => void;
  onLimitReached?: () => void;
  ariaName: string;
}

/**
 * Tactile buying control: shows "+ Add" when 0 are in cart,
 * and morphs smoothly into a live "− [qty] +" stepper + explicit Remove button once added.
 */
export function AddOrStepper({
  quantity,
  label = 'Add',
  size = 'md',
  onAdd,
  onIncrement,
  onDecrement,
  onRemove,
  onLimitReached,
  ariaName,
}: AddOrStepperProps) {
  const heightCls = size === 'sm' ? 'h-8' : 'h-9';
  const stepperMinW = size === 'sm' ? 'min-w-[74px]' : 'min-w-[84px]';
  const btnCls = size === 'sm' ? 'h-7 w-6' : 'h-8 w-7';
  const rmCls = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const isAtMax = quantity >= MAX_QTY_PER_UNIT;

  if (quantity <= 0) {
    return (
      <button
        type="button"
        onClick={onAdd}
        aria-label={`Add ${ariaName} to cart`}
        className={`inline-flex ${heightCls} min-w-[82px] shrink-0 items-center justify-center gap-1 rounded-[10px] bg-[#0D3829] px-3 text-[12.5px] font-semibold text-white transition hover:bg-[#08291E] active:scale-95 cursor-pointer`}
      >
        <Plus className="h-3.5 w-3.5" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <div className="inline-flex shrink-0 items-center gap-1.5" role="group" aria-label={`${quantity} ${ariaName} in cart`}>
      <div
        className={`inline-flex ${heightCls} ${stepperMinW} items-center justify-between rounded-[10px] bg-[#0D3829] px-0.5 text-white shadow-xs`}
      >
        <button
          type="button"
          onClick={onDecrement}
          aria-label={`Decrease quantity of ${ariaName}`}
          className={`flex ${btnCls} items-center justify-center rounded-[7px] transition hover:bg-white/15 active:scale-90 cursor-pointer`}
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span
          data-testid="qty-count"
          className="min-w-[20px] px-0.5 text-center text-[13px] font-bold tabular-nums"
        >
          {quantity}
        </span>
        <button
          type="button"
          onClick={() => {
            if (isAtMax) {
              onLimitReached?.();
              return;
            }
            onIncrement();
          }}
          aria-label={`Increase quantity of ${ariaName}`}
          aria-disabled={isAtMax}
          title={isAtMax ? `Maximum ${MAX_QTY_PER_UNIT} packs per item` : undefined}
          className={`flex ${btnCls} items-center justify-center rounded-[7px] transition active:scale-90 ${
            isAtMax
              ? 'opacity-45 cursor-not-allowed'
              : 'hover:bg-white/15 cursor-pointer'
          }`}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${ariaName} from cart`}
          title={`Remove ${ariaName}`}
          className={`inline-flex ${rmCls} shrink-0 items-center justify-center rounded-[10px] border border-[#EBCFD4] bg-[#FCEBEC] text-[#A22933] transition hover:bg-[#A22933] hover:text-white active:scale-95 cursor-pointer`}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
