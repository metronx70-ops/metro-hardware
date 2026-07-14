import { useEffect, useState } from 'react';
import userService from '../../services/userService';
import useDebounce from '../../hooks/useDebounce';
import useToast from '../../hooks/useToast';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { formatDate } from '../../utils/format';

const STATUS_BADGE = {
  Pending: 'badge-warning',
  Approved: 'badge-success',
  Rejected: 'badge-danger',
};
const STATUSES = ['Pending', 'Approved', 'Rejected'];

export default function Users() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  // Pending destructive action: { type: 'reject'|'delete', user }.
  const [confirm, setConfirm] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  const load = () => {
    setLoading(true);
    userService
      .list({ search: debouncedSearch, status, page, limit: 10 })
      .then((res) => {
        setUsers(res.data);
        setMeta(res.meta);
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [debouncedSearch, status, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const approve = async (u) => {
    setBusyId(u.id);
    try {
      await userService.approve(u.id);
      toast.success(
        u.email ? `${u.name} approved — approval email sent` : `${u.name} approved`
      );
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const runConfirm = async () => {
    setConfirmBusy(true);
    try {
      if (confirm.type === 'reject') {
        await userService.reject(confirm.user.id);
        toast.success(`${confirm.user.name} rejected`);
      } else {
        await userService.remove(confirm.user.id);
        toast.success(`${confirm.user.name} deleted`);
        if (users.length === 1 && page > 1) setPage((p) => p - 1);
      }
      setConfirm(null);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setConfirmBusy(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Users</h1>
      </div>

      <div className="toolbar">
        <input
          className="input search-input"
          placeholder="Search by shop name, mobile or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="select"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner large label="Loading users…" />
      ) : users.length === 0 ? (
        <EmptyState
          title="No users found"
          message="Registered shops appear here for approval."
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Shop Name</th>
                  <th>Mobile</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Registered</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                    </td>
                    <td className="muted">{u.mobile}</td>
                    <td className="muted">{u.email || '—'}</td>
                    <td>
                      <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>
                        {u.role}
                      </span>
                    </td>
                    <td className="muted">{formatDate(u.createdAt)}</td>
                    <td>
                      <span className={`badge ${STATUS_BADGE[u.status] || 'badge-neutral'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td>
                      {u.role === 'admin' ? (
                        <span className="faint" style={{ display: 'block', textAlign: 'right' }}>
                          —
                        </span>
                      ) : (
                        <div
                          className="row gap-8"
                          style={{ justifyContent: 'flex-end' }}
                        >
                          {u.status !== 'Approved' ? (
                            <button
                              className="btn btn-primary btn-sm"
                              disabled={busyId === u.id}
                              onClick={() => approve(u)}
                            >
                              {busyId === u.id ? 'Working…' : 'Approve'}
                            </button>
                          ) : null}
                          {u.status !== 'Rejected' ? (
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => setConfirm({ type: 'reject', user: u })}
                            >
                              Reject
                            </button>
                          ) : null}
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ color: 'var(--c-danger)' }}
                            onClick={() => setConfirm({ type: 'delete', user: u })}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.type === 'reject' ? 'Reject user?' : 'Delete user?'}
        message={
          confirm?.type === 'reject'
            ? `Reject "${confirm?.user.name}"? They will not be able to sign in, and any active session is ended.`
            : `Permanently delete "${confirm?.user.name}"? This cannot be undone.`
        }
        confirmLabel={confirm?.type === 'reject' ? 'Reject' : 'Delete'}
        loading={confirmBusy}
        onConfirm={runConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
