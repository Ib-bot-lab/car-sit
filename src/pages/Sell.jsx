import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import LeadForm from '../components/LeadForm';
import { SplitText, useReveal } from '../lib/motion';
import { SELL_IMAGE } from '../data/demo';
import { compressImage } from '../lib/api';

const STEPS = [
  ['Tell us', 'Share the make, model, mileage and a few photos. It takes about two minutes.'],
  ['Get an offer', 'Our buyers check live market data and send you a written offer within 24 hours.'],
  ['Get paid', 'Bring the car in, or we collect it. Payment lands the same day, and we settle any finance for you.'],
];

export default function Sell() {
  const ref = useReveal();
  const [photos, setPhotos] = useState([]);
  const [busy, setBusy] = useState(false);
  // Visitors can't write to Firebase Storage, so photos are shrunk and attached inline to the lead.
  const addPhotos = async (files) => {
    setBusy(true);
    try {
      const list = [...files].slice(0, 4 - photos.length);
      const urls = [];
      for (const f of list) urls.push(await inlineSmall(f));
      setPhotos((p) => [...p, ...urls]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div ref={ref}>
      <header className="page-head container">
        <span className="eyebrow">Sell or trade-in</span>
        <h1 className="display h-xl"><SplitText text="Sell your car" /></h1>
        <p className="lead reveal">No haggling, no hassle. A fair written offer in 24 hours, then we handle everything else.</p>
      </header>

      <section className="container">
        <div className="steps">
          {STEPS.map(([t, d], i) => (
            <div className="step reveal" key={t}>
              <div className="display">0{i + 1}</div>
              <h3 className="serif" style={{ fontSize: 30, margin: '10px 0 8px', fontWeight: 400 }}>{t}</h3>
              <p className="muted" style={{ margin: 0 }}>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section container" style={{ paddingTop: 70 }}>
        <div className="split-layout">
          <div className="cta-card reveal" style={{ minHeight: 640, position: 'sticky', top: 96 }}>
            <img className="bg" src={SELL_IMAGE} alt="" />
            <div>
              <h2 className="display h-md">What's your <span className="serif-i accent" style={{ textTransform: 'none' }}>car worth?</span></h2>
              <p className="muted">Our offers are based on what similar cars actually sell for, not on guesswork.</p>
            </div>
          </div>
          <div className="panel reveal">
            <span className="eyebrow">Your car</span>
            <div style={{ marginTop: 18 }}>
              <LeadForm
                type="trade-in"
                submitLabel="Get my offer"
                extra={
                  <>
                    <div className="grid-3">
                      <div className="field"><label>Make</label><input name="carMake" className="input" placeholder="e.g. Toyota" /></div>
                      <div className="field"><label>Model</label><input name="carModel" className="input" placeholder="e.g. Corolla" /></div>
                      <div className="field"><label>Year</label><input name="carYear" type="number" className="input" placeholder="2019" /></div>
                    </div>
                    <div className="grid-2">
                      <div className="field"><label>Mileage (km)</label><input name="carMileage" type="number" className="input" placeholder="85000" /></div>
                      <div className="field">
                        <label>Condition</label>
                        <select name="carCondition" className="select"><option>Excellent</option><option>Good</option><option>Fair</option><option>Needs work</option></select>
                      </div>
                    </div>
                    <div className="field"><label>Asking price in ₦ (optional)</label><input name="askingPrice" type="number" className="input" placeholder="12000000" /></div>
                    <div className="field">
                      <label>Photos (up to 4)</label>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {photos.map((p, i) => (
                          <div key={i} style={{ position: 'relative', width: 84, height: 64, borderRadius: 12, overflow: 'hidden' }}>
                            <img src={p} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <button type="button" onClick={() => setPhotos((x) => x.filter((_, j) => j !== i))} style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(10,22,51,.75)', color: '#fff', borderRadius: 8, padding: 2 }} aria-label="Remove photo"><X size={12} /></button>
                            <input type="hidden" name={`photo${i + 1}`} value={p} />
                          </div>
                        ))}
                        {photos.length < 4 && (
                          <label className="pill" style={{ height: 64, width: 84, display: 'grid', placeItems: 'center', borderRadius: 12, cursor: 'pointer' }}>
                            {busy ? <span className="spin" /> : <ImagePlus size={18} />}
                            <input type="file" accept="image/*" multiple hidden onChange={(e) => addPhotos(e.target.files)} />
                          </label>
                        )}
                      </div>
                    </div>
                  </>
                }
                defaultMessage=""
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

async function inlineSmall(file) {
  const blob = await compressImage(file, 640, 0.6);
  return new Promise((r) => {
    const fr = new FileReader();
    fr.onload = () => r(fr.result);
    fr.readAsDataURL(blob);
  });
}
