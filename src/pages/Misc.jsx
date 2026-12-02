import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useStore } from '../context/Store';
import { SplitText, useReveal } from '../lib/motion';

export const FAQS = [
  ['Are your cars inspected?', 'Every car goes through a 150-point inspection by our technicians, a full service if it needs one, and a professional detail before it is listed.'],
  ['What is the difference between Foreign Used and Nigerian Used?', 'Foreign Used (Tokunbo) cars were imported and are being registered in Nigeria for the first time. Nigerian Used cars have already been driven here. We check the history and papers of both.'],
  ['Are customs papers genuine?', 'Yes. Every imported car comes with verified customs duty papers, and we help you confirm them before you pay.'],
  ['Do you offer a warranty?', 'Yes. Every car comes with a 6-month engine and gearbox warranty. Brand new cars keep their full dealer warranty.'],
  ['Can I trade in my current car?', 'Absolutely. Send your details through the Sell page and you will receive a written offer within 24 hours. The value can go straight toward your next car.'],
  ['How does financing work?', 'We work with Nigerian banks and trusted lenders. Pay from 30% down, spread the rest over up to 5 years, and get a decision within 48 hours.'],
  ['Do you deliver?', 'Yes, anywhere in Nigeria. Delivery within Lagos is free; for other states we arrange a driver or car carrier at cost.'],
  ['What documents do I need to buy?', 'A valid ID (NIN, international passport or driver’s licence). We handle plate numbers, vehicle licence, proof of ownership and insurance for you.'],
  ['Can I reserve a car?', 'Yes. A small refundable deposit holds a car for 72 hours while you arrange financing or a viewing.'],
];

export function FaqList({ items = FAQS }) {
  const [open, setOpen] = useState(0);
  return (
    <div style={{ borderTop: '1px solid var(--line)' }}>
      {items.map(([q, a], i) => (
        <div className={`faq-item reveal ${open === i ? 'open' : ''}`} key={q}>
          <button className="faq-q" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            {q} <Plus size={22} />
          </button>
          <div className="faq-a"><div><p>{a}</p></div></div>
        </div>
      ))}
    </div>
  );
}

export function Faq() {
  const ref = useReveal();
  return (
    <div ref={ref} className="container" style={{ paddingBottom: 100 }}>
      <header className="page-head">
        <span className="eyebrow">Help</span>
        <h1 className="display h-xl"><SplitText text="Questions" /></h1>
      </header>
      <FaqList />
    </div>
  );
}

export function Legal({ kind }) {
  const { settings } = useStore();
  const ref = useReveal();
  const privacy = kind === 'privacy';
  return (
    <div ref={ref} className="container" style={{ paddingBottom: 100, maxWidth: 860 }}>
      <header className="page-head">
        <span className="eyebrow">Legal</span>
        <h1 className="display h-lg"><SplitText text={privacy ? 'Privacy policy' : 'Terms of use'} /></h1>
      </header>
      <div className="muted reveal" style={{ fontSize: 17, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {privacy ? (
          <>
            <p>{settings.name} collects only the information you send us through forms on this site (such as your name, phone number, email and message) so we can respond to your enquiry.</p>
            <p>We do not sell your data. Your favourites (“garage”) are stored only in your own browser.</p>
            <p>To request deletion of your information, contact us at {settings.email}.</p>
          </>
        ) : (
          <>
            <p>Vehicle information and prices on this site are provided in good faith but may change without notice. Please confirm all details with our team before purchase.</p>
            <p>Monthly payment figures are estimates only and do not constitute a finance offer.</p>
            <p>Questions? Contact us at {settings.email}.</p>
          </>
        )}
        <p style={{ fontSize: 13 }}>This is template text. Replace it with your own policy before going live.</p>
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="container" style={{ minHeight: '90vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24 }}>
      <span className="eyebrow">Error 404</span>
      <h1 className="display h-xl">Wrong <span className="serif-i accent" style={{ textTransform: 'none' }}>turn.</span></h1>
      <p className="lead">This road doesn’t go anywhere. Let’s get you back on track.</p>
      <div><Link to="/" className="btn btn-primary">Back home <span className="arrow">→</span></Link></div>
    </div>
  );
}
