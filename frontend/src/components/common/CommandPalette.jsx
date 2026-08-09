import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiSearch, FiCornerDownLeft, FiGrid, FiLayout, FiMapPin, FiBarChart2, FiUsers, FiBell, FiSettings, FiZap, FiClock } from 'react-icons/fi';
import { useUI } from '../../context/UIContext';
import { useAuth } from '../../context/AuthContext';
import { useParking } from '../../context/ParkingContext';
import { useSimulation } from '../../context/SimulationContext';

/**
 * CommandPalette
 * ----------------
 * WHAT: A "spotlight search" style overlay (like macOS Spotlight or VS
 * Code's Ctrl+K palette) that lets the user quickly jump to any page, run
 * quick actions (e.g. toggle Presentation Mode), or search for a vehicle by
 * number — all from one keyboard-driven search box.
 *
 * HOW IT OPENS: The actual Ctrl+K / Cmd+K (and Escape) keyboard listener
 * lives in context/UIContext.jsx (`commandPaletteOpen` state, toggled by a
 * global `keydown` listener there). This component only *renders* the
 * overlay UI and reacts to that shared open/close state via useUI().
 *
 * ROLE-AWARE COMMANDS: The list of "go to X page" commands is built
 * dynamically based on the logged-in user's role (see `staticCommands`
 * below) — e.g. only employees see "Go to Dashboard", only managers see
 * "Go to Employees" — so the palette never suggests pages a user can't access.
 *
 * WHY: Power-user navigation shortcut so employees/managers don't have to
 * hunt through sidebar menus, and a fast way to locate a specific vehicle by
 * typing its plate number from anywhere in the app.
 *
 * WHERE USED: components/layout/AppLayout.jsx renders a single
 * `<CommandPalette />` near the root of the authenticated app so it's
 * reachable (via Ctrl+K) from any page.
 */
