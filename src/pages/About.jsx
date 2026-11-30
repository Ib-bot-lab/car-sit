import { Link } from 'react-router-dom';
import { useStore } from '../context/Store';
import { SplitText, WordReveal, Counter, useReveal } from '../lib/motion';
import { ABOUT_IMAGE, u } from '../data/demo';

const TEAM = [
  { n: 'Marco Bellini', r: 'Founder & Head buyer', i: 'MB' },
  { n: 'Lena Hart', r: 'Sales director', i: 'LH' },
  { n: 'Ade Okafor', r: 'Master technician', i: 'AO' },
  { n: 'Priya Shah', r: 'Finance manager', i: 'PS' },
];

export default function About() {
  const { settings } = useStore();
  const ref = useReveal();
  return (
    <div ref={ref}>
      <header className="page-head container">
        <span className="eyebrow">About {settings.name}</span>
        <h1 className="display h-xl"><SplitText text="Since 2009" /></h1>
      </header>

      <section className="container">
        <div className="cta-card reveal" style={{ minHeight: '80vh' }}>
          <img className="bg" src={ABOUT_IMAGE} alt="Our showroom" />
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', gap: 20, flexWrap: 'wrap', alignItems: 'end' }}>
            <h2 className="serif" style={{ fontSize: 'clamp(34px, 4vw, 60px)', fontWeight: 400, margin: 0, lineHeight: 1, maxWidth: 700 }}>
              A garage that grew into a <span className="serif-i accent">showroom.</span>
            </h2>
            <span className="eyebrow">{settings.address}</span>
          </div>
        </div>
      </section>

      <section className="section container">
        <WordReveal text="It started with one *mechanic*, one lift and a simple rule: never sell a car you wouldn't put your own family in. Fifteen years later, that rule *still* decides every car on our floor." />
        <div className="stats" style={{ marginTop: 80 }}>
          <div className="stat reveal"><div className="stat-num"><Counter to={1200} suffix="+" /></div><div className="muted">Cars delivered</div></div>
          <div className="stat reveal"><div className="stat-num"><Counter to={15} /></div><div className="muted">Years</div></div>
          <div className="stat reveal"><div className="stat-num"><Counter to={18} /></div><div className="muted">Team members</div></div>
          <div className="stat reveal"><div className="stat-num"><Counter to={640} suffix="★" /></div><div className="muted">Five-star reviews</div></div>
        </div>
      </section>

      <section className="section container" style={{ paddingTop: 0 }}>
        <div className="section-head"><div><span className="eyebrow">The people</span><h2 className="display h-md">Meet the team</h2></div></div>
        <div className="car-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
          {TEAM.map((t, i) => (
            <div key={t.n} className="car-card reveal">
              <div className="car-media" style={{ aspectRatio: '4 / 5', display: 'grid', placeItems: 'center', background: `linear-gradient(160deg, ${['#bfdbfe', '#c7d2fe', '#bae6fd', '#dbeafe'][i]}, var(--card))` }}>
                <span className="display accent" style={{ fontSize: 120, opacity: 0.85 }}>{t.i}</span>
              </div>
              <div className="car-body">
                <h3 className="serif" style={{ fontSize: 26, margin: 0, fontWeight: 400 }}>{t.n}</h3>
                <span className="muted" style={{ fontSize: 13 }}>{t.r}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 80 }}>
        <div className="cta-card reveal" style={{ minHeight: '50vh' }}>
          <img className="bg" src={u('1503376780353-7e6692767b70', 1800)} alt="" loading="lazy" />
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'end', gap: 20, flexWrap: 'wrap' }}>
            <h2 className="display h-lg">Come say <span className="serif-i accent" style={{ textTransform: 'none' }}>hello.</span></h2>
            <Link to="/contact" className="btn btn-light">Visit us <span className="arrow">→</span></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
