import { Fragment, useCallback, useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import Menu from '../components/Menu.jsx';
import { ExportContactsModal } from '../components/modals.jsx';
import { fmtMonth, monthOf } from '../lib/dates.js';
import { fmtMoney } from '../lib/money.js';
import { useStore } from '../state/store.jsx';
import { PageHeader } from './AppLayout.jsx';

const COLUMNS = ['Company', 'Contacts', 'Email or phone', 'Bids sent', 'Bid total', 'Awarded', 'Awarded total'];
const ALL = 'All months';
const money = (n) => (n ? fmtMoney(n) : '—');
const sum = (list, key) => list.reduce((total, j) => total + (j[key] ?? 0), 0);

/** Figures for one month, counted from the bids due in it. */
function forMonth(company, jobs, month) {
  const mine = jobs.filter((j) => monthOf(j.due) === month && j.gcs.some((g) => g.company === company.name));
  const sent = mine.filter((j) => j.status === 'Delivered');
  const won = sent.filter((j) => j.outcome === 'Awarded');
  return { ...company, invited: mine.length, bidsSent: sent.length, bidTotal: sum(sent, 'amount'), awarded: won.length, awardedTotal: sum(won, 'awardedAmount') };
}

function MonthFilter({ value, months, onChange }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const label = (m) => (m === ALL ? ALL : fmtMonth(m));
  return (
    <span ref={ref}>
      <Button icon="calendar-dots-button" iconEnd="caret-down-button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {label(value)}
      </Button>
      {open && (
        <Menu
          anchor={ref.current}
          placement="bottom-end"
          width={220}
          onClose={close}
          entries={[ALL, ...months].map((m) => ({ label: label(m), checked: m === value, onSelect: () => { close(); onChange(m); } }))}
        />
      )}
    </span>
  );
}

export default function CustomersScreen() {
  const { companies, jobs } = useStore();
  const [month, setMonth] = useState(ALL);
  const [openRow, setOpenRow] = useState('Keystone Builders');
  const [exporting, setExporting] = useState(false);

  const months = [...new Set(jobs.map((j) => monthOf(j.due)))].sort().reverse();
  const rows = month === ALL ? companies : companies.map((c) => forMonth(c, jobs, month)).filter((c) => c.invited);

  return (
    <main className="page customers">
      <PageHeader title="Customers" text="General contractors, built from posted invitations. Counts start at go-live.">
        <div className="page-head__actions page-head__actions--wide">
          <div className="month-filter"><p>Month</p><MonthFilter value={month} months={months} onChange={setMonth} /></div>
          <Button icon="download-simple" onClick={() => setExporting(true)}>Export contacts</Button>
        </div>
      </PageHeader>

      <div className="card table" role="table">
        <div className="table__row table__head" role="row">{COLUMNS.map((c) => <p key={c} role="columnheader">{c}</p>)}</div>
        {rows.map((c) => {
          const [main, ...more] = c.contacts;
          const open = openRow === c.name && more.length > 0;
          const toggle = () => setOpenRow(open ? null : c.name);
          return (
            <Fragment key={c.name}>
              <div
                className={`table__row ${open ? 'is-open' : ''} ${more.length ? 'is-expandable' : ''}`}
                role="row"
                {...(more.length > 0 && {
                  tabIndex: 0,
                  'aria-expanded': open,
                  onClick: toggle,
                  onKeyDown: (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), toggle()),
                })}
              >
                <p role="cell"><b>{c.name}</b></p>
                <p role="cell">{main.name}{more.length > 0 && !open && <span className="table__more">+{more.length}</span>}</p>
                <p role="cell" className="is-muted">{main.shown}</p>
                <p role="cell" data-label={COLUMNS[3]}>{c.bidsSent}</p>
                <p role="cell" data-label={COLUMNS[4]}>{money(c.bidTotal)}</p>
                <p role="cell" data-label={COLUMNS[5]}>{c.awarded}</p>
                <p role="cell" data-label={COLUMNS[6]}>{money(c.awardedTotal)}</p>
              </div>
              {open && more.map((p) => (
                <div key={p.name} className="table__row table__contact" role="row">
                  <p role="cell" />
                  <p role="cell">{p.name}</p>
                  <p role="cell" className="is-muted">{p.shown}</p>
                </div>
              ))}
            </Fragment>
          );
        })}
      </div>
      {exporting && <ExportContactsModal onClose={() => setExporting(false)} />}
    </main>
  );
}
