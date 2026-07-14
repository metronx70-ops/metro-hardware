import { useEffect, useState } from 'react';
import customerService from '../../services/customerService';
import authService from '../../services/authService';
import useDebounce from '../../hooks/useDebounce';
import useToast from '../../hooks/useToast';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import { formatDate } from '../../utils/format';
import {
  isValidEmail,
  isValidIndianMobile,
  validateShopName,
} from '../../utils/validators';

const EMPTY_BUYER = { name: '', mobile: '', password: '', email: '' };

export default function Customers() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [customers, setCustomers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [detail, setDetail] = useState(null);
  const [newBuyer, setNewBuyer] = useState(null);
  const [creating, setCreating] = useState(false);

  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const load = () => {
    setLoading(true);
    customerService
      .list({ search: debouncedSearch, page, limit: 10 })
      .then((res) => {
        setCustomers(res.data);
        setMeta(res.meta);
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [debouncedSearch, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const createBuyer = async () => {
    const shopErr = validateShopName(newBuyer.name);
    if (shopErr) return toast.error(shopErr);
    if (!isValidIndianMobile(newBuyer.mobile))
      return toast.error('Enter a valid Indian mobile number');
    if (newBuyer.password.length < 6)
      return toast.error('Password must be at least 6 characters');
    if (!isValidEmail(newBuyer.email))
      return toast.error('Enter a valid email address');

    setCreating(true);
    try {
      await authService.createBuyer({ ...newBuyer, email: newBuyer.email || undefined });
      toast.success('Buyer account created');
      setNewBuyer(null);
      setPage(1);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Customers</h1>
        <button className="btn btn-primary" onClick={() => setNewBuyer({ ...EMPTY_BUYER })}>
          Add Buyer
        </button>
      </div>

      <div className="toolbar">
        <input
          className="input search-input"
          placeholder="Search by name or mobile…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <Spinner large label="Loading customers…" />
      ) : customers.length === 0 ? (
        <EmptyState
          title="No customers"
          message="Create buyer accounts so shopkeepers can log in and order."
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Mobile</th>
                  <th>Total Orders</th>
                  <th>Last Order</th>
                  <th>Addresses</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.name}</strong>
                    </td>
                    <td className="muted">{c.mobile}</td>
                    <td>{c.totalOrders}</td>
                    <td className="muted">
                      {c.lastOrder ? formatDate(c.lastOrder) : '—'}
                    </td>
                    <td>{c.addresses?.length || 0}</td>
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setDetail(c)}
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

      {/* Customer detail */}
      <Modal
        open={!!detail}
        title={detail?.name || ''}
        width={520}
        onClose={() => setDetail(null)}
        footer={
          <button className="btn btn-secondary" onClick={() => setDetail(null)}>
            Close
          </button>
        }
      >
        {detail ? (
          <div>
            <div className="row between" style={{ marginBottom: 8 }}>
              <span className="muted">Mobile</span>
              <strong>{detail.mobile}</strong>
            </div>
            <div className="row between" style={{ marginBottom: 8 }}>
              <span className="muted">Total Orders</span>
              <strong>{detail.totalOrders}</strong>
            </div>
            <div className="row between" style={{ marginBottom: 16 }}>
              <span className="muted">Last Order</span>
              <strong>{detail.lastOrder ? formatDate(detail.lastOrder) : '—'}</strong>
            </div>

            <h4 style={{ marginBottom: 10 }}>Saved Addresses</h4>
            {detail.addresses?.length ? (
              <div className="stack" style={{ gap: 10 }}>
                {detail.addresses.map((a) => (
                  <div className="card" style={{ padding: 12 }} key={a._id}>
                    <strong>{a.title}</strong>
                    <div className="muted" style={{ marginTop: 4 }}>
                      {a.address}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted">No saved addresses.</p>
            )}
          </div>
        ) : null}
      </Modal>

      {/* Create buyer */}
      <Modal
        open={!!newBuyer}
        title="Add Buyer"
        onClose={() => (creating ? null : setNewBuyer(null))}
        footer={
          <>
            <button
              className="btn btn-secondary"
              onClick={() => setNewBuyer(null)}
              disabled={creating}
            >
              Cancel
            </button>
            <button className="btn btn-primary" onClick={createBuyer} disabled={creating}>
              {creating ? 'Creating…' : 'Create'}
            </button>
          </>
        }
      >
        {newBuyer ? (
          <>
            <div className="field">
              <label>Shop / Customer Name</label>
              <input
                className="input"
                maxLength={30}
                value={newBuyer.name}
                onChange={(e) => setNewBuyer({ ...newBuyer, name: e.target.value })}
                placeholder="Max 30 characters"
              />
            </div>
            <div className="field">
              <label>Mobile Number</label>
              <input
                className="input"
                inputMode="tel"
                value={newBuyer.mobile}
                onChange={(e) => setNewBuyer({ ...newBuyer, mobile: e.target.value })}
                placeholder="+91 or 10-digit"
              />
            </div>
            <div className="field">
              <label>Temporary Password</label>
              <input
                className="input"
                type="text"
                value={newBuyer.password}
                onChange={(e) => setNewBuyer({ ...newBuyer, password: e.target.value })}
                placeholder="Share this with the customer"
              />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Email (optional)</label>
              <input
                className="input"
                type="email"
                value={newBuyer.email}
                onChange={(e) => setNewBuyer({ ...newBuyer, email: e.target.value })}
                placeholder="customer@example.com"
              />
            </div>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
