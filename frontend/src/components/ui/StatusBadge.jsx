import { ORDER_STATUS_BADGE } from '../../utils/constants';

export default function StatusBadge({ status }) {
  const cls = ORDER_STATUS_BADGE[status] || 'badge-neutral';
  return <span className={`badge ${cls}`}>{status}</span>;
}
