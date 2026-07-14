import { useEffect, useState } from 'react';
import orderService from '../../services/orderService';
import useToast from '../../hooks/useToast';
import Spinner from '../../components/ui/Spinner';
import { formatCurrency } from '../../utils/format';
import { ORDER_STATUSES } from '../../utils/constants';
import StatusBadge from '../../components/ui/StatusBadge';

export default function Dashboard() {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService
      .stats()
      .then(setStats)
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <Spinner large label="Loading dashboard…" />;
  if (!stats) return null;

  const cards = [
    { label: 'Total Orders', value: stats.totalOrders },
    { label: 'Revenue', value: formatCurrency(stats.revenue) },
    { label: 'Customers', value: stats.totalCustomers },
    { label: 'Products', value: stats.totalProducts },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
      </div>

      <div className="stat-grid">
        {cards.map((c) => (
          <div className="stat-card" key={c.label}>
            <div className="label">{c.label}</div>
            <div className="value">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ padding: 20 }}>
        <h3 style={{ marginBottom: 16 }}>Orders by Status</h3>
        <div className="stat-grid" style={{ marginBottom: 0 }}>
          {ORDER_STATUSES.map((s) => (
            <div className="row between" key={s}>
              <StatusBadge status={s} />
              <strong style={{ fontSize: 18 }}>{stats.statusCounts?.[s] || 0}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
