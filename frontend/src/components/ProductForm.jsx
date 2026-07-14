import { useEffect, useMemo, useState } from 'react';
import Modal from './ui/Modal';
import useToast from '../hooks/useToast';
import productService from '../services/productService';
import { imageUrl } from '../utils/image';

/**
 * Add/Edit product form (modal). Submits multipart/form-data so images upload
 * alongside the JSON-encoded fields. Supports either a single base price or a
 * list of variants (variant mode wins when at least one variant is present).
 */
export default function ProductForm({ open, categories, product, onClose, onSaved }) {
  const toast = useToast();
  const isEdit = !!product;

  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);
  const [useVariants, setUseVariants] = useState(false);
  const [basePrice, setBasePrice] = useState('');
  const [variants, setVariants] = useState([{ name: '', price: '' }]);

  // Existing images to keep + freshly picked files.
  const [existingImages, setExistingImages] = useState([]);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  // Hydrate the form whenever it opens (or the target product changes).
  useEffect(() => {
    if (!open) return;
    if (product) {
      const hasVariants = product.variants?.length > 0;
      setCategory(product.category);
      setTitle(product.title);
      setDescription(product.description || '');
      setActive(product.active);
      setUseVariants(hasVariants);
      setBasePrice(product.basePrice ?? '');
      setVariants(
        hasVariants
          ? product.variants.map((v) => ({ name: v.name, price: v.price }))
          : [{ name: '', price: '' }]
      );
      setExistingImages(product.images || []);
    } else {
      setCategory(categories[0] || '');
      setTitle('');
      setDescription('');
      setActive(true);
      setUseVariants(false);
      setBasePrice('');
      setVariants([{ name: '', price: '' }]);
      setExistingImages([]);
    }
    setFiles([]);
  }, [open, product, categories]);

  const previews = useMemo(
    () => files.map((f) => ({ file: f, url: URL.createObjectURL(f) })),
    [files]
  );
  // Revoke object URLs on cleanup to avoid leaks.
  useEffect(
    () => () => previews.forEach((p) => URL.revokeObjectURL(p.url)),
    [previews]
  );

  const totalImages = existingImages.length + files.length;

  const onPickFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    const room = 2 - existingImages.length - files.length;
    if (room <= 0) {
      toast.error('A product can have at most 2 images');
      return;
    }
    setFiles((prev) => [...prev, ...picked.slice(0, room)]);
    e.target.value = '';
  };

  const updateVariant = (idx, field, value) =>
    setVariants((prev) =>
      prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v))
    );

  const validate = () => {
    if (!category) return 'Please choose a category';
    if (!title.trim() || title.trim().length < 2) return 'Enter a valid title';
    if (useVariants) {
      const clean = variants.filter((v) => v.name.trim() !== '' || v.price !== '');
      if (clean.length === 0) return 'Add at least one variant';
      for (const v of clean) {
        if (!v.name.trim()) return 'Each variant needs a name';
        if (v.price === '' || Number(v.price) < 0) return 'Each variant needs a valid price';
      }
    } else if (basePrice === '' || Number(basePrice) < 0) {
      return 'Enter a valid base price';
    }
    return null;
  };

  const submit = async () => {
    const err = validate();
    if (err) {
      toast.error(err);
      return;
    }

    const fd = new FormData();
    fd.append('category', category);
    fd.append('title', title.trim());
    fd.append('description', description.trim());
    fd.append('active', String(active));

    if (useVariants) {
      const clean = variants
        .filter((v) => v.name.trim() !== '')
        .map((v) => ({ name: v.name.trim(), price: Number(v.price) }));
      fd.append('variants', JSON.stringify(clean));
      fd.append('basePrice', '');
    } else {
      fd.append('variants', JSON.stringify([]));
      fd.append('basePrice', String(Number(basePrice)));
    }

    // On edit, tell the server which existing images to keep.
    if (isEdit) fd.append('keepImages', JSON.stringify(existingImages));
    files.forEach((f) => fd.append('images', f));

    setSaving(true);
    try {
      if (isEdit) await productService.update(product._id, fd);
      else await productService.create(fd);
      toast.success(isEdit ? 'Product updated' : 'Product created');
      onSaved();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit Product' : 'Add Product'}
      width={620}
      onClose={() => (saving ? null : onClose())}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={submit} disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
        </>
      }
    >
      <div className="field">
        <label>Category</label>
        <select
          className="select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label>Product Title</label>
        <input
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Claw Hammer 450g"
        />
      </div>

      <div className="field">
        <label>Description (optional)</label>
        <textarea
          className="textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="field">
        <label>Images (max 2)</label>
        <div className="image-preview">
          {existingImages.map((img) => (
            <div className="thumb" key={img}>
              <img src={imageUrl(img)} alt="product" />
              <button
                type="button"
                onClick={() =>
                  setExistingImages((prev) => prev.filter((x) => x !== img))
                }
                aria-label="Remove image"
              >
                ✕
              </button>
            </div>
          ))}
          {previews.map((p, i) => (
            <div className="thumb" key={p.url}>
              <img src={p.url} alt="preview" />
              <button
                type="button"
                onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                aria-label="Remove image"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        {totalImages < 2 ? (
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            onChange={onPickFiles}
            style={{ marginTop: 8 }}
          />
        ) : (
          <p className="faint" style={{ fontSize: 12, marginTop: 6 }}>
            Maximum of 2 images reached.
          </p>
        )}
      </div>

      <div className="field">
        <label className="row gap-8" style={{ cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={useVariants}
            onChange={(e) => setUseVariants(e.target.checked)}
          />
          This product has variants (different sizes/prices)
        </label>
      </div>

      {useVariants ? (
        <div className="field">
          <label>Variants</label>
          {variants.map((v, idx) => (
            <div className="variant-row" key={idx}>
              <input
                className="input"
                placeholder="Variant name (e.g. 8 x 20)"
                value={v.name}
                onChange={(e) => updateVariant(idx, 'name', e.target.value)}
              />
              <input
                className="input"
                type="number"
                min="0"
                placeholder="Price"
                value={v.price}
                onChange={(e) => updateVariant(idx, 'price', e.target.value)}
              />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  setVariants((prev) =>
                    prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
                  )
                }
                aria-label="Remove variant"
              >
                ✕
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setVariants((prev) => [...prev, { name: '', price: '' }])}
          >
            + Add Variant
          </button>
        </div>
      ) : (
        <div className="field">
          <label>Base Price (₹)</label>
          <input
            className="input"
            type="number"
            min="0"
            value={basePrice}
            onChange={(e) => setBasePrice(e.target.value)}
            placeholder="e.g. 450"
          />
        </div>
      )}

      <div className="field" style={{ marginBottom: 0 }}>
        <label className="row gap-8" style={{ cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          Active (visible to buyers)
        </label>
      </div>
    </Modal>
  );
}
