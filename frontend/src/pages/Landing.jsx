import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { ROLES } from '../utils/constants';
import AuthModal from '../components/AuthModal';
import '../styles/landing.css';

/* Public marketing landing page. Because this is a closed B2B portal, the
 * showcase below is a curated preview (not the private live catalog) meant to
 * give prospective shopkeepers a feel for the range before they sign in. */

const CATEGORIES = [
  { name: 'Tools', emoji: '🛠️', count: '120+ items' },
  { name: 'Pipes', emoji: '🚰', count: '80+ items' },
  { name: 'Fittings', emoji: '🔩', count: '90+ items' },
  { name: 'Screws', emoji: '🪛', count: '150+ items' },
  { name: 'Fasteners', emoji: '🔗', count: '110+ items' },
  { name: 'Plumbing', emoji: '🪠', count: '70+ items' },
  { name: 'Electrical', emoji: '⚡', count: '95+ items' },
  { name: 'Bathroom Accessories', emoji: '🚿', count: '60+ items' },
  { name: 'Hardware Accessories', emoji: '⚙️', count: '130+ items' },
];

const PRODUCTS = [
  { title: 'Claw Hammer 450g', cat: 'Tools', emoji: '🔨', price: '₹450', bg: '#eaf1fb' },
  { title: 'PVC Pipe 1 inch', cat: 'Pipes', emoji: '🚰', price: '₹210', from: true, bg: '#eafaf1' },
  { title: 'Wood Screws (100 pc)', cat: 'Screws', emoji: '🪛', price: '₹105', from: true, bg: '#fef4e7' },
  { title: 'Brass Bib Cock', cat: 'Plumbing', emoji: '🚿', price: '₹320', bg: '#f0edfb' },
  { title: 'Insulated Copper Wire', cat: 'Electrical', emoji: '⚡', price: '₹1150', from: true, bg: '#fdeef0' },
  { title: 'SS Towel Rod 24"', cat: 'Bathroom', emoji: '🛁', price: '₹540', bg: '#eafaf7' },
  { title: 'Hex Bolts & Nuts', cat: 'Fasteners', emoji: '🔩', price: '₹85', from: true, bg: '#eef2f7' },
  { title: 'Door Hinges (pair)', cat: 'Fittings', emoji: '🚪', price: '₹140', bg: '#fef7e7' },
];

const STEPS = [
  { t: 'Sign in', d: 'Log in with the mobile number registered by Metro Hardware.' },
  { t: 'Build your cart', d: 'Browse the catalog and add items to a live side cart as you go.' },
  { t: 'Pick an address', d: 'Choose a saved shop or warehouse address at checkout.' },
  { t: 'Track delivery', d: 'Follow your order from Confirmed to Packed to Delivered.' },
];

const FEATURES = [
  { i: '🏷️', t: 'True wholesale rates', d: 'Dealer pricing on every SKU — no retail markups, ever.' },
  { i: '🛒', t: 'Live side cart', d: 'Add products and watch your order total update instantly.' },
  { i: '📦', t: 'Order tracking', d: 'Real-time status on each order until it reaches your shop.' },
  { i: '📍', t: 'Saved addresses', d: 'Keep shop and warehouse addresses ready for one-tap checkout.' },
  { i: '🔁', t: 'Fast reordering', d: 'Your full order history is a click away for quick repeats.' },
  { i: '🤝', t: 'Dedicated support', d: 'A real person from Metro Hardware, whenever you need one.' },
];

const STATS = [
  { n: '900+', l: 'Products stocked' },
  { n: '9', l: 'Categories' },
  { n: '24 hr', l: 'Order dispatch' },
  { n: '1,200+', l: 'Orders delivered' },
];

