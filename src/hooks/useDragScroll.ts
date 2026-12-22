import { useRef, useCallback } from 'react';

/**
 * Enables buttery mouse & pointer drag-to-scroll on horizontal scroll containers
 * while preventing accidental clicks on nested cards/buttons right after dragging.
 */
export function useDragScroll<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const state = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const onPointerDown = useCallback((e: React.PointerEvent<T>) => {
    // Only drag with primary button (mouse) or touch handled natively by browser
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const el = ref.current;
    if (!el) return;
    state.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<T>) => {
    if (!state.current.isDown) return;
    const el = ref.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = (x - state.current.startX) * 1.35;
    if (Math.abs(walk) > 6) {
      state.current.moved = true;
      el.style.cursor = 'grabbing';
      el.style.userSelect = 'none';
    }
    el.scrollLeft = state.current.scrollLeft - walk;
  }, []);

  const stop = useCallback(() => {
    if (!state.current.isDown) return;
    state.current.isDown = false;
    const el = ref.current;
    if (el) {
      el.style.cursor = 'grab';
      el.style.userSelect = '';
    }
    // Reset moved flag right after click capture phase fires
    window.setTimeout(() => {
      state.current.moved = false;
    }, 60);
  }, []);

  const onClickCapture = useCallback((e: React.MouseEvent<T>) => {
    if (state.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, []);

  return {
    ref,
    onPointerDown,
    onPointerMove,
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClickCapture,
  };
}
