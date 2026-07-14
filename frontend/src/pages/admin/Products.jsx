import { useEffect, useState } from 'react';
import productService from '../../services/productService';
import apiClient from '../../services/apiClient';
import useDebounce from '../../hooks/useDebounce';
import useToast from '../../hooks/useToast';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import ProductForm from '../../components/ProductForm';
import { formatCurrency } from '../../utils/format';
import { imageUrl, PRODUCT_PLACEHOLDER } from '../../utils/image';

// Human-readable price summary for a product row.
function priceLabel(p) {
  if (p.variants?.length) {
    const prices = p.variants.map((v) => v.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return min === max
      ? formatCurrency(min)
      : `${formatCurrency(min)} – ${formatCurrency(max)}`;
  }
  return p.basePrice != null ? formatCurrency(p.basePrice) : '—';
}

export default function Products() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    apiClient
      .get('/categories')
      .then((r) => setCategories(r.data.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category]);

  const load = () => {
    setLoading(true);
    productService
      .list({ search: debouncedSearch, category, page, limit: 10 })
      .then((res) => {
        setProducts(res.data);
        setMeta(res.meta);
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [debouncedSearch, category, page]); // eslint-disable-line react-hooks/exhaustive-deps

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (p) => {
    setEditing(p);
    setFormOpen(true);
  };

  const toggleActive = async (p) => {
    try {
      await productService.setActive(p._id, !p.active);
      toast.success(p.active ? 'Product disabled' : 'Product enabled');
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const doDelete = async () => {
    setDeleting(true);
    try {
      await productService.remove(confirmDelete._id);
      toast.success('Product deleted');
      setConfirmDelete(null);
      // Step back a page if we just removed the last row on it.
      if (products.length === 1 && page > 1) setPage((p) => p - 1);
      else load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Products & Inventory</h1>
        <button className="btn btn-primary" onClick={openAdd}>
          Add Product
        </button>
      </div>

      <div className="toolbar">
        <input
          className="input search-input"
          placeholder="Search by title…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Spinner large label="Loading products…" />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products"
          message="Add your first product to build the catalog."
          action={
            <button className="btn btn-primary" onClick={openAdd}>
              Add Product
            </button>
          }
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Variants</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="row gap-8">
                        <img
                          src={p.images?.[0] ? imageUrl(p.images[0]) : PRODUCT_PLACEHOLDER}
                          alt=""
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 6,
                            objectFit: 'cover',
                            border: '1px solid var(--c-border)',
                          }}
                          onError={(e) => {
                            e.currentTarget.src = PRODUCT_PLACEHOLDER;
                          }}
                        />
                        <strong>{p.title}</strong>
                      </div>
                    </td>
                    <td className="muted">{p.category}</td>
                    <td>{priceLabel(p)}</td>
                    <td>{p.variants?.length || 0}</td>
                    <td>
                      <span
                        className={`badge ${p.active ? 'badge-success' : 'badge-neutral'}`}
                      >
                        {p.active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td>
                      <div className="row gap-8" style={{ justifyContent: 'flex-end' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => toggleActive(p)}
                        >
                          {p.active ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--c-danger)' }}
                          onClick={() => setConfirmDelete(p)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
        </>
      )}

      <ProductForm
        open={formOpen}
        categories={categories}
        product={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          setFormOpen(false);
          load();
        }}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        title="Delete product?"
        message={`Permanently delete "${confirmDelete?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={doDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
