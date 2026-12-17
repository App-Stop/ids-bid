import { EstimatorDot } from '../components/Icon.jsx';

/** The design offers Hank, Mark and Unassigned; anyone else only shows while they hold the job. */
export const estimatorOptions = (current) => {
  const names = ['Hank', 'Mark', 'Unassigned'];
  if (!names.includes(current)) names.splice(2, 0, current);
  return names.map((value) => ({ value, lead: <EstimatorDot estimator={value} /> }));
};
