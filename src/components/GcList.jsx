import Button from './Button.jsx';
import Icon from './Icon.jsx';

const href = (link) => (/^https?:\/\//.test(link) ? link : `https://${link}`);

/** showUrls: inbox shows the drawings address itself; the bid panel shows the word "Drawings". */
export default function GcList({ title, gcs, showUrls, onAdd }) {
  return (
    <section className="gcs">
      <div className="gcs__head">
        <h3 className="section-title">{title}</h3>
        <Button size="sm" icon="plus" onClick={onAdd}>Add GC</Button>
      </div>
      <ul className="gcs__list">
        {gcs.map((g, i) => (
          <li key={`${g.company}-${i}`} className="gcs__row">
            <div className="gcs__who">
              <p className="gcs__company">{g.company}</p>
              <p className="gcs__contact">{[g.contact, g.reach].filter(Boolean).join(' · ')}</p>
            </div>
            {(g.link || !showUrls) && (
              <a className={`gcs__link ${showUrls ? 'gcs__link--url' : ''}`} href={g.link ? href(g.link) : undefined} target="_blank" rel="noreferrer">
                <Icon name="link" size={16} />
                <span>{showUrls ? g.link : 'Drawings'}</span>
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
