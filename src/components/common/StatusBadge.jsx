import { SLOT_STATUS_META } from '../../constants';

/**
 * StatusBadge
 * -------------
 * WHAT: Renders a small colored pill/badge representing a parking slot's
 * status (e.g. "Available", "Occupied", "Reserved"), looking up the correct
 * label + color class from the shared SLOT_STATUS_META config in constants.
 *
 * WHY: Keeps status colors/labels consistent everywhere a slot status is
 * shown, driven from one central config (SLOT_STATUS_META) instead of each
 * component hardcoding its own colors/text.
 *
 * WHERE USED: pages/customer/TicketPage.jsx, pages/VehicleSearchPage.jsx,
 * components/parking/SlotDetailsPanel.jsx, components/parking/FindMyCarResult.jsx.
 *
 * PROPS:
 * - status: a key into SLOT_STATUS_META (e.g. 'available', 'occupied', 'reserved')
 * - children: optional custom label to display instead of the default meta.label
 */
export default function StatusBadge({ status, children }) {
  // Look up the display metadata (label text + CSS badge class) for this status.
  const meta = SLOT_STATUS_META[status];
  // Unknown/unsupported status — render nothing rather than a broken badge.
  if (!meta) return null;
  // Use custom children text if provided, otherwise fall back to the default label.
  return <span className={`badge ${meta.badge}`}>{children || meta.label}</span>;
}
