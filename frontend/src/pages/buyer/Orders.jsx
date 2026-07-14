import { useEffect, useState } from 'react';
import orderService from '../../services/orderService';
import useToast from '../../hooks/useToast';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import { formatCurrency, formatDate } from '../../utils/format';

export default function Orders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null); // order in detail modal

  useEffect(() => {
    let alive = true;
    setLoading(true);
    orderService
      .myOrders({ page, limit: 10 })
      .then((res) => {
        if (!alive) return;
        setOrders(res.data);
        setMeta(res.meta);
      })
      .catch((e) => toast.error(e.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [page, toast]);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Orders</h1>
      </div>

      {loading ? (
        <Spinner large label="Loading orders…" />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          message="Your placed orders will appear here."
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td>
                      <strong>{o.orderNumber}</strong>
                    </td>
                    <td className="muted">{formatDate(o.createdAt)}</td>
                    <td>{o.items.length}</td>
                    <td>{formatCurrency(o.totalAmount)}</td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setActive(o)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
        </>
      )}

      <Modal
        open={!!active}
        title={active ? `Order ${active.orderNumber}` : ''}
        width={560}
        onClose={() => setActive(null)}
        footer={
          <button className="btn btn-secondary" onClick={() => setActive(null)}>
            Close
          </button>
        }
      >
        {active ? <OrderDetail order={active} /> : null}
      </Modal>
    </div>
  );
}

function OrderDetail({ order }) {
  return (
    <div>
      <div className="row between" style={{ marginBottom: 12 }}>
        <StatusBadge status={order.status} />
        <span className="muted">{formatDate(order.createdAt)}</span>
      </div>

      <div className="card" style={{ padding: 14, marginBottom: 14 }}>
        <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
          Delivery Address — {order.address.title}
        </div>
        <div>{order.address.address}</div>
      </div>

      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Product</th>
              <th>Variant</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((it) => (
              <tr key={it._id}>
                <td>{it.title}</td>
                <td className="muted">{it.variantName || '—'}</td>
                <td>{it.quantity}</td>
                <td>{formatCurrency(it.price)}</td>
                <td>{formatCurrency(it.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="row between" style={{ marginTop: 14 }}>
        <strong>Grand Total</strong>
        <strong style={{ fontSize: 18 }}>{formatCurrency(order.totalAmount)}</strong>
      </div>
    </div>
  );
}
