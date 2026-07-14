import { useEffect, useState } from 'react';
import productService from '../../services/productService';
import apiClient from '../../services/apiClient';
import useDebounce from '../../hooks/useDebounce';
import useToast from '../../hooks/useToast';
import useAuth from '../../hooks/useAuth';
import ProductCard from '../../components/ProductCard';
import Spinner from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';

export default function Shop() {
  const toast = useToast();
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(search);

  // Load fixed category list once.
  useEffect(() => {
    apiClient
      .get('/categories')
      .then((r) => setCategories(r.data.data))
      .catch(() => {});
  }, []);

  // Reset to first page whenever filters change.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    productService
      .catalog({ search: debouncedSearch, category, page, limit: 12 })
      .then((res) => {
        if (!active) return;
        setProducts(res.data);
        setMeta(res.meta);
      })
      .catch((e) => toast.error(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [debouncedSearch, category, page, toast]);

  const firstName = (user?.name || 'there').split(' ')[0];

  return (
    <div>
      <div className="shop-hero">
        <h2>Hi {firstName} 👋</h2>
        <p>Browse the catalog and build your order — your cart is on the right.</p>
        <div className="hero-stat">
          <div className="n">{meta.total ?? 0}</div>
          <div className="l">products available</div>
        </div>
      </div>

      {/* Quick category filter */}
      <div className="chips">
        <button
          className={`chip ${category === '' ? 'active' : ''}`}
          onClick={() => setCategory('')}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c}
            className={`chip ${category === c ? 'active' : ''}`}
            onClick={() => setCategory(category === c ? '' : c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <input
          className="input search-input"
          placeholder="Search products by title…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {(search || category) && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setSearch('');
              setCategory('');
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <Spinner large label="Loading products…" />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products found"
          message="Try a different search term or category."
        />
      ) : (
        <>
          <div className="product-grid">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
}
