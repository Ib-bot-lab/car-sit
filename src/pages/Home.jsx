import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search, ShieldCheck, Wrench, Truck, BadgeDollarSign } from 'lucide-react';
import { useStore } from '../context/Store';
import CarCard from '../components/CarCard';
import { SplitText, WordReveal, Counter, useReveal, gsap, ScrollTrigger, prefersReduced, useMagnetic } from '../lib/motion';
import { money } from '../lib/format';
import { HERO_IMAGE, ABOUT_IMAGE, SELL_IMAGE } from '../data/demo';

const BODY_TYPES = ['SUV', 'Sedan', 'Coupe', 'Hatchback', 'Pickup', 'Classic'];
const BRANDS = ['Porsche', 'Lamborghini', 'Mercedes-AMG', 'McLaren', 'BMW', 'Audi', 'Tesla', 'Ford', 'Toyota', 'Chevrolet'];

const SLIDE_MS = 6000;

function Hero({ ready }) {
  const { cars, settings } = useStore();
  const nav = useNavigate();
  const [make, setMake] = useState('');
  const [body, setBody] = useState('');
  const [max, setMax] = useState('');
  const [idx, setIdx] = useState(0);
  const [prev, setPrev] = useState(-1);
  const ref = useRef(null);
  const magnet = useMagnetic(0.25);

  const available = cars.filter((c) => c.status !== 'sold');
  const withPhoto = available.filter((c) => c.images?.[0]);
  const featured = withPhoto.filter((c) => c.featured);
  const slides = (featured.length >= 2 ? featured : withPhoto).slice(0, 4);
  const makes = [...new Set(cars.map((c) => c.make))].sort();
  const active = Math.min(idx, Math.max(slides.length - 1, 0));
  const car = slides[active];

  const go = (i) => {
    if (i === active) return;
    setPrev(active);
    setIdx(i);
  };

  // Auto-advance the showcase.
  useEffect(() => {
    if (!ready || slides.length < 2 || prefersReduced()) return;
    const t = setTimeout(() => go((active + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, ready, slides.length]);

  useLayoutEffect(() => {
    if (!ready || prefersReduced()) return;
    const ctx = gsap.context(() => {
      gsap.from('.hx-kicker, .hx-sub, .hx-ctas > *, .hx-bottom > *', { y: 30, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07, delay: 0.55 });
      gsap.from('.hx-media', { scale: 1.18, duration: 2.2, ease: 'expo.out' });
      gsap.from('.hx-search, .hx-stats > *', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06, delay: 1 });
      // Parallax: background drifts slower than the page; headline fades as you scroll away.
      gsap.to('.hx-media', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hx-top', { y: -80, opacity: 0, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom 20%', scrub: true } });
    }, ref);
    return () => ctx.revert();
  }, [ready]);

  const search = (e) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (make) q.set('make', make);
    if (body) q.set('body', body);
    if (max) q.set('max', max);
    nav(`/cars?${q}`);
  };

  return (
    <>
      <section className="hx" ref={ref} style={{ '--dur': `${SLIDE_MS}ms` }}>
        <div className="hx-media" aria-hidden="true">
          {slides.length ? (
            slides.map((c, i) => (
              <div key={c.id} className={`hx-slide ${i === active ? 'on' : ''} ${i === prev && i !== active ? 'prev' : ''}`}>
                <img src={c.images[0]} alt="" loading={i === 0 ? 'eager' : 'lazy'} />
              </div>
            ))
          ) : (
            <div className="hx-slide on"><img src={HERO_IMAGE} alt="" /></div>
          )}
        </div>
        <div className="hx-shade" />

        <div className="container hx-top">
          <div className="hx-kicker">
            <b>New</b> {available.length} cars in stock<span className="hx-kicker-more"> · fresh arrivals every week</span>
          </div>
          <h1 className="display hx-title" aria-label={`${settings.heroLine1} ${settings.heroLine2} ${settings.heroAccent}`}>
            {ready ? (
              <>
                <SplitText text={`${settings.heroLine1} ${settings.heroLine2}`} delay={0.35} stagger={0.03} />
                <span className="serif-i"><SplitText text={settings.heroAccent} delay={0.7} stagger={0.025} /></span>
              </>
            ) : (
              <span style={{ visibility: 'hidden' }}>
                {settings.heroLine1} {settings.heroLine2}
                <span className="serif-i">{settings.heroAccent}</span>
              </span>
            )}
          </h1>
          <p className="hx-sub">
            Hand-picked, 150-point inspected cars with honest prices, flexible finance and delivery to your door.
          </p>
          <div className="hx-ctas">
            <Link to="/cars" className="btn btn-primary">Browse inventory <span className="arrow">→</span></Link>
            <Link to="/sell" className="btn btn-glass">Sell your car</Link>
          </div>
        </div>

        <div className="container hx-bottom">
          {car && (
            <div className="hx-info" key={car.id}>
              <span className="serif-i hx-anim">Featured · {car.year} {car.make}</span>
              <span className="display hx-anim">{car.model}</span>
              <div className="hx-info-row hx-anim">
                <span className="hx-price">{money(car.price, settings.currency)}</span>
                <Link to={`/cars/${car.id}`} className="hx-view" data-cursor="view">View car <ArrowUpRight size={14} /></Link>
              </div>
            </div>
          )}
          {slides.length > 1 && (
            <div className="hx-tabs" role="tablist" aria-label="Featured cars">
              {slides.map((c, i) => (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={i === active}
                  className={`hx-tab ${i === active ? 'on' : ''} ${i < active ? 'done' : ''}`}
                  onClick={() => go(i)}
                >
                  <span>0{i + 1} · {c.make}</span>
                  <span className="bar"><i key={i === active ? `on-${active}` : 'off'} /></span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="hx-after">
        <form className="hx-search" onSubmit={search} role="search">
          <label className="fld">
            <small>Make</small>
            <select value={make} onChange={(e) => setMake(e.target.value)}>
              <option value="">Any make</option>
              {makes.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label className="fld">
            <small>Body type</small>
            <select value={body} onChange={(e) => setBody(e.target.value)}>
              <option value="">Any body</option>
              {BODY_TYPES.map((b) => <option key={b}>{b}</option>)}
            </select>
          </label>
          <label className="fld">
            <small>Budget</small>
            <select value={max} onChange={(e) => setMax(e.target.value)}>
              <option value="">Any price</option>
              {[30000, 50000, 100000, 200000].map((p) => (
                <option key={p} value={p}>Under {money(p, settings.currency)}</option>
              ))}
            </select>
          </label>
          <button className="btn btn-primary" ref={magnet}>
            <Search size={16} /> Search
          </button>
        </form>
        <div className="container hx-stats">
          <div><b>{available.length}</b> cars in stock</div>
          <div><b>150</b> point inspection</div>
          <div><b>3.9%</b> APR from</div>
          <div><b>24h</b> trade-in offer</div>
        </div>
      </div>
    </>
  );
}

function Marquee() {
  const items = [...BRANDS, ...BRANDS];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {items.map((b, i) => (
          <span key={i} className={`marquee-item ${i % 2 ? 'outline' : ''}`}>{b}</span>
        ))}
      </div>
    </div>
  );
}

function Showcase() {
  const { cars } = useStore();
  const featured = cars.filter((c) => c.status !== 'sold').sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)).slice(0, 6);
  const wrap = useRef(null);
  const track = useRef(null);

  useLayoutEffect(() => {
    if (!featured.length || prefersReduced()) return;
    // Desktop: pin the section and translate the row as you scroll down.
    // Phones/tablets: no pin, the row is a native swipeable carousel (see .h-scroll CSS).
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const dist = () => Math.max(0, track.current.scrollWidth - window.innerWidth);
      gsap.to(track.current, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrap.current,
          start: 'top top',
          end: () => `+=${dist()}`,
          scrub: 0.6,
          pin: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          // Measure this pin before any trigger below it, so their positions include the pin's extra scroll space.
          refreshPriority: 1,
        },
      });
    });
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, [featured.length]);

  if (!featured.length) return null;
  return (
    <section className="h-scroll" ref={wrap}>
      <div className="h-track" ref={track}>
        <div className="h-intro">
          <span className="eyebrow">Featured</span>
          <h2 className="display h-lg">Fresh <br /><span className="serif-i accent" style={{ textTransform: 'none' }}>off the</span><br /> truck</h2>
          <p className="muted">Hand-picked this month. Every one inspected, detailed and ready to drive home.</p>
          <Link to="/cars" className="link-line">All inventory <ArrowUpRight size={14} /></Link>
        </div>
        {featured.map((c) => (
          <CarCard key={c.id} car={c} className="h-card" />
        ))}
      </div>
    </section>
  );
}

