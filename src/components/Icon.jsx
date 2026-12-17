// Icons are the SVGs exported from Figma; each file keeps the colour it has in the design.
const files = import.meta.glob('../assets/*.svg', { eager: true, query: '?url', import: 'default' });

export default function Icon({ name, size = 20 }) {
  return (
    <img
      alt=""
      draggable="false"
      className={name === 'file-xls' ? 'icon icon--lettered' : 'icon'}
      style={{ width: `${size / 10}rem`, height: `${size / 10}rem` }}
      src={files[`../assets/${name}.svg`]}
    />
  );
}

export function EstimatorDot({ estimator }) {
  const name = estimator.toLowerCase();
  // Figma has no dot asset for Sam, so it is drawn from the Bar/Estimator/Sam token.
  if (name === 'sam') return <span className="dot-sam" />;
  return <Icon name={`dot-${name}`} size={12} />;
}
