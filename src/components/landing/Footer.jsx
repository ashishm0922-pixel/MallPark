import { FiZap } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="public-footer">
      <div className="container footer-grid">
        <div>
          <div className="public-brand">
            <span className="sidebar-brand-mark" style={{ width: 32, height: 32 }}><FiZap size={15} /></span>
            <strong>SmartPark AI</strong>
          </div>
          <p>Intelligent digital twin for mall parking management.</p>
        </div>
        <div>
          <h4>Product</h4>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <a href="#faq">FAQ</a>
        </div>
        <div>
          <h4>Company</h4>
          <a href="#why-us">Why SmartPark</a>
          <a href="#contact">Contact</a>
        </div>
        <div>
          <h4>Get started</h4>
          <a href="/login">Employee login</a>
          <a href="/login">Manager login</a>
          <a href="/login">Customer portal</a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} SmartPark AI. Built for demonstration purposes.</span>
      </div>
    </footer>
  );
}
