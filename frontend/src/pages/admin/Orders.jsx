import { useEffect, useState } from 'react';
import orderService from '../../services/orderService';
import useDebounce from '../../hooks/useDebounce';
import useToast from '../../hooks/useToast';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import StatusBadge from '../../components/ui/StatusBadge';
import Modal from '../../components/ui/Modal';
import { formatCurrency, formatDate } from '../../utils/format';
import { ORDER_STATUSES, ORDER_STATUS_TRANSITIONS } from '../../utils/constants';

export default function Orders() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [active, setActive] = useState(null);
  const [updating, setUpdating] = useState(false);

  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  const load = () => {
    setLoading(true);
    orderService
      .list({ search: debouncedSearch, status, page, limit: 10 })
      .then((res) => {
        setOrders(res.data);
        setMeta(res.meta);
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [debouncedSearch, status, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const changeStatus = async (next) => {
    setUpdating(true);
    try {
      const updated = await orderService.updateStatus(active._id, next);
      setActive(updated);
      toast.success(`Order marked ${next}`);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setUpdating(false);
    }
  };

  const nextOptions = active ? ORDER_STATUS_TRANSITIONS[active.status] || [] : [];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Orders</h1>
      </div>

      <div className="toolbar">
        <input
          className="input search-input"
          placeholder="Search order #, name or mobile…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="select"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner large label="Loading orders…" />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders found" message="Incoming orders will appear here." />
      ) : (
        <>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Placed</th>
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
                    <td>{o.customerName}</td>
                    <td className="muted">{o.customerMobile}</td>
                    <td>{o.items.length}</td>
                    <td>{formatCurrency(o.totalAmount)}</td>
                    <td className="muted">{formatDate(o.createdAt)}</td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setActive(o)}
                      >
                        Manage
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
        width={620}
        onClose={() => (updating ? null : setActive(null))}
        footer={
          <button className="btn btn-secondary" onClick={() => setActive(null)}>
            Close
          </button>
        }
      >
        {active ? (
          <div>
            <div className="row between" style={{ marginBottom: 14 }}>
              <div>
                <strong>{active.customerName}</strong>
                <div className="muted">{active.customerMobile}</div>
              </div>
              <StatusBadge status={active.status} />
            </div>

            <div className="card" style={{ padding: 14, marginBottom: 14 }}>
              <div className="muted" style={{ fontSize: 12, marginBottom: 4 }}>
                Deliver to — {active.address.title}
              </div>
              <div>{active.address.address}</div>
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
                  {active.items.map((it) => (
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

            <div className="row between" style={{ margin: '14px 0' }}>
              <strong>Grand Total</strong>
              <strong style={{ fontSize: 18 }}>
                {formatCurrency(active.totalAmount)}
              </strong>
            </div>

            <div className="card" style={{ padding: 14 }}>
              <div className="muted" style={{ fontSize: 12, marginBottom: 10 }}>
                Update Status
              </div>
              {nextOptions.length === 0 ? (
                <p className="muted" style={{ margin: 0 }}>
                  This order is {active.status.toLowerCase()} — no further changes.
                </p>
              ) : (
                <div className="row gap-8" style={{ flexWrap: 'wrap' }}>
                  {nextOptions.map((s) => (
                    <button
                      key={s}
                      className={`btn btn-sm ${
                        s === 'Cancelled' ? 'btn-danger' : 'btn-primary'
                      }`}
                      disabled={updating}
                      onClick={() => changeStatus(s)}
                    >
                      Mark {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
