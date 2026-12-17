const slug = (s) => s.toLowerCase().replace(/ /g, '-');

/** Left third = estimator, middle = bid status, right = plans printed. */
export function Segments({ job, className = '' }) {
  const plans = job.printed ? 'Printed' : 'Not printed';
  return (
    <span className={`segments ${className}`}>
      <span className={`segment segment--${slug(job.estimator)}`}>{job.estimator}</span>
      <span className={`segment segment--${slug(job.status)}`}>{job.status}</span>
      <span className={`segment segment--${slug(plans)}`}>{plans}</span>
    </span>
  );
}

export function InvitationBar({ job, onClick }) {
  return (
    <button type="button" className="bar" onClick={onClick}>
      <Segments job={job} />
      <span className="bar__body">
        <span className="bar__name">{job.name}</span>
        <span className="bar__numbers">{job.rack} · {job.bidNo}</span>
        <span className="bar__gcs">{job.gcs.map((g) => g.company).join('\n')}</span>
        {job.declined && <span className="bar__declined">Declined by {job.declined.by} · {job.declined.on}</span>}
      </span>
    </button>
  );
}

export function SiteVisitBar({ job, onClick }) {
  return (
    <button type="button" className="bar bar--visit" onClick={onClick}>
      <span className="bar__strip">Site visit</span>
      <span className="bar__body">
        <span className="bar__name">{job.name}</span>
        <span className="bar__gcs">{job.gcs[0]?.company}</span>
      </span>
    </button>
  );
}
