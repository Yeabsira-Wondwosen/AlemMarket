import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

const CATEGORY_ICONS = {
  'All': '🌐',
  'Clothes': '👕',
  'Furniture': '🛋️',
  'Electronics': '📱',
  'Cosmetics': '💄'
};

const MOCK_LOCATIONS = [
  'Addis Ababa, Bole',
  'Addis Ababa, Kirkos',
  'Adama, Ethiopia',
  'Hawassa, Ethiopia',
  'Bahir Dar, Ethiopia'
];

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSubcategory, setSelectedSubcategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All Ethiopia');

  // --- Reactive States for Auth & Modals ---
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('auth_user')) || null);
  const [token, setToken] = useState(localStorage.getItem('auth_token') || null);

  const [activeModal, setActiveModal] = useState(null); // 'login' | 'register' | 'sell' | null

  // Form Input States
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '', password_confirmation: '' });
  const [listingData, setListingData] = useState({ title: '', price: '', category: 'Furniture', subcategory: '', description: '', image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=600' });

  // Load Marketplace Products
  const fetchProducts = () => {
    setLoading(true);
    setError(null);
    axios.get('http://localhost:8000/api/products')
      .then(res => {
        setProducts(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load products:', err);
        setError('Could not reach the server. Make sure the Laravel backend is running on port 8000.');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Set Authorization Header Globals if token exists
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }

  // --- Interactive Auth Functions ---
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    axios.post('http://127.0.0.1:8000/api/login', loginData)
      .then(res => {
        localStorage.setItem('auth_token', res.data.token);
        localStorage.setItem('auth_user', JSON.stringify(res.data.user));
        setToken(res.data.token);
        setUser(res.data.user);
        setActiveModal(null);
        setLoginData({ email: '', password: '' });
        alert(`Welcome back, ${res.data.user.name}!`);
      })
      .catch(() => alert("Invalid logging credentials."));
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    axios.post('http://127.0.0.1:8000/api/register', registerData)
      .then(res => {
        localStorage.setItem('auth_token', res.data.token);
        localStorage.setItem('auth_user', JSON.stringify(res.data.user));
        setToken(res.data.token);
        setUser(res.data.user);
        setActiveModal(null);
        setRegisterData({ name: '', email: '', password: '', password_confirmation: '' });
        alert("Account registration successful!");
      })
      .catch(() => alert("Registration failed. Please check your details."));
  };

  const handleLogout = () => {
    axios.post('http://127.0.0.1:8000/api/logout')
      .finally(() => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        setToken(null);
        setUser(null);
        delete axios.defaults.headers.common['Authorization'];
        alert("Logged out successfully.");
      });
  };

  // --- Interactive Selling Functions ---
  const handleSellSubmit = (e) => {
    e.preventDefault();
    if (!token) return alert("Please sign in to place listings.");

    axios.post('http://127.0.0.1:8000/api/products', listingData)
      .then(res => {
        setProducts([res.data, ...products]); // Prepend new item instantly
        setActiveModal(null);
        alert("Your ad was published live successfully!");
      })
      .catch(() => alert("Something went wrong creating your item."));
  };

  // --- Cart System Actions ---
  const addToCart = (product) => {
    setCart((prevCart) => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) {
        return prevCart.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prevCart, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => {
      const existing = prevCart.find(item => item.id === productId);
      if (!existing) return prevCart;
      if (existing.qty === 1) {
        return prevCart.filter(item => item.id !== productId);
      }
      return prevCart.map(item => item.id === productId ? { ...item, qty: item.qty - 1 } : item);
    });
  };

  const handleCheckout = () => {
    if (cart.length === 0) return alert("Your cart is empty!");

    // Fallback if user isn't logged in yet
    const checkoutUserId = user ? user.id : 2;

    const checkoutRequests = cart.map(item => {
      return axios.post('http://127.0.0.1:8000/api/orders', {
        user_id: checkoutUserId,
        product_id: item.id
      });
    });

    Promise.all(checkoutRequests)
      .then(() => {
        alert("Success! All reservations inserted into the database!");
        setCart([]);
      })
      .catch(() => alert("Something went wrong during checkout."));
  };

  const handleCategoryClick = (cat) => {
    setSelectedCategory(cat);
    setSelectedSubcategory('All');
  };

  // Optimized via useMemo to prevent unnecessary calculations on search strokes
  const categories = useMemo(() => ['All', ...new Set(products.map(p => p.category).filter(Boolean))], [products]);

  const subcategories = selectedCategory === 'All'
    ? []
    : [...new Set(products
      .filter(p => p.category === selectedCategory && p.subcategory)
      .map(p => p.subcategory)
    )];

  const getProductLocation = (id) => MOCK_LOCATIONS[id % MOCK_LOCATIONS.length];
  const getProductCondition = (id) => id % 3 === 0 ? 'Brand New' : 'Used';

  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSubcategory = selectedSubcategory === 'All' || p.subcategory === selectedSubcategory;
    const matchesSearch = searchQuery
      ? p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.description.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    const matchesLocation = selectedLocation === 'All Ethiopia' ||
      getProductLocation(p.id).toLowerCase().includes(selectedLocation.toLowerCase());

    return matchesCategory && matchesSubcategory && matchesSearch && matchesLocation;
  });

  return (
    <div>
      {/* Header bar */}
      <header className="navbar">
        <div className="logo-container">
          <div className="logo-text" onClick={() => { setSelectedCategory('All'); setSelectedSubcategory('All'); }}>Alem Market</div>
          <span className="slogan">Discover | Buy | Sell | Repeat</span>
        </div>
        <div className="nav-actions">
          {user ? (
            <>
              <span className="nav-link" style={{ fontWeight: '600' }}>👋 {user.name}</span>
              <span className="nav-link" onClick={handleLogout}>Sign Out</span>
            </>
          ) : (
            <>
              <span className="nav-link" onClick={() => setActiveModal('login')}>Sign In</span>
              <span className="nav-link" onClick={() => setActiveModal('register')}>Registration</span>
            </>
          )}
          <button className="sell-btn" onClick={() => user ? setActiveModal('sell') : alert("Please log in to sell items!")}>SELL</button>
          <button
            className="buy-btn"
            onClick={() => { setSelectedCategory('All'); setSelectedSubcategory('All'); setSearchQuery(''); }}
          >
            BUY
          </button>
        </div>
      </header>

      {/* Hero / Search Section */}
      <section className="hero-section">
        <h2 className="hero-title">What are you looking for?</h2>
        <div className="search-bar-wrapper">
          <div className="location-select-wrapper">
            <select
              className="location-dropdown"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
            >
              <option value="All Ethiopia">📍 All Ethiopia</option>
              <option value="Addis Ababa">Addis Ababa</option>
              <option value="Adama">Adama</option>
              <option value="Hawassa">Hawassa</option>
              <option value="Bahir Dar">Bahir Dar</option>
            </select>
          </div>
          <input
            type="text"
            placeholder="I am looking for..."
            className="search-input-field"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button className="search-icon-btn">🔍</button>
        </div>
      </section>

      {/* Horizontal Categories Row */}
      <div className="categories-container">
        <div className="categories-scroll-row">
          {categories.map(cat => (
            <div
              key={cat}
              className={`category-card-item ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => handleCategoryClick(cat)}
            >
              <span className="category-icon">{CATEGORY_ICONS[cat] || '📦'}</span>
              <span className="category-name">{cat}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Dynamic Subcategories Row */}
      {selectedCategory !== 'All' && subcategories.length > 0 && (
        <div className="subcategories-container">
          <div className="subcategories-scroll-row">
            <button
              className={`subcategory-pill-btn ${selectedSubcategory === 'All' ? 'active' : ''}`}
              onClick={() => setSelectedSubcategory('All')}
            >
              All {selectedCategory}
            </button>
            {subcategories.map(sub => (
              <button
                key={sub}
                className={`subcategory-pill-btn ${selectedSubcategory === sub ? 'active' : ''}`}
                onClick={() => setSelectedSubcategory(sub)}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="main-wrapper">
        <div className="products-column">
          <div className="section-header">
            <h3 className="section-title">
              {selectedCategory === 'All' ? 'Trending Ads' : `${selectedCategory} Ads`}
              {selectedSubcategory !== 'All' ? ` > ${selectedSubcategory}` : ''}
            </h3>
            <span className="items-count">{filteredProducts.length} items found</span>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 0' }}>
              <h3>Loading marketplace items...</h3>
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #fce4d6' }}>
              <span style={{ fontSize: '48px' }}>⚠️</span>
              <h3 style={{ margin: '15px 0 5px 0', color: '#c0392b' }}>Connection Error</h3>
              <p style={{ color: '#7f8c8d', marginBottom: '16px' }}>{error}</p>
              <button onClick={fetchProducts} style={{ background: '#8e5b3c', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}>Retry</button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #e9ecef' }}>
              <span style={{ fontSize: '48px' }}>🔍</span>
              <h3 style={{ margin: '15px 0 5px 0', color: '#2c3e50' }}>No products found</h3>
              <p style={{ color: '#7f8c8d' }}>Try checking other categories or adjusting filters.</p>
            </div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map(product => {
                const qtyInCart = cart.find(item => item.id === product.id)?.qty || 0;
                const condition = getProductCondition(product.id);
                return (
                  <div key={product.id} className="product-card-container">
                    <div className="image-container">
                      <img src={product.image_url} alt={product.title} className="product-card-img" />
                      <span className={`condition-badge ${condition.toLowerCase().replace(' ', '-')}`}>
                        {condition}
                      </span>
                    </div>
                    <div className="product-details">
                      <div>
                        <div className="breadcrumb-cat">
                          {product.category} {product.subcategory ? `> ${product.subcategory}` : ''}
                        </div>
                        <h4 className="product-card-title">{product.title}</h4>
                      </div>
                      <div>
                        <div className="price-location-row">
                          <span className="price-text">
                            {Number(product.price).toLocaleString()} ETB
                          </span>
                          <span className="location-text">
                            📍 {getProductLocation(product.id)}
                          </span>
                        </div>
                        <button
                          onClick={() => addToCart(product)}
                          className={`action-btn ${qtyInCart > 0 ? 'added' : ''}`}
                        >
                          {qtyInCart > 0 ? `Added to Reserve (${qtyInCart})` : 'Reserve Item'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Cart Sidebar Column */}
        <div className="cart-column">
          <div className="cart-sidebar-card">
            <div className="cart-title-row">
              <h3 className="cart-title">Reservation Cart</h3>
              <span style={{ backgroundColor: '#fcf7f4', color: '#8e5b3c', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: '700' }}>
                {cart.reduce((a, b) => a + b.qty, 0)} Items
              </span>
            </div>

            {cart.length === 0 ? (
              <div className="cart-empty-state">
                <span style={{ fontSize: '32px', display: 'block', marginBottom: '10px' }}>🛒</span>
                <p>Your cart is empty.</p>
              </div>
            ) : (
              <div>
                <div className="cart-items-list">
                  {cart.map(item => (
                    <div key={item.id} className="cart-item-row">
                      <div className="cart-item-info">
                        <div className="cart-item-title" title={item.title}>{item.title}</div>
                        <div className="cart-item-meta">{Number(item.price).toLocaleString()} ETB x {item.qty}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="cart-item-total">{Number(item.price * item.qty).toLocaleString()} ETB</span>
                        <button onClick={() => removeFromCart(item.id)} style={{ border: 'none', background: '#ffe5e7', color: '#ff4757', width: '20px', height: '20px', borderRadius: '50%', cursor: 'pointer', fontWeight: 'bold' }}>-</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <span>Total Queue</span>
                  <span className="cart-summary-total">{Number(cart.reduce((sum, item) => sum + (item.price * item.qty), 0)).toLocaleString()} ETB</span>
                </div>

                <button onClick={handleCheckout} className="checkout-action-btn">
                  <span>🚀</span> Confirm Reservation
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* --- REACTIVE POP-UP FORM MODALS --- */}

      {/* 1. Sign In Modal */}
      {activeModal === 'login' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>Sign In to Account</h3>
              <button className="modal-close-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleLoginSubmit}>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" required className="form-input" value={loginData.email} onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" required className="form-input" value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} />
              </div>
              <button type="submit" className="form-submit-btn">Login</button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Registration Modal */}
      {activeModal === 'register' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>Create Free Account</h3>
              <button className="modal-close-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleRegisterSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" required className="form-input" value={registerData.name} onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" required className="form-input" value={registerData.email} onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" required className="form-input" value={registerData.password} onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input type="password" required className="form-input" value={registerData.password_confirmation} onChange={(e) => setRegisterData({ ...registerData, password_confirmation: e.target.value })} />
              </div>
              <button type="submit" className="form-submit-btn">Register</button>
            </form>
          </div>
        </div>
      )}

      {/* 3. Sell Item Modal */}
      {activeModal === 'sell' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>Post a New Advert</h3>
              <button className="modal-close-btn" onClick={() => setActiveModal(null)}>×</button>
            </div>
            <form onSubmit={handleSellSubmit}>
              <div className="form-group">
                <label>Product Title</label>
                <input type="text" required className="form-input" value={listingData.title} onChange={(e) => setListingData({ ...listingData, title: e.target.value })} />
              </div>
              <div className="form-group" style={{ display: 'flex', gap: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label>Category</label>
                  <select className="form-input" value={listingData.category} onChange={(e) => setListingData({ ...listingData, category: e.target.value })}>
                    <option value="Clothes">Clothes</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Cosmetics">Cosmetics</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label>Subcategory</label>
                  <input type="text" placeholder="e.g., Chairs" className="form-input" value={listingData.subcategory} onChange={(e) => setListingData({ ...listingData, subcategory: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Price (ETB)</label>
                <input type="number" required className="form-input" value={listingData.price} onChange={(e) => setListingData({ ...listingData, price: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows="2" required className="form-input" style={{ resize: 'none' }} value={listingData.description} onChange={(e) => setListingData({ ...listingData, description: e.target.value })}></textarea>
              </div>
              <button type="submit" className="form-submit-btn">Publish Ad</button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;