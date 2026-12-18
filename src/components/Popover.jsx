import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const toPx = (designPx) => (designPx / 10) * parseFloat(getComputedStyle(document.documentElement).fontSize);

/**
 * Floating layer, kept inside the viewport.
 * anchor: an element or a {x, y} point. placement: bottom-start | bottom-end | right-start.
 */
export default function Popover({ anchor, placement = 'bottom-start', gap = 6, width, matchWidth, onClose, children }) {
  const ref = useRef(null);
  const inside = useRef(false);
  const [pos, setPos] = useState(null);

  useLayoutEffect(() => {
    const place = () => {
      const el = ref.current;
      if (!el) return;
      const r = anchor instanceof Element
        ? anchor.getBoundingClientRect()
        : { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y, width: 0 };
      const g = toPx(gap);
      const margin = toPx(8);
      const w = matchWidth ? r.width : el.offsetWidth;
      const h = el.offsetHeight;
      let left = r.left;
      let top = r.bottom + g;
      if (placement === 'bottom-end') left = r.right - w;
      if (placement === 'right-start') {
        left = r.right + g;
        top = r.top;
        if (left + w > window.innerWidth - margin) left = r.left - w - g;
        // Phones have no room on either side: drop below the item instead of covering it.
        if (left < margin) {
          left = r.right - w;
          top = r.bottom;
        }
      } else if (top + h > window.innerHeight - margin && r.top - g - h > margin) {
        top = r.top - g - h;
      }
      setPos({
        left: Math.max(margin, Math.min(left, window.innerWidth - w - margin)),
        top: Math.max(margin, Math.min(top, window.innerHeight - h - margin)),
        ...(matchWidth && { width: r.width }),
      });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(ref.current);
    window.addEventListener('resize', place);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', place);
    };
  }, [anchor, placement, gap, matchWidth]);

  // React events bubble through portals, so a nested popover counts as "inside" its parent.
  useEffect(() => {
    const onDown = (e) => {
      const hit = inside.current || (anchor instanceof Element && anchor.contains(e.target));
      inside.current = false;
      if (!hit) onClose();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [anchor, onClose]);

  return createPortal(
    <div
      ref={ref}
      className="popover"
      style={{ width: width && `${width / 10}rem`, ...(pos ?? { left: 0, top: 0, opacity: 0 }) }}
      onPointerDown={() => { inside.current = true; }}
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>,
    document.body,
  );
}
