export const fmtMoney = (n) => `$${n.toLocaleString('en-US')}`;

/** "$224,500" -> 224500, blank or invalid -> null */
export function parseMoney(text) {
  const n = Number(text.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
}
