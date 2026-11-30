import { Phone, MessageCircle, Mail, MapPin, Clock } from 'lucide-react';
import { useStore } from '../context/Store';
import LeadForm from '../components/LeadForm';
import { SplitText, useReveal } from '../lib/motion';
import { telLink, waLink } from '../lib/format';

export default function Contact() {
  const { settings } = useStore();
  const ref = useReveal();
  const rows = [
    { icon: Phone, label: 'Call', value: settings.phone, href: telLink(settings.phone) },
    { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with us', href: waLink(settings.whatsapp), ext: true },
    { icon: Mail, label: 'Email', value: settings.email, href: `mailto:${settings.email}` },
    { icon: MapPin, label: 'Showroom', value: settings.address, href: `https://maps.google.com/?q=${encodeURIComponent(settings.address)}`, ext: true },
    { icon: Clock, label: 'Hours', value: settings.hours },
  ];
  return (
    <div ref={ref}>
      <header className="page-head container">
        <span className="eyebrow">Contact</span>
        <h1 className="display h-xl"><SplitText text="Let's talk" /></h1>
      </header>
      <section className="container" style={{ paddingBottom: 100 }}>
        <div className="split-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div className="rows">
              {rows.map((r, i) => {
                const Inner = (
                  <>
                    <span className="row-num">0{i + 1}</span>
                    <span className="serif" style={{ fontSize: 'clamp(20px, 2vw, 28px)' }}>{r.value}</span>
                    <span className="eyebrow" style={{ justifySelf: 'end' }}>{r.label}</span>
                  </>
                );
                const style = { gridTemplateColumns: '50px 1fr auto', padding: '24px 0' };
                return r.href ? (
                  <a key={r.label} className="row reveal" style={style} href={r.href} target={r.ext ? '_blank' : undefined} rel="noreferrer">{Inner}</a>
                ) : (
                  <div key={r.label} className="row reveal" style={style}>{Inner}</div>
                );
              })}
            </div>
            <div className="map reveal">
              <iframe title="Map" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.address)}&z=14&output=embed`} />
            </div>
          </div>
          <div className="panel reveal" style={{ padding: 'clamp(24px, 3vw, 40px)', position: 'sticky', top: 96 }}>
            <span className="eyebrow">Send a message</span>
            <h2 className="serif" style={{ fontSize: 40, fontWeight: 400, margin: '12px 0 22px', lineHeight: 1.05 }}>We reply <span className="serif-i accent">within the hour.</span></h2>
            <LeadForm
              type="contact"
              extra={
                <div className="field">
                  <label>Subject</label>
                  <select name="subject" className="select"><option>Buying a car</option><option>Selling / trade-in</option><option>Financing</option><option>Service</option><option>Something else</option></select>
                </div>
              }
            />
          </div>
        </div>
      </section>
    </div>
  );
}
