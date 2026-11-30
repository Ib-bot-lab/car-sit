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
  const [price, setPrice] = useState(60000);
  const [down, setDown] = useState(12000);
  const [rate, setRate] = useState(5.9);
  const [term, setTerm] = useState(60);
  const pay = monthlyPayment(price - down, rate, term);
  const total = pay * term + down;

  return (
    <div ref={ref}>
      <header className="page-head container">
        <span className="eyebrow">Financing</span>
        <h1 className="display h-xl"><SplitText text="Drive it now" /></h1>
        <p className="lead reveal">Flexible finance from trusted lenders, with rates from 3.9% APR and decisions the same day.</p>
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
                <input type="range" min={5000} max={300000} step={1000} value={price} onChange={(e) => { const v = +e.target.value; setPrice(v); setDown((d) => Math.min(d, v)); }} />
              </div>
              <div className="field">
                <div className="range-row"><span>Down payment</span><b>{money(down, settings.currency)}</b></div>
                <input type="range" min={0} max={price} step={500} value={down} onChange={(e) => setDown(+e.target.value)} />
              </div>
              <div className="field">
                <div className="range-row"><span>Interest rate (APR)</span><b>{rate}%</b></div>
                <input type="range" min={0} max={15} step={0.1} value={rate} onChange={(e) => setRate(+e.target.value)} />
              </div>
              <div className="field">
                <div className="range-row"><span>Term</span><b>{term} months</b></div>
                <div className="pills">
                  {[24, 36, 48, 60, 72, 84].map((t) => <button key={t} className={`pill ${term === t ? 'on' : ''}`} onClick={() => setTerm(t)}>{t}</button>)}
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
                  <div className="field"><label>Monthly income</label><input name="income" type="number" className="input" placeholder="5000" /></div>
                  <div className="field"><label>Budget per month</label><input name="budget" type="number" className="input" placeholder={String(Math.round(pay))} /></div>
                </div>
              }
            />
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="cta-card reveal" style={{ minHeight: '50vh', marginBottom: 'clamp(60px, 10vw, 140px)' }}>
          <img className="bg" src={FINANCE_IMAGE} alt="" loading="lazy" />
          <h2 className="display h-lg">3.9% <span className="serif-i accent" style={{ textTransform: 'none' }}>APR from</span></h2>
        </div>
        <div className="section-head"><div><span className="eyebrow">Good to know</span><h2 className="display h-md">Finance FAQ</h2></div></div>
        <FaqList items={[
          ['Will applying affect my credit score?', 'Pre-approval uses a soft check, which does not affect your score.'],
          ['Can I pay off my loan early?', 'Yes. Our lenders do not charge early repayment penalties.'],
          ['What if I have bad credit?', 'We work with lenders who specialise in all credit profiles, so apply anyway and let us find you options.'],
          ['Can I include my trade-in?', 'Of course. Your trade-in value can be used as all or part of your down payment.'],
        ]} />
      </section>
    </div>
  );
}
