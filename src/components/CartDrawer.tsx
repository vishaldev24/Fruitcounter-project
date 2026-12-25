import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowRight, Minus, Plus, Trash2, Truck, X } from 'lucide-react';
import type { CartItem, Fruit, UnitKey } from '../types';
import { UNIT_LABELS } from '../types';
import { formatINR } from '../data/fruits';
import { FREE_DELIVERY_THRESHOLD } from '../data/coupons';
import { FruitThumbnail } from './FruitThumbnail';
import { MAX_QTY_PER_UNIT } from './AddOrStepper';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  fruits: Fruit[];
  onClose: () => void;
  onUpdateQty: (fruitId: string, unit: UnitKey, delta: number) => void;
  onRemoveItem: (fruitId: string, unit: UnitKey) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  fruits,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
}: CartDrawerProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!isOpen) setConfirmClear(false);
  }, [isOpen]);

  const fruitMap = new Map(fruits.map((f) => [f.id, f]));

  // Group cart items by fruitId — track any stale/unknown items gracefully
  const grouped = new Map<string, { fruit: Fruit; lines: { unit: UnitKey; quantity: number; price: number }[] }>();
  let subtotal = 0;
  let orphanCount = 0;

  for (const item of items) {
    const fruit = fruitMap.get(item.fruitId);
    if (!fruit) {
      orphanCount += 1;
      continue;
    }
    const price = fruit.prices[item.unit];
    subtotal += price * item.quantity;
    if (!grouped.has(fruit.id)) {
      grouped.set(fruit.id, { fruit, lines: [] });
    }
    grouped.get(fruit.id)!.lines.push({ unit: item.unit, quantity: item.quantity, price });
  }

  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const freeProgress = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100);
  const isEmpty = grouped.size === 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Your cart">
          {/* Backdrop matching screenshot sage-gray dim overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="absolute inset-0 bg-[#8F9893]/72 backdrop-blur-[2px]"
            onClick={onClose}
          />

          {/* Slide-over right panel matching uploaded screenshot */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="relative flex h-full w-full max-w-[500px] flex-col bg-[#FBF9F5] shadow-2xl"
          >
            {/* Header */}
            <div className="px-7 pb-4 pt-7 sm:px-9">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-label text-[10.5px] font-medium text-[#2E383C]">
                    FRUIT COUNTER &nbsp;/&nbsp; YOUR PICKS
                  </p>
                  <h2 className="mt-1.5 font-editorial text-[46px] font-normal leading-[1] text-[#101920]">
                    Your cart
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close cart"
                  className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#E6E0D4] bg-white text-[#101920] shadow-xs transition hover:border-[#0D3829]/50 cursor-pointer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E6E0D4] pt-3.5">
                <p className="text-[13.5px] text-[#52585C]">
                  Quantities are counted in packs. Different sizes are grouped by fruit.
                </p>
                {!isEmpty && (
                  confirmClear ? (
                    <div className="flex shrink-0 items-center gap-1.5 text-[11.5px]">
                      <span className="font-medium text-[#52585C]">Clear all?</span>
                      <button
                        type="button"
                        onClick={() => {
                          onClearCart();
                          setConfirmClear(false);
                        }}
                        className="rounded-md bg-[#A22933] px-2 py-0.5 font-semibold text-white hover:bg-[#821E26] cursor-pointer"
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="rounded-md border border-[#DDD6C9] bg-white px-2 py-0.5 font-medium text-[#52585C] hover:text-[#101920] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="shrink-0 text-[11.5px] font-medium text-[#8E353B] hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )
                )}
              </div>

              {/* Free delivery bar when populated */}
              {!isEmpty && (
                <div className="mt-4 rounded-[12px] border border-[#E6E0D4] bg-white p-3">
                  <div className="flex items-center gap-2 text-[12px] font-medium text-[#101920]">
                    <Truck className="h-3.5 w-3.5 text-[#0D3829]" />
                    {remainingForFree > 0 ? (
                      <span>
                        Add <strong className="text-[#0D3829]">{formatINR(remainingForFree)}</strong> more for free Morning Harvest delivery
                      </span>
                    ) : (
                      <span className="text-[#0D3829] font-semibold">
                        You unlocked FREE Morning Harvest delivery!
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EFEBE2]">
                    <div
                      className="h-full rounded-full bg-[#0D3829] transition-all duration-500"
                      style={{ width: `${freeProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Body */}
            <div className="shelf-scroll flex-1 overflow-y-auto px-7 pb-6 sm:px-9">
              {orphanCount > 0 && (
                <div
                  role="alert"
                  className="mb-3 flex items-center gap-2 rounded-[12px] border border-[#EBCFD4] bg-[#FCEBEC] px-3.5 py-2.5 text-[12px] font-medium text-[#A22933]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>
                    {orphanCount} unavailable item{orphanCount > 1 ? 's were' : ' was'} removed from your saved cart.
                  </span>
                </div>
              )}
              {isEmpty ? (
                /* EXACT empty state card from uploaded screenshot */
                <div className="mt-3 rounded-[18px] border border-[#E6E0D4] bg-white p-6">
                  <h3 className="font-editorial text-[27px] font-medium text-[#101920]">
                    Nothing in your cart yet
                  </h3>
                  <p className="mt-1.5 text-[14.5px] text-[#5C6266]">
                    Pick a fruit and add it here when you’re ready.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5 pt-1">
                  {Array.from(grouped.values()).map(({ fruit, lines }) => (
                    <div
                      key={fruit.id}
                      className="rounded-[18px] border border-[#E6E0D4] bg-white p-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[12px]">
                          <FruitThumbnail
                            name={fruit.name}
                            imageUrl={fruit.imageUrl}
                            heroBg={fruit.theme.heroBg}
                            heroBgSecondary={fruit.theme.heroBgSecondary}
                            model3d={fruit.model3d}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-editorial text-[22px] font-medium leading-tight text-[#101920]">
                            {fruit.name}
                          </h3>
                          <p className="truncate text-[11.5px] text-[#6B7175]">
                            {fruit.origin}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3.5 space-y-2 border-t border-[#F0ECE4] pt-3">
                        {lines.map((line) => (
                          <div
                            key={line.unit}
                            className="flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="rounded-md px-2 py-0.5 text-[11px] font-semibold"
                                style={{
                                  backgroundColor: fruit.theme.tintBg,
                                  color: fruit.theme.labelText,
                                }}
                              >
                                {UNIT_LABELS[line.unit].short}
                              </span>
                              <span className="text-[12px] text-[#6B7175]">
                                {formatINR(line.price)} each
                              </span>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <div className="flex h-8 items-center rounded-lg border border-[#E2DCD0] bg-[#FBF9F5] px-1">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(fruit.id, line.unit, -1)}
                                  className="flex h-6 w-6 items-center justify-center rounded text-[#101920] hover:bg-[#EAE5DB] cursor-pointer"
                                  aria-label={`Remove one ${fruit.name}`}
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="w-6 text-center text-[13px] font-semibold tabular-nums text-[#101920]">
                                  {line.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(fruit.id, line.unit, 1)}
                                  disabled={line.quantity >= MAX_QTY_PER_UNIT}
                                  className={`flex h-6 w-6 items-center justify-center rounded text-[#101920] ${
                                    line.quantity >= MAX_QTY_PER_UNIT
                                      ? 'opacity-35 cursor-not-allowed'
                                      : 'hover:bg-[#EAE5DB] cursor-pointer'
                                  }`}
                                  aria-label={`Add one ${fruit.name}`}
                                  title={line.quantity >= MAX_QTY_PER_UNIT ? `Max ${MAX_QTY_PER_UNIT} packs` : undefined}
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>

                              <span className="w-[54px] text-right text-[13.5px] font-semibold tabular-nums text-[#101920]">
                                {formatINR(line.price * line.quantity)}
                              </span>

                              <button
                                type="button"
                                onClick={() => onRemoveItem(fruit.id, line.unit)}
                                className="text-[#949A9E] transition hover:text-[#B53844] cursor-pointer"
                                aria-label={`Remove ${fruit.name} ${UNIT_LABELS[line.unit].short}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-[#E6E0D4] bg-[#FBF9F5] px-7 pb-7 pt-5 sm:px-9">
              <div className="flex items-center justify-between">
                <span className="text-[16px] font-semibold text-[#101920]">Subtotal</span>
                <span className="text-[22px] font-semibold tabular-nums text-[#101920]">
                  {formatINR(subtotal)}
                </span>
              </div>

              {isEmpty ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-4 flex h-[54px] w-full items-center justify-center rounded-[12px] bg-[#0D3829] text-[15px] font-semibold text-[#FBF9F5] transition hover:bg-[#08291E] cursor-pointer"
                >
                  Continue shopping
                </button>
              ) : (
                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    onClick={onProceedToCheckout}
                    className="group flex h-[54px] w-full items-center justify-between rounded-[12px] bg-[#0D3829] px-6 text-[15px] font-semibold text-[#FBF9F5] shadow-[0_8px_20px_rgba(13,56,41,0.18)] transition hover:bg-[#08291E] cursor-pointer"
                  >
                    <span>Proceed to checkout</span>
                    <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-1.5 text-center text-[12.5px] font-medium text-[#5C6266] transition hover:text-[#101920] cursor-pointer"
                  >
                    Continue shopping
                  </button>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
