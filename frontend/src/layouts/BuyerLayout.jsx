import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useCart from '../hooks/useCart';
import useToast from '../hooks/useToast';
import CartPanel from '../components/CartPanel';

export default function BuyerLayout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [cartOpen, setCartOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login', { replace: true });
  };

  return (
    <div className="buyer-shell">
      <header className="buyer-header">
        <span className="buyer-brand">Metro Hardware</span>
        <nav className="buyer-nav">
          <NavLink to="/shop" end>
            Shop
          </NavLink>
          <NavLink to="/orders">My Orders</NavLink>
          <NavLink to="/addresses">Addresses</NavLink>
        </nav>
        <div className="spacer" />
        <button
          className="btn btn-secondary btn-sm cart-btn"
          onClick={() => setCartOpen(true)}
        >
          Cart
          {count > 0 ? <span className="cart-count-pill">{count}</span> : null}
        </button>
        <div className="row gap-8" style={{ marginLeft: 12 }}>
          <span className="muted" style={{ fontSize: 13 }}>
            {user?.name}
          </span>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <div className="buyer-body">
        <main className="buyer-main">
          <Outlet />
        </main>

        <div
          className={`cart-backdrop ${cartOpen ? 'show' : ''}`}
          onClick={() => setCartOpen(false)}
        />
        <aside className={`cart-column ${cartOpen ? 'open' : ''}`}>
          <CartPanel onClose={() => setCartOpen(false)} />
        </aside>
      </div>
    </div>
  );
}
