import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Image as ImageIcon,
  Leaf,
  MapPin,
  Minus,
  Plus,
  Sparkles,
  Star,
  ThermometerSnowflake,
  CalendarDays,
} from 'lucide-react';
import type { CartItem, Fruit, UnitKey } from '../types';
import { UNIT_LABELS } from '../types';
import { formatINR } from '../data/fruits';
import { Fruit3DViewer } from './Fruit3DViewer';
import { FruitThumbnail } from './FruitThumbnail';
import { MAX_QTY_PER_UNIT } from './AddOrStepper';

interface FruitDetailViewProps {
  fruit: Fruit;
  cart: CartItem[];
  totalFruits: number;
  onAddToCart: (fruit: Fruit, unit: UnitKey, quantity: number) => void;
  onRemoveItem: (fruitId: string, unit: UnitKey) => void;
  onOpenCart: () => void;
  onPrev: () => void;
  onNext: () => void;
  onBackHome: () => void;
  onOpenCatalog: () => void;
}

export function FruitDetailView({
  fruit,
  cart,
  totalFruits,
  onAddToCart,
  onRemoveItem,
  onOpenCart,
  onPrev,
  onNext,
  onBackHome,
  onOpenCatalog,
}: FruitDetailViewProps) {
  const [selectedUnit, setSelectedUnit] = useState<UnitKey>('piece');
  const [quantity, setQuantity] = useState(1);
  // Featured fruits support Whole Photo / Cut Inside / 3D Live right inside the showcase card!
  const [mediaMode, setMediaMode] = useState<'photo' | 'cut' | '3d'>(fruit.imageUrl ? 'photo' : '3d');
  const [justAdded, setJustAdded] = useState(false);
  const [showFullDetails, setShowFullDetails] = useState(true);

  useEffect(() => {
    setSelectedUnit('piece');
    setQuantity(1);
    setJustAdded(false);
    setMediaMode(fruit.imageUrl ? 'photo' : '3d');
  }, [fruit.id, fruit.imageUrl]);

  const unitPrice = fruit.prices[selectedUnit];
  const lineTotal = unitPrice * quantity;
  const inCartThisUnit =
    cart.find((i) => i.fruitId === fruit.id && i.unit === selectedUnit)?.quantity ?? 0;
  const inCartTotal = cart
    .filter((i) => i.fruitId === fruit.id)
    .reduce((acc, i) => acc + i.quantity, 0);
  const atUnitMax = inCartThisUnit >= MAX_QTY_PER_UNIT;

  const handleAdd = () => {
    onAddToCart(fruit, selectedUnit, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.section
      key={fruit.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-[1280px] px-5 pb-10 pt-6 sm:px-8 lg:px-10 lg:pt-8"
    >
      {/* Subtle top navigation row */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#5C6266] transition hover:text-[#0D3829] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </button>
          <span className="text-[#CFC7B8]">/</span>
          <button
            type="button"
            onClick={onOpenCatalog}
            className="text-[12.5px] font-medium text-[#5C6266] transition hover:text-[#0D3829] cursor-pointer"
          >
            All fruits
          </button>
          <span className="text-[#CFC7B8]">/</span>
          <span className="text-[12.5px] font-semibold text-[#101920]">
            {fruit.name}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous fruit"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2DCD0] bg-white text-[#101920] transition hover:border-[#0D3829] cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next fruit"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2DCD0] bg-white text-[#101920] transition hover:border-[#0D3829] cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main split screen matching uploaded screenshots */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Fruit Details & Purchase Controls */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-label text-[11px] font-medium text-[#7A353B]" style={{ color: fruit.theme.labelText }}>
              {fruit.indexLabel} / {String(totalFruits).padStart(2, '0')} &nbsp;•&nbsp; {fruit.category}
            </span>
            {fruit.giTag && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFEBE2] px-2.5 py-0.5 text-[10px] font-semibold text-[#0D3829]">
                <Award className="h-3 w-3" /> GI Tag
              </span>
            )}
            {fruit.isOrganic && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F2E9] px-2.5 py-0.5 text-[10px] font-semibold text-[#1E5B2D]">
                <Leaf className="h-3 w-3" /> Organic
              </span>
            )}
          </div>

          <h1 className="mt-3 font-editorial text-[54px] font-normal leading-[0.98] text-[#101920] sm:text-[68px] lg:text-[74px]">
            {fruit.name}
          </h1>

          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#6B7175]">
            <span>{fruit.localName}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#0D3829]" />
              {fruit.origin}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1 text-[#101920]">
              <Star className="h-3 w-3 fill-[#E5A323] text-[#E5A323]" />
              {fruit.rating.toFixed(1)} ({fruit.reviewsCount})
            </span>
          </p>

          <p className="mt-4 max-w-[460px] text-[16.5px] leading-[1.6] text-[#565E63] sm:text-[17.5px]">
            {fruit.description}
          </p>

          {/* Price readout */}
          <div className="mt-6 border-t border-[#E6E0D4] pt-5">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="text-[36px] font-medium tracking-[-0.02em] text-[#101920] sm:text-[40px]">
                {formatINR(unitPrice)}
              </span>
              <span className="text-[14.5px] text-[#5C6266]">
                {UNIT_LABELS[selectedUnit].perLabel}
              </span>
              {quantity > 1 && (
                <span className="ml-auto rounded-full bg-[#EFEBE2] px-3 py-1 text-[12px] font-semibold text-[#0D3829]">
                  Total: {formatINR(lineTotal)}
                </span>
              )}
            </div>
            <p className="mt-1 text-[12px] text-[#7A8084]">
              {fruit.unitNotes[selectedUnit]} • Freshly hand-picked
            </p>
          </div>

          {/* Unit + Quantity controls */}
          <div className="mt-6 flex flex-wrap items-end gap-5">
            <div>
              <div className="font-label text-[10px] font-medium text-[#5C6266]">
                CHOOSE A UNIT
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                {(['piece', 'g500', 'kg1'] as UnitKey[]).map((unit) => {
                  const isActive = selectedUnit === unit;
                  return (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => setSelectedUnit(unit)}
                      style={{
                        backgroundColor: isActive ? fruit.theme.tintBg : '#FFFFFF',
                        borderColor: isActive ? fruit.theme.tintBorder : '#DDD6C9',
                        color: isActive ? fruit.theme.labelText : '#2B3135',
                      }}
                      className={`h-[44px] rounded-[12px] border px-4 text-[13.5px] font-semibold transition cursor-pointer ${
                        isActive ? 'shadow-xs' : 'hover:border-[#B5ACA0]'
                      }`}
                    >
                      {UNIT_LABELS[unit].short}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="font-label text-[10px] font-medium text-[#5C6266]">
                QUANTITY
              </div>
              <div className="mt-2.5 flex h-[44px] items-center rounded-[12px] border border-[#DDD6C9] bg-white px-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#101920] transition hover:bg-[#F3EFE7] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-[15px] font-semibold tabular-nums text-[#101920]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#101920] transition hover:bg-[#F3EFE7] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Primary Add to cart CTA */}
          <button
            type="button"
            onClick={handleAdd}
            disabled={atUnitMax}
            className={`group mt-6 flex h-[56px] w-full max-w-[460px] items-center justify-between rounded-[14px] px-6 text-[15.5px] font-semibold text-[#FBF9F5] shadow-[0_10px_24px_rgba(13,56,41,0.16)] transition ${
              atUnitMax
                ? 'bg-[#6B7175] cursor-not-allowed'
                : 'bg-[#0D3829] hover:bg-[#08291E] active:scale-[0.99] cursor-pointer'
            }`}
          >
            <span className="flex items-center gap-2">
              {atUnitMax ? (
                <>Max {MAX_QTY_PER_UNIT} in cart ({UNIT_LABELS[selectedUnit].short})</>
              ) : justAdded ? (
                <>
                  <Check className="h-4.5 w-4.5" />
                  Added · {inCartThisUnit} in cart
                </>
              ) : (
                <>
                  {inCartThisUnit > 0 ? `Add ${quantity} more` : 'Add to cart'}
                  <span className="font-normal opacity-80">· {formatINR(lineTotal)}</span>
                </>
              )}
            </span>
            {justAdded ? (
              <Check className="h-4 w-4" />
            ) : (
              <ArrowRight className="h-4.5 w-4.5 transition-transform duration-300 group-hover:translate-x-1" />
            )}
          </button>

          {inCartTotal > 0 && (
            <div className="mt-2.5 flex max-w-[460px] items-center justify-between rounded-[10px] border border-[#D4E4DA] bg-[#EFF6F1] px-3.5 py-2 text-[12.5px] font-medium text-[#0D3829]">
              <span>
                <strong>{inCartTotal}</strong> pack{inCartTotal > 1 ? 's' : ''} of {fruit.name} in your cart
                {inCartThisUnit > 0 && ` (${inCartThisUnit} × ${UNIT_LABELS[selectedUnit].short})`}
              </span>
              <div className="flex shrink-0 items-center gap-3">
                {inCartThisUnit > 0 && (
                  <button
                    type="button"
                    onClick={() => onRemoveItem(fruit.id, selectedUnit)}
                    className="font-semibold text-[#A22933] hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="font-semibold underline hover:text-[#08291E] cursor-pointer"
                >
                  View cart
                </button>
              </div>
            </div>
          )}

          {/* Exact DID YOU KNOW? tinted card */}
          <div
            className="mt-6 max-w-[460px] rounded-[16px] p-5 transition-colors duration-300"
            style={{ backgroundColor: fruit.theme.tintBg }}
          >
            <div
              className="font-label text-[10px] font-medium"
              style={{ color: fruit.theme.labelText }}
            >
              DID YOU KNOW?
            </div>
            <p className="mt-1.5 text-[14.5px] leading-[1.55] text-[#22282B]">
              {fruit.didYouKnow}
            </p>
          </div>
        </div>

        {/* Right: Large Showcase Card with Real-Time 3D & Studio Toggle */}
        <div className="lg:col-span-6">
          <div
            className="relative aspect-square w-full overflow-hidden rounded-[28px] shadow-[0_24px_60px_rgba(16,25,32,0.09)] sm:aspect-[1/0.96] lg:aspect-[1/0.94]"
            style={{ backgroundColor: fruit.theme.heroBg }}
          >
            {/* Top floating pills */}
            <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2 sm:inset-x-5 sm:top-5">
              <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-white px-2.5 py-1 font-label text-[9.5px] font-medium text-[#101920] shadow-sm sm:px-4 sm:py-1.5 sm:text-[10px]">
                <span className="hidden sm:inline">FRUIT&nbsp;</span>{fruit.indexLabel} / {String(totalFruits).padStart(2, '0')}
              </span>

              <div
                className="pointer-events-auto inline-flex shrink-0 items-center rounded-full border border-black/10 p-0.5 shadow-sm backdrop-blur-md sm:p-1"
                style={{ backgroundColor: 'rgba(255,255,255,0.96)' }}
              >
                <button
                  type="button"
                  onClick={() => setMediaMode('photo')}
                  style={{
                    backgroundColor: mediaMode === 'photo' ? '#0D3829' : 'transparent',
                    color: mediaMode === 'photo' ? '#FFFFFF' : '#101920',
                  }}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold transition sm:px-2.5 sm:text-[11px] cursor-pointer"
                >
                  <ImageIcon className="h-3 w-3" />
                  Whole
                </button>
                {fruit.cutImageUrl && (
                  <button
                    type="button"
                    onClick={() => setMediaMode('cut')}
                    style={{
                      backgroundColor: mediaMode === 'cut' ? '#0D3829' : 'transparent',
                      color: mediaMode === 'cut' ? '#FFFFFF' : '#101920',
                    }}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold transition sm:px-2.5 sm:text-[11px] cursor-pointer"
                  >
                    Cut
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMediaMode('3d')}
                  style={{
                    backgroundColor: mediaMode === '3d' ? '#0D3829' : 'transparent',
                    color: mediaMode === '3d' ? '#FFFFFF' : '#101920',
                  }}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-semibold transition sm:px-2.5 sm:text-[11px] cursor-pointer"
                >
                  <Box className="h-3 w-3" />
                  3D<span className="hidden sm:inline">&nbsp;Live</span>
                </button>
              </div>
            </div>

            {mediaMode === '3d' ? (
              <Fruit3DViewer
                config={fruit.model3d}
                bgColor={fruit.theme.heroBg}
                bgColorSecondary={fruit.theme.heroBgSecondary}
                isDarkBg={fruit.theme.isDarkHero}
                className="h-full w-full"
              />
            ) : mediaMode === 'cut' && fruit.cutImageUrl ? (
              <div
                className="relative h-full w-full"
                style={{ backgroundColor: fruit.theme.heroBg }}
              >
                <img
                  src={fruit.cutImageUrl}
                  alt={`${fruit.name} sliced open`}
                  className="h-full w-full object-cover object-center"
                />
                <span className="pointer-events-none absolute bottom-4 left-4 rounded-full bg-white/92 px-3 py-1 text-[11px] font-semibold text-[#101920] shadow-xs">
                  Inside view · Cut fresh
                </span>
              </div>
            ) : (
              <FruitThumbnail
                name={fruit.name}
                imageUrl={fruit.imageUrl}
                heroBg={fruit.theme.heroBg}
                heroBgSecondary={fruit.theme.heroBgSecondary}
                model3d={fruit.model3d}
                className="h-full w-full"
              />
            )}
          </div>

          {/* Quick pack pricing strip below showcase */}
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {(['piece', 'g500', 'kg1'] as UnitKey[]).map((u) => {
              const active = selectedUnit === u;
              return (
                <button
                  key={u}
                  type="button"
                  onClick={() => setSelectedUnit(u)}
                  className={`rounded-[14px] border p-3 text-left transition cursor-pointer ${
                    active
                      ? 'border-[#0D3829] bg-white shadow-xs'
                      : 'border-[#E6E0D4] bg-white/60 hover:bg-white'
                  }`}
                >
                  <div className="font-label text-[9.5px] text-[#6B7175]">
                    {UNIT_LABELS[u].short}
                  </div>
                  <div className="mt-0.5 text-[16px] font-semibold text-[#101920]">
                    {formatINR(fruit.prices[u])}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Rich Full Detail Description Cards (Taste, Nutrition, Origin, Storage, Benefits) */}
      <div className="mt-12 border-t border-[#E6E0D4] pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-label text-[10px] text-[#5C6266]">FRUIT PROFILE &amp; NUTRITION</p>
            <h2 className="mt-1 font-editorial text-[30px] font-medium text-[#101920]">
              Everything about {fruit.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowFullDetails((v) => !v)}
            className="rounded-full border border-[#DDD6C9] bg-white px-4 py-1.5 text-[12px] font-semibold text-[#101920] transition hover:border-[#0D3829] cursor-pointer"
          >
            {showFullDetails ? 'Collapse details' : 'Expand details'}
          </button>
        </div>

        {showFullDetails && (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Taste profile & Season card */}
            <div className="rounded-[20px] border border-[#E6E0D4] bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="font-label text-[10px] text-[#5C6266]">TASTE PROFILE</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F5F2EB] px-2.5 py-0.5 text-[11px] font-medium text-[#101920]">
                  <CalendarDays className="h-3 w-3 text-[#0D3829]" />
                  {fruit.season}
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {[
                  { label: 'Sweetness', value: fruit.taste.sweetness },
                  { label: 'Tartness', value: fruit.taste.tartness },
                  { label: 'Juiciness', value: fruit.taste.juiciness },
                ].map((metric) => (
                  <div key={metric.label}>
                    <div className="flex justify-between text-[12.5px] font-medium text-[#22282B]">
                      <span>{metric.label}</span>
                      <span className="text-[#5C6266]">{metric.value}%</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#EFEBE2]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${metric.value}%` }}
                        transition={{ duration: 0.65, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: fruit.theme.accent }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#EFEBE2] pt-4 text-[12px] text-[#5C6266]">
                <span className="inline-flex items-center gap-1.5">
                  <Droplets className="h-3.5 w-3.5 text-[#0D3829]" />
                  Water content
                </span>
                <span className="font-semibold text-[#101920]">{fruit.nutrition.waterPct}%</span>
              </div>
            </div>

            {/* Nutrition per 100g */}
            <div className="rounded-[20px] border border-[#E6E0D4] bg-white p-6">
              <div className="font-label text-[10px] text-[#5C6266]">
                NUTRITION PER 100 G
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  { label: 'Calories', value: `${fruit.nutrition.calories} kcal` },
                  { label: 'Vitamin C', value: fruit.nutrition.vitaminC },
                  { label: 'Carbs', value: fruit.nutrition.carbs },
                  { label: 'Fiber', value: fruit.nutrition.fiber },
                  { label: 'Natural Sugar', value: fruit.nutrition.sugar },
                  { label: 'Potassium', value: fruit.nutrition.potassium },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[12px] bg-[#FBF9F5] p-3 border border-[#EFEBE2]"
                  >
                    <div className="text-[11px] text-[#6B7175]">{item.label}</div>
                    <div className="mt-0.5 text-[15px] font-semibold text-[#101920]">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Health Benefits, Storage & Serving Ideas */}
            <div className="rounded-[20px] border border-[#E6E0D4] bg-white p-6 md:col-span-2 lg:col-span-1">
              <div className="font-label text-[10px] text-[#5C6266]">
                HIGHLIGHTS &amp; CARE
              </div>

              <ul className="mt-3.5 space-y-2">
                {fruit.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2 text-[13px] leading-[1.45] text-[#2B3135]">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D3829]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2.5 border-t border-[#EFEBE2] pt-4">
                <div className="flex items-start gap-2 text-[12.5px] leading-[1.45] text-[#52585C]">
                  <ThermometerSnowflake className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D3829]" />
                  <span>
                    <strong className="text-[#101920]">Storage:</strong> {fruit.storage}
                  </span>
                </div>
                <div className="text-[12.5px] leading-[1.45] text-[#52585C]">
                  <strong className="text-[#101920]">How to pick:</strong> {fruit.ripenessTip}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {fruit.servingIdeas.map((idea) => (
                  <span
                    key={idea}
                    className="rounded-full bg-[#F5F2EB] px-2.5 py-1 text-[11px] font-medium text-[#2B3135]"
                  >
                    {idea}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.section>
  );
}
