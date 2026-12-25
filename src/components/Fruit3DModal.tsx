import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import type { CartItem, Fruit, UnitKey } from '../types';
import { formatINR } from '../data/fruits';
import { Fruit3DViewer } from './Fruit3DViewer';
import { AddOrStepper } from './AddOrStepper';

interface Fruit3DModalProps {
  fruit: Fruit | null;
  cart: CartItem[];
  onClose: () => void;
  onViewDetails: (fruit: Fruit) => void;
  onAddToCart: (fruit: Fruit, unit: UnitKey) => void;
  onUpdateQty: (fruitId: string, unit: UnitKey, delta: number) => void;
  onRemoveItem: (fruitId: string, unit: UnitKey) => void;
  onLimitReached: (fruitName?: string) => void;
  onOpenCart: () => void;
}

export function Fruit3DModal({
  fruit,
  cart,
  onClose,
  onViewDetails,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onLimitReached,
  onOpenCart,
}: Fruit3DModalProps) {
  const kgQty = fruit
    ? cart.find((i) => i.fruitId === fruit.id && i.unit === 'kg1')?.quantity ?? 0
    : 0;

  return (
    <AnimatePresence>
      {fruit && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101920]/60 p-4 backdrop-blur-sm sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-[860px] grid-cols-1 overflow-hidden rounded-[28px] bg-[#FBF9F5] shadow-2xl md:grid-cols-12"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close 3D preview"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white/95 text-[#101920] shadow-sm transition hover:scale-105 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="h-[340px] md:col-span-7 md:h-[480px]">
              <Fruit3DViewer
                config={fruit.model3d}
                bgColor={fruit.theme.heroBg}
                bgColorSecondary={fruit.theme.heroBgSecondary}
                isDarkBg={fruit.theme.isDarkHero}
                className="h-full w-full"
              />
            </div>

            <div className="flex flex-col justify-between p-6 md:col-span-5 md:p-7">
              <div>
                <p
                  className="font-label text-[10px] font-medium"
                  style={{ color: fruit.theme.labelText }}
                >
                  REAL-TIME 3D • {fruit.category}
                </p>
                <h2 className="mt-2 font-editorial text-[42px] font-normal leading-[1] text-[#101920]">
                  {fruit.name}
                </h2>
                <p className="mt-1 text-[13px] font-medium text-[#6B7175]">
                  {fruit.localName} · {fruit.origin}
                </p>
                <p className="mt-4 text-[14px] leading-[1.55] text-[#52585C]">
                  {fruit.description}
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  <div className="rounded-[10px] border border-[#E6E0D4] bg-white p-2.5 text-center">
                    <div className="text-[10px] text-[#6B7175]">1 piece</div>
                    <div className="mt-0.5 text-[14px] font-semibold text-[#101920]">
                      {formatINR(fruit.prices.piece)}
                    </div>
                  </div>
                  <div className="rounded-[10px] border border-[#E6E0D4] bg-white p-2.5 text-center">
                    <div className="text-[10px] text-[#6B7175]">500 g</div>
                    <div className="mt-0.5 text-[14px] font-semibold text-[#101920]">
                      {formatINR(fruit.prices.g500)}
                    </div>
                  </div>
                  <div className="rounded-[10px] border border-[#E6E0D4] bg-white p-2.5 text-center">
                    <div className="text-[10px] text-[#6B7175]">1 kg</div>
                    <div className="mt-0.5 text-[14px] font-semibold text-[#101920]">
                      {formatINR(fruit.prices.kg1)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                {kgQty > 0 ? (
                  <div className="flex items-center justify-between gap-2.5 rounded-[12px] border border-[#D4E4DA] bg-[#EFF6F1] px-3 py-2">
                    <div className="text-[12.5px] font-semibold text-[#0D3829]">
                      {kgQty} kg in cart · {formatINR(fruit.prices.kg1 * kgQty)}
                    </div>
                    <AddOrStepper
                      quantity={kgQty}
                      size="sm"
                      ariaName={`${fruit.name} (1 kg)`}
                      onAdd={() => onAddToCart(fruit, 'kg1')}
                      onIncrement={() => onUpdateQty(fruit.id, 'kg1', 1)}
                      onDecrement={() => onUpdateQty(fruit.id, 'kg1', -1)}
                      onRemove={() => onRemoveItem(fruit.id, 'kg1')}
                      onLimitReached={() => onLimitReached(fruit.name)}
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAddToCart(fruit, 'kg1')}
                    className="flex h-12 items-center justify-center gap-2 rounded-[12px] bg-[#0D3829] px-5 text-[14px] font-semibold text-white transition hover:bg-[#08291E] cursor-pointer"
                  >
                    Add 1 kg to cart · {formatINR(fruit.prices.kg1)}
                  </button>
                )}

                {kgQty > 0 && (
                  <button
                    type="button"
                    onClick={onOpenCart}
                    className="flex h-11 items-center justify-center rounded-[12px] bg-[#0D3829] px-5 text-[13.5px] font-semibold text-white transition hover:bg-[#08291E] cursor-pointer"
                  >
                    View cart
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onViewDetails(fruit);
                  }}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-[12px] border border-[#DDD6C9] bg-white px-5 text-[13.5px] font-semibold text-[#101920] transition hover:border-[#0D3829] cursor-pointer"
                >
                  Full details &amp; nutrition
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
