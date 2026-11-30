import { Link } from 'react-router-dom';
import { useStore } from '../context/Store';
import { telLink, waLink } from '../lib/format';

export default function Footer() {
  const { settings } = useStore();
  const word = settings.name.split(' ')[0];
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="serif" style={{ fontSize: 34, lineHeight: 1.05, margin: '0 0 20px', maxWidth: 360 }}>
              {settings.tagline} <span className="serif-i accent">Every car, hand-picked.</span>
            </p>
            <Link to="/cars" className="btn btn-primary btn-sm">
              Browse inventory <span className="arrow">→</span>
            </Link>
          </div>
          <div>
            <h5>Explore</h5>
            <ul>
              <li><Link to="/cars">Inventory</Link></li>
              <li><Link to="/sell">Sell / Trade-in</Link></li>
              <li><Link to="/financing">Financing</Link></li>
              <li><Link to="/garage">Your garage</Link></li>
              <li><Link to="/faq">FAQ</Link></li>
            </ul>
          </div>
          <div>
            <h5>Visit</h5>
            <ul>
              <li className="muted">{settings.address}</li>
              <li className="muted">{settings.hours}</li>
            </ul>
          </div>
          <div>
            <h5>Talk to us</h5>
            <ul>
              <li><a href={telLink(settings.phone)}>{settings.phone}</a></li>
              <li><a href={waLink(settings.whatsapp)} target="_blank" rel="noreferrer">WhatsApp</a></li>
              <li><a href={`mailto:${settings.email}`}>{settings.email}</a></li>
              {settings.instagram && <li><a href={settings.instagram} target="_blank" rel="noreferrer">Instagram</a></li>}
              {settings.facebook && <li><a href={settings.facebook} target="_blank" rel="noreferrer">Facebook</a></li>}
            </ul>
          </div>
        </div>
        <div className="footer-word" aria-hidden="true">
          {[...word].map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {settings.name}. All rights reserved.</span>
          <span>
            <Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
