import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Box,
  ChevronLeft,
  ChevronRight,
  Flame,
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
import { FRUIT_DEALS, getOriginalMRP } from '../data/deals';
import { FruitThumbnail } from './FruitThumbnail';
import { Fruit3DViewer } from './Fruit3DViewer';
import { AddOrStepper } from './AddOrStepper';
import { useDragScroll } from '../hooks/useDragScroll';

interface HomeMarketViewProps {
  fruits: Fruit[];
  cart: CartItem[];
  userFirstName?: string;
  initialFilterTab?: 'ALL' | 'DEALS';
  onSelectFruit: (fruit: Fruit) => void;
  onQuickAdd: (fruit: Fruit, unit: UnitKey) => void;
  onUpdateQty: (fruitId: string, unit: UnitKey, delta: number) => void;
  onRemoveItem: (fruitId: string, unit: UnitKey) => void;
  onLimitReached: (fruitName?: string) => void;
  onOpen3DModal: (fruit: Fruit) => void;
}

type SortKey = 'featured' | 'deals' | 'price_low' | 'price_high' | 'rating';

export function HomeMarketView({
  fruits,
  cart,
  userFirstName,
  initialFilterTab = 'ALL',
  onSelectFruit,
  onQuickAdd,
  onUpdateQty,
  onRemoveItem,
  onLimitReached,
  onOpen3DModal,
}: HomeMarketViewProps) {
  const getUnitQty = (fruitId: string, unit: UnitKey) =>
    cart.find((i) => i.fruitId === fruitId && i.unit === unit)?.quantity ?? 0;
  const getFruitTotalQty = (fruitId: string) =>
    cart.filter((i) => i.fruitId === fruitId).reduce((acc, i) => acc + i.quantity, 0);
  const catalogSectionRef = useRef<HTMLDivElement | null>(null);
  const dealsSectionRef = useRef<HTMLDivElement | null>(null);
  const dealsDrag = useDragScroll<HTMLDivElement>();
  const chipsDrag = useDragScroll<HTMLDivElement>();

  // Hero Carousel Slides
  const slides = useMemo(() => {
    const find = (id: string) => fruits.find((f) => f.id === id) ?? fruits[0];
    return [
      {
        id: 'fresh-pick',
        eyebrow: userFirstName ? `WELCOME, ${userFirstName.toUpperCase()} · FRESH TODAY` : 'THE FRUIT COUNTER · FRESH TODAY',
        title: 'Find your\nfresh pick.',
        subtitle:
          '30 farm-fresh Indian fruits priced transparently in INR. Rotate any pick in real-time 3D or spin the rotary dialer below.',
        cta: 'Explore all fruits',
        secondary: 'View today’s deals',
        fruit: find('banana'),
        badge: 'FEATURED PICK',
        show3D: false,
        action: () => catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'hot-deals',
        eyebrow: 'TODAY’S MANDI DEALS · UP TO 22% OFF',
        title: 'Fresh deals,\ndaily savings.',
        subtitle:
          'Save up to 22% on Mahabaleshwar Strawberries, Kiran Watermelon, Nashik Grapes, and Ratnagiri Alphonso — plus code FIRST50.',
        cta: 'Shop deals now',
        secondary: 'Inspect Strawberry',
        fruit: find('strawberry'),
        badge: 'UP TO 22% OFF',
        show3D: false,
        action: () => dealsSectionRef.current?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'mango-season',
        eyebrow: 'GI-TAGGED HARVEST · REAL-TIME 3D',
        title: 'King of Indian\nmangoes in 3D.',
        subtitle:
          'Spin authentic Ratnagiri Alphonso Mangoes 360° before adding to your crate. Naturally hay-ripened with zero carbide.',
        cta: 'Inspect Alphonso',
        secondary: 'Browse mangoes',
        fruit: find('alphonso-mango'),
        badge: 'LIVE 3D VIEW',
        show3D: true,
        action: () => onSelectFruit(find('alphonso-mango')),
      },
      {
        id: 'citrus-glow',
        eyebrow: 'DAILY CITRUS & IMMUNITY',
        title: 'Nagpur Santra &\nKagzi Nimbu.',
        subtitle:
          'Thin-skinned, aromatic Indian citrus picked for maximum juice and Vitamin C — delivered in 30–45 minutes.',
        cta: 'Shop Orange',
        secondary: 'All citrus',
        fruit: find('orange'),
        badge: 'PEAK SEASON',
        show3D: false,
        action: () => onSelectFruit(find('orange')),
      },
    ];
  }, [fruits, userFirstName, onSelectFruit]);

  const [slideIdx, setSlideIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);

  useEffect(() => {
    if (carouselPaused) return;
    const t = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(t);
  }, [carouselPaused, slides.length]);

  const activeSlide = slides[slideIdx];

  // Deals strip fruits
  const dealFruits = useMemo(
    () => fruits.filter((f) => Boolean(FRUIT_DEALS[f.id])),
    [fruits]
  );

  // Full catalog filtering
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>(initialFilterTab === 'DEALS' ? 'DEALS' : 'ALL');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [onlyGI, setOnlyGI] = useState(false);
  const [onlyPeak, setOnlyPeak] = useState(false);
  const [cardUnit, setCardUnit] = useState<Record<string, UnitKey>>({});

  useEffect(() => {
    if (initialFilterTab === 'DEALS') {
      setCategory('DEALS');
      dealsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [initialFilterTab]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = fruits.filter((f) => {
      if (category === 'DEALS' && !FRUIT_DEALS[f.id]) return false;
      if (category !== 'ALL' && category !== 'DEALS' && f.category !== category) return false;
      if (onlyGI && !f.giTag) return false;
      if (onlyPeak && f.availability !== 'Peak Now') return false;
      if (q) {
        const hay = `${f.name} ${f.localName} ${f.origin} ${f.category} ${f.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'deals') {
      return [...list].sort(
        (a, b) => (FRUIT_DEALS[b.id]?.discountPct ?? 0) - (FRUIT_DEALS[a.id]?.discountPct ?? 0)
      );
    }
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
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-[1280px] px-5 pb-10 pt-6 sm:px-8 lg:px-10 lg:pt-8"
    >
      {/* 1. HERO CAROUSEL */}
      <section
        onMouseEnter={() => setCarouselPaused(true)}
        onMouseLeave={() => setCarouselPaused(false)}
        className="relative overflow-hidden rounded-[28px] border border-[#E6E0D4] bg-white shadow-[0_18px_50px_rgba(16,25,32,0.06)]"
      >
        <motion.div
          key={activeSlide.id}
          initial={{ opacity: 0.35, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 items-center gap-8 p-6 sm:p-9 lg:grid-cols-12 lg:gap-10 lg:p-10"
        >
            {/* Copy Column */}
            <div className="lg:col-span-6">
              <p
                className="font-label text-[10.5px] font-medium"
                style={{ color: activeSlide.fruit.theme.labelText }}
              >
                {activeSlide.eyebrow}
              </p>
              <h1 className="mt-3.5 whitespace-pre-line font-editorial text-[48px] font-normal leading-[0.98] text-[#101920] sm:text-[62px] lg:text-[70px]">
                {activeSlide.title}
              </h1>
              <p className="mt-4 max-w-[440px] text-[15.5px] leading-[1.6] text-[#565E63] sm:text-[16.5px]">
                {activeSlide.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={activeSlide.action}
                  className="group inline-flex h-[50px] items-center gap-4 rounded-[14px] bg-[#0D3829] px-6 text-[14.5px] font-semibold text-[#FBF9F5] shadow-[0_8px_20px_rgba(13,56,41,0.16)] transition hover:bg-[#08291E] cursor-pointer"
                >
                  <span>{activeSlide.cta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpen3DModal(activeSlide.fruit)}
                  className="inline-flex h-[50px] items-center gap-2 rounded-[14px] border border-[#DDD6C9] bg-[#FBF9F5] px-5 text-[13.5px] font-semibold text-[#101920] transition hover:border-[#0D3829] cursor-pointer"
                >
                  <Box className="h-4 w-4 text-[#0D3829]" />
                  Inspect in 3D
                </button>
              </div>
            </div>

            {/* Visual Column */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[22px] sm:aspect-[16/10] lg:aspect-[1/0.72]">
                <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-full bg-white/95 px-3.5 py-1 font-label text-[9.5px] font-medium text-[#101920] shadow-xs">
                  {activeSlide.badge}
                </span>

                {activeSlide.show3D ? (
                  <Fruit3DViewer
                    config={activeSlide.fruit.model3d}
                    bgColor={activeSlide.fruit.theme.heroBg}
                    bgColorSecondary={activeSlide.fruit.theme.heroBgSecondary}
                    isDarkBg={activeSlide.fruit.theme.isDarkHero}
                    compact
                    className="h-full w-full"
                  />
                ) : (
                  <FruitThumbnail
                    name={activeSlide.fruit.name}
                    imageUrl={activeSlide.fruit.imageUrl}
                    heroBg={activeSlide.fruit.theme.heroBg}
                    heroBgSecondary={activeSlide.fruit.theme.heroBgSecondary}
                    model3d={activeSlide.fruit.model3d}
                    className="h-full w-full"
                  />
                )}
              </div>
            </div>
          </motion.div>

        {/* Carousel Bottom Controls */}
        <div className="flex items-center justify-between border-t border-[#F0ECE4] bg-[#FBF9F5]/75 px-6 py-3 sm:px-9">
          <div className="flex items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  i === slideIdx ? 'w-8 bg-[#0D3829]' : 'w-2 bg-[#CFC7B8] hover:bg-[#0D3829]/45'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden font-label text-[9.5px] text-[#6B7175] sm:inline">
              0{slideIdx + 1} / 0{slides.length}
            </span>
            <button
              type="button"
              onClick={() => setSlideIdx((i) => (i - 1 + slides.length) % slides.length)}
              aria-label="Previous slide"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD6C9] bg-white text-[#101920] hover:border-[#0D3829] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
              aria-label="Next slide"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD6C9] bg-white text-[#101920] hover:border-[#0D3829] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. TODAY'S DEALS CAROUSEL STRIP */}
      <section ref={dealsSectionRef} className="mt-10 scroll-mt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 font-label text-[10px] font-medium text-[#A22933]">
              <Flame className="h-3.5 w-3.5" />
              FRESH DEALS &amp; SEASONAL DROPS
            </p>
            <h2 className="mt-1 font-editorial text-[32px] font-medium text-[#101920] sm:text-[36px]">
              Today’s best fruit deals
            </h2>
          </div>
          <span className="rounded-full bg-[#FCEBEC] px-3 py-1 text-[11.5px] font-semibold text-[#A22933]">
            Use code FIRST50 for extra ₹50 off
          </span>
        </div>

        <div
          {...dealsDrag}
          className="no-scrollbar mt-5 grid auto-cols-[minmax(240px,1fr)] grid-flow-col gap-4 overflow-x-auto pb-3 cursor-grab"
        >
          {dealFruits.map((fruit) => {
            const deal = FRUIT_DEALS[fruit.id];
            const mrp = getOriginalMRP(fruit.prices.kg1, deal.discountPct);
            const dealQty = getUnitQty(fruit.id, 'kg1');
            return (
              <div
                key={`deal-${fruit.id}`}
                className={`group flex flex-col overflow-hidden rounded-[20px] border bg-white transition hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(16,25,32,0.07)] ${
                  dealQty > 0
                    ? 'border-[#0D3829]/55 ring-1 ring-[#0D3829]/20'
                    : 'border-[#E6E0D4] hover:border-[#C8BFAF]'
                }`}
              >
                <div className="relative aspect-[16/11] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => onSelectFruit(fruit)}
                    className="h-full w-full cursor-pointer"
                  >
                    <FruitThumbnail
                      name={fruit.name}
                      imageUrl={fruit.imageUrl}
                      heroBg={fruit.theme.heroBg}
                      heroBgSecondary={fruit.theme.heroBgSecondary}
                      model3d={fruit.model3d}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                    />
                  </button>
                  <span className="absolute left-3 top-3 rounded-full bg-[#A22933] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                    {deal.discountPct}% OFF
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpen3DModal(fruit)}
                    className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#101920] shadow-xs hover:bg-[#0D3829] hover:text-white cursor-pointer"
                  >
                    <Box className="h-3 w-3" /> 3D
                  </button>
                  {dealQty > 0 && (
                    <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full bg-[#0D3829] px-2.5 py-0.5 text-[10px] font-bold text-[#FFE333] shadow-sm">
                      ✓ {dealQty} in cart
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <span className="font-label text-[9px] text-[#6B7175]">
                    {deal.tag} · 1 KG
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectFruit(fruit)}
                    className="mt-0.5 text-left font-editorial text-[23px] font-medium leading-tight text-[#101920] hover:text-[#0D3829] cursor-pointer"
                  >
                    {fruit.name}
                  </button>

                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-[18px] font-semibold tabular-nums text-[#101920]">
                        {formatINR(fruit.prices.kg1)}
                      </span>
                      {mrp && (
                        <span className="text-[12px] text-[#8A9094] line-through tabular-nums">
                          {formatINR(mrp)}
                        </span>
                      )}
                    </div>
                    <AddOrStepper
                      quantity={dealQty}
                      size="sm"
                      ariaName={`${fruit.name} (1 kg)`}
                      onAdd={() => onQuickAdd(fruit, 'kg1')}
                      onIncrement={() => onUpdateQty(fruit.id, 'kg1', 1)}
                      onDecrement={() => onUpdateQty(fruit.id, 'kg1', -1)}
                      onRemove={() => onRemoveItem(fruit.id, 'kg1')}
                      onLimitReached={() => onLimitReached(fruit.name)}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. ALL 30 INDIAN FRUITS MARKETPLACE */}
      <section ref={catalogSectionRef} className="mt-10 scroll-mt-24 border-t border-[#E6E0D4] pt-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="font-label text-[10px] text-[#5C6266]">
              COMPLETE MARKET · FRESH &amp; DEALS
            </p>
            <h2 className="mt-1 font-editorial text-[34px] font-medium text-[#101920] sm:text-[42px]">
              All {fruits.length} fruits for sale
            </h2>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto">
            <div className="relative flex-1 sm:w-[270px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7175]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search fruit, Hindi name, state..."
                className="h-11 w-full rounded-[12px] border border-[#DDD6C9] bg-white pl-10 pr-9 text-[13.5px] focus:border-[#0D3829] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7175] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="h-11 rounded-[12px] border border-[#DDD6C9] bg-white px-3.5 text-[13px] font-medium text-[#101920] focus:border-[#0D3829] focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="deals">Biggest Deals</option>
              <option value="price_low">Price/kg: Low to High</option>
              <option value="price_high">Price/kg: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div
            {...chipsDrag}
            className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 cursor-grab"
          >
            {['ALL', 'DEALS', ...CATEGORIES.slice(1)].map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 font-label text-[10px] font-medium transition cursor-pointer ${
                    active
                      ? cat === 'DEALS'
                        ? 'border-[#A22933] bg-[#A22933] text-white'
                        : 'border-[#0D3829] bg-[#0D3829] text-white'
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
                  : 'border-[#DDD6C9] bg-white text-[#4B5256]'
              }`}
            >
              <Sparkles className="h-3 w-3" /> Peak Now
            </button>
            <button
              type="button"
              onClick={() => setOnlyGI((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11.5px] font-semibold transition cursor-pointer ${
                onlyGI
                  ? 'border-[#0D3829] bg-[#E8F1EC] text-[#0D3829]'
                  : 'border-[#DDD6C9] bg-white text-[#4B5256]'
              }`}
            >
              <Award className="h-3 w-3" /> GI Tagged
            </button>
          </div>
        </div>

        <p className="mt-4 font-label text-[10px] text-[#6B7175]">
          SHOWING {filtered.length} OF {fruits.length} FRUITS · SPIN THE BOTTOM DIALER TO QUICK-BROWSE
        </p>

        {/* Full Cards Grid */}
        {filtered.length === 0 ? (
          <div className="mt-6 rounded-[24px] border border-[#E6E0D4] bg-white p-12 text-center">
            <p className="font-editorial text-[28px] text-[#101920]">
              No fruits matched your filter
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('ALL');
                setOnlyGI(false);
                setOnlyPeak(false);
              }}
              className="mt-4 inline-flex h-11 items-center rounded-[12px] bg-[#0D3829] px-5 text-[13.5px] font-semibold text-white cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((fruit) => {
              const unit = cardUnit[fruit.id] ?? 'kg1';
              const price = fruit.prices[unit];
              const deal = FRUIT_DEALS[fruit.id];
              const mrp = getOriginalMRP(price, deal?.discountPct);
              const unitQty = getUnitQty(fruit.id, unit);
              const totalFruitQty = getFruitTotalQty(fruit.id);
              return (
                <article
                  key={fruit.id}
                  className={`group flex flex-col overflow-hidden rounded-[22px] border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(16,25,32,0.08)] ${
                    totalFruitQty > 0
                      ? 'border-[#0D3829]/55 ring-1 ring-[#0D3829]/20'
                      : 'border-[#E6E0D4] hover:border-[#C8BFAF]'
                  }`}
                >
                  <div className="relative aspect-[1/0.86] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onSelectFruit(fruit)}
                      className="h-full w-full cursor-pointer"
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

                    <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
                      <span className="rounded-full bg-white/95 px-2.5 py-0.5 font-label text-[9.5px] font-medium text-[#101920] shadow-xs">
                        {fruit.indexLabel}
                      </span>
                      {deal && (
                        <span className="rounded-full bg-[#A22933] px-2 py-0.5 text-[9.5px] font-bold text-white shadow-xs">
                          −{deal.discountPct}%
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpen3DModal(fruit)}
                      className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#101920] shadow-xs hover:bg-[#0D3829] hover:text-white cursor-pointer"
                    >
                      <Box className="h-3 w-3" /> 3D
                    </button>
                    {totalFruitQty > 0 && (
                      <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-[#0D3829] px-2.5 py-0.5 text-[10px] font-bold text-[#FFE333] shadow-sm">
                        {totalFruitQty} in cart
                      </span>
                    )}

                    {(fruit.giTag || fruit.isOrganic) && (
                      <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5">
                        {fruit.giTag && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-[#0D3829]">
                            <Award className="h-2.5 w-2.5" /> GI
                          </span>
                        )}
                        {fruit.isOrganic && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-[#1E5B2D]">
                            <Leaf className="h-2.5 w-2.5" /> Organic
                          </span>
                        )}
                      </div>
                    )}
                  </div>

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

                    <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[20px] font-semibold tabular-nums text-[#101920]">
                          {formatINR(price)}
                        </span>
                        {mrp && (
                          <span className="text-[11.5px] text-[#8A9094] line-through tabular-nums">
                            {formatINR(mrp)}
                          </span>
                        )}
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
                </article>
              );
            })}
          </div>
        )}
      </section>
    </motion.div>
  );
}
