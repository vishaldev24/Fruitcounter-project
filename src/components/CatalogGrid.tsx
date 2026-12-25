import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Box,
  Leaf,
  MapPin,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type { CartItem, Fruit, UnitKey } from '../types';
import { UNIT_LABELS } from '../types';
import { CATEGORIES, formatINR } from '../data/fruits';
import { FruitThumbnail } from './FruitThumbnail';
import { AddOrStepper } from './AddOrStepper';
import { useDragScroll } from '../hooks/useDragScroll';

interface CatalogGridProps {
  fruits: Fruit[];
  cart: CartItem[];
  onSelectFruit: (fruit: Fruit) => void;
  onQuickAdd: (fruit: Fruit, unit: UnitKey) => void;
  onUpdateQty: (fruitId: string, unit: UnitKey, delta: number) => void;
  onRemoveItem: (fruitId: string, unit: UnitKey) => void;
  onLimitReached: (fruitName?: string) => void;
  onOpen3DModal: (fruit: Fruit) => void;
}

type SortKey = 'featured' | 'price_low' | 'price_high' | 'rating';

export function CatalogGrid({
  fruits,
  cart,
  onSelectFruit,
  onQuickAdd,
  onUpdateQty,
  onRemoveItem,
  onLimitReached,
  onOpen3DModal,
}: CatalogGridProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [onlyGI, setOnlyGI] = useState(false);
  const [onlyPeak, setOnlyPeak] = useState(false);
  const [cardUnit, setCardUnit] = useState<Record<string, UnitKey>>({});
  const chipsDrag = useDragScroll<HTMLDivElement>();

  const getUnitQty = (fruitId: string, unit: UnitKey) =>
    cart.find((i) => i.fruitId === fruitId && i.unit === unit)?.quantity ?? 0;
  const getFruitTotalQty = (fruitId: string) =>
    cart.filter((i) => i.fruitId === fruitId).reduce((acc, i) => acc + i.quantity, 0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = fruits.filter((f) => {
      if (category !== 'ALL' && f.category !== category) return false;
      if (onlyGI && !f.giTag) return false;
      if (onlyPeak && f.availability !== 'Peak Now') return false;
      if (q) {
        const hay = `${f.name} ${f.localName} ${f.origin} ${f.category} ${f.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_low') {
      return [...list].sort((a, b) => a.prices.kg1 - b.prices.kg1);
    }
    if (sortBy === 'price_high') {
      return [...list].sort((a, b) => b.prices.kg1 - a.prices.kg1);
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [fruits, search, category, sortBy, onlyGI, onlyPeak]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-[1280px] px-5 pb-12 pt-8 sm:px-8 lg:px-10"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#E6E0D4] pb-7 lg:flex-row lg:items-end">
        <div>
          <p className="font-label text-[11px] font-medium text-[#52585C]">
            INDIAN HARVEST CATALOG
          </p>
          <h1 className="mt-2.5 font-editorial text-[46px] font-normal leading-[1] text-[#101920] sm:text-[58px]">
            All {fruits.length} fresh fruits
          </h1>
          <p className="mt-3 max-w-[520px] text-[15.5px] leading-[1.55] text-[#565E63]">
            Seasonal orchard picks and everyday staples sourced across India —
            priced transparently in INR by piece, 500 g, or 1 kg, each ready for
            real-time 3D inspection.
          </p>
        </div>

        {/* Search + Sort */}
        <div className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto">
          <div className="relative flex-1 sm:w-[290px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7175]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search fruit, Hindi name, or state..."
              className="h-11 w-full rounded-[12px] border border-[#DDD6C9] bg-white pl-10 pr-9 text-[13.5px] text-[#101920] placeholder:text-[#8A9094] focus:border-[#0D3829] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7175] hover:text-[#101920] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="h-11 rounded-[12px] border border-[#DDD6C9] bg-white px-3.5 text-[13px] font-medium text-[#101920] focus:border-[#0D3829] focus:outline-none cursor-pointer"
            aria-label="Sort fruits"
          >
            <option value="featured">Sort: Featured order</option>
            <option value="price_low">Price per kg: Low to High</option>
            <option value="price_high">Price per kg: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Category & Trait Filter Rail */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div
          {...chipsDrag}
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 cursor-grab"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 font-label text-[10px] font-medium transition cursor-pointer ${
                  active
                    ? 'border-[#0D3829] bg-[#0D3829] text-[#FBF9F5]'
                    : 'border-[#DDD6C9] bg-white text-[#3C4448] hover:border-[#0D3829]/50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyPeak((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition cursor-pointer ${
              onlyPeak
                ? 'border-[#0D3829] bg-[#E8F1EC] text-[#0D3829]'
                : 'border-[#DDD6C9] bg-white text-[#4B5256] hover:border-[#0D3829]/40'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            Peak Now
          </button>
          <button
            type="button"
            onClick={() => setOnlyGI((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition cursor-pointer ${
              onlyGI
                ? 'border-[#0D3829] bg-[#E8F1EC] text-[#0D3829]'
                : 'border-[#DDD6C9] bg-white text-[#4B5256] hover:border-[#0D3829]/40'
            }`}
          >
            <Award className="h-3 w-3" />
            GI Tagged
          </button>
        </div>
      </div>

      {/* Results count */}
      <p className="mt-4 font-label text-[10px] text-[#6B7175]">
        SHOWING {filtered.length} OF {fruits.length} FRUITS
      </p>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-[24px] border border-[#E6E0D4] bg-white p-12 text-center">
          <p className="font-editorial text-[28px] text-[#101920]">
            No fruits matched that filter
          </p>
          <p className="mt-2 text-[14.5px] text-[#5C6266]">
            Try clearing your search or choosing another fruit category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('ALL');
              setOnlyGI(false);
              setOnlyPeak(false);
            }}
            className="mt-5 inline-flex h-11 items-center rounded-[12px] bg-[#0D3829] px-5 text-[13.5px] font-semibold text-white cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((fruit) => {
            const unit = cardUnit[fruit.id] ?? 'kg1';
            const price = fruit.prices[unit];
            const unitQty = getUnitQty(fruit.id, unit);
            const totalFruitQty = getFruitTotalQty(fruit.id);
            return (
              <motion.article
                layout
                key={fruit.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`group flex flex-col overflow-hidden rounded-[22px] border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,25,32,0.08)] ${
                  totalFruitQty > 0
                    ? 'border-[#0D3829]/55 ring-1 ring-[#0D3829]/20'
                    : 'border-[#E6E0D4] hover:border-[#C8BFAF]'
                }`}
              >
                {/* Thumbnail & Quick 3D trigger */}
                <div className="relative aspect-[1/0.86] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onSelectFruit(fruit)}
                    className="h-full w-full cursor-pointer"
                    aria-label={`View ${fruit.name} details`}
                  >
                    <FruitThumbnail
                      name={fruit.name}
                      imageUrl={fruit.imageUrl}
                      heroBg={fruit.theme.heroBg}
                      heroBgSecondary={fruit.theme.heroBgSecondary}
                      model3d={fruit.model3d}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </button>

                  <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 font-label text-[9.5px] font-medium text-[#101920] shadow-xs">
                    {fruit.indexLabel}
                  </span>
                  {totalFruitQty > 0 && (
                    <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-[#0D3829] px-2.5 py-0.5 text-[10px] font-bold text-[#FFE333] shadow-sm">
                      {totalFruitQty} in cart
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpen3DModal(fruit)}
                    className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-black/10 bg-white/92 px-2.5 py-1 text-[11px] font-semibold text-[#101920] shadow-xs backdrop-blur-md transition hover:bg-[#0D3829] hover:text-white cursor-pointer"
                    title={`Inspect ${fruit.name} in 3D`}
                  >
                    <Box className="h-3 w-3" />
                    3D
                  </button>

                  {(fruit.giTag || fruit.isOrganic) && (
                    <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5">
                      {fruit.giTag && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-[#0D3829] backdrop-blur-sm">
                          <Award className="h-2.5 w-2.5" /> GI
                        </span>
                      )}
                      {fruit.isOrganic && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-[#1E5B2D] backdrop-blur-sm">
                          <Leaf className="h-2.5 w-2.5" /> Organic
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-label text-[9.5px] font-medium"
                      style={{ color: fruit.theme.labelText }}
                    >
                      {fruit.category}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-[#101920]">
                      <Star className="h-3 w-3 fill-[#E5A323] text-[#E5A323]" />
                      {fruit.rating.toFixed(1)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectFruit(fruit)}
                    className="mt-1 text-left cursor-pointer"
                  >
                    <h3 className="font-editorial text-[26px] font-medium leading-[1.08] text-[#101920] group-hover:text-[#0D3829] transition">
                      {fruit.name}
                    </h3>
                    <p className="mt-0.5 truncate text-[12px] text-[#687075]">
                      {fruit.localName}
                    </p>
                  </button>

                  <p className="mt-1.5 flex items-center gap-1 text-[11.5px] text-[#6B7175]">
                    <MapPin className="h-3 w-3 shrink-0 text-[#0D3829]" />
                    <span className="truncate">{fruit.origin}</span>
                  </p>

                  {/* Inline Unit Selector */}
                  <div className="mt-3.5 grid grid-cols-3 gap-1 rounded-[10px] bg-[#F5F2EB] p-1">
                    {(['piece', 'g500', 'kg1'] as UnitKey[]).map((u) => {
                      const active = unit === u;
                      return (
                        <button
                          key={u}
                          type="button"
                          onClick={() =>
                            setCardUnit((prev) => ({ ...prev, [fruit.id]: u }))
                          }
                          className={`rounded-[7px] py-1 text-[11px] font-semibold transition cursor-pointer ${
                            active
                              ? 'bg-white text-[#101920] shadow-xs'
                              : 'text-[#62686C] hover:text-[#101920]'
                          }`}
                        >
                          {u === 'piece' ? '1 pc' : UNIT_LABELS[u].short}
                        </button>
                      );
                    })}
                  </div>

                  {/* Price & Quick Add */}
                  <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
                    <div>
                      <span className="text-[20px] font-semibold text-[#101920]">
                        {formatINR(price)}
                      </span>
                      <span className="ml-1 text-[11px] text-[#6B7175]">
                        / {unit === 'piece' ? 'pc' : UNIT_LABELS[unit].short}
                      </span>
                    </div>

                    <AddOrStepper
                      quantity={unitQty}
                      ariaName={`${fruit.name} (${UNIT_LABELS[unit].short})`}
                      onAdd={() => onQuickAdd(fruit, unit)}
                      onIncrement={() => onUpdateQty(fruit.id, unit, 1)}
                      onDecrement={() => onUpdateQty(fruit.id, unit, -1)}
                      onRemove={() => onRemoveItem(fruit.id, unit)}
                      onLimitReached={() => onLimitReached(fruit.name)}
                    />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </motion.section>
  );
}
