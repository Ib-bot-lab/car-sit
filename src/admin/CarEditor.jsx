import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Trash2, X, Star } from 'lucide-react';
import { useStore } from '../context/Store';
import { useToast, ADMIN_PATH } from './Admin';
import { saveCar, getCar, deleteCar, uploadImage, friendlyError } from '../lib/api';
import { money } from '../lib/format';

const EMPTY = {
  make: '', model: '', year: new Date().getFullYear(), price: '', mileage: '',
  fuel: 'Petrol', transmission: 'Automatic', bodyType: 'Sedan', color: '', engine: '',
  horsepower: '', drivetrain: 'FWD', seats: 5, doors: 4, condition: 'Foreign Used', vin: '',
  status: 'available', featured: false, description: '', features: [], images: [],
};

const OPTIONS = {
  fuel: ['Petrol', 'Diesel', 'Hybrid', 'Electric'],
  transmission: ['Automatic', 'Manual'],
  bodyType: ['SUV', 'Sedan', 'Coupe', 'Hatchback', 'Pickup', 'Convertible', 'Van', 'Classic'],
  drivetrain: ['FWD', 'RWD', 'AWD', '4WD'],
  condition: ['Brand New', 'Foreign Used', 'Nigerian Used'],
  status: ['available', 'reserved', 'sold'],
};

const COMMON_FEATURES = ['Apple CarPlay', 'Android Auto', 'Backup camera', 'Bluetooth', 'Cruise control', 'Heated seats', 'Leather seats', 'Navigation', 'Sunroof', 'Keyless entry', 'Blind-spot monitor', 'Parking sensors'];

