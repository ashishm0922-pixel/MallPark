import GlassCard from '../common/GlassCard';
import AnimatedNumber from '../common/AnimatedNumber';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

export default function StatTile({ icon: Icon, label, value, suffix = '', format, color = 'var(--primary)', delay = 0, trend }) {
  return (
    <GlassCard className="stat-tile" delay={delay}>
      <div className="stat-tile-head">
        <span className="stat-tile-icon" style={{ color, background: `color-mix(in srgb, ${color} 16%, transparent)` }}>
          <Icon size={19} />
        </span>
        {trend != null && (
          <span className={`stat-tile-trend ${trend >= 0 ? 'up' : 'down'}`}>
            {trend >= 0 ? <FiTrendingUp size={13} /> : <FiTrendingDown size={13} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <strong className="stat-tile-value">
        <AnimatedNumber value={value} suffix={suffix} formatter={format} />
      </strong>
      <span className="stat-tile-label">{label}</span>
    </GlassCard>
  );
}
