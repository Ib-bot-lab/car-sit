import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Star, Search, Phone, MessageCircle, Mail, ExternalLink, Database, AlertCircle } from 'lucide-react';
import { useStore } from '../context/Store';
import { useToast, useLeads, ADMIN_PATH } from './Admin';
import { deleteCar, updateCar, updateLead, deleteLead, saveSettings, seedDemoCars, resetDemo, friendlyError, mode } from '../lib/api';
import { configSource, projectId, hasStorage, saveBrowserConfig, clearBrowserConfig } from '../lib/firebase';
import { money, num, timeAgo, telLink, waLink } from '../lib/format';

const LEAD_TYPES = { contact: 'Message', 'test-drive': 'Test drive', offer: 'Offer', 'trade-in': 'Trade-in', finance: 'Finance' };

/* ─────────────────────────── Dashboard ─────────────────────────── */
export function Dashboard() {
  const { cars, settings } = useStore();
  const { leads } = useLeads();
  const available = cars.filter((c) => c.status === 'available');
  const value = available.reduce((s, c) => s + (Number(c.price) || 0), 0);
  const week = leads.filter((l) => Date.now() - l.createdAt < 7 * 86400000).length;
  const newLeads = leads.filter((l) => l.status === 'new');

  return (
    <>
      <div className="adm-top">
        <div>
          <span className="eyebrow">Overview</span>
          <h1 className="adm-title" style={{ marginTop: 10 }}>Dashboard</h1>
        </div>
        <Link to={`${ADMIN_PATH}/cars/new`} className="btn btn-primary btn-sm"><Plus size={15} /> Add car</Link>
      </div>

      {mode === 'demo' && (
        <div className="notice info" style={{ marginBottom: 20 }}>
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <div>You're in <b>demo mode</b>. Changes are saved in this browser only. Connect Firebase from <Link to={`${ADMIN_PATH}/settings`} style={{ textDecoration: 'underline' }}>Settings</Link> or the <span className="code">.env</span> file to go live.</div>
        </div>
      )}

      <div className="kpis">
        <div className="kpi hot"><small>New leads</small><b>{newLeads.length}</b></div>
        <div className="kpi"><small>Cars for sale</small><b>{available.length}</b></div>
        <div className="kpi"><small>Sold</small><b>{cars.filter((c) => c.status === 'sold').length}</b></div>
        <div className="kpi"><small>Leads this week</small><b>{week}</b></div>
      </div>

      <div className="split-layout" style={{ gap: 18 }}>
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="eyebrow">Latest leads</span>
            <Link to={`${ADMIN_PATH}/leads`} className="link-line">All leads</Link>
          </div>
          {leads.slice(0, 6).map((l) => (
            <Link to={`${ADMIN_PATH}/leads`} key={l.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
              <div>
                <div style={{ fontWeight: 500 }}>{l.name} {l.status === 'new' && <span className="badge accent" style={{ height: 20, marginLeft: 6 }}>New</span>}</div>
                <div className="muted" style={{ fontSize: 13 }}>{LEAD_TYPES[l.type] || l.type}{l.carTitle ? ` · ${l.carTitle}` : ''}</div>
              </div>
              <span className="muted" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{timeAgo(l.createdAt)}</span>
            </Link>
          ))}
          {!leads.length && <p className="muted">No enquiries yet.</p>}
        </div>
        <div className="panel">
          <span className="eyebrow">Inventory value</span>
          <div className="display accent" style={{ fontSize: 56, lineHeight: 1 }}>{money(value, settings.currency)}</div>
          <div className="muted" style={{ fontSize: 13 }}>across {available.length} available cars</div>
          <div style={{ marginTop: 10 }}>
            {cars.slice(0, 5).map((c) => (
              <Link key={c.id} to={`${ADMIN_PATH}/cars/${c.id}`} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
                <img className="thumb" src={c.images?.[0]} alt="" style={{ width: 56, height: 40 }} />
                <span style={{ flex: 1, fontSize: 14 }}>{c.year} {c.make} {c.model}</span>
                <span className="muted" style={{ fontSize: 13 }}>{money(c.price, settings.currency)}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/* ─────────────────────────── Cars list ─────────────────────────── */
export function CarsList() {
  const { cars, settings, refreshCars } = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [seeding, setSeeding] = useState(false);

  const rows = useMemo(
    () =>
      cars
        .filter((c) => !status || c.status === status)
        .filter((c) => !q || `${c.year} ${c.make} ${c.model} ${c.vin || ''}`.toLowerCase().includes(q.toLowerCase())),
    [cars, q, status],
  );

  const act = async (fn, msg) => {
    try {
      await fn();
      await refreshCars();
      toast(msg);
    } catch (err) {
      toast(friendlyError(err), 'bad');
    }
  };

  const remove = (c) => {
    if (window.confirm(`Delete "${c.year} ${c.make} ${c.model}" permanently? This cannot be undone.`)) {
      act(() => deleteCar(c.id), 'Car deleted');
    }
  };

  const seed = async () => {
    setSeeding(true);
    await act(seedDemoCars, 'Sample cars added');
    setSeeding(false);
  };

  return (
    <>
      <div className="adm-top">
        <div>
          <span className="eyebrow">{cars.length} total</span>
          <h1 className="adm-title" style={{ marginTop: 10 }}>Cars</h1>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 14, top: 13, opacity: 0.5 }} />
            <input className="input" style={{ paddingLeft: 38, height: 42, width: 200 }} placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="select" style={{ height: 42, width: 150 }} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="available">Available</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold</option>
          </select>
          <Link to={`${ADMIN_PATH}/cars/new`} className="btn btn-primary btn-sm" style={{ '--h': '42px' }}><Plus size={15} /> Add car</Link>
        </div>
      </div>

      {cars.length === 0 ? (
        <div className="empty">
          <span className="display h-sm">No cars yet</span>
          <p className="muted" style={{ margin: 0 }}>Add your first car, or load the sample inventory to see how the site looks.</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to={`${ADMIN_PATH}/cars/new`} className="btn btn-primary btn-sm">Add a car</Link>
            {mode === 'live' && <button className="btn btn-ghost btn-sm" onClick={seed} disabled={seeding}>{seeding ? <span className="spin" /> : <><Database size={14} /> Load sample cars</>}</button>}
          </div>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Car</th><th>Price</th><th>Mileage</th><th>Status</th><th>Featured</th><th style={{ textAlign: 'right' }}>Actions</th></tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => nav(`${ADMIN_PATH}/cars/${c.id}`)}>
                      <img className="thumb" src={c.images?.[0]} alt="" />
                      <div>
                        <div style={{ fontWeight: 500 }}>{c.make} {c.model}</div>
                        <div className="muted" style={{ fontSize: 12 }}>{c.year} · {c.bodyType} · {c.fuel}</div>
                      </div>
                    </div>
                  </td>
                  <td>{money(c.price, settings.currency)}</td>
                  <td className="muted">{num(c.mileage)} mi</td>
                  <td>
                    <select className={`select status-select`} value={c.status} onChange={(e) => act(() => updateCar(c.id, { status: e.target.value }), `Marked ${e.target.value}`)} aria-label="Status">
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="sold">Sold</option>
                    </select>
                  </td>
                  <td>
                    <button className="icon-btn" onClick={() => act(() => updateCar(c.id, { featured: !c.featured }), c.featured ? 'Removed from featured' : 'Featured on home page')} aria-label="Toggle featured">
                      <Star size={17} fill={c.featured ? 'var(--accent)' : 'none'} color={c.featured ? 'var(--accent)' : 'currentColor'} />
                    </button>
                  </td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <a className="icon-btn" href={`/cars/${c.id}`} target="_blank" rel="noreferrer" aria-label="View on site"><ExternalLink size={16} /></a>
                    <Link className="icon-btn" to={`${ADMIN_PATH}/cars/${c.id}`} aria-label="Edit"><Pencil size={16} /></Link>
                    <button className="icon-btn danger" onClick={() => remove(c)} aria-label="Delete"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={6} className="muted" style={{ textAlign: 'center', padding: 40 }}>No cars match.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/* ─────────────────────────── Leads ─────────────────────────── */
const SKIP = new Set(['id', 'name', 'phone', 'email', 'message', 'type', 'status', 'createdAt', 'carId', 'carTitle']);

export function Leads() {
  const { leads, setLeads } = useLeads();
  const toast = useToast();
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const rows = leads.filter((l) => (!type || l.type === type) && (!status || l.status === status));

  const setLeadStatus = async (l, s) => {
    try {
      await updateLead(l.id, { status: s });
      setLeads((all) => all.map((x) => (x.id === l.id ? { ...x, status: s } : x)));
    } catch (err) {
      toast(friendlyError(err), 'bad');
    }
  };
  const remove = async (l) => {
    if (!window.confirm(`Delete the enquiry from ${l.name}? This cannot be undone.`)) return;
    try {
      await deleteLead(l.id);
      setLeads((all) => all.filter((x) => x.id !== l.id));
      toast('Lead deleted');
    } catch (err) {
      toast(friendlyError(err), 'bad');
    }
  };

  return (
    <>
      <div className="adm-top">
        <div>
          <span className="eyebrow">{leads.filter((l) => l.status === 'new').length} new</span>
          <h1 className="adm-title" style={{ marginTop: 10 }}>Leads</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <select className="select" style={{ height: 42, width: 160 }} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All types</option>
            {Object.entries(LEAD_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select className="select" style={{ height: 42, width: 150 }} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {rows.map((l) => {
          const extras = Object.entries(l).filter(([k, v]) => !SKIP.has(k) && v && !String(k).startsWith('photo'));
          const photos = Object.entries(l).filter(([k]) => k.startsWith('photo')).map(([, v]) => v);
          return (
            <div key={l.id} className={`lead-card ${l.status === 'new' ? 'is-new' : ''}`}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <b style={{ fontSize: 17 }}>{l.name}</b>
                  <span className="badge">{LEAD_TYPES[l.type] || l.type}</span>
                  <span className="muted" style={{ fontSize: 12 }}>{timeAgo(l.createdAt)}</span>
                </div>
                {l.carTitle && <Link to={`/cars/${l.carId}`} target="_blank" className="accent" style={{ fontSize: 14 }}>{l.carTitle} ↗</Link>}
                {l.message && <p style={{ margin: 0, fontSize: 15 }}>{l.message}</p>}
                {extras.length > 0 && (
                  <div className="lead-meta">{extras.map(([k, v]) => <span key={k}><span style={{ textTransform: 'capitalize' }}>{k.replace(/([A-Z])/g, ' $1')}</span>: <b style={{ color: 'var(--text)', fontWeight: 500 }}>{String(v)}</b></span>)}</div>
                )}
                {photos.length > 0 && <div style={{ display: 'flex', gap: 6 }}>{photos.map((p, i) => <a key={i} href={p} target="_blank" rel="noreferrer"><img src={p} alt="" className="thumb" /></a>)}</div>}
                <div className="lead-meta">
                  {l.phone && <a href={telLink(l.phone)}><Phone size={12} style={{ verticalAlign: -1 }} /> {l.phone}</a>}
                  {l.phone && <a href={waLink(l.phone, `Hi ${l.name}, thanks for contacting us${l.carTitle ? ` about the ${l.carTitle}` : ''}!`)} target="_blank" rel="noreferrer"><MessageCircle size={12} style={{ verticalAlign: -1 }} /> WhatsApp</a>}
                  {l.email && <a href={`mailto:${l.email}`}><Mail size={12} style={{ verticalAlign: -1 }} /> {l.email}</a>}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'end' }}>
                <select className="select status-select" value={l.status} onChange={(e) => setLeadStatus(l, e.target.value)} aria-label="Lead status">
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed</option>
                </select>
                <button className="icon-btn danger" onClick={() => remove(l)} aria-label="Delete lead"><Trash2 size={16} /></button>
              </div>
            </div>
          );
        })}
        {!rows.length && <div className="empty"><span className="display h-sm">Inbox zero</span><p className="muted" style={{ margin: 0 }}>No enquiries match.</p></div>}
      </div>
    </>
  );
}

/* ─────────────────────────── Settings ─────────────────────────── */
const SETTING_FIELDS = [
  ['name', 'Dealer name'], ['tagline', 'Tagline'], ['phone', 'Phone'], ['whatsapp', 'WhatsApp number (digits, with country code)'],
  ['email', 'Email'], ['address', 'Address'], ['hours', 'Opening hours'], ['currency', 'Currency code (USD, EUR, NGN, AED…)'],
  ['instagram', 'Instagram URL'], ['facebook', 'Facebook URL'],
  ['heroLine1', 'Hero line 1'], ['heroLine2', 'Hero line 2'], ['heroAccent', 'Hero accent (italic)'],
];

export function SettingsPage() {
  const { settings, refreshSettings } = useStore();
  const toast = useToast();
  const [form, setForm] = useState(settings);
  const [busy, setBusy] = useState(false);
  const [cfg, setCfg] = useState('');
  const [cfgErr, setCfgErr] = useState('');

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveSettings({ ...form, currency: form.currency.trim().toUpperCase() || 'USD' });
      await refreshSettings();
      toast('Settings saved');
    } catch (err) {
      toast(friendlyError(err), 'bad');
    } finally {
      setBusy(false);
    }
  };

  const connect = () => {
    setCfgErr('');
    try {
      // Accept either pure JSON or the `const firebaseConfig = {...}` snippet from the console.
      const body = cfg.slice(cfg.indexOf('{'), cfg.lastIndexOf('}') + 1);
      const parsed = JSON.parse(body.replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g, '$1"$2":').replace(/'/g, '"').replace(/,\s*}/g, '}'));
      if (!parsed.apiKey || !parsed.projectId || !parsed.appId) throw new Error('missing');
      saveBrowserConfig(parsed);
      window.location.reload();
    } catch {
      setCfgErr('That does not look like a Firebase config. It needs apiKey, projectId and appId.');
    }
  };

  return (
    <>
      <div className="adm-top">
        <div>
          <span className="eyebrow">Site</span>
          <h1 className="adm-title" style={{ marginTop: 10 }}>Settings</h1>
        </div>
      </div>
      <div className="editor">
        <form className="panel" onSubmit={save}>
          <span className="eyebrow">Dealer details</span>
          <div className="grid-2">
            {SETTING_FIELDS.map(([k, label]) => (
              <div className="field" key={k}>
                <label htmlFor={`s-${k}`}>{label}</label>
                <input id={`s-${k}`} className="input" value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
              </div>
            ))}
          </div>
          <button className="btn btn-primary" disabled={busy} style={{ alignSelf: 'start' }}>{busy ? <span className="spin" /> : 'Save settings'}</button>
        </form>

        <div className="editor-side">
          <div className="panel">
            <span className="eyebrow">Firebase connection</span>
            <span className={`mode-badge ${mode}`} style={{ alignSelf: 'start' }}>{mode === 'live' ? 'Live' : 'Demo mode'}</span>
            {mode === 'live' ? (
              <div style={{ fontSize: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div>Project: <span className="code">{projectId}</span></div>
                <div>Config from: <b>{configSource === 'env' ? '.env file (all visitors)' : 'this browser only'}</b></div>
                <div>Photo uploads: <b>{hasStorage ? 'Firebase Storage' : 'stored inline (no Storage bucket)'}</b></div>
                {configSource === 'browser' && (
                  <button className="btn btn-ghost btn-sm" style={{ marginTop: 8, alignSelf: 'start' }} onClick={() => { clearBrowserConfig(); window.location.reload(); }}>Disconnect (back to demo)</button>
                )}
              </div>
            ) : (
              <>
                <p className="muted" style={{ fontSize: 14, margin: 0 }}>
                  The proper way is to put your keys in <span className="code">.env</span> (see README), so every visitor sees live data. To try it quickly, paste your Firebase web config here. It is saved in <b>this browser only</b>.
                </p>
                <textarea className="textarea" style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12 }} placeholder={'{\n  apiKey: "…",\n  authDomain: "…",\n  projectId: "…",\n  storageBucket: "…",\n  appId: "…"\n}'} value={cfg} onChange={(e) => setCfg(e.target.value)} />
                {cfgErr && <div className="notice bad"><AlertCircle size={16} /> {cfgErr}</div>}
                <button className="btn btn-primary btn-sm" onClick={connect} disabled={!cfg.trim()}>Connect & switch to live</button>
              </>
            )}
          </div>
          {mode === 'demo' && (
            <div className="panel">
              <span className="eyebrow">Demo data</span>
              <p className="muted" style={{ fontSize: 14, margin: 0 }}>Wipe the demo admin, cars, leads and settings in this browser and start fresh.</p>
              <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'start' }} onClick={() => {
                if (window.confirm('Delete all demo data in this browser? This cannot be undone.')) { resetDemo(); window.location.reload(); }
              }}>Reset demo data</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
