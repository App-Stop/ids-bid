import { createContext, useContext, useMemo, useReducer } from 'react';
import { COMPANIES, EARLIER_GCS, INBOX, JOBS, USER } from '../data/seed.js';
import { TODAY, fmtShort, stampNow } from '../lib/dates.js';

const StoreContext = createContext(null);

const initial = { jobs: JOBS, inbox: INBOX, companies: COMPANIES, earlierGcs: EARLIER_GCS };

/** Racks run A–E, then the number goes up: 64-E -> 65-A. */
function nextNumbers(jobs) {
  const last = jobs.reduce((a, b) => (Number(b.bidNo) > Number(a.bidNo) ? b : a));
  const [num, letter] = last.rack.split('-');
  const rack = letter === 'E' ? `${Number(num) + 1}-A` : `${num}-${String.fromCharCode(letter.charCodeAt(0) + 1)}`;
  return { bidNo: String(Number(last.bidNo) + 1), rack };
}

const change = (what) => ({ who: USER.name, what, when: stampNow() });

/** Applies an edit plus what follows from it (who printed, who declined, outcome lock). */
function applyPatch(job, patch, what) {
  const next = { ...job, ...patch };
  if ('printed' in patch) next.printedBy = patch.printed ? { by: USER.name, on: fmtShort(TODAY) } : null;
  if ('status' in patch) {
    next.declined = patch.status === 'Declined' ? { by: USER.name, on: fmtShort(TODAY) } : null;
    if (patch.status !== 'Delivered') Object.assign(next, { outcome: 'Pending', awardedAmount: null });
  }
  if ('outcome' in patch && patch.outcome !== 'Awarded') next.awardedAmount = null;
  if (what) next.lastChange = change(what);
  return next;
}

function reducer(state, action) {
  const mapJob = (fn) => ({ ...state, jobs: state.jobs.map((j) => (j.bidNo === action.bidNo ? fn(j) : j)) });

  switch (action.type) {
    case 'updateJob':
      return mapJob((j) => applyPatch(j, action.patch, action.what));
    case 'addJob': {
      const created = {
        ...nextNumbers(state.jobs),
        status: 'Not prepared', printed: false, printedBy: null, amount: null, siteVisit: null,
        outcome: 'Pending', awardedAmount: null, declined: null, notes: [],
        lastChange: change('posted it to the calendar'),
        ...action.job,
      };
      return {
        ...state,
        jobs: [...state.jobs, created],
        inbox: state.inbox.filter((i) => i.id !== action.inboxId),
      };
    }
    case 'addNote':
      return mapJob((j) => ({ ...j, notes: [{ who: USER.name, when: stampNow(), text: action.text, tone: 'hank' }, ...j.notes] }));
    case 'addGcToJob':
      return mapJob((j) => ({ ...j, gcs: [...j.gcs, action.gc], lastChange: change(`added ${action.gc.company}`) }));
    case 'updateInboxItem':
      return { ...state, inbox: state.inbox.map((i) => (i.id === action.id ? { ...i, ...action.patch } : i)) };
    case 'removeInboxItem':
      return { ...state, inbox: state.inbox.filter((i) => i.id !== action.id) };
    default:
      throw new Error(`Unknown action ${action.type}`);
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const value = useMemo(() => ({ ...state, dispatch }), [state]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
