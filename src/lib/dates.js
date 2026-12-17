// Dates are handled as local-time ISO strings (YYYY-MM-DD).

// The design is a snapshot of Dec 2, 2026. Swap for toISO(new Date()) when real data is connected.
export const TODAY = '2026-12-02';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const pad = (n) => String(n).padStart(2, '0');

export const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const toISO = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const monthOf = (iso) => iso.slice(0, 7);

export function addDays(iso, n) {
  const d = parse(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
}

export function addMonths(month, n) {
  const [y, m] = month.split('-').map(Number);
  return monthOf(toISO(new Date(y, m - 1 + n, 1)));
}

export function addBusinessDays(iso, n) {
  const step = Math.sign(n);
  let left = Math.abs(n);
  let cur = iso;
  while (left > 0) {
    cur = addDays(cur, step);
    const day = parse(cur).getDay();
    if (day !== 0 && day !== 6) left -= 1;
  }
  return cur;
}

// Each bar sits 2 business days before its bid is due.
export const barDay = (due) => addBusinessDays(due, -2);
export const dueForBarDay = (day) => addBusinessDays(day, 2);

/** Mon–Sun weeks covering the month. */
export function monthWeeks(month) {
  const first = `${month}-01`;
  let cur = addDays(first, -((parse(first).getDay() + 6) % 7));
  const weeks = [];
  do {
    const start = cur;
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(start, i)));
    cur = addDays(cur, 7);
  } while (monthOf(cur) === month);
  return weeks;
}

export const fmtMonth = (month) => {
  const [y, m] = month.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
};
/** 12/18 */
export const fmtShort = (iso) => `${iso.slice(5, 7)}/${iso.slice(8, 10)}`;
/** Fri, 12/18/2026 */
export const fmtFull = (iso) => `${WEEKDAYS[parse(iso).getDay()]}, ${fmtShort(iso)}/${iso.slice(0, 4)}`;
/** Wed, Dec 16 */
export const fmtDay = (iso) => {
  const d = parse(iso);
  return `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
};
/** 12/02, 10:15 AM */
export const stampNow = () =>
  `${fmtShort(TODAY)}, ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
