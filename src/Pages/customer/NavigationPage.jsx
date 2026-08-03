import { FiShoppingBag, FiCoffee, FiFilm, FiHeart } from 'react-icons/fi';
import GlassCard from '../../components/common/GlassCard';
import { useParking } from '../../context/ParkingContext';

const FLOOR_HIGHLIGHTS = {
  ground: { icon: FiShoppingBag, label: 'Fashion & Beauty', desc: 'Flagship apparel, footwear, and beauty stores near the main atrium.' },
  p1: { icon: FiCoffee, label: 'Food Court & Dining', desc: 'Restaurants, cafes, and the main food court.' },
  p2: { icon: FiFilm, label: 'Entertainment', desc: 'Multiplex cinema, gaming zone, and family entertainment center.' },
  p3: { icon: FiHeart, label: 'Wellness & Services', desc: 'Salon, spa, pharmacy, and guest services desk.' },
};

export default function NavigationPage() {
  const { floors } = useParking();

  return (
    <div className="customer-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 640 }}>
        <span className="eyebrow">Mall Navigation</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Find your way around</h2>
        <p style={{ fontSize: '0.9rem' }}>Each parking level connects directly to a different part of the mall.</p>
      </div>

      <div className="nav-directory-grid">
        {floors.map((floor, i) => {
          const info = FLOOR_HIGHLIGHTS[floor.id] || FLOOR_HIGHLIGHTS.ground;
          return (
            <GlassCard key={floor.id} delay={i * 0.06} className="nav-directory-card">
              <div className="feature-icon"><info.icon size={20} /></div>
              <span className="badge badge-neutral" style={{ marginBottom: 10 }}>{floor.label}</span>
              <h3>{info.label}</h3>
              <p>{info.desc}</p>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
