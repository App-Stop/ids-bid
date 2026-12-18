import { Fragment, useCallback, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button.jsx';
import { DateField, SelectField, TextField } from '../components/Field.jsx';
import GcList from '../components/GcList.jsx';
import Icon from '../components/Icon.jsx';
import Menu from '../components/Menu.jsx';
import { AddGcModal } from '../components/modals.jsx';
import { barDay, fmtDay } from '../lib/dates.js';
import { PHONE, useMedia } from '../lib/media.js';
import { useStore } from '../state/store.jsx';
import { PageHeader } from './AppLayout.jsx';

const SORTS = {
  'Newest first': (a, b) => b.at.localeCompare(a.at),
  'Oldest first': (a, b) => a.at.localeCompare(b.at),
  'Company A–Z': (a, b) => a.from.localeCompare(b.from),
};

function Tag({ tone, icon, children }) {
  return <span className={`tag tag--${tone}`}><Icon name={icon} size={14} />{children}</span>;
}

function Item({ item, selected, onClick }) {
  const tag = item.type === 'siteVisit'
    ? <Tag tone="visit" icon="calendar-dots-tag">Site visit · {fmtDay(item.siteVisit)}</Tag>
    : item.dateFlag
      ? <Tag tone="warning" icon="warning-tag">Check this date</Tag>
      : item.received && <Tag tone="neutral" icon="git-merge-tag">{item.received}</Tag>;
  return (
    <button type="button" className={`inbox-item ${selected ? 'is-selected' : ''} ${item.unread ? 'is-unread' : ''}`} aria-current={selected} onClick={onClick}>
      <span className="inbox-item__avatar">{item.initials}</span>
      <span className="inbox-item__text">
        <span className="inbox-item__title">{item.title}</span>
        <span className="inbox-item__from">{item.from} · {item.time}</span>
        {item.receivedPlain && <span className="inbox-item__received"><Icon name="git-merge" size={16} />{item.received}</span>}
        {tag && <span className="inbox-item__tags">{tag}</span>}
      </span>
    </button>
  );
}

function List({ items, selectedId, onSelect }) {
  const groups = ['Today', 'Earlier'].map((g) => [g, items.filter((i) => i.group === g)]).filter(([, list]) => list.length);
  const ordered = groups.flatMap(([, list]) => list);
  return (
    <div className="inbox-list">
      {groups.map(([group, list]) => (
        <Fragment key={group}>
          <p className="inbox-list__group">{group}</p>
          {list.map((item) => {
            const next = ordered[ordered.indexOf(item) + 1];
            // The design drops the divider on both sides of the selected item.
            const divider = next && item.id !== selectedId && next.id !== selectedId;
            return (
              <Fragment key={item.id}>
                <Item item={item} selected={item.id === selectedId} onClick={() => onSelect(item.id)} />
                {divider && <div className="inbox-list__divider" />}
              </Fragment>
            );
          })}
        </Fragment>
      ))}
    </div>
  );
}

function ListHead({ total, unread, filter, onFilter, sort, onSort }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const tab = (name, count) => (
    <button type="button" className={`inbox-tab ${filter === name ? 'is-active' : ''}`} aria-pressed={filter === name} onClick={() => onFilter(name)}>
      {name}<span>{count}</span>
    </button>
  );
  return (
    <div className="inbox__list-head">
      <div className="inbox__tabs">
        {tab('All', total)}
        <span className="inbox__tabs-line" />
        {tab('Unread', unread)}
      </div>
      <span ref={ref}>
        <Button iconEnd="caret-down-button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>Sort</Button>
      </span>
      {open && (
        <Menu
          anchor={ref.current}
          placement="bottom-end"
          width={220}
          onClose={close}
          entries={Object.keys(SORTS).map((label) => ({
            label,
            checked: sort === label,
            onSelect: () => { close(); onSort(sort === label ? null : label); },
          }))}
        />
      )}
    </div>
  );
}

function LandsOn({ strong, children }) {
  return <div className="lands-on"><Icon name="calendar-dots-active" /><b>{strong}</b><span>{children}</span></div>;
}

function Invitation({ item, onDone }) {
  const { dispatch } = useStore();
  const navigate = useNavigate();
  const [addingGc, setAddingGc] = useState(false);
  const patch = (p) => dispatch({ type: 'updateInboxItem', id: item.id, patch: p });
  const name = item.jobName ?? item.title;
  const companies = item.gcs.map((g) => g.company).join(', ');

  const post = () => {
    dispatch({ type: 'addJob', inboxId: item.id, job: { name: name.trim() || item.title, due: item.due, estimator: 'Unassigned', gcs: item.gcs } });
    navigate('/calendar');
  };
  const due = <DateField label="Bid due date" value={item.due} onChange={(v) => patch({ due: v })} />;

  return (
    <>
      <div className="detail__title">
        <h2>{item.title}</h2>
        {item.received
          ? <p><Icon name="git-merge" size={16} />{item.received}: {companies}</p>
          : <p>From {item.gcs[0].contact}, {item.from} · {item.time}</p>}
      </div>
      <div className="detail__fields">
        <TextField label="Job name" value={name} onChange={(e) => patch({ jobName: e.target.value })} />
        {item.dateFlag ? (
          <div className="flagged">
            {due}
            <p className="flagged__note"><Icon name="warning-fill" /><b>Check this date</b><span>{item.dateFlag}</span></p>
          </div>
        ) : due}
      </div>
      <GcList title={`General contractors (${item.gcs.length})`} gcs={item.gcs} showUrls onAdd={() => setAddingGc(true)} />
      <LandsOn strong={`Lands on ${fmtDay(barDay(item.due))}`}>2 business days before the due date</LandsOn>
      <div className="detail__actions">
        <Button variant="primary" icon="calendar-dots-primary" onClick={post}>Post to calendar</Button>
        <Button onClick={onDone}>Dismiss</Button>
        <div className="spacer" />
        <p>Rack and bid # are assigned when posted.</p>
      </div>
      {addingGc && <AddGcModal jobName={name} onClose={() => setAddingGc(false)} onAdd={(gc) => patch({ gcs: [...item.gcs, gc] })} />}
    </>
  );
}

function SiteVisit({ item, onDone }) {
  const { jobs, dispatch } = useStore();
  const navigate = useNavigate();
  const patch = (p) => dispatch({ type: 'updateInboxItem', id: item.id, patch: p });
  const title = (j) => `${j.name} · ${j.rack} · ${j.bidNo}`;
  const job = jobs.find((j) => j.bidNo === item.matchedBid);

  const attach = () => {
    dispatch({ type: 'updateJob', bidNo: job.bidNo, patch: { siteVisit: item.siteVisit }, what: 'set the site visit date' });
    onDone();
    navigate('/calendar');
  };

  return (
    <>
      <div className="detail__title">
        <h2>{item.title}</h2>
        <p>From {item.sender}, {item.from} · {item.time}</p>
      </div>
      <div className="detail__fields">
        <SelectField
          label="Matched job"
          value={job.bidNo}
          display={title(job)}
          options={jobs.map((j) => ({ value: j.bidNo, label: title(j) }))}
          onChange={(matchedBid) => patch({ matchedBid })}
        />
        <DateField label="Site visit date" value={item.siteVisit} onChange={(siteVisit) => patch({ siteVisit })} />
      </div>
      <div className="excerpt"><p>From the email</p><p>{item.excerpt}</p></div>
      <LandsOn strong={`Adds a yellow site visit bar on ${fmtDay(item.siteVisit)}`}>and fills Site visit date in the bid panel</LandsOn>
      <div className="detail__actions">
        <Button variant="primary" icon="calendar-dots-primary" onClick={attach}>Attach to {job.name}</Button>
        <Button onClick={onDone}>Dismiss</Button>
        <div className="spacer" />
        <p>Wrong job? Pick another under Matched job.</p>
      </div>
    </>
  );
}

export default function InboxScreen() {
  const { inbox, dispatch } = useStore();
  const { itemId } = useParams();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [sort, setSort] = useState(null);

  const unread = inbox.filter((i) => i.unread);
  let items = filter === 'All' ? inbox : unread;
  if (sort) items = [...items].sort(SORTS[sort]);
  const selected = items.find((i) => i.id === itemId) ?? items[0];
  // Phones show one pane at a time: the list, then the item named in the URL.
  const phone = useMedia(PHONE);
  const opened = items.some((i) => i.id === itemId);
  const Detail = selected?.type === 'siteVisit' ? SiteVisit : Invitation;

  const remove = () => {
    dispatch({ type: 'removeInboxItem', id: selected.id });
    navigate('/inbox', { replace: true });
  };

  return (
    <main className={`page inbox ${opened ? 'inbox--opened' : ''}`}>
      <PageHeader title="Inbox" text="New invitations and site visit updates to sort. Repeats are merged into one item." />
      <div className="inbox__panes">
        <section className="card inbox__list">
          <ListHead total={inbox.length} unread={unread.length} filter={filter} onFilter={setFilter} sort={sort} onSort={setSort} />
          <List items={items} selectedId={phone ? undefined : selected?.id} onSelect={(id) => navigate(`/inbox/${id}`)} />
        </section>
        <section className="card detail">
          <Button icon="arrow-left" className="inbox__back" onClick={() => navigate('/inbox')}>Inbox</Button>
          {selected ? <Detail key={selected.id} item={selected} onDone={remove} /> : <p className="detail__empty">Nothing left to sort.</p>}
        </section>
      </div>
    </main>
  );
}
