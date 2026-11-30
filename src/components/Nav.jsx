import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Phone, X } from 'lucide-react';
import { useStore } from '../context/Store';
import { getLenis } from '../lib/motion';
import { telLink } from '../lib/format';

const LINKS = [
  { to: '/cars', label: 'Inventory' },
  { to: '/sell', label: 'Sell' },
  { to: '/financing', label: 'Finance' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Nav() {
  const { settings, garage } = useStore();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const loc = useLocation();

  useEffect(() => setOpen(false), [loc.pathname]);

  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 300 && y > last);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const l = getLenis();
    if (open) l?.stop();
    else l?.start();
    document.body.style.overflow = open ? 'hidden' : '';
  }, [open]);

  const [first, ...rest] = settings.name.split(' ');

  return (
    <>
      <header className={`nav ${hidden && !open ? 'hidden' : ''}`}>
        <Link to="/" className="logo" aria-label={`${settings.name} home`}>
          <span className="logo-mark">{first[0]?.toLowerCase()}</span>
          <span>
            {first} <span className="serif-i muted">{rest.join(' ')}</span>
          </span>
        </Link>
        <nav className="nav-pill" aria-label="Main">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className="nav-link">
              {l.label}
            </NavLink>
          ))}
          <NavLink to="/garage" className="nav-link" aria-label="Saved cars">
            Garage{garage.length > 0 && <span className="count">{garage.length}</span>}
          </NavLink>
          <a href={telLink(settings.phone)} className="nav-cta">
            <Phone size={13} /> Call
          </a>
          <button className="nav-burger" onClick={() => setOpen(true)} aria-label="Open menu">
            <span />
          </button>
        </nav>
      </header>

      <div className={`menu ${open ? 'open' : ''}`} aria-hidden={!open}>
        <button className="btn btn-ghost btn-icon menu-close" onClick={() => setOpen(false)} aria-label="Close menu">
          <X size={18} />
        </button>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[{ to: '/', label: 'Home' }, ...LINKS, { to: '/garage', label: 'Garage' }].map((l, i) => (
            <Link key={l.to} to={l.to} className="menu-link">
              <small>0{i + 1}</small>
              {l.label}
            </Link>
          ))}
        </div>
        <div className="muted" style={{ fontSize: 14 }}>
          {settings.phone} · {settings.email}
        </div>
      </div>
    </>
  );
}
