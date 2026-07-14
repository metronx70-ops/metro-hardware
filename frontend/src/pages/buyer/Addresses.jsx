import { useEffect, useState } from 'react';
import customerService from '../../services/customerService';
import useToast from '../../hooks/useToast';
import useAuth from '../../hooks/useAuth';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';

const EMPTY = { title: '', address: '' };

export default function Addresses() {
  const toast = useToast();
  const { updateUser } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(null); // { _id? , title, address }
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    customerService
      .listAddresses()
      .then((list) => {
        setAddresses(list);
        updateUser({ addresses: list });
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = async () => {
    if (!editing.title.trim() || !editing.address.trim()) {
      toast.error('Both title and address are required');
      return;
    }
    setSaving(true);
    try {
      const payload = { title: editing.title, address: editing.address };
      const list = editing._id
        ? await customerService.updateAddress(editing._id, payload)
        : await customerService.addAddress(payload);
      setAddresses(list);
      updateUser({ addresses: list });
      setEditing(null);
      toast.success(editing._id ? 'Address updated' : 'Address added');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const doDelete = async () => {
    setDeleting(true);
    try {
      const list = await customerService.deleteAddress(confirmDelete._id);
      setAddresses(list);
      updateUser({ addresses: list });
      setConfirmDelete(null);
      toast.success('Address deleted');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Saved Addresses</h1>
        <button className="btn btn-primary" onClick={() => setEditing({ ...EMPTY })}>
          Add Address
        </button>
      </div>

      {loading ? (
        <Spinner large label="Loading addresses…" />
      ) : addresses.length === 0 ? (
        <EmptyState
          title="No saved addresses"
          message="Add at least one address so you can place orders."
          action={
            <button className="btn btn-primary" onClick={() => setEditing({ ...EMPTY })}>
              Add Address
            </button>
          }
        />
      ) : (
        <div className="address-grid">
          {addresses.map((a) => (
            <div className="address-card" key={a._id}>
              <div className="row between">
                <strong>{a.title}</strong>
              </div>
              <p className="muted" style={{ margin: '8px 0 14px' }}>
                {a.address}
              </p>
              <div className="row gap-8">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setEditing({ ...a })}
                >
                  Edit
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--c-danger)' }}
                  onClick={() => setConfirmDelete(a)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!editing}
        title={editing?._id ? 'Edit Address' : 'Add Address'}
        onClose={() => (saving ? null : setEditing(null))}
        footer={
          <>
            <button
              className="btn btn-secondary"
              onClick={() => setEditing(null)}
              disabled={saving}
            >
              Cancel
            </button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </>
        }
      >
        {editing ? (
          <>
            <div className="field">
              <label>Title</label>
              <input
                className="input"
                placeholder="e.g. Shop, Warehouse"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Address</label>
              <textarea
                className="textarea"
                placeholder="Full address"
                value={editing.address}
                onChange={(e) => setEditing({ ...editing, address: e.target.value })}
              />
            </div>
          </>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete address?"
        message={`Remove "${confirmDelete?.title}" from your saved addresses?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={doDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
