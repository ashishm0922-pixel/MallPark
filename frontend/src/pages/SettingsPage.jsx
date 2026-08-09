/**
 * SettingsPage — rendered at "/app/settings" (see App.jsx). No extra role guard beyond the outer
 * `allowedRoles={['employee', 'manager']}` on "/app", so both employees and managers can view it.
 *
 * Purpose: lets the signed-in staff member view their profile / log out, and adjust app-wide
 * appearance & accessibility preferences (dark mode, high contrast, reduce motion, text size,
 * interface language) plus per-category notification toggles.
 *
 * Key dependencies:
 *   - useTheme() from ThemeContext.jsx — `settings` (theme, highContrast, fontScale, reduceMotion,
 *     language, notifPrefs) is persisted to localStorage and applied to the document via that
 *     context's effect; `toggleTheme()` flips dark/light, `updateSettings(patch)` merges partial changes.
 *   - useAuth() from AuthContext.jsx — `user` for the profile card, `logout()` to sign out.
 *   - `settings.notifPrefs` (entry/exit/vip/capacity toggles below) is read directly by
 *     context/NotificationContext.jsx's `notify()` to decide whether to actually record/toast a
 *     notification of that category — these switches are wired to real behavior, not just UI.
 */
import { FiSun, FiMoon, FiGlobe, FiEye, FiBell, FiUser, FiLogOut } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/common/GlassCard';
import { initials } from '../utils/format';

// Static list of selectable interface languages (demo only — no actual translation is applied).
const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी (Hindi)' },
  { id: 'mr', label: 'मराठी (Marathi)' },
];

// Small reusable row: a label/description on the left and an on/off switch on the right.
// Used throughout this page for every boolean setting.
function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="settings-row">
      <div>
        <strong>{label}</strong>
        {description && <p>{description}</p>}
      </div>
      {/* Bootstrap's real switch: .form-check.form-switch around a checkbox input, instead of the
          old hand-built button+thumb-span toggle. */}
      <div className="form-check form-switch">
        <input
          className="form-check-input"
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
      </div>
    </div>
  );
}

export default function SettingsPage() {
  // settings: persisted appearance/accessibility prefs from ThemeContext (localStorage-backed).
  // toggleTheme/updateSettings: mutators that also update the <html> element's data-attributes (see ThemeContext.jsx).
  const { settings, toggleTheme, updateSettings } = useTheme();
  const { user, logout } = useAuth();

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
          description="Smartpark is designed dark-first for low-light parking control rooms."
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
          {/* Three-way font scale picker; ThemeContext maps each option to a CSS custom property (--user-font-scale) */}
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
            className="form-select settings-select"
            value={settings.language}
            onChange={(e) => updateSettings({ language: e.target.value })}
          >
            {LANGUAGES.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
        </div>
      </GlassCard>

      <GlassCard hover={false} className="settings-card">
        <div className="card-header"><h3><FiBell size={16} /> Notification Preferences</h3></div>
        {/* Build one ToggleRow per notification category by pairing the notifPrefs keys with display
            labels. Reads/writes settings.notifPrefs directly (persisted via ThemeContext, and read by
            NotificationContext's notify() — see the note above), so these toggles have real effect. */}
        {Object.entries({
          entry: 'Vehicle entries',
          exit: 'Vehicle exits',
          vip: 'VIP reservations',
          capacity: 'Capacity alerts',
        }).map(([key, label]) => (
          <ToggleRow
            key={key}
            label={label}
            checked={settings.notifPrefs?.[key] !== false}
            onChange={(v) => updateSettings({ notifPrefs: { ...settings.notifPrefs, [key]: v } })}
          />
        ))}
      </GlassCard>
    </div>
  );
}
