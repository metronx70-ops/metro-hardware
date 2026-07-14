import { useState } from 'react';
import useCart from '../hooks/useCart';
import useToast from '../hooks/useToast';
import { formatCurrency } from '../utils/format';
import { imageUrl, PRODUCT_PLACEHOLDER } from '../utils/image';

/**
 * Buyer-facing product card. Supports variant selection and a quantity picker
 * before adding to the side cart.
 */
export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const toast = useToast();

  const hasVariants = product.variants && product.variants.length > 0;
  const [variantId, setVariantId] = useState(
    hasVariants ? product.variants[0]._id : null
  );
  const [qty, setQty] = useState(1);

  const selectedVariant = hasVariants
    ? product.variants.find((v) => v._id === variantId)
    : null;

  const price = hasVariants ? selectedVariant?.price : product.basePrice;
  const thumb = product.images?.[0]
    ? imageUrl(product.images[0])
    : PRODUCT_PLACEHOLDER;

  const handleAdd = () => {
    addItem(
      {
        productId: product._id,
        title: product.title,
        variantId: selectedVariant?._id || null,
        variantName: selectedVariant?.name || null,
        price,
      },
      qty
    );
    toast.success(`Added ${product.title} to cart`);
    setQty(1);
  };

  return (
    <div className="product-card">
      <img
        className="product-thumb"
        src={thumb}
        alt={product.title}
        onError={(e) => {
          e.currentTarget.src = PRODUCT_PLACEHOLDER;
        }}
      />
      <div className="product-body">
        <span className="product-cat">{product.category}</span>
        <span className="product-title">{product.title}</span>
        {product.description ? (
          <span className="muted" style={{ fontSize: 12 }}>
            {product.description.length > 70
              ? `${product.description.slice(0, 70)}…`
              : product.description}
          </span>
        ) : null}

        {hasVariants ? (
          <select
            className="select"
            value={variantId}
            onChange={(e) => setVariantId(e.target.value)}
          >
            {product.variants.map((v) => (
              <option key={v._id} value={v._id}>
                {v.name} — {formatCurrency(v.price)}
              </option>
            ))}
          </select>
        ) : null}

        <span className="product-price">{formatCurrency(price)}</span>
      </div>

      <div className="product-foot">
        <div className="qty">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">
            −
          </button>
          <span>{qty}</span>
          <button onClick={() => setQty((q) => q + 1)} aria-label="Increase">
            +
          </button>
        </div>
        <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={handleAdd}>
          Add
        </button>
      </div>
    </div>
  );
}
