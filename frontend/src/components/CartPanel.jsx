import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useCart from '../hooks/useCart';
import useToast from '../hooks/useToast';
import customerService from '../services/customerService';
import orderService from '../services/orderService';
import { formatCurrency } from '../utils/format';
import Modal from './ui/Modal';
import EmptyState from './ui/EmptyState';

/**
 * The always-visible side cart. Handles quantity edits, removal, and the
 * checkout flow (choose a saved address, place the order).
 */
export default function CartPanel({ onClose }) {
  const { items, total, increment, decrement, removeItem, clear } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loadingAddr, setLoadingAddr] = useState(false);
  const [placing, setPlacing] = useState(false);

  // Load addresses when the checkout modal opens.
  useEffect(() => {
    if (!checkoutOpen) return;
    setLoadingAddr(true);
    customerService
      .listAddresses()
      .then((list) => {
        setAddresses(list);
        if (list.length) setSelectedAddress(list[0]._id);
      })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoadingAddr(false));
  }, [checkoutOpen, toast]);

  const startCheckout = () => {
    if (!items.length) return;
    setCheckoutOpen(true);
  };

  const placeOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select a delivery address');
      return;
    }
    setPlacing(true);
    try {
      await orderService.place({
        items: items.map((i) => ({
          product: i.productId,
          variantId: i.variantId || null,
          quantity: i.quantity,
        })),
        addressId: selectedAddress,
      });
      clear();
      setCheckoutOpen(false);
      onClose?.();
      toast.success('Order placed successfully');
      navigate('/orders');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="cart">
      <div className="cart-head">
        <strong>Your Cart</strong>
        <div className="row gap-8">
          {items.length > 0 ? (
            <button className="link-danger" onClick={clear}>
              Clear
            </button>
          ) : null}
          <button
            className="btn btn-ghost btn-sm cart-btn"
            onClick={onClose}
            aria-label="Close cart"
          >
            ✕
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="cart-items">
          <EmptyState
            title="Cart is empty"
            message="Add products from the catalog to get started."
          />
        </div>
      ) : (
        <>
          <div className="cart-items">
            {items.map((i) => (
              <div className="cart-item" key={i.key}>
                <div style={{ flex: 1 }}>
                  <div className="cart-item-title">{i.title}</div>
                  {i.variantName ? (
                    <div className="cart-item-variant">{i.variantName}</div>
                  ) : null}
                  <div className="row between" style={{ marginTop: 8 }}>
                    <div className="qty">
                      <button onClick={() => decrement(i.key)} aria-label="Decrease">
                        −
                      </button>
                      <span>{i.quantity}</span>
                      <button onClick={() => increment(i.key)} aria-label="Increase">
                        +
                      </button>
                    </div>
                    <strong style={{ fontSize: 13 }}>
                      {formatCurrency(i.price * i.quantity)}
                    </strong>
                  </div>
                  <button
                    className="link-danger"
                    style={{ marginTop: 6 }}
                    onClick={() => removeItem(i.key)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-foot">
            <div className="row between" style={{ marginBottom: 12 }}>
              <span className="muted">Grand Total</span>
              <strong style={{ fontSize: 18 }}>{formatCurrency(total)}</strong>
            </div>
            <button className="btn btn-primary btn-block" onClick={startCheckout}>
              Place Order
            </button>
          </div>
        </>
      )}

      {/* Checkout: choose address then confirm. */}
      <Modal
        open={checkoutOpen}
        title="Choose delivery address"
        width={520}
        onClose={() => (placing ? null : setCheckoutOpen(false))}
        footer={
          <>
            <button
              className="btn btn-secondary"
              onClick={() => setCheckoutOpen(false)}
              disabled={placing}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={placeOrder}
              disabled={placing || !selectedAddress}
            >
              {placing ? 'Placing…' : `Confirm • ${formatCurrency(total)}`}
            </button>
          </>
        }
      >
        {loadingAddr ? (
          <p className="muted">Loading addresses…</p>
        ) : addresses.length === 0 ? (
          <EmptyState
            title="No saved addresses"
            message="Add an address before placing an order."
            action={
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setCheckoutOpen(false);
                  onClose?.();
                  navigate('/addresses');
                }}
              >
                Manage Addresses
              </button>
            }
          />
        ) : (
          <div className="address-grid">
            {addresses.map((a) => (
              <div
                key={a._id}
                className={`address-card selectable ${
                  selectedAddress === a._id ? 'selected' : ''
                }`}
                onClick={() => setSelectedAddress(a._id)}
              >
                <strong>{a.title}</strong>
                <p className="muted" style={{ margin: '6px 0 0' }}>
                  {a.address}
                </p>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
