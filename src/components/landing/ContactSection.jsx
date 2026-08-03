import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMail, FiPhone, FiMapPin, FiCheckCircle } from 'react-icons/fi';

export default function ContactSection() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setSubmitted(true);
  }

  return (
    <section className="section" id="contact">
      <div className="container contact-grid">
        <div>
          <span className="eyebrow">Contact</span>
          <h2>Bring SmartPark AI to your mall</h2>
          <p>Tell us about your parking layout and we'll help you plan a rollout — no commitment required.</p>
          <div className="contact-info">
            <div><FiMail size={16} /> hello@smartpark.ai</div>
            <div><FiPhone size={16} /> +91 22 4000 1234</div>
            <div><FiMapPin size={16} /> Bandra Kurla Complex, Mumbai</div>
          </div>
        </div>
        <motion.form
          className="contact-form surface-card"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5 }}
        >
          {submitted ? (
            <div className="contact-success">
              <FiCheckCircle size={32} color="var(--accent)" />
              <h3>Thanks, {form.name.split(' ')[0]}!</h3>
              <p>Our team will reach out shortly. This is a demo form — no message was actually sent.</p>
            </div>
          ) : (
            <>
              <label>
                Name
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Your name" />
              </label>
              <label>
                Email
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="you@mall.com" />
              </label>
              <label>
                Message
                <textarea rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required placeholder="Tell us about your parking setup…" />
              </label>
              <button className="btn btn-primary btn-block" type="submit">Send message</button>
            </>
          )}
        </motion.form>
      </div>
    </section>
  );
}
