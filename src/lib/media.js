import { useSyncExternalStore } from 'react';

// Keep in step with the two breakpoints in styles/responsive.css.
export const COMPACT = '(width < 1080px)'; // the desktop frame no longer fits: tablets and phones
export const PHONE = '(width < 768px)';

export const matches = (query) => window.matchMedia(query).matches;

export function useMedia(query) {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', notify);
      return () => list.removeEventListener('change', notify);
    },
    () => matches(query),
  );
}