export default function CommandPalette() {
  // Shared open/close state + the keyboard shortcut listener live in UIContext.
  const { commandPaletteOpen, closeCommandPalette } = useUI();
  // Current logged-in user — used to decide which navigation commands to show.
  const { user } = useAuth();
  // findVehicles: fuzzy-searches vehicles by plate number for the "type to search" results.
  // findSlot: looks up which floor/slot a given vehicle is parked in, for the result label.
  const { findVehicles, findSlot } = useParking();
  // Lets the palette expose a "Start/Stop Presentation Mode" quick action.
  const { togglePresentation, presentationMode } = useSimulation();
  const navigate = useNavigate();
  // The text currently typed into the search box.
  const [query, setQuery] = useState('');
  // Index of the currently highlighted result, for keyboard up/down navigation.
  const [activeIndex, setActiveIndex] = useState(0);
  // Ref to the search <input> so we can auto-focus it when the palette opens.
  const inputRef = useRef(null);

  // Whenever the palette transitions to "open", reset the search box and
  // selection, then focus the input (small timeout lets the open animation/
  // DOM mount settle first so focus reliably lands in the field).
  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [commandPaletteOpen]);

  // Builds the base list of "navigate to page" + quick-action commands.
  // Role-aware: extra commands are spliced in only for roles that can access
  // them, so an employee never sees "Go to Employees" (manager-only) etc.
  // Recomputed only when its dependencies change (via useMemo) since it's
  // rebuilt on every render otherwise.
  const staticCommands = useMemo(() => {
    // Commands available to everyone (employee + manager).
    const base = [
      { id: 'go-layout', label: 'Go to Parking Layout', icon: FiLayout, action: () => navigate('/app/parking') },
      { id: 'go-search', label: 'Go to Vehicle Search', icon: FiMapPin, action: () => navigate('/app/search') },
      { id: 'go-analytics', label: 'Go to Analytics', icon: FiBarChart2, action: () => navigate('/app/analytics') },
      { id: 'go-notifications', label: 'Go to Notifications', icon: FiBell, action: () => navigate('/app/notifications') },
      { id: 'go-settings', label: 'Go to Settings', icon: FiSettings, action: () => navigate('/app/settings') },
      // Label flips between Start/Stop depending on current simulation state.
      { id: 'demo', label: presentationMode ? 'Stop Presentation Mode' : 'Start Presentation Mode', icon: FiZap, action: togglePresentation },
    ];
    // Employees get a "Go to Dashboard" shortcut added to the front of the list.
    if (user?.role === 'employee') {
      base.unshift({ id: 'go-dashboard', label: 'Go to Dashboard', icon: FiGrid, action: () => navigate('/app/dashboard') });
    }
    // Managers get "Go to Employees" and "Go to Customer History" shortcuts inserted near the front.
    if (user?.role === 'manager') {
      base.splice(1, 0, { id: 'go-employees', label: 'Go to Employees', icon: FiUsers, action: () => navigate('/app/employees') });
      base.splice(2, 0, { id: 'go-history', label: 'Go to Customer History', icon: FiClock, action: () => navigate('/app/history') });
    }
    return base;
  }, [navigate, togglePresentation, presentationMode, user]);

  // Live vehicle search: as the user types (2+ characters), search parked
  // vehicles by plate number and show up to 5 matches, each labeled with
  // where that vehicle is parked (slot code + floor).
  const vehicleResults = useMemo(() => {
    if (query.trim().length < 2) return [];
    return findVehicles(query).slice(0, 5).map((v) => {
      const located = findSlot(v.slotId);
      return {
        id: v.id,
        label: `${v.vehicleNumber} — ${located?.slot.code || ''} · ${located?.floor.label || ''}`,
        icon: FiMapPin,
        // Selecting this result jumps to the Vehicle Search page pre-filled
        // with this plate number as the query.
        action: () => navigate(`/app/search?q=${encodeURIComponent(v.vehicleNumber)}`),
      };
    });
  }, [query, findVehicles, findSlot, navigate]);

  // Text-filter the static navigation/action commands by whatever's typed.
  const filteredCommands = staticCommands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));
  // Combined result list shown in the palette: vehicle matches first, then
  // matching commands.
  const results = [...vehicleResults, ...filteredCommands];

  // Keyboard navigation within the results list: Up/Down arrows move the
  // highlighted selection, Enter runs the highlighted item's action and
  // closes the palette.
  function handleKeyDown(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex((i) => Math.min(i + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && results[activeIndex]) {
      results[activeIndex].action();
      closeCommandPalette();
    }
  }

  return (
    // AnimatePresence lets the fade/scale-out exit animation play before the
    // overlay is removed from the DOM when closed.
    <AnimatePresence>
      {commandPaletteOpen && (
        <motion.div
          className="command-palette-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          // Clicking the dimmed backdrop (outside the palette box) closes it.
          onClick={closeCommandPalette}
        >
          <motion.div
            className="command-palette glass surface-card"
            // Palette box fades in, slides down slightly from above, and
            // scales up from 97% for a quick "pop" open effect.
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            // Stop clicks inside the palette from bubbling to the backdrop's
            // onClick (which would otherwise close it immediately).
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
                // Every keystroke updates the query and resets the highlighted
                // selection back to the first result.
                onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); }}
                onKeyDown={handleKeyDown}
                placeholder="Search vehicles, slots, or type a command…"
                aria-label="Command palette search"
              />
              {/* Visual hint that Escape closes the palette (actual handling is in UIContext) */}
              <kbd>Esc</kbd>
            </div>
            <div className="command-palette-list scrollbar-thin">
              {/* Friendly empty state when nothing matches the typed query */}
              {results.length === 0 && <p className="popover-empty">No matches. Try a vehicle number or command.</p>}
              {results.map((item, idx) => (
                <button
                  key={item.id}
                  // Highlight styling for whichever item is currently
                  // selected (via keyboard arrows or mouse hover).
                  className={`command-palette-item${idx === activeIndex ? ' active' : ''}`}
                  // Hovering an item with the mouse also moves the keyboard selection to it.
                  onMouseEnter={() => setActiveIndex(idx)}
                  // Clicking runs the item's action (navigate or toggle) and closes the palette.
                  onClick={() => { item.action(); closeCommandPalette(); }}
                >
                  <item.icon size={16} />
                  <span>{item.label}</span>
                  {/* "Press Enter" hint icon shown only next to the active/highlighted item */}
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
