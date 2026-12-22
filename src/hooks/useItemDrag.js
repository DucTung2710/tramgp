import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

export const DROP_PADDING = 16;

export function findDropBin(rects, x, y) {
  let nearest = null;
  let distance = Infinity;
  for (const [category, rect] of Object.entries(rects)) {
    if (x < rect.left - DROP_PADDING || x > rect.right + DROP_PADDING ||
        y < rect.top - DROP_PADDING || y > rect.bottom + DROP_PADDING) continue;
    const nextDistance = Math.hypot(x - (rect.left + rect.right) / 2, y - (rect.top + rect.bottom) / 2);
    if (nextDistance < distance) {
      nearest = category;
      distance = nextDistance;
    }
  }
  return nearest;
}

export function useItemDrag(itemId, onSort) {
  const binRefs = useRef({});
  const active = useRef(null);
  const frame = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredBin, setHoveredBin] = useState(null);

  const cancelDrag = useCallback(() => {
    const drag = active.current;
    active.current = null;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    if (drag) {
      drag.element.style.transform = '';
      if (drag.element.hasPointerCapture(drag.pointerId)) {
        drag.element.releasePointerCapture(drag.pointerId);
      }
    }
    setIsDragging(false);
    setHoveredBin(null);
  }, []);

  useLayoutEffect(() => cancelDrag, [itemId, cancelDrag]);

  useEffect(() => {
    const onVisibility = () => { if (document.hidden) cancelDrag(); };
    window.addEventListener('blur', cancelDrag);
    window.addEventListener('resize', cancelDrag);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', cancelDrag);
      window.removeEventListener('resize', cancelDrag);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [cancelDrag]);

  const hitTest = (drag, x, y) => findDropBin(
    drag.rects, drag.centerX + x - drag.x, drag.centerY + y - drag.y,
  );

  const onPointerDown = (event) => {
    if (active.current || !event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    const element = event.currentTarget;
    element.setPointerCapture(event.pointerId);
    const rect = element.getBoundingClientRect();
    active.current = {
      element, pointerId: event.pointerId, x: event.clientX, y: event.clientY,
      clientX: event.clientX, clientY: event.clientY,
      centerX: (rect.left + rect.right) / 2, centerY: (rect.top + rect.bottom) / 2,
      // Keep hitboxes stable while the highlighted bin animates.
      rects: Object.fromEntries(Object.entries(binRefs.current)
        .filter(([, bin]) => bin).map(([category, bin]) => [category, bin.getBoundingClientRect()])),
    };
    setIsDragging(true);
    setHoveredBin(hitTest(active.current, event.clientX, event.clientY));
  };

  const onPointerMove = (event) => {
    const drag = active.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    drag.clientX = event.clientX;
    drag.clientY = event.clientY;
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      drag.element.style.transform = `translate3d(${drag.clientX - drag.x}px, ${drag.clientY - drag.y}px, 0)`;
      setHoveredBin(hitTest(drag, drag.clientX, drag.clientY));
    });
  };

  const onPointerUp = (event) => {
    const drag = active.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const bin = hitTest(drag, event.clientX, event.clientY);
    cancelDrag();
    if (bin) onSort(bin);
  };

  const onPointerCancel = (event) => {
    if (event.pointerId === active.current?.pointerId) cancelDrag();
  };

  return {
    binRefs, isDragging, hoveredBin,
    selectBin: (category, event) => {
      if (!active.current && event.isPrimary !== false) onSort(category);
    },
    pointerHandlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onLostPointerCapture: onPointerCancel },
  };
}
