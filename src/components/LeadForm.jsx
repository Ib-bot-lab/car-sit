import { useState } from 'react';
import { Check, AlertCircle } from 'lucide-react';
import { createLead, friendlyError } from '../lib/api';

/**
 * Generic enquiry form. `type` is stored on the lead: contact | test-drive | offer | trade-in | finance.
 * `extra` renders additional fields; their values are collected from inputs with a `name`.
 */
export default function LeadForm({ type = 'contact', car, defaultMessage = '', submitLabel = 'Send message', extra = null, onSent, showMessage = true }) {
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === 'string'));
    if (!data.name?.trim() || !(data.phone?.trim() || data.email?.trim())) {
      setError('Please add your name and a phone number or email.');
      return;
    }
    setState('sending');
    setError('');
    try {
      await createLead({
        type,
        ...data,
        ...(car ? { carId: car.id, carTitle: `${car.year} ${car.make} ${car.model}` } : {}),
      });
      setState('sent');
      onSent?.();
    } catch (err) {
      setError(friendlyError(err));
      setState('idle');
    }
  };

  if (state === 'sent') {
    return (
      <div className="notice ok" role="status">
        <Check size={18} />
        <div>
          <b>Thank you, we got it.</b>
          <div style={{ opacity: 0.8 }}>Someone from the team will get back to you shortly.</div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }} noValidate>
      <div className="field">
        <label htmlFor={`${type}-name`}>Your name</label>
        <input id={`${type}-name`} name="name" className="input" placeholder="Full name" autoComplete="name" required />
      </div>
      <div className="grid-2">
        <div className="field">
          <label htmlFor={`${type}-phone`}>Phone</label>
          <input id={`${type}-phone`} name="phone" className="input" placeholder="+234 800 000 0000" autoComplete="tel" type="tel" />
        </div>
        <div className="field">
          <label htmlFor={`${type}-email`}>Email</label>
          <input id={`${type}-email`} name="email" className="input" placeholder="you@email.com" autoComplete="email" type="email" />
        </div>
      </div>
      {extra}
      {showMessage && (
        <div className="field">
          <label htmlFor={`${type}-msg`}>Message</label>
          <textarea id={`${type}-msg`} name="message" className="textarea" defaultValue={defaultMessage} placeholder="Tell us what you're looking for…" />
        </div>
      )}
      {error && (
        <div className="notice bad">
          <AlertCircle size={18} /> {error}
        </div>
      )}
      <button className="btn btn-primary" disabled={state === 'sending'}>
        {state === 'sending' ? <span className="spin" /> : <>{submitLabel} <span className="arrow">→</span></>}
      </button>
    </form>
  );
}
