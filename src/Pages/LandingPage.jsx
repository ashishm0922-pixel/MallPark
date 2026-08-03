import PublicNavbar from '../components/layout/PublicNavbar';
import Hero from '../components/landing/Hero';
import LiveStats from '../components/landing/LiveStats';
import Features from '../components/landing/Features';
import HowItWorks from '../components/landing/HowItWorks';
import WhyChooseUs from '../components/landing/WhyChooseUs';
import Testimonials from '../components/landing/Testimonials';
import FAQ from '../components/landing/FAQ';
import ContactSection from '../components/landing/ContactSection';
import Footer from '../components/landing/Footer';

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
      <ContactSection />
      <Footer />
    </div>
  );
}
