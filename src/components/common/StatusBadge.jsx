import { SLOT_STATUS_META } from '../../constants';

export default function StatusBadge({ status, children }) {
  const meta = SLOT_STATUS_META[status];
  if (!meta) return null;
  return <span className={`badge ${meta.badge}`}>{children || meta.label}</span>;
}
