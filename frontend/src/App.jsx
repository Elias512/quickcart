import PaymentCallback from "./components/PaymentCallback";
import AuthModal from "./components/AuthModal";
import CheckoutModal from "./components/CheckoutModal";
import { supabase } from "./lib/supabase";
import { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Plus,
  Minus,
  ArrowRight,
  Package,
  Truck,
  ShieldCheck,
  Trash2,
  UserRound,
  LogOut,
} from "lucide-react";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const money = (amount) =>
  new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 2,
  }).format(amount);

export default function App() {
  const [session, setSession] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("quickcart-cart")) || [];
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  // Restore the Supabase login session and listen for auth changes.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Save the shopping cart in the browser.
  useEffect(() => {
    localStorage.setItem("quickcart-cart", JSON.stringify(cart));
  }, [cart]);

  // Load products from the QuickCart backend.
  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error("Could not load products");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error("Product request failed");
        }

        setProducts(result.products);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  // Build the category list from available products.
  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        products.map((product) => product.categories?.name).filter(Boolean)
      ),
    ],
    [products]
  );

  // Filter products by category and search term.
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        category === "All" || product.categories?.name === category;

      const term = search.toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(term) ||
        product.description?.toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Add a product to the cart.
  function addToCart(product) {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);

      if (existing) {
        if (existing.quantity >= product.stock_quantity) {
          return current;
        }

        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      if (product.stock_quantity < 1) {
        return current;
      }

      return [...current, { ...product, quantity: 1 }];
    });

    setCartOpen(true);
  }

  // Change the quantity of a cart item.
  function updateQuantity(id, change) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: Math.min(
                  item.stock_quantity,
                  item.quantity + change
                ),
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // Remove a product from the cart.
  function removeFromCart(id) {
    setCart((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  // Start the authenticated checkout process.
  async function startCheckout(shippingAddress) {
    if (!session) {
      setCheckoutOpen(false);
      setAuthOpen(true);
      return;
    }

    setCheckoutLoading(true);
    setCheckoutError("");

    try {
      const {
        data: { session: currentSession },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !currentSession) {
        throw new Error("Please sign in again before checking out.");
      }

      const response = await fetch(`${API_URL}/checkout/initialize`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${currentSession.access_token}`,
        },
        body: JSON.stringify({
          items: cart.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
          })),
          shipping_address: shippingAddress,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to start checkout."
        );
      }

      // Redirect the customer to Paystack's payment page.
      window.location.assign(result.authorization_url);
    } catch (error) {
      console.error("Checkout error:", error);
      setCheckoutError(error.message);
      window.alert(error.message);
      setCheckoutLoading(false);
    }
  }

    // Show the payment confirmation as a standalone page.
  if (window.location.pathname === "/payment/callback") {
    return <PaymentCallback />;
  }

  return (
    <div className="app-shell">
      <div className="announcement">
        Free delivery on orders over GH₵1,000 · Shop with confidence
      </div>

      <header className="site-header">
        <button
          className="icon-button mobile-toggle"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle menu"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>

        <a className="brand" href="#">
          quick<span>cart.</span>
        </a>

        <nav className={mobileMenu ? "main-nav open" : "main-nav"}>
          <a href="#shop" onClick={() => setMobileMenu(false)}>
            Shop
          </a>
          <a href="#shop" onClick={() => setMobileMenu(false)}>
            Collections
          </a>
          <a href="#benefits" onClick={() => setMobileMenu(false)}>
            Why QuickCart
          </a>
        </nav>

        <div className="header-actions">
          <label className="header-search">
            <Search size={18} />
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          {session ? (
            <div className="account-actions">
              <span className="account-email">
                {session.user.email}
              </span>

              <button
                className="account-button"
                onClick={async () => {
                  const { error } = await supabase.auth.signOut();

                  if (error) {
                    console.error(error.message);
                  }
                }}
              >
                <LogOut size={17} />
                <span>Sign out</span>
              </button>
            </div>
          ) : (
            <button
              className="account-button"
              onClick={() => setAuthOpen(true)}
            >
              <UserRound size={18} />
              <span>Sign in</span>
            </button>
          )}

          <button
            className="cart-button"
            onClick={() => setCartOpen(true)}
            aria-label="Open shopping cart"
          >
            <ShoppingBag size={20} />
            <span>Cart</span>
            <b>{cartCount}</b>
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">THE EVERYDAY EDIT</span>

            <h1>
              Good things.
              <br />
              Better living.
            </h1>

            <p>
              Thoughtfully selected essentials for your everyday life.
              Discover something you'll love.
            </p>

            <a href="#shop" className="primary-button">
              Explore the collection <ArrowRight size={17} />
            </a>

            <div className="hero-note">
              <span className="note-dot" />
              Simple shopping. Quality finds.
            </div>
          </div>

          <div className="hero-art">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />

            <div className="hero-product">
              <ShoppingBag size={100} strokeWidth={1} />
              <span>
                THE GOOD
                <br />
                STUFF
              </span>
            </div>

            <div className="floating-tag tag-top">
              CURATED FOR YOU
            </div>

            <div className="floating-tag tag-bottom">
              EST. 2026 · GHANA
            </div>
          </div>
        </section>

        <section className="benefit-strip" id="benefits">
          <div>
            <Truck />
            <span>Convenient delivery</span>
          </div>

          <div>
            <ShieldCheck />
            <span>Secure shopping</span>
          </div>

          <div>
            <Package />
            <span>Everyday essentials</span>
          </div>
        </section>

        <section className="shop-section" id="shop">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                FIND YOUR NEXT FAVOURITE
              </span>

              <h2>Shop the collection</h2>

              <p>
                Useful things. Thoughtful choices. All in one place.
              </p>
            </div>

            <span className="product-count">
              {filteredProducts.length} PRODUCTS
            </span>
          </div>

          <div className="shop-toolbar">
            <div className="category-filters">
              {categories.map((item) => (
                <button
                  key={item}
                  className={
                    category === item ? "filter active" : "filter"
                  }
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <label className="mobile-search">
              <Search size={17} />

              <input
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
          </div>

          {loading ? (
            <div className="status-message">
              Loading your collection...
            </div>
          ) : error ? (
            <div className="status-message error">
              {error}. Make sure the QuickCart backend is running.
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="status-message">
              No products found. Try another search.
            </div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <div className="product-image">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      loading="lazy"
                    />

                    <span className="product-category">
                      {product.categories?.name || "General"}
                    </span>

                    <button
                      className="quick-add"
                      onClick={() => addToCart(product)}
                      disabled={product.stock_quantity < 1}
                      aria-label={`Add ${product.name} to cart`}
                    >
                      <Plus size={19} />
                    </button>
                  </div>

                  <div className="product-info">
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>

                    <div className="product-bottom">
                      <strong>{money(product.price)}</strong>

                      <span>
                        {product.stock_quantity > 0
                          ? `${product.stock_quantity} in stock`
                          : "Out of stock"}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand" href="#">
          quick<span>cart.</span>
        </a>

        <p>Everyday finds, made easier.</p>

        <span>
          © 2026 QuickCart. Built with care in Ghana.
        </span>
      </footer>

      {cartOpen && (
        <div
          className="drawer-overlay"
          onClick={() => setCartOpen(false)}
        >
          <aside
            className="cart-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-heading">
              <div>
                <span className="eyebrow">YOUR SELECTION</span>
                <h2>Your cart ({cartCount})</h2>
              </div>

              <button
                className="icon-button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                <X />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-cart">
                <ShoppingBag size={42} />

                <h3>Your cart is empty</h3>

                <p>
                  Find something lovely in our collection.
                </p>

                <button
                  className="primary-button"
                  onClick={() => setCartOpen(false)}
                >
                  Continue shopping
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <img
                        src={item.image_url}
                        alt={item.name}
                      />

                      <div className="cart-item-details">
                        <h3>{item.name}</h3>

                        <strong>{money(item.price)}</strong>

                        <div className="quantity-control">
                          <button
                            onClick={() =>
                              updateQuantity(item.id, -1)
                            }
                          >
                            <Minus size={14} />
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() =>
                              updateQuantity(item.id, 1)
                            }
                            disabled={
                              item.quantity >= item.stock_quantity
                            }
                          >
                            <Plus size={14} />
                          </button>

                          <button
                            className="remove-button"
                            onClick={() =>
                              removeFromCart(item.id)
                            }
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <strong>{money(cartTotal)}</strong>
                  </div>

                  <p>Delivery fees calculated at checkout.</p>

                  <button
                    className="primary-button checkout-button"
                    onClick={() => {
                      setCartOpen(false);

                      if (!session) {
                        setAuthOpen(true);
                      } else {
                        setCheckoutError("");
                        setCheckoutOpen(true);
                      }
                    }}
                  >
                    Continue to checkout
                    <ArrowRight size={17} />
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {authOpen && (
        <AuthModal
          onClose={() => setAuthOpen(false)}
          onSuccess={() => setAuthOpen(false)}
        />
      )}

      {checkoutOpen && (
        <CheckoutModal
          cart={cart}
          money={money}
          onClose={() => {
            if (!checkoutLoading) {
              setCheckoutOpen(false);
            }
          }}
          onSubmit={startCheckout}
          loading={checkoutLoading}
        />
      )}
    </div>
  );
}
