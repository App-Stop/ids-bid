import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import headerBg from '../assets/header-bg.png';
import logos from '../assets/logos.png';
import Icon from '../components/Icon.jsx';
import Menu from '../components/Menu.jsx';
import { USER } from '../data/seed.js';
import { fmtShort } from '../lib/dates.js';
import { COMPACT, PHONE, matches, useMedia } from '../lib/media.js';
import { useStore } from '../state/store.jsx';

const TABS = [
  { to: '/calendar', label: 'Calendar', icon: 'calendar-dots' },
  { to: '/inbox', label: 'Inbox', icon: 'tray' },
  { to: '/customers', label: 'Customers', icon: 'users-three' },
];

function Nav() {
  const { inbox } = useStore();
  return (
    <nav className="nav">
      {TABS.map(({ to, label, icon }) => (
        <NavLink key={to} to={to} className="nav__tab">
          {({ isActive }) => (
            <>
              <Icon name={isActive ? `${icon}-active` : icon} />
              <span className="nav__label">{label}</span>
              {to === '/inbox' && inbox.length > 0 && <span className="nav__count">{inbox.length}</span>}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

const statusSlug = (s) => s.toLowerCase().replace(/ /g, '-');

function Result({ job }) {
  return (
    <>
      <span className="result__numbers"><b>{job.bidNo}</b><span>{job.rack}</span></span>
      <span className="result__job"><b>{job.name}</b><span>{job.gcs.map((g) => g.company).join(', ')}</span></span>
      <span className="result__status">
        <span className={`tag-status segment--${statusSlug(job.status)}`}>{job.status}</span>
        <span>Due {fmtShort(job.due)}</span>
      </span>
    </>
  );
}

function Search() {
  const { jobs } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onKey = (e) => {
      const typing = e.target.closest?.('input, textarea, [role=dialog]');
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        inputRef.current.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const q = query.trim().toLowerCase();
  const results = q ? jobs.filter((j) => [j.name, j.bidNo, j.rack, ...j.gcs.map((g) => g.company)].some((t) => t.toLowerCase().includes(q))) : [];

  return (
    <>
      <label className="search" ref={boxRef}>
        <Icon name="magnifying-glass" size={18} />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search job, GC, bid # or rack"
          aria-label="Search job, GC, bid number or rack"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
        />
        <span className="search__key" aria-hidden="true">/</span>
      </label>
      {open && q && (
        <Menu
          key={q}
          anchor={boxRef.current}
          placement="bottom-end"
          gap={8}
          width={600}
          highlightFirst
          inputRef={inputRef}
          onClose={close}
          entries={[
            { heading: `${results.length} result${results.length === 1 ? '' : 's'} for “${query.trim()}”` },
            ...results.map((job) => ({
              label: job.name,
              custom: <Result job={job} />,
              onSelect: () => {
                close();
                setQuery('');
                inputRef.current.blur();
                navigate(`/calendar/${job.bidNo}`);
              },
            })),
          ]}
        />
      )}
    </>
  );
}

function SignedIn() {
  const navigate = useNavigate();
  const compact = useMedia(COMPACT);
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button ref={ref} type="button" className="user" aria-label={`Signed in as ${USER.name}`} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="user__avatar">{USER.initial}</span>
        <span className="user__text"><span>Signed in as</span><b>{USER.name}</b></span>
        <Icon name="caret-down" size={16} />
      </button>
      {open && (
        <Menu
          anchor={ref.current}
          placement="bottom-end"
          gap={8}
          width={220}
          onClose={close}
          header={compact && (
            <>
              <div className="menu__title"><span>Signed in as</span><b>{USER.name}</b></div>
              <div className="menu__divider" />
            </>
          )}
          entries={[{ label: 'Sign out', onSelect: () => navigate('/sign-in') }]}
        />
      )}
    </>
  );
}

/** On phones the window scrolls, so a new tab or inbox item has to start from the top. */
function useScrollReset() {
  const { pathname } = useLocation();
  const view = pathname.startsWith('/inbox') ? pathname : pathname.split('/')[1];
  useLayoutEffect(() => {
    if (matches(PHONE)) window.scrollTo(0, 0);
  }, [view]);
}

export default function AppLayout() {
  useScrollReset();
  return (
    <div className="app">
      <header className="app__header">
        <img className="app__header-bg" src={headerBg} alt="" />
        <div className="topbar">
          <div className="brand">
            <span className="brand__logo"><img src={logos} alt="IDS Demolition" /></span>
            <p>Bid Calendar</p>
          </div>
          <Nav />
          <div className="spacer" />
          <Search />
          <SignedIn />
        </div>
      </header>
      <Outlet />
    </div>
  );
}

export function PageHeader({ title, text, children }) {
  return (
    <div className="page-head">
      <div className="page-head__titles">
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      {children}
    </div>
  );
}
