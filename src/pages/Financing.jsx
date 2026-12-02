import { useState } from 'react';
import { useStore } from '../context/Store';
import LeadForm from '../components/LeadForm';
import { SplitText, useReveal } from '../lib/motion';
import { money, monthlyPayment } from '../lib/format';
import { FaqList } from './Misc';
import { FINANCE_IMAGE } from '../data/demo';

export default function Financing() {
  const { settings } = useStore();
  const ref = useReveal();
  const [price, setPrice] = useState(25000000);
  const [down, setDown] = useState(7500000);
  const [rate, setRate] = useState(24);
  const [term, setTerm] = useState(36);
  const pay = monthlyPayment(price - down, rate, term);
  const total = pay * term + down;

  return (
    <div ref={ref}>
      <header className="page-head container">
        <span className="eyebrow">Financing</span>
        <h1 className="display h-xl"><SplitText text="Drive it now" /></h1>
        <p className="lead reveal">Car loans from Nigerian banks and trusted lenders. Pay as little as 30% down, spread the rest over up to 5 years, and get a decision within 48 hours.</p>
      </header>

      <section className="container">
        <div className="split-layout">
          <div className="panel reveal" style={{ padding: 'clamp(24px, 3vw, 40px)' }}>
            <span className="eyebrow">Payment calculator</span>
            <div className="calc-out" style={{ margin: '18px 0 4px' }}>
              {money(pay, settings.currency)}<span className="serif-i muted" style={{ fontSize: 28 }}> /month</span>
            </div>
            <div className="muted" style={{ fontSize: 14 }}>Total cost {money(total, settings.currency)} over {term} months</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 32 }}>
              <div className="field">
                <div className="range-row"><span>Car price</span><b>{money(price, settings.currency)}</b></div>
                <input type="range" min={2000000} max={150000000} step={500000} value={price} onChange={(e) => { const v = +e.target.value; setPrice(v); setDown((d) => Math.min(d, v)); }} />
              </div>
              <div className="field">
                <div className="range-row"><span>Down payment</span><b>{money(down, settings.currency)}</b></div>
                <input type="range" min={0} max={price} step={250000} value={down} onChange={(e) => setDown(+e.target.value)} />
              </div>
              <div className="field">
                <div className="range-row"><span>Interest rate (per year)</span><b>{rate}%</b></div>
                <input type="range" min={5} max={40} step={0.5} value={rate} onChange={(e) => setRate(+e.target.value)} />
              </div>
              <div className="field">
                <div className="range-row"><span>Term</span><b>{term} months</b></div>
                <div className="pills">
                  {[12, 24, 36, 48, 60].map((t) => <button key={t} className={`pill ${term === t ? 'on' : ''}`} onClick={() => setTerm(t)}>{t}</button>)}
                </div>
              </div>
            </div>
            <p className="muted" style={{ fontSize: 12, marginTop: 24 }}>Estimate only. Your actual rate depends on credit approval.</p>
          </div>

          <div className="panel reveal" style={{ padding: 'clamp(24px, 3vw, 40px)' }}>
            <span className="eyebrow">Get pre-approved</span>
            <h2 className="serif" style={{ fontSize: 40, fontWeight: 400, margin: '12px 0 22px', lineHeight: 1.05 }}>Know your budget <span className="serif-i accent">before you fall in love.</span></h2>
            <LeadForm
              type="finance"
              submitLabel="Apply now"
              showMessage={false}
              extra={
                <div className="grid-2">
                  <div className="field"><label>Monthly income (₦)</label><input name="income" type="number" className="input" placeholder="1500000" /></div>
                  <div className="field"><label>Budget per month (₦)</label><input name="budget" type="number" className="input" placeholder={String(Math.round(pay))} /></div>
                </div>
              }
            />
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="cta-card reveal" style={{ minHeight: '50vh', marginBottom: 'clamp(60px, 10vw, 140px)' }}>
          <img className="bg" src={FINANCE_IMAGE} alt="" loading="lazy" />
          <h2 className="display h-lg">30% <span className="serif-i accent" style={{ textTransform: 'none' }}>down, drive home.</span></h2>
        </div>
        <div className="section-head"><div><span className="eyebrow">Good to know</span><h2 className="display h-md">Finance FAQ</h2></div></div>
        <FaqList items={[
          ['What do I need to apply?', 'A valid ID (NIN, international passport or driver’s licence), your last 6 months of bank statements, proof of address and, if employed, a letter from your employer.'],
          ['Can I pay off my loan early?', 'Yes. Most of our partner banks allow early repayment, and we will tell you upfront if any fee applies.'],
          ['I am self-employed. Can I still apply?', 'Yes. We work with lenders who accept business bank statements and CAC documents, so apply and let us find you options.'],
          ['Can I include my trade-in?', 'Of course. Your trade-in value can be used as all or part of your down payment.'],
        ]} />
      </section>
    </div>
  );
}
