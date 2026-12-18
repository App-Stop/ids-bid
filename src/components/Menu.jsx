import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import Popover from './Popover.jsx';

/**
 * The menu card behind every dropdown in the design.
 * entries: { divider } | { heading } | { label, icon?, lead?, meta?, checked?, caret?, custom?, onSelect(itemElement) }
 * highlightFirst mirrors the Figma menus whose first item is pre-highlighted.
 * inputRef: when a text input drives the menu, focus stays in that input.
 */
export default function Menu({ entries, header, highlightFirst = false, inputRef, onClose, children, ...popover }) {
  const items = entries.filter((e) => e.label);
  const [active, setActive] = useState(highlightFirst ? 0 : -1);
  const listRef = useRef(null);
  const itemEls = () => listRef.current?.querySelectorAll('[role=menuitem]') ?? [];

  useEffect(() => {
    if (inputRef) return undefined;
    const before = document.activeElement;
    listRef.current?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, [inputRef]);

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((a) => (a < 0 && step < 0 ? items.length - 1 : (a + step + items.length) % items.length));
    } else if (e.key === 'Enter' && items[active]) {
      items[active].onSelect(itemEls()[active]);
    } else if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'Tab' && !inputRef) {
      onClose();
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };

  // Keep the latest handler so an external input can drive the menu without re-subscribing.
  const handler = useRef(onKeyDown);
  useEffect(() => { handler.current = onKeyDown; });
  useEffect(() => {
    const input = inputRef?.current;
    if (!input) return undefined;
    const listen = (e) => handler.current(e);
    input.addEventListener('keydown', listen);
    return () => input.removeEventListener('keydown', listen);
  }, [inputRef]);

  const move = (index) => {
    if (index !== active) setActive(index);
  };
  useEffect(() => {
    if (active >= 0) itemEls()[active]?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  let count = -1;
  return (
    <Popover onClose={onClose} {...popover}>
      <div ref={listRef} className={`menu ${inputRef ? 'menu--typing' : ''}`} role="menu" tabIndex={-1} onKeyDown={inputRef ? undefined : onKeyDown}>
        {header}
        {entries.map((entry, key) => {
          if (entry.divider) return <div key={key} className="menu__divider" />;
          if (entry.heading) return <p key={key} className={`menu__heading ${entry.tight ? 'menu__heading--tight' : ''}`}>{entry.heading}</p>;
          count += 1;
          const index = count;
          return (
            <button
              key={key}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className={`menu__item ${entry.custom ? 'menu__item--result' : ''} ${index === active ? 'is-active' : ''}`}
              onMouseMove={() => move(index)}
              onClick={(e) => entry.onSelect(e.currentTarget)}
            >
              {entry.custom ?? (
                <>
                  {entry.lead}
                  {entry.icon && <Icon name={entry.icon} size={18} />}
                  <span className="menu__label">{entry.label}</span>
                  {entry.meta && <span className="menu__meta">{entry.meta}</span>}
                  {entry.checked && <Icon name="check" size={18} />}
                  {entry.caret && <Icon name="caret-right" size={16} />}
                </>
              )}
            </button>
          );
        })}
      </div>
      {children}
    </Popover>
  );
}
