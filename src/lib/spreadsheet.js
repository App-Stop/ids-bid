import { fmtFull } from './dates.js';

// A leading = + - @ would run as a formula in Excel, so it is defused with an apostrophe.
const cell = (v) => {
  const text = String(v ?? '');
  const safe = typeof v === 'string' && /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** Downloads the bid as a CSV that Excel opens directly. */
export function downloadBidSheet(job) {
  const rows = [
    ['Job', job.name],
    ['Rack', job.rack],
    ['Bid #', job.bidNo],
    ['Estimator', job.estimator],
    ['Bid status', job.status],
    ['Bid due date', fmtFull(job.due)],
    ['Site visit date', job.siteVisit ? fmtFull(job.siteVisit) : ''],
    ['Bid amount', job.amount],
    [],
    ['General contractor', 'Contact', 'Email or phone', 'Drawings'],
    ...job.gcs.map((g) => [g.company, g.contact, g.reach, g.link]),
  ];
  const csv = `\uFEFF${rows.map((r) => r.map(cell).join(',')).join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${job.bidNo} ${job.name.replace(/[\\/:*?"<>|]/g, '-')}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