function Orb() {
  const ref = useRef(null);
  useLayoutEffect(() => {
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          invalidateOnRefresh: true,
          refreshPriority: -1,
        },
      });
      tl.to('.orb', { width: '100vw', height: '100vh', borderRadius: 0, ease: 'power2.inOut' })
        .to('.orb img', { scale: 1, ease: 'none' }, 0)
        .fromTo('.orb-text', { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, ease: 'power2.out' }, 0.2)
        .fromTo('.orb-caption', { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, 0.6);
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section className="orb-section" ref={ref}>
      <div className="orb-sticky">
        <div className="orb">
          <img src={ABOUT_IMAGE} alt="" loading="lazy" />
        </div>
        <div className="orb-text">
          <h2 className="display h-xl">150-point</h2>
          <div className="serif-i" style={{ fontSize: 'clamp(30px, 4vw, 64px)' }}>inspection on every car.</div>
        </div>
        <div className="orb-caption">
          <span>Engine · Chassis · Electrics</span>
          <span>Certified by master techs</span>
        </div>
      </div>
    </section>
  );
}

const WHY = [
  { icon: ShieldCheck, t: 'Certified & warrantied', d: '12-month powertrain warranty and a full history report on every car we sell.' },
  { icon: BadgeDollarSign, t: 'Honest pricing', d: 'Priced against live market data. No hidden fees, no pressure, no games.' },
  { icon: Wrench, t: 'In-house workshop', d: 'Our technicians inspect, service and detail each car before it reaches the floor.' },
  { icon: Truck, t: 'Delivered to you', d: 'Buy online or in person, then we bring it to your driveway anywhere in the country.' },
];

