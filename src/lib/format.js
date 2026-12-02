export const money = (n, currency = 'NGN') => {
  try {
    return new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : 'en-US', {
      style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 0,
    }).format(n || 0);
  } catch {
    return `${currency} ${Number(n || 0).toLocaleString()}`;
  }
};

/** Short price for tight spots: ₦32.5m, ₦850k. */
export const moneyShort = (n, currency = 'NGN') => {
  const v = Number(n || 0);
  const sym = currency === 'NGN' ? '₦' : `${currency} `;
  if (v >= 1e9) return `${sym}${+(v / 1e9).toFixed(1)}bn`;
  if (v >= 1e6) return `${sym}${+(v / 1e6).toFixed(1)}m`;
  if (v >= 1e3) return `${sym}${Math.round(v / 1e3)}k`;
  return money(v, currency);
};

export const num = (n) => Number(n || 0).toLocaleString('en-US');

/** Distance unit used across the site. */
export const DIST = 'km';
export const km = (n) => `${num(n)} ${DIST}`;

/** Condition labels used by Nigerian buyers. */
export const CONDITIONS = ['Brand New', 'Foreign Used', 'Nigerian Used'];

export const carTitle = (c) => (c ? `${c.year} ${c.make} ${c.model}` : '');

export const timeAgo = (ts) => {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(ts).toLocaleDateString();
};

/** Monthly payment for an amortised loan. */
export const monthlyPayment = (principal, ratePct, months) => {
  const p = Math.max(0, principal);
  const r = ratePct / 100 / 12;
  if (!months) return 0;
  if (!r) return p / months;
  return (p * r) / (1 - Math.pow(1 + r, -months));
};

export const waLink = (number, text) =>
  `https://wa.me/${String(number || '').replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const telLink = (phone) => `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;
