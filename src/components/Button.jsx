import Icon from './Icon.jsx';

/** variant: primary | secondary | danger. size: md (40px) | sm (36px, dialogs and section heads). */
export default function Button({ variant = 'secondary', size = 'md', icon, iconEnd, children, className = '', ...rest }) {
  return (
    <button type="button" className={`btn btn--${variant} btn--${size} ${className}`} {...rest}>
      {icon && <Icon name={icon} />}
      {children && <span className="btn__label">{children}</span>}
      {iconEnd && <Icon name={iconEnd} />}
    </button>
  );
}