const QUOTES = [
  { q: 'Smoothest car purchase I have ever had. The car was exactly as described, down to the last scratch.', n: 'Daniel K.', r: 'Bought a 911' },
  { q: 'They gave me a fair trade-in offer in a day and handled every bit of the paperwork.', n: 'Amara O.', r: 'Traded in & upgraded' },
  { q: 'Financing was approved the same afternoon. Zero pressure, just good people who love cars.', n: 'Chris T.', r: 'Bought an M5' },
];

export default function Home({ ready }) {
  const { cars } = useStore();
  const ref = useReveal([cars.length]);

  useLayoutEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 500);
    return () => clearTimeout(t);
  }, [cars.length]);

  const counts = BODY_TYPES.map((b) => [b, cars.filter((c) => c.bodyType === b && c.status !== 'sold').length]);
  const sold = cars.filter((c) => c.status === 'sold').length;

  return (
    <div ref={ref}>
      <Hero ready={ready} />
      <Marquee />

      <section className="section">
        <div className="container">
          <span className="eyebrow reveal" style={{ display: 'block', marginBottom: 28 }}>Who we are</span>
          <WordReveal text="We don't sell cars off a lot. We *hunt* them down, inspect every bolt, and hand you the keys to something you'll *love* driving for years." />
          <div className="stats" style={{ marginTop: 'clamp(50px, 8vw, 110px)' }}>
            <div className="stat reveal"><div className="stat-num"><Counter to={1200 + sold} suffix="+" /></div><div className="muted">Cars delivered</div></div>
            <div className="stat reveal"><div className="stat-num"><Counter to={15} /></div><div className="muted">Years in business</div></div>
            <div className="stat reveal"><div className="stat-num"><Counter to={150} /></div><div className="muted">Inspection points</div></div>
            <div className="stat reveal"><div className="stat-num"><Counter to={98} suffix="%" /></div><div className="muted">Would buy again</div></div>
          </div>
        </div>
      </section>

      <Showcase />

      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Browse by body</span>
              <h2 className="display h-md"><SplitText text="Find your shape" trigger="scroll" /></h2>
            </div>
          </div>
          <div className="types">
            {counts.map(([b, n]) => (
              <Link key={b} to={`/cars?body=${b}`} className="type-tile reveal">
                <small>{String(n).padStart(2, '0')} in stock</small>
                <span className="display">{b}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Orb />

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Why buy with us</span>
              <h2 className="display h-md"><SplitText text="Built on trust" trigger="scroll" /></h2>
            </div>
            <p className="lead reveal" style={{ maxWidth: 420 }}>Everything a good dealer should be, and nothing a bad one usually is.</p>
          </div>
          <div className="rows">
            {WHY.map((w, i) => (
              <div className="row reveal" key={w.t}>
                <span className="row-num">0{i + 1}</span>
                <span className="row-title">{w.t}</span>
                <p className="muted" style={{ margin: 0 }}>{w.d}</p>
                <w.icon className="row-icon" size={28} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Kind words</span>
              <h2 className="display h-md"><SplitText text="Happy drivers" trigger="scroll" /></h2>
            </div>
          </div>
          <div className="quotes">
            {QUOTES.map((q) => (
              <figure className="quote reveal" key={q.n} style={{ margin: 0 }}>
                <span className="display accent" style={{ fontSize: 60, lineHeight: 0.5 }}>“</span>
                <p>{q.q}</p>
                <figcaption className="quote-who">
                  <span className="avatar">{q.n[0]}</span>
                  <span>{q.n}<br /><span className="muted">{q.r}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 60 }}>
        <div className="cta-card reveal">
          <img className="bg" src={SELL_IMAGE} alt="" loading="lazy" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 30, width: '100%', flexWrap: 'wrap' }}>
            <div>
              <span className="eyebrow">Sell or trade-in</span>
              <h2 className="display h-lg" style={{ marginTop: 14 }}>Your car,<br /><span className="serif-i accent" style={{ textTransform: 'none' }}>our offer.</span></h2>
            </div>
            <div style={{ maxWidth: 360 }}>
              <p className="muted">Send us a few details and photos. You'll get a written offer within 24 hours, with no obligation.</p>
              <Link to="/sell" className="btn btn-light">Get my offer <span className="arrow">→</span></Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
