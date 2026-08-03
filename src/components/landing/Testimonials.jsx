import GlassCard from '../common/GlassCard';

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
