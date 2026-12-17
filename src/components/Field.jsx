import { useCallback, useId, useRef, useState } from 'react';
import { fmtFull } from '../lib/dates.js';
import { fmtMoney, parseMoney } from '../lib/money.js';
import { useStore } from '../state/store.jsx';
import Icon from './Icon.jsx';
import Menu from './Menu.jsx';

function Shell({ id, label, disabled, compact, boxRef, children }) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{label}</label>
      <div ref={boxRef} className={`field__box ${disabled ? 'is-disabled' : ''} ${compact ? 'field__box--note' : ''}`}>
        {children}
      </div>
    </div>
  );
}

export function TextField({ label, compact, ...input }) {
  const id = useId();
  return (
    <Shell id={id} label={label} compact={compact}>
      <input id={id} className="field__input" type="text" autoComplete="off" {...input} />
    </Shell>
  );
}

export function MoneyField({ label, value, onCommit }) {
  const [draft, setDraft] = useState(null);
  const commit = () => {
    if (draft !== null && parseMoney(draft) !== value) onCommit(parseMoney(draft));
    setDraft(null);
  };
  return (
    <TextField
      label={label}
      inputMode="decimal"
      value={draft ?? (value === null ? '$0.00' : fmtMoney(value))}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  );
}

/** Shows the date the way the design does; the browser's own picker does the editing. */
export function DateField({ label, value, onChange, clearable }) {
  const id = useId();
  return (
    <Shell id={id} label={label}>
      <span className={`field__value ${value ? '' : 'is-empty'}`}>{value ? fmtFull(value) : 'Not set'}</span>
      <input
        id={id}
        type="date"
        className="field__date"
        value={value ?? ''}
        required={!clearable}
        onClick={(e) => e.currentTarget.showPicker?.()}
        onChange={(e) => (e.target.value || clearable) && onChange(e.target.value || null)}
      />
    </Shell>
  );
}

/** options: [{ value, label?, lead? }] */
export function SelectField({ label, value, display = value, lead, options, onChange, disabled, caret = 'caret-field' }) {
  const id = useId();
  const boxRef = useRef(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <Shell id={id} label={label} disabled={disabled} boxRef={boxRef}>
      {lead}
      <span className="field__value">{display}</span>
      <Icon name={caret} size={16} />
      <button
        id={id}
        type="button"
        className="field__hit"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${label}: ${display}`}
        onClick={() => setOpen((o) => !o)}
      />
      {open && (
        <Menu
          anchor={boxRef.current}
          matchWidth
          onClose={close}
          entries={options.map((o) => ({
            label: o.label ?? o.value,
            lead: o.lead,
            checked: o.value === value,
            onSelect: () => {
              close();
              if (o.value !== value) onChange(o.value);
            },
          }))}
        />
      )}
    </Shell>
  );
}

/** Company box with the "Earlier GCs" picker. */
export function GcField({ label, value, onChange, onPick }) {
  const id = useId();
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  const { companies, earlierGcs } = useStore();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  const all = [...companies, ...earlierGcs];
  const typed = value.trim();
  const q = typed.toLowerCase();
  const exact = all.some((c) => c.name.toLowerCase() === q);
  // Loose on purpose: typing "Sum" also offers "Sun Valley Builders", as in the design.
  const isMatch = ({ name }) => name.toLowerCase().includes(q) || (q.length > 1 && name.toLowerCase().startsWith(q.slice(0, 2)));
  const matches = !q || exact ? all : all.filter(isMatch);

  const pick = (name) => {
    onChange(name);
    onPick?.(all.find((c) => c.name === name));
    close();
  };

  const entries = matches.map((c) => ({
    label: c.name,
    icon: 'buildings',
    meta: `${c.invitations} invitation${c.invitations === 1 ? '' : 's'}`,
    onSelect: () => pick(c.name),
  }));
  if (matches.length) entries.unshift({ heading: 'Earlier GCs' });
  if (q && !exact) {
    if (matches.length) entries.push({ divider: true });
    entries.push({ label: `Add “${typed}” as a new GC`, icon: 'plus-menu', onSelect: () => pick(typed) });
  }

  return (
    <Shell id={id} label={label} boxRef={boxRef}>
      <input
        ref={inputRef}
        id={id}
        className="field__input"
        type="text"
        autoComplete="off"
        required
        pattern=".*\S.*"
        placeholder="Choose or type a company"
        value={value}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => e.key === 'ArrowDown' && setOpen(true)}
        onBlur={close}
      />
      <Icon name={value ? 'caret-field' : 'caret-outcome'} size={16} />
      {open && (
        // Keeps focus in the input while the picker is clicked.
        <div onMouseDown={(e) => e.preventDefault()}>
          <Menu key={q} anchor={boxRef.current} matchWidth highlightFirst inputRef={inputRef} onClose={close} entries={entries} />
        </div>
      )}
    </Shell>
  );
}
