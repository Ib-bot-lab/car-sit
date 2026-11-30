import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { setupAdmin, login, resetPassword, resetDemo, friendlyError, mode } from '../lib/api';
import { useStore } from '../context/Store';

function Shell({ children }) {
  const { settings } = useStore();
  const [first, ...rest] = settings.name.split(' ');
  return (
    <div className="auth-wrap">
      <div className="auth-art">
        <span className="orbit" />
        <span className="orbit two" />
        <Link to="/" className="logo">
          <span className="logo-mark">{first[0]?.toLowerCase()}</span>
          <span>{first} <span className="serif-i muted">{rest.join(' ')}</span></span>
        </Link>
        <div style={{ position: 'relative' }}>
          <span className="eyebrow">Control room</span>
          <h1 className="display h-lg" style={{ marginTop: 16 }}>Run the<br /><span className="serif-i accent" style={{ textTransform: 'none' }}>showroom.</span></h1>
        </div>
      </div>
      <div className="auth-form">
        <div className="auth-card">{children}</div>
      </div>
    </div>
  );
}

function ModeNote() {
  return mode === 'demo' ? (
    <div className="notice info">
      <AlertCircle size={18} style={{ flexShrink: 0 }} />
      <div>
        <b>Demo mode.</b> Firebase isn't connected yet, so everything is saved only in this browser. Add your Firebase keys to <span className="code">.env</span> to go live.
      </div>
    </div>
  ) : null;
}

function PasswordInput({ id, value, onChange, autoComplete, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <input id={id} className="input" type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} placeholder={placeholder} required style={{ paddingRight: 48 }} />
      <button type="button" className="icon-btn" style={{ position: 'absolute', right: 8, top: 8 }} onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

/** First visit: no admin exists yet → create one. */
export function AdminSetup({ onDone }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (pw.length < 8) return setErr('Use at least 8 characters for the password.');
    if (pw !== pw2) return setErr('The two passwords do not match.');
    setBusy(true);
    setErr('');
    try {
      await setupAdmin(email.trim(), pw);
      onDone();
    } catch (er) {
      setErr(friendlyError(er));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <span className={`mode-badge ${mode}`} style={{ alignSelf: 'start' }}>{mode} mode</span>
      <div>
        <ShieldCheck size={34} className="accent" />
        <h2 className="display" style={{ fontSize: 52, margin: '12px 0 8px' }}>Set up admin</h2>
        <p className="muted" style={{ margin: 0 }}>No admin account exists yet. Create the owner account now. This can only be done once.</p>
      </div>
      <ModeNote />
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="field"><label htmlFor="su-email">Email</label><input id="su-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required placeholder="owner@yourdealer.com" /></div>
        <div className="field"><label htmlFor="su-pw">Password</label><PasswordInput id="su-pw" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" placeholder="At least 8 characters" /></div>
        <div className="field"><label htmlFor="su-pw2">Confirm password</label><PasswordInput id="su-pw2" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" placeholder="Repeat password" /></div>
        {err && <div className="notice bad"><AlertCircle size={18} /> {err}</div>}
        <button className="btn btn-primary" disabled={busy}>{busy ? <span className="spin" /> : <>Create admin account <span className="arrow">→</span></>}</button>
      </form>
    </Shell>
  );
}

export function AdminLogin() {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setInfo('');
    try {
      await login(email.trim(), pw);
    } catch (er) {
      setErr(friendlyError(er));
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    setErr('');
    setInfo('');
    if (!email) return setErr('Type your email first, then click “Forgot password”.');
    try {
      await resetPassword(email.trim());
      setInfo('Check your inbox for a password reset link.');
    } catch (er) {
      setErr(friendlyError(er));
    }
  };

  const wipe = () => {
    if (window.confirm('Delete all demo data in this browser (admin account, cars, leads, settings)? This cannot be undone.')) {
      resetDemo();
      window.location.reload();
    }
  };

  return (
    <Shell>
      <span className={`mode-badge ${mode}`} style={{ alignSelf: 'start' }}>{mode} mode</span>
      <div>
        <h2 className="display" style={{ fontSize: 52, margin: '0 0 8px' }}>Sign in</h2>
        <p className="muted" style={{ margin: 0 }}>Welcome back. Sign in to manage cars and enquiries.</p>
      </div>
      <ModeNote />
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="field"><label htmlFor="li-email">Email</label><input id="li-email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required /></div>
        <div className="field"><label htmlFor="li-pw">Password</label><PasswordInput id="li-pw" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></div>
        {err && <div className="notice bad"><AlertCircle size={18} /> {err}</div>}
        {info && <div className="notice ok">{info}</div>}
        <button className="btn btn-primary" disabled={busy}>{busy ? <span className="spin" /> : <>Sign in <span className="arrow">→</span></>}</button>
      </form>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        {mode === 'live' ? (
          <button className="link-line muted" onClick={forgot}>Forgot password</button>
        ) : (
          <button className="link-line muted" onClick={wipe}>Reset demo data</button>
        )}
        <Link to="/" className="link-line muted">← Back to site</Link>
      </div>
    </Shell>
  );
}
