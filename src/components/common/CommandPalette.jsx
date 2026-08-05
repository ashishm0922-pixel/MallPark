import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiSearch, FiCornerDownLeft, FiGrid, FiLayout, FiMapPin, FiBarChart2, FiUsers, FiBell, FiSettings, FiZap } from 'react-icons/fi';
import { useUI } from '../../context/UIContext';
import { useAuth } from '../../context/AuthContext';
import { useParking } from '../../context/ParkingContext';
import { useSimulation } from '../../context/SimulationContext';

export default function CommandPalette() {
  const { commandPaletteOpen, closeCommandPalette } = useUI();
  const { user } = useAuth();
  const { findVehicles, findSlot } = useParking();
  const { togglePresentation, presentationMode } = useSimulation();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [commandPaletteOpen]);

  const staticCommands = useMemo(() => {
    const base = [
      { id: 'go-layout', label: 'Go to Parking Layout', icon: FiLayout, action: () => navigate('/app/parking') },
      { id: 'go-search', label: 'Go to Vehicle Search', icon: FiMapPin, action: () => navigate('/app/search') },
      { id: 'go-analytics', label: 'Go to Analytics', icon: FiBarChart2, action: () => navigate('/app/analytics') },
      { id: 'go-notifications', label: 'Go to Notifications', icon: FiBell, action: () => navigate('/app/notifications') },
      { id: 'go-settings', label: 'Go to Settings', icon: FiSettings, action: () => navigate('/app/settings') },
      { id: 'demo', label: presentationMode ? 'Stop Presentation Mode' : 'Start Presentation Mode', icon: FiZap, action: togglePresentation },
    ];
    if (user?.role === 'employee') {
      base.unshift({ id: 'go-dashboard', label: 'Go to Dashboard', icon: FiGrid, action: () => navigate('/app/dashboard') });
    }
    if (user?.role === 'manager') {
      base.splice(1, 0, { id: 'go-employees', label: 'Go to Employees', icon: FiUsers, action: () => navigate('/app/employees') });
    }
    return base;
  }, [navigate, togglePresentation, presentationMode, user]);

  const vehicleResults = useMemo(() => {
    if (query.trim().length < 2) return [];
    return findVehicles(query).slice(0, 5).map((v) => {
      const located = findSlot(v.slotId);
      return {
        id: v.id,
        label: `${v.vehicleNumber} — ${located?.slot.code || ''} · ${located?.floor.label || ''}`,
        icon: FiMapPin,
        action: () => navigate(`/app/search?q=${encodeURIComponent(v.vehicleNumber)}`),
      };
    });
  }, [query, findVehicles, findSlot, navigate]);

  const filteredCommands = staticCommands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));
  const results = [...vehicleResults, ...filteredCommands];

  function handleKeyDown(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex((i) => Math.min(i + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && results[activeIndex]) {
      results[activeIndex].action();
      closeCommandPalette();
    }
  }

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <motion.div
          className="command-palette-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCommandPalette}
        >
          <motion.div
            className="command-palette glass surface-card"
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
          >
            <div className="command-palette-input">
              <FiSearch size={18} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); }}
                onKeyDown={handleKeyDown}
                placeholder="Search vehicles, slots, or type a command…"
                aria-label="Command palette search"
              />
              <kbd>Esc</kbd>
            </div>
            <div className="command-palette-list scrollbar-thin">
              {results.length === 0 && <p className="popover-empty">No matches. Try a vehicle number or command.</p>}
              {results.map((item, idx) => (
                <button
                  key={item.id}
                  className={`command-palette-item${idx === activeIndex ? ' active' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => { item.action(); closeCommandPalette(); }}
                >
                  <item.icon size={16} />
                  <span>{item.label}</span>
                  {idx === activeIndex && <FiCornerDownLeft size={14} />}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
