import { useCallback, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import { EstimatorDot } from '../components/Icon.jsx';
import { InvitationBar, SiteVisitBar } from '../components/InvitationBar.jsx';
import Menu from '../components/Menu.jsx';
import { AddInvitationModal, DeclineModal } from '../components/modals.jsx';
import { TODAY, addMonths, barDay, fmtDay, fmtMonth, monthOf, monthWeeks } from '../lib/dates.js';
import { estimatorOptions } from '../lib/options.jsx';
import { useStore } from '../state/store.jsx';
import { PageHeader } from './AppLayout.jsx';
import BidPanel from './BidPanel.jsx';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function JumpTo({ month, onPick }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const current = monthOf(TODAY);
  return (
    <span ref={ref}>
      <Button icon="calendar-dots-button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>Jump To</Button>
      {open && (
        <Menu
          anchor={ref.current}
          width={220}
          onClose={close}
          entries={Array.from({ length: 12 }, (_, i) => addMonths(current, i - 3)).map((m) => ({
            label: fmtMonth(m),
            checked: m === month,
            onSelect: () => { close(); onPick(m); },
          }))}
        />
      )}
    </span>
  );
}

function BarMenu({ job, anchor, onClose, onDecline }) {
  const { dispatch } = useStore();
  const navigate = useNavigate();
  const [estimatorAnchor, setEstimatorAnchor] = useState(null);
  const closeEstimators = useCallback(() => setEstimatorAnchor(null), []);

  const update = (patch, what) => {
    onClose();
    dispatch({ type: 'updateJob', bidNo: job.bidNo, patch, what });
  };
  const status = (value, what) => ({
    label: value,
    lead: <span className={`swatch segment--${value.toLowerCase().replace(' ', '-')}`} />,
    checked: job.status === value,
    onSelect: () => (job.status === value ? onClose() : update({ status: value }, what)),
  });

  return (
    <Menu
      anchor={anchor}
      width={300}
      highlightFirst
      onClose={onClose}
      header={(
        <>
          <div className="menu__title"><b>{job.name}</b><span>{job.rack} · {job.bidNo}</span></div>
          <div className="menu__divider" />
        </>
      )}
      entries={[
        {
          label: 'Assign estimator',
          lead: <EstimatorDot estimator={job.estimator} />,
          meta: job.estimator,
          caret: true,
          onSelect: (item) => setEstimatorAnchor((a) => (a ? null : item)),
        },
        {
          label: 'Plans printed',
          icon: 'printer',
          checked: job.printed,
          onSelect: () => update({ printed: !job.printed }, job.printed ? 'marked plans not printed' : 'marked plans printed'),
        },
        { divider: true },
        { heading: 'Bid', tight: true },
        status('Not prepared', 'marked it Not prepared'),
        status('Delivered', 'marked it Delivered'),
        { ...status('Declined'), onSelect: () => { onClose(); if (job.status !== 'Declined') onDecline(); } },
        { divider: true },
        { label: 'Open bid details', icon: 'arrow-right-menu', onSelect: () => navigate(`/calendar/${job.bidNo}`) },
      ]}
    >
      {estimatorAnchor && (
        <Menu
          anchor={estimatorAnchor}
          placement="right-start"
          gap={12}
          width={220}
          onClose={closeEstimators}
          entries={estimatorOptions(job.estimator).map(({ value, lead }) => ({
            label: value,
            lead,
            checked: value === job.estimator,
            onSelect: () => update({ estimator: value }, value === 'Unassigned' ? 'removed the estimator' : `assigned ${value}`),
          }))}
        />
      )}
    </Menu>
  );
}

function Day({ iso, month, jobs, visits, onDay, onBar, onVisit }) {
  const label = Number(iso.slice(8));
  const stop = (fn) => (e) => {
    e.stopPropagation();
    fn(e);
  };
  return (
    <div className={`day ${monthOf(iso) === month ? '' : 'day--outside'}`} onClick={(e) => onDay(iso, e)}>
      <button type="button" className={`day__number ${iso === TODAY ? 'is-today' : ''}`} aria-label={`${fmtDay(iso)}, add invitation`} onClick={stop((e) => onDay(iso, e))}>
        {iso === TODAY ? <span>{label}</span> : label}
      </button>
      {jobs.map((job) => <InvitationBar key={job.bidNo} job={job} onClick={stop((e) => onBar(job, e))} />)}
      {visits.map((job) => <SiteVisitBar key={job.bidNo} job={job} onClick={stop(() => onVisit(job))} />)}
    </div>
  );
}

/** Pointer clicks anchor the menu at the cursor; keyboard clicks (0,0) anchor it to the element. */
const anchorFor = (e) => (e.detail === 0 ? e.currentTarget : { x: e.clientX, y: e.clientY });

/** Keeps the month on screen if it already shows the job's bar, otherwise goes to the bar's month. */
const monthShowing = (job, month) => {
  const day = barDay(job.due);
  return monthWeeks(month).flat().includes(day) ? month : monthOf(day);
};

export default function CalendarScreen() {
  const { jobs, dispatch } = useStore();
  const { bidNo } = useParams();
  const navigate = useNavigate();
  const selected = jobs.find((j) => j.bidNo === bidNo);

  const [month, setMonth] = useState(selected ? monthShowing(selected, monthOf(TODAY)) : monthOf(TODAY));
  const [menu, setMenu] = useState(null); // { kind: 'day' | 'bar', anchor, iso | bidNo }
  const [modal, setModal] = useState(null); // { kind: 'add' | 'decline', day | bidNo }
  const closeMenu = useCallback(() => setMenu(null), []);
  const closeModal = useCallback(() => setModal(null), []);

  // Opening a bid from search or the inbox brings its month into view behind the panel.
  const [shownBid, setShownBid] = useState(bidNo);
  if (bidNo !== shownBid) {
    setShownBid(bidNo);
    setMenu(null);
    if (selected) setMonth(monthShowing(selected, month));
  }

  const menuJob = menu?.kind === 'bar' && jobs.find((j) => j.bidNo === menu.bidNo);
  const declineJob = modal?.kind === 'decline' && jobs.find((j) => j.bidNo === modal.bidNo);

  return (
    <main className="page calendar">
      <PageHeader title={fmtMonth(month)} text="Each bar sits 2 business days before its bid is due.">
        <div className="page-head__actions">
          <Button icon="arrow-left" className="btn--icon" aria-label="Previous month" onClick={() => setMonth(addMonths(month, -1))} />
          <Button icon="arrow-right" className="btn--icon" aria-label="Next month" onClick={() => setMonth(addMonths(month, 1))} />
          <JumpTo month={month} onPick={setMonth} />
          <Button onClick={() => setMonth(monthOf(TODAY))}>Today</Button>
          <Button variant="primary" icon="plus" onClick={() => setModal({ kind: 'add' })}>Add invitation</Button>
        </div>
      </PageHeader>

      <div className="month">
        <div className="month__row month__weekdays">{WEEKDAYS.map((d) => <p key={d}>{d}</p>)}</div>
        {monthWeeks(month).map((week) => (
          <div key={week[0]} className="month__row month__week">
            {week.map((iso) => (
              <Day
                key={iso}
                iso={iso}
                month={month}
                jobs={jobs.filter((j) => barDay(j.due) === iso)}
                visits={jobs.filter((j) => j.siteVisit === iso)}
                onDay={(day, e) => setMenu({ kind: 'day', iso: day, anchor: anchorFor(e) })}
                onBar={(job, e) => setMenu({ kind: 'bar', bidNo: job.bidNo, anchor: anchorFor(e) })}
                onVisit={(job) => navigate(`/calendar/${job.bidNo}`)}
              />
            ))}
          </div>
        ))}
      </div>

      {menu?.kind === 'day' && (
        <Menu
          key={menu.iso}
          anchor={menu.anchor}
          width={240}
          highlightFirst
          onClose={closeMenu}
          entries={[
            { heading: fmtDay(menu.iso) },
            { label: 'Add invitation here', icon: 'plus-menu', onSelect: () => { closeMenu(); setModal({ kind: 'add', day: menu.iso }); } },
          ]}
        />
      )}
      {menuJob && (
        <BarMenu
          key={menuJob.bidNo}
          job={menuJob}
          anchor={menu.anchor}
          onClose={closeMenu}
          onDecline={() => setModal({ kind: 'decline', bidNo: menuJob.bidNo })}
        />
      )}

      {selected && (
        <BidPanel
          key={selected.bidNo}
          job={selected}
          onClose={() => navigate('/calendar')}
          onDecline={() => setModal({ kind: 'decline', bidNo: selected.bidNo })}
          dispatch={dispatch}
        />
      )}

      {modal?.kind === 'add' && <AddInvitationModal day={modal.day} onClose={closeModal} onAdded={(due) => setMonth(monthOf(barDay(due)))} />}
      {declineJob && <DeclineModal job={declineJob} onClose={closeModal} />}
    </main>
  );
}