export default function Landing() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();

  // Authenticated users go to their dashboard; guests get the auth modal.
  const goToApp = () => {
    if (isAuthenticated) {
      navigate(user.role === ROLES.ADMIN ? '/admin' : '/shop');
    } else {
      setAuthOpen(true);
    }
  };

  const closeAuth = () => {
    setAuthOpen(false);
    if (searchParams.get('signin')) {
      searchParams.delete('signin');
      setSearchParams(searchParams, { replace: true });
    }
  };

  // Open the modal automatically when redirected here with ?signin=1
  // (e.g. after a session expires on a protected page).
  useEffect(() => {
    if (!isAuthenticated && searchParams.get('signin')) setAuthOpen(true);
  }, [isAuthenticated, searchParams]);

  // Sticky navbar background on scroll.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Reveal sections as they enter the viewport.
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const scrollTo = (id) => (e) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const ctaLabel = isAuthenticated ? 'Go to Dashboard' : 'Sign In';

  return (
    <div className="landing">
      {/* Navbar */}
      <header className={`lnav ${scrolled ? 'scrolled' : ''}`}>
        <div className="container lnav-inner">
          <div className="lbrand">
            <span className="lbrand-mark">M</span>
            Metro Hardware
          </div>
          <nav className="lnav-links">
            <a href="#categories" onClick={scrollTo('categories')}>
              Categories
            </a>
            <a href="#products" onClick={scrollTo('products')}>
              Products
            </a>
            <a href="#how" onClick={scrollTo('how')}>
              How it works
            </a>
            <a href="#why" onClick={scrollTo('why')}>
              Why us
            </a>
          </nav>
          <button className="lbtn lbtn-amber" onClick={goToApp}>
            {ctaLabel} →
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">
              <span className="dot" /> Trusted wholesale partner since 2009
            </span>
            <h1>
              Wholesale hardware,
              <br />
              ordered in <span className="accent">minutes.</span>
            </h1>
            <p className="lead">
              Skip the sales-rep visits and phone calls. Registered shopkeepers
              order directly from Metro Hardware’s full catalog — at wholesale
              prices, delivered to your shop.
            </p>
            <div className="hero-cta">
              <button className="lbtn lbtn-amber lbtn-lg" onClick={goToApp}>
                {ctaLabel} →
              </button>
              <button
                className="lbtn lbtn-ghost lbtn-lg"
                onClick={scrollTo('products')}
              >
                Explore catalog
              </button>
            </div>
            <div className="hero-mini-stats">
              <div>
                <div className="n">900+</div>
                <div className="l">Products</div>
              </div>
              <div>
                <div className="n">Same-day</div>
                <div className="l">Dispatch</div>
              </div>
              <div>
                <div className="n">₹0</div>
                <div className="l">Retail markup</div>
              </div>
            </div>
          </div>

          {/* Mock order card */}
          <div className="hero-visual">
            <div className="float-chip a">
              <span className="em">✅</span> Order placed
            </div>
            <div className="float-chip b">
              <span className="em">🚚</span> Out for delivery
            </div>
            <div className="order-card">
              <div className="oc-head">
                <strong>Order #MH-4471</strong>
                <span className="oc-badge">Confirmed</span>
              </div>
              <div className="oc-line">
                <span className="oc-ico">🔨</span>
                <span className="grow">
                  <div className="t">Claw Hammer 450g</div>
                  <div className="s">Qty 12 · ₹450</div>
                </span>
                <strong>₹5,400</strong>
              </div>
              <div className="oc-line">
                <span className="oc-ico">🪛</span>
                <span className="grow">
                  <div className="t">Wood Screws</div>
                  <div className="s">8 × 20 · Qty 40</div>
                </span>
                <strong>₹4,200</strong>
              </div>
              <div className="oc-line">
                <span className="oc-ico">🚰</span>
                <span className="grow">
                  <div className="t">PVC Pipe 1 inch</div>
                  <div className="s">Class 2 · Qty 25</div>
                </span>
                <strong>₹6,500</strong>
              </div>
              <div className="oc-total">
                <span>Grand Total</span>
                <span>₹16,100</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stat band */}
      <div className="container">
        <div className="stat-band reveal">
          {STATS.map((s) => (
            <div className="stat-tile" key={s.l}>
              <div className="n">{s.n}</div>
              <div className="l">{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <section className="section" id="categories">
        <div className="container">
          <div className="section-head reveal">
            <span className="eyebrow">Everything for your shelves</span>
            <h2>Shop across 9 categories</h2>
            <p>
              From a single hammer to bulk pipe fittings — the full range a
              hardware store needs, in one place.
            </p>
          </div>
          <div className="cat-grid reveal">
            {CATEGORIES.map((c) => (
              <div className="cat-tile" key={c.name} onClick={goToApp}>
                <div className="cat-emoji">{c.emoji}</div>
                <h4>{c.name}</h4>
                <span>{c.count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="section tint" id="products">
        <div className="container">
          <div className="section-head reveal">
            <span className="eyebrow">A taste of the catalog</span>
            <h2>Featured products</h2>
            <p>
              {isAuthenticated
                ? 'A preview of the range. Head to the catalog for live pricing and stock.'
                : 'Browse the range freely — wholesale prices unlock once you sign in.'}
            </p>
          </div>
          <div className="pshow-grid reveal">
            {PRODUCTS.map((p) => (
              <div className="pshow-card" key={p.title}>
                <div className="pshow-media" style={{ background: p.bg }}>
                  <span className="pshow-tag">{p.cat}</span>
                  {p.emoji}
                </div>
                <div className="pshow-body">
                  <div className="title">{p.title}</div>
                  <div className="pshow-foot">
                    {isAuthenticated ? (
                      <div className="pshow-price">
                        {p.from ? <small>from </small> : null}
                        {p.price}
                      </div>
                    ) : (
                      <button
                        className="price-lock"
                        onClick={goToApp}
                        title="Sign in to view wholesale prices"
                      >
                        <span className="price-blur">{p.price}</span>
                        <span className="lock-ico">🔒</span>
                        Sign in to view wholesale prices
                      </button>
                    )}
                    {isAuthenticated ? (
                      <button className="pshow-add" onClick={goToApp}>
                        Order now
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section" id="how">
        <div className="container">
          <div className="section-head reveal">
            <span className="eyebrow">Simple by design</span>
            <h2>Ordering in four steps</h2>
            <p>Built for busy shopkeepers — no training, no paperwork.</p>
          </div>
          <div className="steps reveal">
            {STEPS.map((s, i) => (
              <div className="step" key={s.t}>
                <div className="num">{i + 1}</div>
                <h4>{s.t}</h4>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="section tint" id="why">
        <div className="container">
          <div className="section-head reveal">
            <span className="eyebrow">Why shopkeepers switch</span>
            <h2>Built for wholesale, not window shopping</h2>
            <p>Everything you need to reorder faster and stock smarter.</p>
          </div>
          <div className="feat-grid reveal">
            {FEATURES.map((f) => (
              <div className="feat" key={f.t}>
                <div className="fic">{f.i}</div>
                <div>
                  <h4>{f.t}</h4>
                  <p>{f.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="section" style={{ paddingTop: 20 }}>
        <div className="container">
          <div className="cta-band reveal">
            <div>
              <h2 style={{color:'white'}}>Ready to place your first order?</h2>
              <p>
                Already registered? Sign in and start building your cart. New to
                Metro Hardware? Reach out to get your shop approved.
              </p>
            </div>
            <div className="hero-cta" style={{ margin: 0 }}>
              <button className="lbtn lbtn-amber lbtn-lg" onClick={goToApp}>
                {ctaLabel} →
              </button>
              <a className="lbtn lbtn-ghost lbtn-lg" href="tel:+919999999999">
                Contact sales
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="lfooter">
        <div className="container">
          <div className="lfooter-grid">
            <div>
              <div className="lbrand" style={{ color: '#fff', marginBottom: 14 }}>
                <span className="lbrand-mark">M</span>
                Metro Hardware
              </div>
              <p style={{ maxWidth: 320 }}>
                A closed B2B wholesale ordering portal for approved retail
                hardware shops. Better prices, faster reorders, zero sales calls.
              </p>
            </div>
            <div>
              <h5>Portal</h5>
              <a onClick={goToApp}>{ctaLabel}</a>
              <a href="#categories" onClick={scrollTo('categories')}>
                Categories
              </a>
              <a href="#products" onClick={scrollTo('products')}>
                Products
              </a>
              <a href="#how" onClick={scrollTo('how')}>
                How it works
              </a>
            </div>
            <div>
              <h5>Contact</h5>
              <p>Main Market, Jaipur</p>
              <p>+91 99999 99999</p>
              <p>orders@metrohardware.in</p>
            </div>
          </div>
          <div className="lfooter-bottom">
            <span>© {new Date().getFullYear()} Metro Hardware. All rights reserved.</span>
            <span>Wholesale ordering portal · For approved customers</span>
          </div>
        </div>
      </footer>

      <AuthModal open={authOpen} onClose={closeAuth} />
    </div>
  );
}
