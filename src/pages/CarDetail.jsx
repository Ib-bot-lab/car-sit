import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Heart, Phone, MessageCircle, Share2, Check, CalendarClock, HandCoins, X } from 'lucide-react';
import { useStore } from '../context/Store';
import { getCar } from '../lib/api';
import CarCard, { StatusBadge } from '../components/CarCard';
import LeadForm from '../components/LeadForm';
import Modal from '../components/Modal';
import { SplitText, useReveal } from '../lib/motion';
import { money, num, carTitle, monthlyPayment, waLink, telLink } from '../lib/format';

function LoanCalc({ price, currency }) {
  const [down, setDown] = useState(Math.round((price * 0.3) / 100000) * 100000);
  const [rate, setRate] = useState(24);
  const [term, setTerm] = useState(36);
  const pay = monthlyPayment(price - down, rate, term);
  return (
    <div className="panel">
      <span className="eyebrow">Estimate your payment</span>
      <div className="calc-out" style={{ margin: '14px 0 4px', fontSize: 'clamp(38px, 4vw, 56px)' }}>
        {money(pay, currency)}<span className="serif-i muted" style={{ fontSize: 22 }}> /mo</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 18 }}>
        <div className="field">
          <div className="range-row"><span>Down payment</span><b>{money(down, currency)}</b></div>
          <input type="range" min={0} max={price} step={100000} value={down} onChange={(e) => setDown(+e.target.value)} />
        </div>
        <div className="field">
          <div className="range-row"><span>Interest rate</span><b>{rate}%</b></div>
          <input type="range" min={5} max={40} step={0.5} value={rate} onChange={(e) => setRate(+e.target.value)} />
        </div>
        <div className="pills">
          {[12, 24, 36, 48, 60].map((t) => (
            <button key={t} className={`pill ${term === t ? 'on' : ''}`} onClick={() => setTerm(t)}>{t} mo</button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CarDetail() {
  const { id } = useParams();
  const { cars, settings, garage, toggleGarage, loading } = useStore();
  const [car, setCar] = useState(() => cars.find((c) => c.id === id) || null);
  const [checked, setChecked] = useState(!!car);
  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [modal, setModal] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setIdx(0);
    const local = cars.find((c) => c.id === id);
    if (local) {
      setCar(local);
      setChecked(true);
    } else if (!loading) {
      getCar(id).then((c) => {
        setCar(c);
        setChecked(true);
      });
    }
  }, [id, cars, loading]);

  const ref = useReveal([car?.id]);

  if (!car) {
    return (
      <div className="container page-head" style={{ minHeight: '70vh' }}>
        {checked ? (
          <>
            <h1 className="display h-lg">Car not found</h1>
            <p className="lead">It may have been sold or removed.</p>
            <Link to="/cars" className="btn btn-primary">Back to inventory</Link>
          </>
        ) : (
          <div className="skeleton" style={{ height: '60vh' }} />
        )}
      </div>
    );
  }

  const imgs = car.images?.length ? car.images : [];
  const title = carTitle(car);
  const saved = garage.includes(car.id);
  const similar = cars
    .filter((c) => c.id !== car.id && c.status !== 'sold')
    .map((c) => ({ c, score: (c.bodyType === car.bodyType ? 2 : 0) + (c.make === car.make ? 2 : 0) - Math.abs(c.price - car.price) / 100000 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.c);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title, url }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const specs = [
    ['Make', car.make], ['Model', car.model], ['Year', car.year], ['Body type', car.bodyType],
    ['Engine', car.engine], ['Horsepower', car.horsepower && `${car.horsepower} hp`], ['Transmission', car.transmission],
    ['Drivetrain', car.drivetrain], ['Fuel', car.fuel], ['Mileage', `${num(car.mileage)} km`], ['Color', car.color],
    ['Seats', car.seats], ['Doors', car.doors], ['Condition', car.condition], ['VIN', car.vin],
  ].filter(([, v]) => v !== undefined && v !== '' && v !== null);

  const go = (d) => setIdx((i) => (i + d + imgs.length) % imgs.length);

  return (
    <div ref={ref} className="detail">
      <div className="container">
        <Link to="/cars" className="link-line" style={{ margin: '20px 0 26px' }}><ArrowLeft size={14} /> All cars</Link>

        <div className="gallery">
          <div className="gallery-main" onClick={() => imgs.length && setLightbox(true)} data-cursor="view" data-cursor-label="Zoom">
            {imgs[idx] ? <img key={idx} src={imgs[idx]} alt={title} /> : <div className="muted" style={{ display: 'grid', placeItems: 'center', height: '100%' }}>No photos yet</div>}
            <div className="car-badges"><StatusBadge status={car.status} />{car.condition && <span className="badge">{car.condition}</span>}</div>
            {imgs.length > 1 && (
              <div className="gallery-nav" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => go(-1)} aria-label="Previous photo"><ArrowLeft size={18} /></button>
                <button onClick={() => go(1)} aria-label="Next photo"><ArrowRight size={18} /></button>
              </div>
            )}
          </div>
          {imgs.length > 1 && (
            <div className="thumbs">
              {imgs.map((src, i) => (
                <button key={i} className={i === idx ? 'on' : ''} onClick={() => setIdx(i)} aria-label={`Photo ${i + 1}`}><img src={src} alt="" /></button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 40 }}>
            <div>
              <div className="serif-i muted" style={{ fontSize: 26 }}>{car.year} · {car.make}</div>
              <h1 className="display h-lg"><SplitText text={car.model} /></h1>
            </div>

            <div className="spec-strip reveal">
              <div><small>Year</small><b>{car.year}</b></div>
              <div><small>Mileage</small><b>{num(car.mileage)} km</b></div>
              <div><small>Fuel</small><b>{car.fuel}</b></div>
              <div><small>Gearbox</small><b>{car.transmission}</b></div>
              <div><small>Power</small><b>{car.horsepower ? `${car.horsepower} hp` : '—'}</b></div>
            </div>

            {car.description && (
              <div className="reveal">
                <span className="eyebrow">Overview</span>
                <p className="serif" style={{ fontSize: 'clamp(24px, 2.4vw, 34px)', lineHeight: 1.2, marginTop: 16 }}>{car.description}</p>
              </div>
            )}

            {car.features?.length > 0 && (
              <div className="reveal">
                <span className="eyebrow">Features</span>
                <ul className="feature-list" style={{ marginTop: 18 }}>
                  {car.features.map((f) => <li key={f}><Check size={16} /> {f}</li>)}
                </ul>
              </div>
            )}

            <div className="reveal">
              <span className="eyebrow">Specifications</span>
              <table className="spec-table" style={{ marginTop: 10 }}>
                <tbody>{specs.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody>
              </table>
            </div>

            {car.status !== 'sold' && <div className="reveal"><LoanCalc price={car.price} currency={settings.currency} /></div>}
          </div>

          <aside className="detail-side">
            <div className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <span className="eyebrow">Price</span>
                <button className={`fav-btn ${saved ? 'on' : ''}`} style={{ position: 'static' }} onClick={() => toggleGarage(car.id)} aria-label="Save to garage">
                  <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
                </button>
              </div>
              <div className="display accent" style={{ fontSize: 'clamp(40px, 4.4vw, 60px)', lineHeight: 1, margin: '6px 0 6px' }}>{money(car.price, settings.currency)}</div>
              <div className="muted" style={{ fontSize: 14, marginBottom: 20 }}>
                or about {money(monthlyPayment(car.price * 0.7, 24, 36), settings.currency)}/mo with 30% down
              </div>
              {car.status === 'sold' ? (
                <div className="notice bad">This car has been sold. <Link to="/cars" style={{ textDecoration: 'underline' }}>See similar cars</Link></div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <a className="btn btn-primary" href={telLink(settings.phone)}><Phone size={15} /> Call now</a>
                  <a className="btn btn-light" href={waLink(settings.whatsapp, `Hi! I'm interested in the ${title} (${window.location.href})`)} target="_blank" rel="noreferrer"><MessageCircle size={15} /> WhatsApp</a>
                  <div className="action-grid">
                    <button className="btn btn-ghost btn-sm" onClick={() => setModal('test-drive')}><CalendarClock size={14} /> Test drive</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setModal('offer')}><HandCoins size={14} /> Make offer</button>
                  </div>
                </div>
              )}
              <button className="link-line" style={{ marginTop: 18 }} onClick={share}><Share2 size={13} /> {copied ? 'Link copied!' : 'Share this car'}</button>
            </div>
            {car.status !== 'sold' && (
              <div className="panel">
                <span className="eyebrow">Ask about this car</span>
                <div style={{ marginTop: 16 }}>
                  <LeadForm type="contact" car={car} defaultMessage={`Hi, I'm interested in the ${title}. Is it still available?`} />
                </div>
              </div>
            )}
          </aside>
        </div>

        {similar.length > 0 && (
          <section className="section" style={{ paddingBottom: 40 }}>
            <div className="section-head">
              <div>
                <span className="eyebrow">You might also like</span>
                <h2 className="display h-md">Similar cars</h2>
              </div>
            </div>
            <div className="car-grid">{similar.map((c) => <div className="reveal" key={c.id}><CarCard car={c} /></div>)}</div>
          </section>
        )}
      </div>

      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(false)}>
          <button className="btn btn-ghost btn-icon close" aria-label="Close"><X size={18} /></button>
          <img src={imgs[idx]} alt={title} onClick={(e) => { e.stopPropagation(); go(1); }} />
        </div>
      )}
      {modal === 'test-drive' && (
        <Modal title="Book a test drive" onClose={() => setModal(null)}>
          <LeadForm
            type="test-drive"
            car={car}
            submitLabel="Request test drive"
            defaultMessage={`I'd like to test drive the ${title}.`}
            extra={
              <div className="grid-2">
                <div className="field"><label>Preferred date</label><input type="date" name="date" className="input" min={new Date().toISOString().slice(0, 10)} /></div>
                <div className="field"><label>Time</label><select name="time" className="select"><option>Morning</option><option>Afternoon</option><option>Evening</option></select></div>
              </div>
            }
          />
        </Modal>
      )}
      {modal === 'offer' && (
        <Modal title="Make an offer" onClose={() => setModal(null)}>
          <LeadForm
            type="offer"
            car={car}
            submitLabel="Send offer"
            extra={<div className="field"><label>Your offer ({settings.currency})</label><input type="number" name="offer" className="input" placeholder={String(Math.round(car.price * 0.95))} /></div>}
          />
        </Modal>
      )}
    </div>
  );
}
