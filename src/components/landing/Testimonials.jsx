import GlassCard from '../common/GlassCard';

/**
 * Testimonials
 * --------------
 * WHAT: Renders the landing page's testimonials section as a grid of quote
 * cards (fictional quotes for this demo), each attributed to a name/role.
 *
 * WHY: Builds trust/social proof for visitors evaluating the product.
 *
 * WHERE USED: src/pages/LandingPage.jsx, rendered as `<Testimonials />`.
 */

// Static list of demo testimonial quotes with author name/role.
const TESTIMONIALS = [
  {
    quote: 'We used to have two staff just tracking who parked where on a notepad. Now one attendant handles the whole ground floor calmly.',
    name: 'Meera Kulkarni',
    role: 'Mall Operations Manager, Horizon Mall',
  },
  {
    quote: 'The smart slot suggestion alone cut our average assignment time in half during weekend rush.',
    name: 'Ajay Nair',
    role: 'Senior Parking Attendant',
  },
  {
    quote: 'Finally an occupancy dashboard I can screenshot straight into my monthly ops report.',
    name: 'Ritu Sharma',
    role: 'General Manager, Skyline Shopping Centre',
  },
];

export default function Testimonials() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Testimonials</span>
          <h2>Trusted by teams who used to dread the parking desk</h2>
        </div>
        <div className="testimonials-grid">
          {/* Each card staggers in slightly after the previous (delay: i * 0.1s) */}
          {TESTIMONIALS.map((t, i) => (
            <GlassCard key={t.name} className="testimonial-card" delay={i * 0.1}>
              <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
              <div className="testimonial-author">
                <strong>{t.name}</strong>
                <span>{t.role}</span>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
}
