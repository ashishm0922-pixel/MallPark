import GlassCard from '../components/common/GlassCard';

const SHORTCUTS = [
  { keys: ['Ctrl', 'K'], desc: 'Open the command palette (search vehicles, jump to any page)' },
  { keys: ['Esc'], desc: 'Close any open panel, modal, or the command palette' },
  { keys: ['↑', '↓'], desc: 'Navigate results inside the command palette' },
  { keys: ['Enter'], desc: 'Select the highlighted command palette result' },
];

const GUIDE = [
  { title: 'Assigning a vehicle', body: 'Go to Parking Layout, click "Assign Vehicle", fill in the details, and confirm the AI-recommended slot — or click any open slot directly to assign it manually.' },
  { title: 'Reserving a slot', body: 'Click any available slot on the parking map and choose "Reserve Slot" from the side panel to hold it for a guest or VIP.' },
  { title: 'Checking a vehicle out', body: 'Select an occupied slot, click "Mark Exit", then confirm to calculate the fee and free the space instantly.' },
  { title: 'Finding a vehicle', body: 'Use Vehicle Search or Find Vehicle in the sidebar, or press Ctrl+K and start typing a plate number from anywhere in the app.' },
  { title: 'Running the demo', body: 'Click "Start Demo" in the top bar to simulate a busy mall in fast-forward — vehicles will arrive and leave automatically.' },
];

export default function HelpPage() {
  return (
    <div className="help-page">
      <div className="section-head" style={{ margin: '0 0 var(--space-6)', textAlign: 'left', maxWidth: 640 }}>
        <span className="eyebrow">Help</span>
        <h2 style={{ fontSize: '1.5rem', margin: '10px 0 6px' }}>Quick guide to SmartPark AI</h2>
        <p style={{ fontSize: '0.9rem' }}>Everything a new attendant needs to get productive in five minutes.</p>
      </div>

      <div className="help-grid">
        <GlassCard hover={false} className="settings-card">
          <div className="card-header"><h3>Keyboard shortcuts</h3></div>
          {SHORTCUTS.map((s) => (
            <div className="settings-row" key={s.desc}>
              <p style={{ margin: 0 }}>{s.desc}</p>
              <div style={{ display: 'flex', gap: 4 }}>
                {s.keys.map((k) => <kbd key={k} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', padding: '3px 8px', borderRadius: 6, fontSize: '0.75rem' }}>{k}</kbd>)}
              </div>
            </div>
          ))}
        </GlassCard>

        <GlassCard hover={false} className="settings-card">
          <div className="card-header"><h3>Workflow guide</h3></div>
          {GUIDE.map((g) => (
            <div className="settings-row" key={g.title} style={{ alignItems: 'flex-start' }}>
              <div>
                <strong>{g.title}</strong>
                <p>{g.body}</p>
              </div>
            </div>
          ))}
        </GlassCard>
      </div>
    </div>
  );
}
