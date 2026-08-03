import { motion } from 'framer-motion';

const SLOTS = [
  { x: 40, y: 40, filled: true, color: 'var(--danger)' },
  { x: 160, y: 40, filled: false, color: 'var(--slot-available)' },
  { x: 280, y: 40, filled: true, color: 'var(--slot-ev)' },
  { x: 40, y: 160, filled: false, color: 'var(--slot-available)' },
  { x: 160, y: 160, filled: true, color: 'var(--danger)' },
  { x: 280, y: 160, filled: false, color: 'var(--slot-reserved)' },
];

export default function ParkingIllustration() {
  return (
    <div className="hero-illustration animate-float" aria-hidden="true">
      <svg viewBox="0 0 400 280" width="100%" height="100%" role="img" aria-label="Animated digital twin of a mall parking floor">
        <defs>
          <linearGradient id="floorGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width="400" height="280" rx="24" fill="url(#floorGrad)" stroke="var(--glass-border)" />

        {SLOTS.map((slot, i) => (
          <g key={i}>
            <motion.rect
              x={slot.x} y={slot.y} width="100" height="70" rx="10"
              fill="none" stroke={slot.color} strokeWidth="2" strokeDasharray="6 5"
              initial={{ opacity: 0.4 }}
              animate={{ opacity: [0.4, 0.9, 0.4] }}
              transition={{ duration: 3, repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
            />
            {slot.filled && (
              <motion.rect
                x={slot.x + 18} y={slot.y + 16} width="64" height="38" rx="8"
                fill={slot.color}
                filter="url(#glow)"
                initial={{ opacity: 0, y: slot.y - 30 }}
                animate={{ opacity: 0.85, y: slot.y + 16 }}
                transition={{ duration: 1, delay: i * 0.15, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
          </g>
        ))}

        {/* Traveling scan line to sell "live digital twin" feeling */}
        <motion.rect
          x="0" y="0" width="4" height="280"
          fill="var(--primary)"
          opacity="0.55"
          initial={{ x: 0 }}
          animate={{ x: [0, 396, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        />
      </svg>
    </div>
  );
}
