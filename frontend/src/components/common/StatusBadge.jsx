import { SLOT_STATUS_META } from '../../constants';

/**
 * StatusBadge
 * -------------
 * WHAT: Renders a Bootstrap `<span class="badge text-bg-*">` pill representing
 * a parking slot's status (e.g. "Available", "Occupied", "Reserved"), looking
 * up the label from the shared SLOT_STATUS_META config in constants and the
 * color variant from BOOTSTRAP_VARIANT below.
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
// Maps each slot status/type to a Bootstrap contextual color ("text-bg-{variant}" gives a
// solid-filled badge with correctly-contrasting text, unlike the plain "bg-*" utility alone).
const BOOTSTRAP_VARIANT = {
  available: 'success',
  occupied: 'danger',
  reserved: 'warning',
  accessible: 'primary',
  ev: 'info',
  cycle: 'info',
};

export default function StatusBadge({ status, children }) {
  // Look up the display metadata (label text) for this status.
  const meta = SLOT_STATUS_META[status];
  // Unknown/unsupported status — render nothing rather than a broken badge.
  if (!meta) return null;
  const variant = BOOTSTRAP_VARIANT[status] || 'secondary';
  // Use custom children text if provided, otherwise fall back to the default label.
  return <span className={`badge text-bg-${variant}`}>{children || meta.label}</span>;
}
