import { Link } from 'react-router-dom';
import { Heart, Gauge, Fuel, Cog } from 'lucide-react';
import { useStore } from '../context/Store';
import { money, num } from '../lib/format';

export function StatusBadge({ status }) {
  if (status === 'sold') return <span className="badge bad">Sold</span>;
  if (status === 'reserved') return <span className="badge warn">Reserved</span>;
  return null;
}

export default function CarCard({ car, className = '' }) {
  const { settings, garage, toggleGarage } = useStore();
  const saved = garage.includes(car.id);
  const isNew = Date.now() - (car.createdAt || 0) < 7 * 86400000;

  return (
    <article className={`car-card ${car.status === 'sold' ? 'sold' : ''} ${className}`}>
      <button
        className={`fav-btn ${saved ? 'on' : ''}`}
        onClick={() => toggleGarage(car.id)}
        aria-label={saved ? 'Remove from garage' : 'Save to garage'}
      >
        <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
      </button>
      <Link to={`/cars/${car.id}`} data-cursor="view" style={{ display: 'contents' }}>
        <div className="car-media">
          <div className="car-badges">
            {car.status === 'available' && isNew && <span className="badge accent">New arrival</span>}
            {car.condition === 'Certified' && car.status === 'available' && <span className="badge">Certified</span>}
            <StatusBadge status={car.status} />
          </div>
          {car.images?.[0] ? (
            <img src={car.images[0]} alt={`${car.year} ${car.make} ${car.model}`} loading="lazy" />
          ) : (
            <div style={{ height: '100%', display: 'grid', placeItems: 'center' }} className="muted">No photo</div>
          )}
        </div>
        <div className="car-body">
          <div className="car-top">
            <div>
              <span className="car-year">{car.year} · {car.make}</span>
              <h3 className="car-name">{car.model}</h3>
            </div>
            <div className="car-price">{money(car.price, settings.currency)}</div>
          </div>
          <div className="car-specs">
            <span className="chip"><Gauge size={13} /> {num(car.mileage)} mi</span>
            <span className="chip"><Fuel size={13} /> {car.fuel}</span>
            <span className="chip"><Cog size={13} /> {car.transmission}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
