import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { NavLink, Route, Routes, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Car, Inbox, Settings as Cog, LogOut, ExternalLink, Menu, AlertCircle, Check } from 'lucide-react';
import { adminExists, onAdminChange, logout, listLeads, mode, friendlyError } from '../lib/api';
import { useStore } from '../context/Store';
import { AdminSetup, AdminLogin } from './AdminAuth';
import { Dashboard, CarsList, Leads, SettingsPage } from './AdminPages';
import CarEditor from './CarEditor';
import '../styles/admin.css';

import { ADMIN_PATH } from '../config';

export { ADMIN_PATH };

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

const LeadsCtx = createContext(null);
export const useLeads = () => useContext(LeadsCtx);

function Layout({ user }) {
  const { settings } = useStore();
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [leads, setLeads] = useState([]);
  const loc = useLocation();

  const notify = useCallback((msg, kind = 'ok') => {
    const id = Date.now() + Math.random();
    setToast({ msg, kind, id });
    setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 2800);
  }, []);

  const refreshLeads = useCallback(async () => {
    try {
      setLeads(await listLeads());
    } catch (err) {
      notify(friendlyError(err), 'bad');
    }
  }, [notify]);

  useEffect(() => {
    refreshLeads();
  }, [refreshLeads]);
  useEffect(() => setOpen(false), [loc.pathname]);

  const newLeads = leads.filter((l) => l.status === 'new').length;
  const [first, ...rest] = settings.name.split(' ');
  const links = [
    { to: ADMIN_PATH, label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: `${ADMIN_PATH}/cars`, label: 'Cars', icon: Car },
    { to: `${ADMIN_PATH}/leads`, label: 'Leads', icon: Inbox, count: newLeads },
    { to: `${ADMIN_PATH}/settings`, label: 'Settings', icon: Cog },
  ];

  return (
    <ToastCtx.Provider value={notify}>
      <LeadsCtx.Provider value={{ leads, refreshLeads, setLeads }}>
        <div className="adm-mobile-bar">
          <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <span className="serif" style={{ fontSize: 20 }}>Control room</span>
          <span className={`mode-badge ${mode}`}>{mode}</span>
        </div>
        <div className="adm">
          <aside className={`adm-side ${open ? 'open' : ''}`}>
            <Link to={ADMIN_PATH} className="logo">
              <span className="logo-mark">{first[0]?.toLowerCase()}</span>
              <span>{first} <span className="serif-i muted">{rest.join(' ')}</span></span>
            </Link>
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className="adm-link">
                <l.icon size={17} /> {l.label}
                {l.count > 0 && <span className="count">{l.count}</span>}
              </NavLink>
            ))}
            <a href="/" target="_blank" rel="noreferrer" className="adm-link"><ExternalLink size={17} /> View site</a>
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 10, padding: '0 6px' }}>
              <span className={`mode-badge ${mode}`} style={{ alignSelf: 'start' }} title={mode === 'live' ? 'Connected to Firebase' : 'Data saved in this browser only'}>
                {mode === 'live' ? 'Live · Firebase' : 'Demo mode'}
              </span>
              <div className="muted" style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div>
              <button className="adm-link" style={{ padding: 0 }} onClick={logout}><LogOut size={17} /> Sign out</button>
            </div>
          </aside>
          <main className="adm-main">
            <Routes>
              <Route index element={<Dashboard />} />
              <Route path="cars" element={<CarsList />} />
              <Route path="cars/new" element={<CarEditor />} />
              <Route path="cars/:id" element={<CarEditor />} />
              <Route path="leads" element={<Leads />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="*" element={<Dashboard />} />
            </Routes>
          </main>
        </div>
        {toast && (
          <div className={`toast ${toast.kind === 'bad' ? 'bad' : ''}`} role="status">
            {toast.kind === 'bad' ? <AlertCircle size={16} /> : <Check size={16} />} {toast.msg}
          </div>
        )}
      </LeadsCtx.Provider>
    </ToastCtx.Provider>
  );
}

/** Entry point of the hidden admin area: setup → login → dashboard. */
export default function Admin() {
  const [user, setUser] = useState(undefined);
  const [exists, setExists] = useState(null);
  const [error, setError] = useState('');

  const check = useCallback(() => {
    adminExists()
      .then(setExists)
      .catch((err) => setError(friendlyError(err)));
  }, []);

  useEffect(() => {
    document.title = 'Control room';
    document.documentElement.classList.add('admin-mode');
    check();
    const unsub = onAdminChange(setUser);
    return () => {
      unsub();
      document.documentElement.classList.remove('admin-mode');
    };
  }, [check]);

  if (error) {
    return (
      <div className="container" style={{ minHeight: '100svh', display: 'grid', placeItems: 'center' }}>
        <div className="panel" style={{ maxWidth: 560 }}>
          <h2 className="display" style={{ fontSize: 40, marginTop: 0 }}>Can't reach Firebase</h2>
          <div className="notice bad" style={{ marginBottom: 16 }}><AlertCircle size={18} /> {error}</div>
          <p className="muted">Check that Firestore is created in your Firebase project and that you deployed <span className="code">firestore.rules</span> (see README).</p>
          <button className="btn btn-primary btn-sm" onClick={() => { setError(''); check(); }}>Try again</button>
        </div>
      </div>
    );
  }

  if (exists === null || user === undefined) {
    return <div style={{ minHeight: '100svh', display: 'grid', placeItems: 'center' }}><span className="spin" /></div>;
  }
  if (!exists && !user) return <AdminSetup onDone={() => setExists(true)} />;
  if (!user) return <AdminLogin />;
  return <Layout user={user} />;
}
