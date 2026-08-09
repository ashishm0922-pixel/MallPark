/**
 * LandingPage — rendered at the public route "/" (see App.jsx: `<Route path="/" element={<LandingPage />} />`).
 * No authentication or role is required to view it; it's the marketing/home page anyone sees before logging in.
 *
 * Purpose: introduce "Smartpark" to first-time visitors, explain what it does, and funnel them toward
 * the login page (via PublicNavbar / Hero call-to-action buttons).
 *
 * This page itself holds no state and calls no context hooks — it's purely a composition of presentational
 * marketing sections rendered top to bottom. Each section is its own component under
 * src/components/landing/ (Hero, LiveStats, Features, HowItWorks, WhyChooseUs, Testimonials, FAQ, Footer),
 * plus the shared PublicNavbar from src/components/layout/.
 *
 * NOTE: ContactSection was intentionally removed (it was a "get in touch" form with no real backend
 * behind it — not useful for a hackathon judge). The component file itself was deleted too since
 * nothing else imported it.
 */
import PublicNavbar from '../components/layout/PublicNavbar';
import Hero from '../components/landing/Hero';
import LiveStats from '../components/landing/LiveStats';
import Features from '../components/landing/Features';
import HowItWorks from '../components/landing/HowItWorks';
import WhyChooseUs from '../components/landing/WhyChooseUs';
import Testimonials from '../components/landing/Testimonials';
import FAQ from '../components/landing/FAQ';
import Footer from '../components/landing/Footer';

// Simply stacks the marketing sections in reading order; each section component
// manages its own layout/content, so this page is just a container/composer.
export default function LandingPage() {
  return (
    <div className="landing-page">
      <PublicNavbar />
      <Hero />
      <LiveStats />
      <Features />
      <HowItWorks />
      <WhyChooseUs />
      <Testimonials />
      <FAQ />
      <Footer />
    </div>
  );
}
