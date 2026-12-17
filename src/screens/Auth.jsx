import { useNavigate, Link } from 'react-router-dom';
import authCalendar from '../assets/auth-calendar.png';
import authMask from '../assets/auth-mask.svg?url';
import authTopbar from '../assets/auth-topbar.png';
import cursor from '../assets/cursor.png';
import glowBottom from '../assets/glow-bottom.svg?url';
import glowTop from '../assets/glow-top.svg?url';
import logos from '../assets/logos.png';
import Button from '../components/Button.jsx';
import { Segments } from '../components/InvitationBar.jsx';
import { JOBS } from '../data/seed.js';

const EMAIL_DOMAIN = '@ideasdemo.com';
const HERO_JOB = JOBS.find((j) => j.bidNo === '23916');

function Hero() {
  return (
    <div className="auth__art" aria-hidden="true">
      <img className="auth__glow auth__glow--top" src={glowTop} alt="" />
      <img className="auth__glow auth__glow--bottom" src={glowBottom} alt="" />
      <div className="auth__stage">
        <img className="auth__calendar" src={authCalendar} alt="" style={{ maskImage: `url("${authMask}")` }} />
        <img className="auth__topbar" src={authTopbar} alt="" />
        <p className="auth__slogan">Bidding made <span>easy</span></p>
        <div className="auth__words"><p>simple</p><p>fast</p><p>reliable</p><p>accurate</p></div>
        <div className="auth__card-slot">
          <div className="auth__card">
            <Segments job={HERO_JOB} />
            <span className="bar__body">
              <span className="bar__name">{HERO_JOB.name}</span>
              <span className="bar__numbers">{HERO_JOB.rack} · {HERO_JOB.bidNo}</span>
              <span className="bar__gcs">{HERO_JOB.gcs.map((g) => g.company).join('\n')}</span>
            </span>
          </div>
        </div>
        <img className="auth__cursor" src={cursor} alt="" />
      </div>
    </div>
  );
}

function AuthLayout({ title, text, action, onSubmit, children }) {
  return (
    <main className="auth">
      <Hero />
      <section className="auth__panel">
        <div className="auth__brand">
          <img src={logos} alt="DSI Concrete Cutting and IDS Demolition" />
          <p>Bid Calendar</p>
        </div>
        <form
          className="auth__form"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(e.currentTarget);
          }}
        >
          <div className="auth__intro">
            <h1>{title}</h1>
            <p>{text}</p>
          </div>
          {children}
          <Button variant="primary" type="submit" className="auth__submit">{action}</Button>
        </form>
      </section>
    </main>
  );
}

function EmailField(props) {
  return (
    <label className="auth-field">
      <span>Email address</span>
      <span className="auth-field__group">
        <input name="email" type="text" autoComplete="username" spellCheck="false" {...props} />
        <span className="auth-field__addon">{EMAIL_DOMAIN}</span>
      </span>
    </label>
  );
}

function PasswordField({ label, ...props }) {
  return (
    <label className="auth-field">
      <span>{label}</span>
      <input type="password" {...props} />
    </label>
  );
}

// There is no auth backend yet: each form only moves to the next screen, as in the prototype.

export function SignIn() {
  const navigate = useNavigate();
  return (
    <AuthLayout title="Sign In" text="Enter your credentials to access your account" action="Sign In" onSubmit={() => navigate('/calendar')}>
      <div className="auth__fields">
        <EmailField placeholder="hank" />
        <div className="auth__password">
          <PasswordField label="Password" placeholder="Enter your password" autoComplete="current-password" />
          <Link to="/forgot-password">Forgot Password</Link>
        </div>
      </div>
    </AuthLayout>
  );
}

export function ForgotPassword() {
  const navigate = useNavigate();
  return (
    <AuthLayout title="Forgot Password" text="A reset password link will be sent to your email." action="Send" onSubmit={() => navigate('/reset-password')}>
      <EmailField defaultValue="hank" required />
    </AuthLayout>
  );
}

export function ResetPassword() {
  const navigate = useNavigate();
  const submit = (form) => {
    const { password, confirm } = form.elements;
    confirm.setCustomValidity(password.value === confirm.value ? '' : 'Passwords do not match.');
    if (form.reportValidity()) navigate('/sign-in');
  };
  return (
    <AuthLayout title="Reset Password" text="Please create a new password." action="Reset Password" onSubmit={submit}>
      <div className="auth__fields">
        <PasswordField label="New Password" name="password" placeholder="Enter your password" autoComplete="new-password" required />
        <PasswordField
          label="Confirm New Password"
          name="confirm"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          required
          onInput={(e) => e.currentTarget.setCustomValidity('')}
        />
      </div>
    </AuthLayout>
  );
}
