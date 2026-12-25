import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Images,
  Minus,
  ShoppingBag,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import type { CartItem, Fruit, UnitKey } from '../types';
import { formatINR } from '../data/fruits';
import { FRUIT_DEALS, getOriginalMRP } from '../data/deals';
import { FruitThumbnail } from './FruitThumbnail';
import { Fruit3DViewer } from './Fruit3DViewer';
import { MAX_QTY_PER_UNIT } from './AddOrStepper';

interface RotaryFruitDialerProps {
  fruits: Fruit[];
  cart: CartItem[];
  activeFruitId?: string | null;
  cartCount: number;
  onAddToCart: (fruit: Fruit, unit: UnitKey, quantity: number) => void;
  onOrderNow: (fruit: Fruit, unit: UnitKey, quantity: number) => void;
  onSelectFruit: (fruit: Fruit) => void;
  onOpenCart: () => void;
}

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

export function RotaryFruitDialer({
  fruits,
  cart,
  activeFruitId,
  cartCount,
  onAddToCart,
  onOrderNow,
  onSelectFruit,
  onOpenCart,
}: RotaryFruitDialerProps) {
  const count = fruits.length;
  const [collapsed, setCollapsed] = useState(false);

  // Rotary physics refs (60fps rAF without React re-renders)
  const currentPosRef = useRef(2);
  const targetPosRef = useRef(2);
  const nodeElsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const beamPathRef = useRef<SVGPathElement | null>(null);
  const beamDotRef = useRef<SVGCircleElement | null>(null);
  const dialZoneRef = useRef<HTMLDivElement | null>(null);
  const nodePositionsRef = useRef<{ x: number; y: number }[]>([]);

  const dialDragRef = useRef({ active: false, startX: 0, startPos: 0, pointerId: -1 });
  const snapTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const previewCloseTimerRef = useRef<number | null>(null);
  const cardHoveredRef = useRef(false);
  const previewHoveredRef = useRef(false);
  const previewPinnedRef = useRef(false);

  // Unified drag-to-lift / throw-to-open-screen state
  const [dropFruit, setDropFruit] = useState<{
    fruit: Fruit;
    x: number;
    y: number;
    ready: boolean;
  } | null>(null);

  const nodeDragRef = useRef<{
    active: boolean;
    pointerId: number;
    idx: number;
    startX: number;
    startY: number;
    startTime: number;
    lastY: number;
    lastTime: number;
    mode: 'pending' | 'spin' | 'lift';
    startPos: number;
  }>({
    active: false,
    pointerId: -1,
    idx: -1,
    startX: 0,
    startY: 0,
    startTime: 0,
    lastY: 0,
    lastTime: 0,
    mode: 'pending',
    startPos: 0,
  });
  const suppressClickRef = useRef(false);

  const [drawnIdx, setDrawnIdx] = useState<number | null>(null);
  const [centerIdx, setCenterIdx] = useState<number>(2);
  const [qty, setQty] = useState(1);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const carouselDragRef = useRef({ active: false, startX: 0 });

  const drawnFruit = drawnIdx !== null ? fruits[drawnIdx] : null;
  const drawnDeal = drawnFruit ? FRUIT_DEALS[drawnFruit.id] : undefined;
  const activeUnit: UnitKey = 'kg1';
  const drawnUnitPrice = drawnFruit ? drawnFruit.prices[activeUnit] : 0;
  const drawnMRP = drawnFruit
    ? getOriginalMRP(drawnUnitPrice, drawnDeal?.discountPct)
    : null;

  const drawnIdxRef = useRef<number | null>(null);
  drawnIdxRef.current = drawnIdx;

  // Fixed internal coordinate space (560 × 220) ALWAYS centered via CSS scale!
  const cx = 280;
  const cy = 220;
  const radius = 172;
  const slotStepDeg = 28;

  const openCard = useCallback((idx: number) => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    setDrawnIdx((prev) => {
      if (prev !== idx) setQty(1);
      return idx;
    });
  }, []);

  const scheduleClose = useCallback(() => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      if (!cardHoveredRef.current && !previewPinnedRef.current && !previewHoveredRef.current) {
        setDrawnIdx(null);
        setPreviewOpen(false);
      }
    }, 180);
  }, []);

  const openPreview = useCallback((pinned: boolean) => {
    if (previewCloseTimerRef.current) window.clearTimeout(previewCloseTimerRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (pinned) previewPinnedRef.current = true;
    setSlideIdx(0);
    setPreviewOpen(true);
  }, []);

  const closePreviewNow = useCallback(() => {
    if (previewCloseTimerRef.current) window.clearTimeout(previewCloseTimerRef.current);
    previewPinnedRef.current = false;
    previewHoveredRef.current = false;
    setPreviewOpen(false);
  }, []);

  const schedulePreviewClose = useCallback(() => {
    if (previewCloseTimerRef.current) window.clearTimeout(previewCloseTimerRef.current);
    previewCloseTimerRef.current = window.setTimeout(() => {
      if (!previewPinnedRef.current && !previewHoveredRef.current) {
        setPreviewOpen(false);
        if (!cardHoveredRef.current) scheduleClose();
      }
    }, 200);
  }, [scheduleClose]);

  // Sync dialer target when route switches to a fruit detail screen
  useEffect(() => {
    if (!activeFruitId) return;
    const idx = fruits.findIndex((f) => f.id === activeFruitId);
    if (idx === -1) return;
    const center = mod(Math.round(targetPosRef.current), count);
    let diff = idx - center;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    targetPosRef.current += diff;
  }, [activeFruitId, fruits, count]);

  // 60fps Rotary Arc + Connector Beam animation loop
  useEffect(() => {
    if (collapsed) return;
    let rafId = 0;
    let lastCenter = mod(Math.round(currentPosRef.current), count);

    const render = () => {
      currentPosRef.current += (targetPosRef.current - currentPosRef.current) * 0.14;
      const cur = currentPosRef.current;
      const nextCenter = mod(Math.round(cur), count);
      if (nextCenter !== lastCenter) {
        lastCenter = nextCenter;
        setCenterIdx(nextCenter);
      }

      for (let i = 0; i < count; i++) {
        const el = nodeElsRef.current[i];
        if (!el) continue;

        let rel = i - cur;
        while (rel > count / 2) rel -= count;
        while (rel < -count / 2) rel += count;

        const deg = -90 + rel * slotStepDeg;
        const rad = (deg * Math.PI) / 180;
        const x = cx + Math.cos(rad) * radius;
        const y = cy + Math.sin(rad) * radius;
        nodePositionsRef.current[i] = { x, y };

        const offsetFromTop = Math.abs(rel * slotStepDeg);
        const visible = offsetFromTop <= 86;
        const distNorm = Math.min(1, offsetFromTop / 86);
        const isDrawn = drawnIdxRef.current === i;
        const scale = isDrawn ? 1.16 : 1.02 - distNorm * 0.28;
        const opacity = visible ? 1 - Math.pow(distNorm, 2) * 0.72 : 0;

        el.style.left = `${x.toFixed(1)}px`;
        el.style.top = `${y.toFixed(1)}px`;
        el.style.transform = `scale(${scale.toFixed(3)})`;
        el.style.opacity = nodeDragRef.current.mode === 'lift' && nodeDragRef.current.idx === i
          ? '0.22'
          : opacity.toFixed(3);
        el.style.pointerEvents = visible ? 'auto' : 'none';
      }

      const dIdx = drawnIdxRef.current;
      const pathEl = beamPathRef.current;
      const dotEl = beamDotRef.current;
      if (pathEl && dotEl) {
        if (dIdx !== null && nodePositionsRef.current[dIdx] && !dropFruit) {
          const p = nodePositionsRef.current[dIdx];
          const sx = p.x;
          const sy = 620 - 220 + p.y - 34;
          const ex = 280;
          const ey = 360;
          const my = (sy + ey) * 0.5;
          pathEl.setAttribute(
            'd',
            `M ${sx.toFixed(1)} ${sy.toFixed(1)} C ${sx.toFixed(1)} ${my.toFixed(
              1
            )}, ${ex} ${my.toFixed(1)}, ${ex} ${ey}`
          );
          pathEl.setAttribute('stroke-opacity', '0.72');
          dotEl.setAttribute('cx', sx.toFixed(1));
          dotEl.setAttribute('cy', sy.toFixed(1));
          dotEl.setAttribute('opacity', '1');
        } else {
          pathEl.setAttribute('stroke-opacity', '0');
          dotEl.setAttribute('opacity', '0');
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [count, collapsed, dropFruit]);

  // Wheel rotation on dial zone
  useEffect(() => {
    const zone = dialZoneRef.current;
    if (!zone || collapsed) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetPosRef.current += delta * 0.005;
      if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = window.setTimeout(() => {
        targetPosRef.current = Math.round(targetPosRef.current);
      }, 90);
    };

    zone.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      zone.removeEventListener('wheel', onWheel);
      if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
    };
  }, [collapsed]);

  // Dial plate drag (for spinning when grabbing empty plate area)
  const handleDialPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      (e.target as HTMLElement).closest('button.fc-dial-ctrl') ||
      (e.target as HTMLElement).closest('button.fc-dial-node')
    ) {
      return;
    }
    dialDragRef.current = {
      active: true,
      startX: e.clientX,
      startPos: targetPosRef.current,
      pointerId: e.pointerId,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleDialPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dialDragRef.current.active) return;
    const dx = e.clientX - dialDragRef.current.startX;
    targetPosRef.current = dialDragRef.current.startPos - dx / 82;
  };

  const handleDialPointerUp = () => {
    if (!dialDragRef.current.active) return;
    dialDragRef.current.active = false;
    targetPosRef.current = Math.round(targetPosRef.current);
  };

  // --- NODE DRAG / LIFT / THROW TO OPEN FULL FRUIT SCREEN ---
  const processNodeMove = useCallback(
    (clientX: number, clientY: number) => {
      const nd = nodeDragRef.current;
      if (!nd.active) return;
      const now = performance.now();
      const dx = clientX - nd.startX;
      const dy = clientY - nd.startY;
      nd.lastY = clientY;
      nd.lastTime = now;

      if (nd.mode === 'pending') {
        if (Math.hypot(dx, dy) < 8) return;
        // Upward drag lifts fruit out; horizontal drag rotates wheel!
        if (dy < -8 && Math.abs(dy) >= Math.abs(dx) * 0.7) {
          nd.mode = 'lift';
          suppressClickRef.current = true;
          if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
          setPreviewOpen(false);
          setDrawnIdx(null);
          const ready = dy <= -68 || clientY < window.innerHeight - 185;
          setDropFruit({
            fruit: fruits[nd.idx],
            x: clientX,
            y: clientY,
            ready,
          });
        } else {
          nd.mode = 'spin';
          suppressClickRef.current = true;
        }
      }

      if (nd.mode === 'spin') {
        targetPosRef.current = nd.startPos - dx / 82;
      } else if (nd.mode === 'lift') {
        const ready = dy <= -68 || clientY < window.innerHeight - 185;
        setDropFruit({
          fruit: fruits[nd.idx],
          x: clientX,
          y: clientY,
          ready,
        });
      }
    },
    [fruits]
  );

  const finishNodeDrag = useCallback(
    (clientY: number) => {
      const nd = nodeDragRef.current;
      if (!nd.active) return;
      const now = performance.now();
      const dy = clientY - nd.startY;
      const elapsed = Math.max(16, now - nd.startTime);
      const velocityY = dy / elapsed; // negative when flicked upward

      if (nd.mode === 'spin') {
        targetPosRef.current = Math.round(targetPosRef.current);
      } else if (nd.mode === 'lift') {
        const fruit = fruits[nd.idx];
        setDropFruit(null);
        // Open fruit screen if dropped above threshold OR flicked/thrown upward fast!
        const shouldOpen =
          dy <= -68 || clientY < window.innerHeight - 185 || velocityY < -0.35;
        if (shouldOpen && fruit) {
          onSelectFruit(fruit);
        }
      }

      nd.active = false;
      nd.pointerId = -1;
      nd.mode = 'pending';
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 80);
    },
    [fruits, onSelectFruit]
  );

  const handleNodePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // CRITICAL: prevent browser native image-drag ghost & scroll hijacking!
    e.preventDefault();
    e.stopPropagation();

    const now = performance.now();
    nodeDragRef.current = {
      active: true,
      pointerId: e.pointerId,
      idx,
      startX: e.clientX,
      startY: e.clientY,
      startTime: now,
      lastY: e.clientY,
      lastTime: now,
      mode: 'pending',
      startPos: targetPosRef.current,
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
  };

  const handleNodePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!nodeDragRef.current.active || e.pointerId !== nodeDragRef.current.pointerId) return;
    e.preventDefault();
    processNodeMove(e.clientX, e.clientY);
  };

  const handleNodePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!nodeDragRef.current.active || e.pointerId !== nodeDragRef.current.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    finishNodeDrag(e.clientY);
  };

  // Fallback global listeners for browsers that release capture early
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (nodeDragRef.current.active && e.pointerId === nodeDragRef.current.pointerId) {
        processNodeMove(e.clientX, e.clientY);
      }
    };
    const onUp = (e: PointerEvent) => {
      if (nodeDragRef.current.active && e.pointerId === nodeDragRef.current.pointerId) {
        finishNodeDrag(e.clientY);
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [processNodeMove, finishNodeDrag]);

  const rotateBy = (step: number) => {
    targetPosRef.current = Math.round(targetPosRef.current) + step;
  };

  const centerFruit = useMemo(() => fruits[centerIdx] ?? fruits[0], [fruits, centerIdx]);
  const previewSlides = useMemo(() => {
    const list: { key: 'photo' | 'cut' | '3d' | 'stats'; label: string; sub: string }[] = [
      { key: 'photo', label: 'Whole', sub: 'Whole fruit studio view · Swipe or use arrows' },
    ];
    if (drawnFruit?.cutImageUrl) {
      list.push({ key: 'cut', label: 'Cut View', sub: 'Sliced inside preview · Fresh cross-section' });
    }
    list.push({ key: '3d', label: '3D Live', sub: 'Interactive 3D Live · Drag to rotate' });
    list.push({ key: 'stats', label: 'Stats', sub: 'Taste Profile & Nutrition per 100 g' });
    return list;
  }, [drawnFruit]);
  const totalSlides = previewSlides.length;
  const activeSlide = previewSlides[slideIdx] ?? previewSlides[0];

  if (collapsed) {
    return (
      <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="inline-flex h-11 items-center gap-2.5 rounded-full border border-[#0D3829]/25 bg-[#0D3829] px-5 text-[13px] font-semibold text-[#FBF9F5] shadow-[0_14px_34px_rgba(13,56,41,0.3)] transition hover:bg-[#08291E] cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#FFE333]" />
          <span>Open Fruit Dialer</span>
          <ChevronUp className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Full-screen Drag-and-Drop Throw Overlay (ALWAYS viewport-fixed, never inside transform!) */}
      {dropFruit && (
        <div className="pointer-events-none fixed inset-0 z-50">
          <div
            className={`absolute inset-0 transition-colors duration-150 ${
              dropFruit.ready
                ? 'bg-[#0D3829]/22 backdrop-blur-[2px]'
                : 'bg-[#101920]/10 backdrop-blur-[1px]'
            }`}
          />

          {/* Drop target frame */}
          <div
            className={`absolute inset-x-4 top-20 bottom-[190px] flex items-center justify-center rounded-[28px] border-2 border-dashed transition-all duration-150 sm:inset-x-10 sm:bottom-[230px] ${
              dropFruit.ready
                ? 'border-[#0D3829] bg-[#EFF6F1]/60 scale-[1.005]'
                : 'border-[#0D3829]/40 bg-white/30'
            }`}
          >
            <div
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold shadow-lg transition-all duration-150 sm:text-[14px] ${
                dropFruit.ready
                  ? 'bg-[#0D3829] text-white scale-105'
                  : 'border border-[#DDD6C9] bg-white/95 text-[#101920]'
              }`}
            >
              <Sparkles
                className={`h-4 w-4 shrink-0 ${
                  dropFruit.ready ? 'text-[#FFE333]' : 'text-[#0D3829]'
                }`}
              />
              <span>
                {dropFruit.ready
                  ? `Release to open ${dropFruit.fruit.name}`
                  : `Throw or drag up to open ${dropFruit.fruit.name}`}
              </span>
            </div>
          </div>

          {/* Floating dragged fruit ghost following cursor / thumb */}
          <div
            style={{
              left: dropFruit.x,
              top: dropFruit.y,
              borderColor: dropFruit.ready ? '#0D3829' : dropFruit.fruit.theme.accent,
            }}
            className="fixed -ml-11 -mt-11 flex h-[88px] w-[88px] flex-col items-center rounded-full border-[3px] bg-white p-1 shadow-[0_24px_50px_rgba(13,56,41,0.36)] scale-110"
          >
            <div className="h-full w-full overflow-hidden rounded-full">
              <FruitThumbnail
                name={dropFruit.fruit.name}
                imageUrl={dropFruit.fruit.imageUrl}
                heroBg={dropFruit.fruit.theme.heroBg}
                heroBgSecondary={dropFruit.fruit.theme.heroBgSecondary}
                model3d={dropFruit.fruit.model3d}
                className="h-full w-full"
              />
            </div>
            <span className="mt-2 whitespace-nowrap rounded-full bg-[#0D3829] px-3 py-0.5 text-[11px] font-semibold text-white shadow-md">
              {dropFruit.fruit.name}
            </span>
          </div>
        </div>
      )}

      {/* Docked Bottom Half-Circle Dialer Shell */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center justify-end overflow-visible"
        aria-label="Fruit rotary dialer navigation"
      >
        {/* Drawn-Out Stage */}
        <div className="relative flex w-full max-w-[560px] flex-col items-center px-3 sm:px-0">
          {/* Connector Beam SVG (desktop crisp curve) */}
          <svg
            className="pointer-events-none absolute bottom-0 left-1/2 hidden h-[620px] w-[560px] -translate-x-1/2 sm:block"
            viewBox="0 0 560 620"
            fill="none"
            aria-hidden="true"
          >
            <path
              ref={beamPathRef}
              d=""
              stroke={drawnFruit?.theme.accent ?? '#0D3829'}
              strokeWidth="2"
              strokeDasharray="5 5"
              strokeOpacity="0"
            />
            <circle
              ref={beamDotRef}
              cx="0"
              cy="0"
              r="4.5"
              fill={drawnFruit?.theme.accent ?? '#0D3829'}
              opacity="0"
            />
          </svg>

          {/* Product Preview Carousel Overlay (Whole + Cut View + Live 3D + Stats) */}
          {drawnFruit && previewOpen && (
            <div
              onMouseEnter={() => {
                previewHoveredRef.current = true;
                if (previewCloseTimerRef.current) window.clearTimeout(previewCloseTimerRef.current);
                if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
              }}
              onMouseLeave={() => {
                previewHoveredRef.current = false;
                schedulePreviewClose();
              }}
              className="pointer-events-auto relative z-30 mb-2 flex h-[360px] w-full max-w-[440px] flex-col overflow-hidden rounded-[20px] border bg-[#FBF9F5] shadow-[0_28px_60px_rgba(16,25,32,0.28)] sm:mb-3 sm:h-[390px]"
              style={{ borderColor: drawnFruit.theme.tintBorder }}
            >
              <div className="flex items-center justify-between border-b border-[#E6E0D4] bg-white px-4 py-2.5">
                <div>
                  <div className="font-editorial text-[20px] font-medium leading-tight text-[#101920]">
                    {drawnFruit.name}
                  </div>
                  <div className="text-[11px] text-[#6B7175]">{activeSlide.sub}</div>
                </div>
                <button
                  type="button"
                  onClick={closePreviewNow}
                  aria-label="Close preview"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD6C9] bg-[#FBF9F5] text-[#101920] hover:border-[#0D3829] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div
                className="relative flex-1 overflow-hidden bg-[#F5F2EB]"
                onPointerDown={(e) => {
                  if ((e.target as HTMLElement).closest('button') || activeSlide.key === '3d') return;
                  carouselDragRef.current = { active: true, startX: e.clientX };
                }}
                onPointerUp={(e) => {
                  if (!carouselDragRef.current.active) return;
                  carouselDragRef.current.active = false;
                  const dx = e.clientX - carouselDragRef.current.startX;
                  if (dx < -35) setSlideIdx((s) => mod(s + 1, totalSlides));
                  else if (dx > 35) setSlideIdx((s) => mod(s - 1, totalSlides));
                }}
              >
                {activeSlide.key === 'photo' && (
                  <div className="relative h-full w-full p-3">
                    <FruitThumbnail
                      name={drawnFruit.name}
                      imageUrl={drawnFruit.imageUrl}
                      heroBg={drawnFruit.theme.heroBg}
                      heroBgSecondary={drawnFruit.theme.heroBgSecondary}
                      model3d={drawnFruit.model3d}
                      className="h-full w-full rounded-[14px]"
                    />
                    <span className="absolute bottom-5 left-5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#101920] shadow-xs">
                      {drawnFruit.origin}
                    </span>
                  </div>
                )}

                {activeSlide.key === 'cut' && drawnFruit.cutImageUrl && (
                  <div className="relative h-full w-full p-3">
                    <div
                      className="h-full w-full overflow-hidden rounded-[14px]"
                      style={{ backgroundColor: drawnFruit.theme.heroBg }}
                    >
                      <img
                        src={drawnFruit.cutImageUrl}
                        alt={`${drawnFruit.name} cut open`}
                        draggable={false}
                        className="h-full w-full select-none object-cover object-center"
                      />
                    </div>
                    <span className="absolute bottom-5 left-5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#101920] shadow-xs">
                      Inside view · Sliced fresh
                    </span>
                  </div>
                )}

                {activeSlide.key === '3d' && (
                  <div className="h-full w-full p-3">
                    <Fruit3DViewer
                      config={drawnFruit.model3d}
                      bgColor={drawnFruit.theme.heroBg}
                      bgColorSecondary={drawnFruit.theme.heroBgSecondary}
                      isDarkBg={drawnFruit.theme.isDarkHero}
                      compact
                      className="h-full w-full rounded-[14px]"
                    />
                  </div>
                )}

                {activeSlide.key === 'stats' && (
                  <div className="flex h-full flex-col justify-between bg-white p-5">
                    <div>
                      <div className="font-label text-[9.5px] text-[#5C6266]">
                        TASTE PROFILE · {drawnFruit.season}
                      </div>
                      <div className="mt-3 space-y-2.5">
                        {[
                          { label: 'Sweetness', val: drawnFruit.taste.sweetness },
                          { label: 'Tartness', val: drawnFruit.taste.tartness },
                          { label: 'Juiciness', val: drawnFruit.taste.juiciness },
                        ].map((m) => (
                          <div key={m.label}>
                            <div className="flex justify-between text-[12px] font-medium">
                              <span>{m.label}</span>
                              <span className="text-[#5C6266]">{m.val}%</span>
                            </div>
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#EFEBE2]">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${m.val}%`, backgroundColor: drawnFruit.theme.accent }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { k: 'Calories', v: `${drawnFruit.nutrition.calories} kcal` },
                        { k: 'Vit C', v: drawnFruit.nutrition.vitaminC },
                        { k: 'Water', v: `${drawnFruit.nutrition.waterPct}%` },
                      ].map((s) => (
                        <div key={s.k} className="rounded-[10px] border border-[#EFEBE2] bg-[#FBF9F5] p-2.5 text-center">
                          <div className="text-[10px] text-[#6B7175]">{s.k}</div>
                          <div className="text-[13px] font-semibold text-[#101920]">{s.v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setSlideIdx((s) => mod(s - 1, totalSlides))}
                  aria-label="Previous slide"
                  className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#DDD6C9] bg-white/95 text-[#101920] shadow-sm hover:border-[#0D3829] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((s) => mod(s + 1, totalSlides))}
                  aria-label="Next slide"
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-[#DDD6C9] bg-white/95 text-[#101920] shadow-sm hover:border-[#0D3829] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-[#E6E0D4] bg-white px-4 py-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {previewSlides.map((sl, i) => {
                    const isActive = slideIdx === i;
                    return (
                      <button
                        key={sl.key}
                        type="button"
                        onClick={() => setSlideIdx(i)}
                        style={{
                          backgroundColor: isActive ? '#0D3829' : '#FBF9F5',
                          borderColor: isActive ? '#0D3829' : '#DDD6C9',
                          color: isActive ? '#FFFFFF' : '#22282B',
                        }}
                        className="rounded-full border px-2.5 py-1 text-[11px] font-semibold hover:opacity-90 cursor-pointer"
                      >
                        {sl.label}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-[11.5px] font-semibold text-[#5C6266]">
                  {slideIdx + 1} / {totalSlides}
                </span>
              </div>
            </div>
          )}

          {/* Drawn-Out Present Fruit Card */}
          <article
            onMouseEnter={() => {
              cardHoveredRef.current = true;
              if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
            }}
            onMouseLeave={() => {
              cardHoveredRef.current = false;
              scheduleClose();
            }}
            className={`relative z-20 w-full max-w-[356px] overflow-hidden border bg-white shadow-[0_24px_48px_-14px_rgba(16,25,32,0.28)] transition-all duration-300 ${
              drawnFruit && !previewOpen && !dropFruit
                ? 'pointer-events-auto mb-2 translate-y-0 scale-100 rounded-[18px] opacity-100'
                : 'pointer-events-none mb-0 h-0 translate-y-24 scale-[0.28] rounded-full border-0 opacity-0'
            }`}
            style={{
              borderColor: drawnFruit?.theme.tintBorder ?? '#0D3829',
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {drawnFruit && (
              <>
                <div className="flex gap-3 p-3.5 pb-2.5">
                  <div
                    onMouseEnter={() => openPreview(false)}
                    onMouseLeave={schedulePreviewClose}
                    onClick={(e) => {
                      e.stopPropagation();
                      openPreview(true);
                    }}
                    title="Preview photo, cut view, live 3D & nutrition"
                    className="group relative h-[100px] w-[100px] shrink-0 cursor-pointer overflow-hidden rounded-[12px] border border-[#E6E0D4] transition hover:scale-[1.03] sm:h-[108px] sm:w-[108px]"
                  >
                    <FruitThumbnail
                      name={drawnFruit.name}
                      imageUrl={drawnFruit.imageUrl}
                      heroBg={drawnFruit.theme.heroBg}
                      heroBgSecondary={drawnFruit.theme.heroBgSecondary}
                      model3d={drawnFruit.model3d}
                      className="h-full w-full"
                    />
                    {drawnDeal ? (
                      <span className="absolute left-1.5 top-1.5 rounded-full bg-[#A22933] px-2 py-0.5 text-[9.5px] font-bold text-white">
                        {drawnDeal.discountPct}% OFF
                      </span>
                    ) : drawnFruit.availability === 'Peak Now' ? (
                      <span className="absolute left-1.5 top-1.5 rounded-full bg-[#0D3829] px-2 py-0.5 text-[9px] font-bold text-white">
                        PEAK
                      </span>
                    ) : null}
                    <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-full bg-white/92 px-2 py-0.5 text-[9.5px] font-bold text-[#101920] shadow-xs transition group-hover:bg-[#0D3829] group-hover:text-white">
                      <Images className="h-2.5 w-2.5" />
                      {drawnFruit.cutImageUrl ? 4 : 3}
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="truncate font-label text-[9.5px] font-medium"
                          style={{ color: drawnFruit.theme.labelText }}
                        >
                          {drawnFruit.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const f = drawnFruit;
                            setDrawnIdx(null);
                            onSelectFruit(f);
                          }}
                          className="inline-flex shrink-0 items-center gap-0.5 text-[10.5px] font-semibold text-[#0D3829] hover:underline cursor-pointer"
                        >
                          <Box className="h-3 w-3" />
                          Open
                        </button>
                      </div>
                      <h3 className="mt-0.5 truncate font-editorial text-[23px] font-medium leading-[1.08] text-[#101920]">
                        {drawnFruit.name}
                      </h3>
                      <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-[1.35] text-[#5C6266]">
                        {drawnFruit.description}
                      </p>
                    </div>

                    <div className="flex items-baseline justify-between pt-1.5">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[17px] font-semibold tabular-nums text-[#101920]">
                          {formatINR(drawnUnitPrice * qty)}
                        </span>
                        {drawnMRP && (
                          <span className="text-[11px] text-[#8A9094] line-through tabular-nums">
                            {formatINR(drawnMRP * qty)}
                          </span>
                        )}
                      </div>
                      <span className="text-[10.5px] font-medium text-[#6B7175]">
                        per {qty > 1 ? `${qty} kg` : '1 kg'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 border-t border-[#EFEBE2] bg-[#FBF9F5] px-3.5 py-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#52585C]">
                      Drag ↑ fruit onto screen to open
                    </span>
                    <div className="inline-flex items-center rounded-[8px] border border-[#DDD6C9] bg-white">
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="flex h-7 w-7 items-center justify-center text-[#101920] hover:bg-[#F3EFE7] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-[12.5px] font-semibold tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.min(MAX_QTY_PER_UNIT, q + 1))}
                        className="flex h-7 w-7 items-center justify-center text-[#101920] hover:bg-[#F3EFE7] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onAddToCart(drawnFruit, activeUnit, qty)}
                      className="flex h-9 items-center justify-center gap-1.5 rounded-[10px] border border-[#0D3829] bg-white text-[12.5px] font-semibold text-[#0D3829] transition hover:bg-[#E8F1EC] active:scale-[0.97] cursor-pointer"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {(() => {
                        const existing = cart.find(
                          (i) => i.fruitId === drawnFruit.id && i.unit === activeUnit
                        )?.quantity ?? 0;
                        return existing > 0 ? `Add (${existing} in cart)` : 'Add to Cart';
                      })()}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const f = drawnFruit;
                        const q = qty;
                        setDrawnIdx(null);
                        onOrderNow(f, activeUnit, q);
                      }}
                      className="flex h-9 items-center justify-center gap-1 rounded-[10px] bg-[#0D3829] text-[12.5px] font-semibold text-white transition hover:bg-[#08291E] active:scale-[0.97] cursor-pointer"
                    >
                      <span>Order Now</span>
                      <Zap className="h-3.5 w-3.5 text-[#FFE333]" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </article>
        </div>

        {/* RESPONSIVE CENTERING WRAPPER — fixes mobile off-center dialer permanently! */}
        <div
          className="pointer-events-none relative flex w-full items-end justify-center overflow-hidden"
          style={{ height: 'var(--dial-shell-h, 220px)' }}
        >
          {/* Fixed 560 × 220 coordinate frame always scaled from bottom-center */}
          <div
            ref={dialZoneRef}
            onPointerDown={handleDialPointerDown}
            onPointerMove={handleDialPointerMove}
            onPointerUp={handleDialPointerUp}
            onPointerCancel={handleDialPointerUp}
            className="pointer-events-auto relative h-[220px] w-[560px] shrink-0 origin-bottom cursor-grab select-none touch-none active:cursor-grabbing"
            style={{
              transform: 'scale(var(--dial-scale, 1))',
            }}
          >
            {/* Warm-cream sculpted dial plate */}
            <div
              className="pointer-events-none absolute -bottom-[210px] left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full border-2 border-[#DDD6C9]"
              style={{
                background:
                  'radial-gradient(circle at 50% 38%, #FFFFFF 0%, #FBF9F5 56%, #ECE6DA 100%)',
                boxShadow:
                  'inset 0 0 28px rgba(16,25,32,0.06), 0 -14px 40px rgba(16,25,32,0.14)',
              }}
            >
              <div className="absolute inset-3.5 rounded-full border border-dashed border-[#0D3829]/28" />
            </div>

            {/* Glowing Top-Center Forest-Green Finger-Stop Notch */}
            <div
              className="pointer-events-none absolute left-1/2 top-[10px] z-20 h-4 w-1.5 -translate-x-1/2 rounded-full bg-[#0D3829]"
              style={{ boxShadow: '0 0 12px rgba(13, 56, 41, 0.55)' }}
            />

            {/* Hide / Collapse chip parked safely outside the fruit arc */}
            <button
              type="button"
              onClick={() => {
                setDrawnIdx(null);
                closePreviewNow();
                setCollapsed(true);
              }}
              title="Minimize dialer"
              className="fc-dial-ctrl absolute right-4 top-3 z-30 inline-flex h-8 items-center gap-1 rounded-full border border-[#DDD6C9] bg-white/95 px-3 text-[11px] font-semibold text-[#52585C] shadow-xs transition hover:border-[#0D3829] hover:text-[#0D3829] cursor-pointer"
            >
              <ChevronDown className="h-3.5 w-3.5" />
              Hide
            </button>

            {/* Left / Right Rotary Buttons */}
            <button
              type="button"
              onClick={() => rotateBy(-1)}
              aria-label="Rotate dialer left"
              className="fc-dial-ctrl absolute bottom-3.5 left-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD6C9] bg-white text-[#101920] shadow-sm transition hover:border-[#0D3829] hover:bg-[#0D3829] hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-4.5 w-4.5" />
            </button>

            <button
              type="button"
              onClick={() => rotateBy(1)}
              aria-label="Rotate dialer right"
              className="fc-dial-ctrl absolute bottom-3.5 right-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD6C9] bg-white text-[#101920] shadow-sm transition hover:border-[#0D3829] hover:bg-[#0D3829] hover:text-white cursor-pointer"
            >
              <ChevronRight className="h-4.5 w-4.5" />
            </button>

            {/* Center Cart + Active Fruit Pill */}
            <button
              type="button"
              onClick={onOpenCart}
              className="fc-dial-ctrl absolute bottom-3.5 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#DDD6C9] bg-white px-4 py-1.5 text-[12.5px] font-semibold text-[#101920] shadow-sm transition hover:border-[#0D3829] cursor-pointer whitespace-nowrap"
            >
              <span className="max-w-[100px] truncate text-[#0D3829]">
                {drawnFruit?.name ?? centerFruit.name}
              </span>
              <span className="text-[#C8C0B2]">·</span>
              <span className="tabular-nums text-[#52585C]">
                Cart: <strong className="text-[#0D3829]">{cartCount}</strong>
              </span>
            </button>

            {/* Circular Fruit Nodes Along the Bottom Half-Circle Arc */}
            {fruits.map((fruit, idx) => {
              const isCenter = idx === centerIdx;
              const isDrawn = idx === drawnIdx;
              const hasDeal = Boolean(FRUIT_DEALS[fruit.id]);
              return (
                <button
                  key={fruit.id}
                  ref={(el) => {
                    nodeElsRef.current[idx] = el;
                  }}
                  type="button"
                  draggable={false}
                  aria-label={`Drag ${fruit.name} up onto screen to open, or tap to preview`}
                  onPointerDown={(e) => handleNodePointerDown(e, idx)}
                  onPointerMove={handleNodePointerMove}
                  onPointerUp={handleNodePointerUp}
                  onPointerCancel={handleNodePointerUp}
                  onMouseEnter={() => {
                    if (!nodeDragRef.current.active) openCard(idx);
                  }}
                  onMouseLeave={scheduleClose}
                  onFocus={() => openCard(idx)}
                  onClick={() => {
                    if (suppressClickRef.current) return;
                    const center = mod(Math.round(targetPosRef.current), count);
                    let diff = idx - center;
                    if (diff > count / 2) diff -= count;
                    if (diff < -count / 2) diff += count;
                    targetPosRef.current += diff;
                    openCard(idx);
                  }}
                  style={{
                    borderColor: isDrawn
                      ? '#0D3829'
                      : isCenter
                      ? fruit.theme.accent
                      : '#DDD6C9',
                    boxShadow: isDrawn
                      ? '0 0 0 4px rgba(13,56,41,0.2), 0 12px 26px rgba(16,25,32,0.22)'
                      : '0 4px 14px rgba(16,25,32,0.12)',
                  }}
                  className="fc-dial-node absolute -ml-8 -mt-8 h-16 w-16 touch-none select-none rounded-full border-2 bg-white p-[3px] transition-[border-color,box-shadow] duration-200 will-change-[left,top,transform,opacity] cursor-grab active:cursor-grabbing"
                >
                  <div className="pointer-events-none h-full w-full overflow-hidden rounded-full">
                    <FruitThumbnail
                      name={fruit.name}
                      imageUrl={fruit.imageUrl}
                      heroBg={fruit.theme.heroBg}
                      heroBgSecondary={fruit.theme.heroBgSecondary}
                      model3d={fruit.model3d}
                      className="h-full w-full"
                    />
                  </div>
                  {hasDeal && (
                    <span className="pointer-events-none absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#A22933]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Subtle backdrop gradient fade behind bottom dialer */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-[#FBF9F5] via-[#FBF9F5]/85 to-transparent sm:h-28" />
      </div>
    </>
  );
}
