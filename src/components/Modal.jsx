import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), a[href]';

/** Moves focus in, keeps Tab inside, and restores focus and page scroll on close. */
export function useDialog(ref, onClose) {
  useEffect(() => {
    const before = document.activeElement;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = 'hidden';
    ref.current.focus({ preventScroll: true });
    return () => {
      document.documentElement.style.overflow = overflow;
      before?.focus?.({ preventScroll: true });
    };
  }, [ref]);

  return (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onClose();
    } else if (e.key === 'Tab') {
      e.stopPropagation();
      const nodes = [...ref.current.querySelectorAll(FOCUSABLE)].filter((n) => n.tabIndex >= 0);
      const edge = e.shiftKey ? nodes[0] : nodes.at(-1);
      if (document.activeElement === edge || document.activeElement === ref.current) {
        e.preventDefault();
        (e.shiftKey ? nodes.at(-1) : nodes[0])?.focus();
      }
    }
  };
}

export default function Modal({ title, subtitle, width, onClose, onSubmit, children }) {
  const ref = useRef(null);
  const titleId = useId();
  const onKeyDown = useDialog(ref, onClose);

  return createPortal(
    <div className="scrim scrim--modal" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        ref={ref}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ width: `${width / 10}rem` }}
        onKeyDown={onKeyDown}
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onSubmit();
        }}
      >
        <div className="modal__head">
          <div className="modal__titles">
            <h2 id={titleId} className="modal__title">{title}</h2>
            <p className="modal__subtitle">{subtitle}</p>
          </div>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><Icon name="x" /></button>
        </div>
        {children}
      </form>
    </div>,
    document.body,
  );
}
