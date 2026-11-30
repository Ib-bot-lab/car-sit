import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { useStore } from '../context/Store';
import CarCard from '../components/CarCard';
import { SplitText, useReveal } from '../lib/motion';
import { money, num } from '../lib/format';

const FUELS = ['Petrol', 'Diesel', 'Hybrid', 'Electric'];
const TRANS = ['Automatic', 'Manual'];
const BODIES = ['SUV', 'Sedan', 'Coupe', 'Hatchback', 'Pickup', 'Convertible', 'Van', 'Classic'];
const CONDS = ['New', 'Certified', 'Used'];
const SORTS = {
  newest: { label: 'Newest first', fn: (a, b) => (b.createdAt || 0) - (a.createdAt || 0) },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  mileage: { label: 'Lowest mileage', fn: (a, b) => a.mileage - b.mileage },
  year: { label: 'Newest year', fn: (a, b) => b.year - a.year },
};

function PillGroup({ options, value, onChange }) {
  return (
    <div className="pills">
      {options.map((o) => (
        <button key={o} type="button" className={`pill ${value === o ? 'on' : ''}`} onClick={() => onChange(value === o ? '' : o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

export default function Inventory() {
  const { cars, settings, loading } = useStore();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const [showSold, setShowSold] = useState(false);

  const get = (k) => params.get(k) || '';
  const set = (k, v) => {
    const p = new URLSearchParams(params);
    if (v === '' || v == null) p.delete(k);
    else p.set(k, v);
    setParams(p, { replace: true });
  };

  const priceCap = useMemo(() => Math.max(50000, ...cars.map((c) => c.price || 0)), [cars]);
  const mileCap = useMemo(() => Math.max(50000, ...cars.map((c) => c.mileage || 0)), [cars]);
  const makes = useMemo(() => [...new Set(cars.map((c) => c.make))].sort(), [cars]);
  const models = useMemo(() => [...new Set(cars.filter((c) => !get('make') || c.make === get('make')).map((c) => c.model))].sort(), [cars, params]);
  const years = useMemo(() => [...new Set(cars.map((c) => c.year))].sort((a, b) => b - a), [cars]);

  const max = Number(get('max')) || priceCap;
  const maxMiles = Number(get('miles')) || mileCap;
  const sort = get('sort') || 'newest';
  const q = get('q').toLowerCase();

  const results = useMemo(() => {
    return cars
      .filter((c) => showSold || c.status !== 'sold')
      .filter((c) => !get('make') || c.make === get('make'))
      .filter((c) => !get('model') || c.model === get('model'))
      .filter((c) => !get('body') || c.bodyType === get('body'))
      .filter((c) => !get('fuel') || c.fuel === get('fuel'))
      .filter((c) => !get('trans') || c.transmission === get('trans'))
      .filter((c) => !get('cond') || c.condition === get('cond'))
      .filter((c) => !get('from') || c.year >= Number(get('from')))
      .filter((c) => c.price <= max && c.mileage <= maxMiles)
      .filter((c) => !q || `${c.year} ${c.make} ${c.model} ${c.color} ${c.bodyType}`.toLowerCase().includes(q))
      .sort(SORTS[sort]?.fn || SORTS.newest.fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cars, params, showSold]);

  const ref = useReveal([results.length, loading]);
  const activeCount = [...params.keys()].filter((k) => k !== 'sort').length;

  return (
    <div ref={ref}>
      <header className="page-head container">
        <span className="eyebrow">Inventory</span>
        <h1 className="display h-xl"><SplitText text="The Collection" /></h1>
      </header>

      <div className="container inv">
        <aside className={`filters ${open ? 'open' : ''}`} data-lenis-prevent>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="serif" style={{ fontSize: 24 }}>Filters</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {activeCount > 0 && (
                <button className="link-line" onClick={() => setParams({}, { replace: true })}>Clear</button>
              )}
              <button className="btn btn-ghost btn-icon btn-sm filters-toggle" onClick={() => setOpen(false)} aria-label="Close filters"><X size={14} /></button>
            </div>
          </div>
          <div className="field">
            <h4>Make</h4>
            <select className="select" value={get('make')} onChange={(e) => {
              const p = new URLSearchParams(params);
              if (e.target.value) p.set('make', e.target.value);
              else p.delete('make');
              p.delete('model');
              setParams(p, { replace: true });
            }}>
              <option value="">All makes</option>
              {makes.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div className="field">
            <h4>Model</h4>
            <select className="select" value={get('model')} onChange={(e) => set('model', e.target.value)}>
              <option value="">All models</option>
              {models.map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div className="field">
            <h4>Max price</h4>
            <input type="range" min={10000} max={priceCap} step={1000} value={max} onChange={(e) => set('max', e.target.value >= priceCap ? '' : e.target.value)} />
            <div className="range-row"><span>Up to</span><b>{money(max, settings.currency)}</b></div>
          </div>
          <div className="field">
            <h4>Max mileage</h4>
            <input type="range" min={1000} max={mileCap} step={1000} value={maxMiles} onChange={(e) => set('miles', e.target.value >= mileCap ? '' : e.target.value)} />
            <div className="range-row"><span>Up to</span><b>{num(maxMiles)} mi</b></div>
          </div>
          <div className="field">
            <h4>Year from</h4>
            <select className="select" value={get('from')} onChange={(e) => set('from', e.target.value)}>
              <option value="">Any year</option>
              {years.map((y) => <option key={y}>{y}</option>)}
            </select>
          </div>
          <div className="field"><h4>Body</h4><PillGroup options={BODIES} value={get('body')} onChange={(v) => set('body', v)} /></div>
          <div className="field"><h4>Fuel</h4><PillGroup options={FUELS} value={get('fuel')} onChange={(v) => set('fuel', v)} /></div>
          <div className="field"><h4>Gearbox</h4><PillGroup options={TRANS} value={get('trans')} onChange={(v) => set('trans', v)} /></div>
          <div className="field"><h4>Condition</h4><PillGroup options={CONDS} value={get('cond')} onChange={(v) => set('cond', v)} /></div>
          <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, cursor: 'pointer' }}>
            <input type="checkbox" checked={showSold} onChange={(e) => setShowSold(e.target.checked)} style={{ accentColor: 'var(--accent)' }} />
            Show sold cars
          </label>
          <button className="btn btn-primary filters-toggle" onClick={() => setOpen(false)}>Show {results.length} cars</button>
        </aside>

        <main>
          <div className="inv-bar">
            <div className="inv-count"><b>{results.length}</b> {results.length === 1 ? 'car' : 'cars'} found</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                <Search size={15} style={{ position: 'absolute', left: 14, top: 17, opacity: 0.5 }} />
                <input className="input" style={{ paddingLeft: 38, width: 220 }} placeholder="Search…" value={get('q')} onChange={(e) => set('q', e.target.value)} aria-label="Search cars" />
              </div>
              <select className="select" style={{ width: 210 }} value={sort} onChange={(e) => set('sort', e.target.value === 'newest' ? '' : e.target.value)} aria-label="Sort">
                {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
              </select>
              <button className="btn btn-ghost filters-toggle" onClick={() => setOpen(true)}>
                <SlidersHorizontal size={15} /> Filters {activeCount > 0 && `(${activeCount})`}
              </button>
            </div>
          </div>

          {loading ? (
            <div className="car-grid">
              {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton" style={{ height: 380 }} />)}
            </div>
          ) : results.length ? (
            <div className="car-grid">
              {results.map((c) => (
                <div key={c.id} className="reveal"><CarCard car={c} /></div>
              ))}
            </div>
          ) : (
            <div className="empty">
              <span className="display h-sm">No matches</span>
              <p className="muted" style={{ margin: 0 }}>No cars match those filters right now. Try widening your search.</p>
              <button className="btn btn-primary btn-sm" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
