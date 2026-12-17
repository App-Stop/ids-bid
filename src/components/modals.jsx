import { useState } from 'react';
import { USER } from '../data/seed.js';
import { barDay, dueForBarDay, fmtDay } from '../lib/dates.js';
import { useStore } from '../state/store.jsx';
import Button from './Button.jsx';
import { DateField, GcField, TextField } from './Field.jsx';
import Icon, { EstimatorDot } from './Icon.jsx';
import Modal from './Modal.jsx';

const DEFAULT_DAY = '2026-12-16'; // the day the design opens this dialog on

const firstContact = (company) => {
  const c = company?.contacts[0];
  return { contact: c?.name ?? '', reach: c?.shown ?? '' };
};

export function AddInvitationModal({ day = DEFAULT_DAY, onClose, onAdded }) {
  const { dispatch, companies } = useStore();
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [due, setDue] = useState(dueForBarDay(day));
  const [estimator, setEstimator] = useState(USER.name);

  const submit = () => {
    const gc = company.trim();
    const known = companies.find((c) => c.name === gc);
    dispatch({ type: 'addJob', job: { name: name.trim(), due, estimator, gcs: [{ company: gc, link: '', ...firstContact(known) }] } });
    onClose();
    onAdded(due);
  };

  return (
    <Modal title="Add invitation" subtitle={`Lands on ${fmtDay(barDay(due))}`} width={560} onClose={onClose} onSubmit={submit}>
      <TextField label="Job name" placeholder="e.g. Westside Market Fit-out" required pattern=".*\S.*" value={name} onChange={(e) => setName(e.target.value)} />
      <GcField label="General contractor" value={company} onChange={setCompany} />
      <DateField label="Bid due date" value={due} onChange={setDue} />
      <div className="field" role="radiogroup" aria-label="Estimator">
        <p className="field__label">Estimator</p>
        <div className="options">
          {['Hank', 'Mark', 'Unassigned'].map((e) => (
            <button key={e} type="button" role="radio" aria-checked={e === estimator} className="option" onClick={() => setEstimator(e)}>
              <EstimatorDot estimator={e} />{e}
            </button>
          ))}
        </div>
      </div>
      <div className="modal__actions modal__actions--hint">
        <p className="modal__hint">Rack and bid # are assigned on save.</p>
        <Button size="sm" onClick={onClose}>Cancel</Button>
        <Button size="sm" variant="primary" icon="plus" type="submit">Add invitation</Button>
      </div>
    </Modal>
  );
}

export function AddGcModal({ jobName, onClose, onAdd }) {
  const [gc, setGc] = useState({ company: '', contact: '', reach: '', link: '' });
  const set = (key) => (e) => setGc((g) => ({ ...g, [key]: e.target.value }));
  const submit = () => {
    onAdd(Object.fromEntries(Object.entries(gc).map(([k, v]) => [k, v.trim()])));
    onClose();
  };
  return (
    <Modal title="Add GC" subtitle={`Another GC invited IDS to ${jobName}.`} width={520} onClose={onClose} onSubmit={submit}>
      <GcField
        label="Company"
        value={gc.company}
        onChange={(company) => setGc((g) => ({ ...g, company }))}
        onPick={(known) => known && setGc((g) => ({ ...g, ...firstContact(known) }))}
      />
      <TextField label="Contact person" placeholder="Name" value={gc.contact} onChange={set('contact')} />
      <TextField label="Email or phone" placeholder="Email or phone" value={gc.reach} onChange={set('reach')} />
      <TextField label="Drawings link" placeholder="Paste link" value={gc.link} onChange={set('link')} />
      <div className="modal__actions">
        <Button size="sm" onClick={onClose}>Cancel</Button>
        <Button size="sm" variant="primary" icon="plus" type="submit">Add GC</Button>
      </div>
    </Modal>
  );
}

export function DeclineModal({ job, onClose }) {
  const { dispatch } = useStore();
  const submit = () => {
    dispatch({ type: 'updateJob', bidNo: job.bidNo, patch: { status: 'Declined' }, what: 'declined it' });
    onClose();
  };
  return (
    <Modal title="Decline this bid?" subtitle={`${job.name} · ${job.rack} · ${job.bidNo}`} width={460} onClose={onClose} onSubmit={submit}>
      <div className="banner">
        <Icon name="info" />
        <p>Saved as declined by <b>{USER.name}</b> today. The bar stays on the calendar and keeps its rack and bid #.</p>
      </div>
      <div className="modal__actions">
        <Button size="sm" onClick={onClose}>Cancel</Button>
        <Button size="sm" variant="danger" icon="prohibit-danger" type="submit">Decline</Button>
      </div>
    </Modal>
  );
}

export function ExportContactsModal({ onClose }) {
  const { companies } = useStore();
  const [copyFailed, setCopyFailed] = useState(false);
  // Main contact of each GC first, then everyone else. Phone-only contacts cannot be emailed.
  const contacts = [...companies.map((c) => c.contacts[0]), ...companies.flatMap((c) => c.contacts.slice(1))].filter((c) => c?.email);
  const lines = contacts.map((c) => `${c.name} <${c.email}>`);
  // If the browser blocks the clipboard, list everything so it can be selected by hand.
  const shown = copyFailed ? lines : lines.slice(0, 6);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      onClose();
    } catch {
      setCopyFailed(true);
    }
  };

  return (
    <Modal
      title="Export contacts"
      subtitle={`${companies.length} GCs · ${contacts.length} contacts. Paste into your email tool.`}
      width={560}
      onClose={onClose}
      onSubmit={copy}
    >
      <div className="export-list">
        {shown.map((l) => <p key={l}>{l}</p>)}
        {lines.length > shown.length && <p className="export-list__more">…{lines.length - shown.length} more</p>}
      </div>
      <div className="modal__actions">
        <Button size="sm" onClick={onClose}>Close</Button>
        <Button size="sm" variant="primary" icon="copy" type="submit">Copy list</Button>
      </div>
    </Modal>
  );
}