export default function CarEditor() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { cars, settings, refreshCars } = useStore();
  const [car, setCar] = useState(id ? null : EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [over, setOver] = useState(false);
  const [feature, setFeature] = useState('');
  const [errors, setErrors] = useState({});
  const fileRef = useRef(null);

  useEffect(() => {
    if (!id) return;
    const local = cars.find((c) => c.id === id);
    if (local) setCar({ ...EMPTY, ...local });
    else getCar(id).then((c) => (c ? setCar({ ...EMPTY, ...c }) : nav(`${ADMIN_PATH}/cars`)));
  }, [id, cars, nav]);

  if (!car) return <div style={{ padding: 60, display: 'grid', placeItems: 'center' }}><span className="spin" /></div>;

  const set = (k, v) => setCar((c) => ({ ...c, [k]: v }));
  const field = (k, label, props = {}) => (
    <div className="field">
      <label htmlFor={`f-${k}`}>{label}</label>
      <input id={`f-${k}`} className="input" value={car[k] ?? ''} onChange={(e) => set(k, e.target.value)} style={errors[k] ? { borderColor: 'var(--bad)' } : undefined} {...props} />
    </div>
  );
  const select = (k, label) => (
    <div className="field">
      <label htmlFor={`f-${k}`}>{label}</label>
      <select id={`f-${k}`} className="select" value={car[k]} onChange={(e) => set(k, e.target.value)}>
        {OPTIONS[k].map((o) => <option key={o} value={o}>{o[0].toUpperCase() + o.slice(1)}</option>)}
      </select>
    </div>
  );

  const addFiles = async (files) => {
    const list = [...files].filter((f) => f.type.startsWith('image/'));
    if (!list.length) return;
    setUploading((n) => n + list.length);
    for (const f of list) {
      try {
        const url = await uploadImage(f);
        setCar((c) => ({ ...c, images: [...c.images, url] }));
      } catch (err) {
        toast(friendlyError(err), 'bad');
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  const addUrl = () => {
    const url = window.prompt('Paste an image URL (https://…)');
    if (url && /^https?:\/\//.test(url.trim())) set('images', [...car.images, url.trim()]);
  };

  const move = (i, d) => {
    const imgs = [...car.images];
    const j = i + d;
    if (j < 0 || j >= imgs.length) return;
    [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
    set('images', imgs);
  };
  const makeMain = (i) => set('images', [car.images[i], ...car.images.filter((_, j) => j !== i)]);

  const addFeature = (f) => {
    const v = (f ?? feature).trim();
    if (v && !car.features.includes(v)) set('features', [...car.features, v]);
    setFeature('');
  };

  const save = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!String(car.make).trim()) errs.make = true;
    if (!String(car.model).trim()) errs.model = true;
    if (!Number(car.year)) errs.year = true;
    if (!Number(car.price)) errs.price = true;
    setErrors(errs);
    if (Object.keys(errs).length) return toast('Fill in make, model, year and price', 'bad');

    setSaving(true);
    try {
      const data = {
        ...car,
        make: car.make.trim(),
        model: car.model.trim(),
        year: Number(car.year),
        price: Number(car.price),
        mileage: Number(car.mileage) || 0,
        horsepower: Number(car.horsepower) || null,
        seats: Number(car.seats) || null,
        doors: Number(car.doors) || null,
      };
      await saveCar(data);
      await refreshCars();
      toast(id ? 'Car updated' : 'Car added');
      nav(`${ADMIN_PATH}/cars`);
    } catch (err) {
      toast(friendlyError(err), 'bad');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm('Delete this car permanently? This cannot be undone.')) return;
    try {
      await deleteCar(id);
      await refreshCars();
      toast('Car deleted');
      nav(`${ADMIN_PATH}/cars`);
    } catch (err) {
      toast(friendlyError(err), 'bad');
    }
  };

  return (
    <form onSubmit={save}>
      <div className="adm-top">
        <div>
          <Link to={`${ADMIN_PATH}/cars`} className="link-line muted"><ArrowLeft size={13} /> Cars</Link>
          <h1 className="adm-title" style={{ marginTop: 12 }}>{id ? 'Edit car' : 'Add car'}</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {id && <button type="button" className="btn btn-ghost btn-sm" onClick={remove}><Trash2 size={14} /> Delete</button>}
          <button className="btn btn-primary btn-sm" disabled={saving || uploading > 0}>{saving ? <span className="spin" /> : uploading ? 'Uploading…' : 'Save car'}</button>
        </div>
      </div>

      <div className="editor">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="panel">
            <span className="eyebrow">Photos · first one is the cover</span>
            <div className="img-grid">
              {car.images.map((src, i) => (
                <div className="img-tile" key={src.slice(-40) + i}>
                  <img src={src} alt="" />
                  {i === 0 && <span className="badge accent main-tag">Cover</span>}
                  <div className="tools">
                    <button type="button" onClick={() => move(i, -1)} aria-label="Move left"><ArrowLeft size={14} /></button>
                    {i !== 0 && <button type="button" onClick={() => makeMain(i)} aria-label="Make cover"><Star size={14} /></button>}
                    <button type="button" onClick={() => set('images', car.images.filter((_, j) => j !== i))} aria-label="Remove"><X size={14} /></button>
                    <button type="button" onClick={() => move(i, 1)} aria-label="Move right"><ArrowRight size={14} /></button>
                  </div>
                </div>
              ))}
              {Array.from({ length: uploading }).map((_, i) => <div key={`u${i}`} className="img-tile skeleton" />)}
              <div
                className={`dropzone ${over ? 'over' : ''}`}
                onClick={() => fileRef.current.click()}
                onDragOver={(e) => { e.preventDefault(); setOver(true); }}
                onDragLeave={() => setOver(false)}
                onDrop={(e) => { e.preventDefault(); setOver(false); addFiles(e.dataTransfer.files); }}
                role="button"
                tabIndex={0}
              >
                <ImagePlus size={22} /> Drop or click to upload
              </div>
              <button type="button" className="dropzone" onClick={addUrl}><Link2 size={20} /> Add image URL</button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
          </div>

          <div className="panel">
            <span className="eyebrow">Basics</span>
            <div className="grid-3">
              {field('make', 'Make *', { placeholder: 'Toyota' })}
              {field('model', 'Model *', { placeholder: 'Camry XSE' })}
              {field('year', 'Year *', { type: 'number', min: 1900, max: 2100 })}
            </div>
            <div className="grid-3">
              {field('price', `Price (${settings.currency}) *`, { type: 'number', min: 0 })}
              {field('mileage', 'Mileage (km)', { type: 'number', min: 0 })}
              {field('color', 'Color', { placeholder: 'Guards Red' })}
            </div>
            <div className="field">
              <label htmlFor="f-desc">Description</label>
              <textarea id="f-desc" className="textarea" value={car.description} onChange={(e) => set('description', e.target.value)} placeholder="What makes this car special? History, options, condition…" />
            </div>
          </div>

          <div className="panel">
            <span className="eyebrow">Specifications</span>
            <div className="grid-3">
              {select('bodyType', 'Body type')}
              {select('fuel', 'Fuel')}
              {select('transmission', 'Transmission')}
              {select('drivetrain', 'Drivetrain')}
              {field('engine', 'Engine', { placeholder: '3.0L Flat-6' })}
              {field('horsepower', 'Horsepower', { type: 'number' })}
              {field('seats', 'Seats', { type: 'number' })}
              {field('doors', 'Doors', { type: 'number' })}
              {field('vin', 'VIN')}
            </div>
          </div>

          <div className="panel">
            <span className="eyebrow">Features</span>
            <div className="tags">
              {car.features.map((f) => (
                <span className="tag" key={f}>{f}<button type="button" onClick={() => set('features', car.features.filter((x) => x !== f))} aria-label={`Remove ${f}`}><X size={12} /></button></span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="input" value={feature} onChange={(e) => setFeature(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addFeature(); } }} placeholder="Type a feature and press Enter" />
              <button type="button" className="btn btn-ghost btn-sm" style={{ '--h': '50px' }} onClick={() => addFeature()}>Add</button>
            </div>
            <div className="pills">
              {COMMON_FEATURES.filter((f) => !car.features.includes(f)).map((f) => (
                <button type="button" className="pill" key={f} onClick={() => addFeature(f)}>+ {f}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="editor-side">
          <div className="panel">
            <span className="eyebrow">Listing</span>
            {select('status', 'Status')}
            {select('condition', 'Condition')}
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
              <span>
                <b style={{ fontWeight: 500 }}>Featured</b>
                <div className="muted" style={{ fontSize: 13 }}>Show it on the home page</div>
              </span>
              <button type="button" className={`switch ${car.featured ? 'on' : ''}`} onClick={() => set('featured', !car.featured)} aria-pressed={car.featured} aria-label="Featured" />
            </label>
          </div>
          <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ aspectRatio: '4/3', background: 'var(--card-2)' }}>
              {car.images[0] && <img src={car.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
            </div>
            <div style={{ padding: 18 }}>
              <div className="serif-i muted">{car.year} · {car.make || 'Make'}</div>
              <div className="display" style={{ fontSize: 28 }}>{car.model || 'Model'}</div>
              <div className="display accent" style={{ fontSize: 24 }}>{money(car.price, settings.currency)}</div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
