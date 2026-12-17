import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Button from '../components/Button.jsx';
import { DateField, MoneyField, SelectField, TextField } from '../components/Field.jsx';
import GcList from '../components/GcList.jsx';
import Icon, { EstimatorDot } from '../components/Icon.jsx';
import { Segments } from '../components/InvitationBar.jsx';
import { useDialog } from '../components/Modal.jsx';
import { AddGcModal } from '../components/modals.jsx';
import { estimatorOptions } from '../lib/options.jsx';
import { downloadBidSheet } from '../lib/spreadsheet.js';

export default function BidPanel({ job, dispatch, onClose, onDecline }) {
  const ref = useRef(null);
  const onKeyDown = useDialog(ref, onClose);
  const [note, setNote] = useState('');
  const [addingGc, setAddingGc] = useState(false);
  const delivered = job.status === 'Delivered';

  const update = (patch, what) => dispatch({ type: 'updateJob', bidNo: job.bidNo, patch, what });
  const addNote = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    dispatch({ type: 'addNote', bidNo: job.bidNo, text: note.trim() });
    setNote('');
  };

  return createPortal(
    <>
      <div className="scrim" onPointerDown={onClose} />
      <aside ref={ref} className="panel" role="dialog" aria-modal="true" aria-label={job.name} tabIndex={-1} onKeyDown={onKeyDown}>
        <div className="panel__scroll">
          <div className="panel__head">
            <div className="panel__titles">
              <h2>{job.name}</h2>
              <div className="panel__chips">
                <p className="chip">Rack <b>{job.rack}</b></p>
                <p className="chip">Bid # <b>{job.bidNo}</b></p>
              </div>
              <p className="panel__change">Last change: <b>{job.lastChange.who}</b> {job.lastChange.what} · {job.lastChange.when}</p>
            </div>
            <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><Icon name="x" /></button>
          </div>

          <Segments job={job} className="segments--preview" />

          <div className="panel__fields">
            <SelectField
              label="Estimator"
              value={job.estimator}
              lead={<EstimatorDot estimator={job.estimator} />}
              caret="caret-down"
              options={estimatorOptions(job.estimator)}
              onChange={(v) => update({ estimator: v }, v === 'Unassigned' ? 'removed the estimator' : `assigned ${v}`)}
            />
            <SelectField
              label="Bid status"
              value={job.status}
              options={[{ value: 'Not prepared' }, { value: 'Delivered' }, { value: 'Declined' }]}
              onChange={(v) => (v === 'Declined' ? onDecline() : update({ status: v }, `marked it ${v}`))}
            />
            <SelectField
              label="Plans printed"
              value={job.printed}
              display={job.printed ? `Printed · ${job.printedBy.by}, ${job.printedBy.on}` : 'Not printed'}
              options={[{ value: true, label: 'Printed' }, { value: false, label: 'Not printed' }]}
              onChange={(v) => update({ printed: v }, v ? 'marked plans printed' : 'marked plans not printed')}
            />
            <DateField label="Bid due date" value={job.due} onChange={(due) => update({ due }, 'changed the due date')} />
            <MoneyField label="Bid amount (optional)" value={job.amount} onCommit={(amount) => update({ amount }, 'changed the bid amount')} />
            <DateField label="Site visit date" clearable value={job.siteVisit} onChange={(siteVisit) => update({ siteVisit }, 'changed the site visit date')} />
            <SelectField
              label="Outcome"
              value={job.outcome}
              disabled={!delivered}
              caret="caret-outcome"
              options={[{ value: 'Pending' }, { value: 'Awarded' }, { value: 'Not awarded' }]}
              onChange={(outcome) => update({ outcome }, `marked it ${outcome}`)}
            />
            {!delivered && <p className="panel__hint">Outcome opens once the bid is Delivered. Awarded amount shows when you pick Awarded.</p>}
            {job.outcome === 'Awarded' && (
              <MoneyField label="Awarded amount" value={job.awardedAmount} onCommit={(awardedAmount) => update({ awardedAmount }, 'changed the awarded amount')} />
            )}
          </div>

          <GcList title="General contractors" gcs={job.gcs} onAdd={() => setAddingGc(true)} />

          <section className="notes">
            <h3 className="section-title">Notes</h3>
            <div className="notes__list">
              {job.notes.map((n, i) => (
                <div key={job.notes.length - i} className="note">
                  <span className={`note__avatar note__avatar--${n.tone}`}>{n.who[0]}</span>
                  <div className="note__body">
                    <p><b>{n.who}</b> <span>{n.when}</span></p>
                    <p>{n.text}</p>
                  </div>
                </div>
              ))}
              <form className="notes__add" onSubmit={addNote}>
                <TextField label="Add note" compact placeholder="Write a note…" value={note} onChange={(e) => setNote(e.target.value)} />
                <Button type="submit">Add</Button>
              </form>
            </div>
          </section>
        </div>

        <footer className="panel__foot">
          <Button variant="primary" icon="file-xls" onClick={() => { downloadBidSheet(job); onClose(); }}>Create Bid Spreadsheet</Button>
          <Button icon="prohibit" disabled={job.status === 'Declined'} onClick={onDecline}>Decline</Button>
          <div className="spacer" />
          <Button variant="disabled" icon="paper-plane" disabled>Preview and send</Button>
        </footer>
        {addingGc && (
          <AddGcModal jobName={job.name} onClose={() => setAddingGc(false)} onAdd={(gc) => dispatch({ type: 'addGcToJob', bidNo: job.bidNo, gc })} />
        )}
      </aside>
    </>,
    document.body,
  );
}
