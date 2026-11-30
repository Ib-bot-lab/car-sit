import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useStore } from '../context/Store';
import CarCard from '../components/CarCard';
import { SplitText, useReveal } from '../lib/motion';
import { money, num } from '../lib/format';

const ROWS = [
  ['Price', (c, cur) => money(c.price, cur), 'min', (c) => c.price],
  ['Year', (c) => c.year, 'max', (c) => c.year],
  ['Mileage', (c) => `${num(c.mileage)} mi`, 'min', (c) => c.mileage],
  ['Power', (c) => (c.horsepower ? `${c.horsepower} hp` : '—'), 'max', (c) => c.horsepower || 0],
  ['Engine', (c) => c.engine || '—'],
  ['Fuel', (c) => c.fuel],
  ['Gearbox', (c) => c.transmission],
  ['Drivetrain', (c) => c.drivetrain || '—'],
  ['Body', (c) => c.bodyType],
  ['Seats', (c) => c.seats || '—', 'max', (c) => c.seats || 0],
  ['Condition', (c) => c.condition],
];

export default function Garage() {
  const { cars, garage, settings } = useStore();
  const saved = cars.filter((c) => garage.includes(c.id));
  const [picked, setPicked] = useState([]);
  const ref = useReveal([saved.length]);
  const compare = saved.filter((c) => picked.includes(c.id));

  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 3 ? p : [...p, id]));

  return (
    <div ref={ref} className="container" style={{ paddingBottom: 100 }}>
      <header className="page-head">
        <span className="eyebrow">Your garage</span>
        <h1 className="display h-xl"><SplitText text="Saved cars" /></h1>
        <p className="lead">Tap the heart on any car to save it here. Pick up to 3 to compare side by side.</p>
      </header>

      {saved.length === 0 ? (
        <div className="empty">
          <span className="display h-sm">Your garage is empty</span>
          <p className="muted" style={{ margin: 0 }}>Save cars you like and they'll wait for you here.</p>
          <Link to="/cars" className="btn btn-primary btn-sm">Browse cars</Link>
        </div>
      ) : (
        <>
          <div className="car-grid">
            {saved.map((c) => (
              <div key={c.id} className="reveal" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <CarCard car={c} />
                <button className={`pill ${picked.includes(c.id) ? 'on' : ''}`} onClick={() => toggle(c.id)} style={{ alignSelf: 'start' }}>
                  {picked.includes(c.id) ? <><Check size={12} style={{ verticalAlign: -2 }} /> Comparing</> : 'Add to compare'}
                </button>
              </div>
            ))}
          </div>

          {compare.length >= 2 && (
            <section className="section" style={{ paddingBottom: 0 }}>
              <div className="section-head"><div><span className="eyebrow">Head to head</span><h2 className="display h-md">Compare</h2></div></div>
              <div className="panel scroll-x" data-lenis-prevent>
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th />
                      {compare.map((c) => (
                        <td key={c.id}>
                          <img src={c.images?.[0]} alt="" style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover', borderRadius: 12, marginBottom: 10 }} />
                          <Link to={`/cars/${c.id}`} className="serif" style={{ fontSize: 22 }}>{c.year} {c.make} {c.model}</Link>
                        </td>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ROWS.map(([label, fmt, best, val]) => {
                      let bestVal = null;
                      if (best) {
                        const vals = compare.map(val);
                        bestVal = best === 'min' ? Math.min(...vals) : Math.max(...vals);
                      }
                      return (
                        <tr key={label}>
                          <th>{label}</th>
                          {compare.map((c) => (
                            <td key={c.id} className={best && val(c) === bestVal ? 'best' : ''}>{fmt(c, settings.currency)}</td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
