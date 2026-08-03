import { useState } from 'react';
import { FiSun, FiMoon, FiGlobe, FiEye, FiBell, FiUser, FiLogOut } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/common/GlassCard';
import { initials } from '../utils/format';

const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी (Hindi)' },
  { id: 'mr', label: 'मराठी (Marathi)' },
];

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="settings-row">
      <div>
        <strong>{label}</strong>
        {description && <p>{description}</p>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        className={`toggle-switch${checked ? ' on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="toggle-thumb" />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { settings, toggleTheme, updateSettings } = useTheme();
  const { user, logout } = useAuth();
  const [notifPrefs, setNotifPrefs] = useState({ entry: true, exit: true, vip: true, capacity: true });

  return (
    <div className="settings-page">
      <GlassCard hover={false} className="settings-card">
        <div className="card-header"><h3><FiUser size={16} /> Profile</h3></div>
        <div className="settings-profile">
          <span className="avatar" style={{ background: user?.avatarColor, width: 56, height: 56, fontSize: '1.1rem' }}>
            {initials(user?.name || 'U')}
          </span>
          <div>
            <strong>{user?.name}</strong>
            <p style={{ textTransform: 'capitalize' }}>{user?.role} · @{user?.username}</p>
          </div>
          <button className="btn btn-secondary" onClick={logout}><FiLogOut size={15} /> Log out</button>
        </div>
      </GlassCard>

      <GlassCard hover={false} className="settings-card">
        <div className="card-header"><h3>{settings.theme === 'dark' ? <FiMoon size={16} /> : <FiSun size={16} />} Theme</h3></div>
        <ToggleRow
          label="Dark mode"
          description="SmartPark AI is designed dark-first for low-light parking control rooms."
          checked={settings.theme === 'dark'}
          onChange={toggleTheme}
        />
      </GlassCard>

      <GlassCard hover={false} className="settings-card">
        <div className="card-header"><h3><FiEye size={16} /> Accessibility</h3></div>
        <ToggleRow
          label="High contrast"
          description="Increases border and text contrast across the interface."
          checked={settings.highContrast}
          onChange={(v) => updateSettings({ highContrast: v })}
        />
        <ToggleRow
          label="Reduce motion"
          description="Minimizes animations for a calmer, motion-sensitive-friendly experience."
          checked={settings.reduceMotion}
          onChange={(v) => updateSettings({ reduceMotion: v })}
        />
        <div className="settings-row">
          <div>
            <strong>Text size</strong>
            <p>Adjust interface text scale.</p>
          </div>
          <div className="segmented-control">
            {['normal', 'large', 'larger'].map((size) => (
              <button
                key={size}
                className={settings.fontScale === size ? 'active' : ''}
                onClick={() => updateSettings({ fontScale: size })}
              >
                {size === 'normal' ? 'A' : size === 'large' ? 'A+' : 'A++'}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      <GlassCard hover={false} className="settings-card">
        <div className="card-header"><h3><FiGlobe size={16} /> Language</h3></div>
        <div className="settings-row">
          <div>
            <strong>Interface language</strong>
            <p>Demo only — content stays in English for this build.</p>
          </div>
          <select
            className="settings-select"
            value={settings.language}
            onChange={(e) => updateSettings({ language: e.target.value })}
          >
            {LANGUAGES.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
        </div>
      </GlassCard>

      <GlassCard hover={false} className="settings-card">
        <div className="card-header"><h3><FiBell size={16} /> Notification Preferences</h3></div>
        {Object.entries({
          entry: 'Vehicle entries',
          exit: 'Vehicle exits',
          vip: 'VIP reservations',
          capacity: 'Capacity alerts',
        }).map(([key, label]) => (
          <ToggleRow
            key={key}
            label={label}
            checked={notifPrefs[key]}
            onChange={(v) => setNotifPrefs((p) => ({ ...p, [key]: v }))}
          />
        ))}
      </GlassCard>
    </div>
  );
}
