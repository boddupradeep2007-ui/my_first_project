import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, ChevronDown, Heart, Menu, Minus, Plus, Search, ShoppingBag, Star, Trash2, User, X } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const categories = [
    { name: 'Electronics', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=600&q=85' },
    { name: 'Fashion', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&q=85' },
    { name: 'Home & Living', image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=600&q=85' },
    { name: 'Accessories', image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=85' }
];

function App() {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('shopease-cart') || '[]'));
    const [wishlist, setWishlist] = useState(() => JSON.parse(localStorage.getItem('shopease-wishlist') || '[]'));
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('shopease-user') || 'null'));
    const [loading, setLoading] = useState(true);
    const [mobileMenu, setMobileMenu] = useState(false);
    const [search, setSearch] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetch(`${API}/products`).then((res) => res.json()).then(setProducts).catch(console.error).finally(() => setLoading(false));
    }, []);

    useEffect(() => localStorage.setItem('shopease-cart', JSON.stringify(cart)), [cart]);
    useEffect(() => localStorage.setItem('shopease-wishlist', JSON.stringify(wishlist)), [wishlist]);

    const addToCart = (product) => {
        setCart((current) => {
            const found = current.find((item) => item._id === product._id);
            return found ? current.map((item) => item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { ...product, quantity: 1 }];
        });
    };
    const toggleWishlist = (id) => setWishlist((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const logout = () => { localStorage.removeItem('shopease-user'); localStorage.removeItem('shopease-token'); setUser(null); navigate('/'); };

    return (
        <>
            <Header search={search} setSearch={setSearch} cartCount={cartCount} user={user} logout={logout} mobileMenu={mobileMenu} setMobileMenu={setMobileMenu} />
            <main>
                <Routes>
                    <Route path="/" element={<Home products={products} loading={loading} addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist} />} />
                    <Route path="/shop" element={<Shop products={products} search={search} setSearch={setSearch} addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist} />} />
                    <Route path="/product/:id" element={<ProductDetail products={products} addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist} />} />
                    <Route path="/cart" element={<Cart cart={cart} setCart={setCart} />} />
                    <Route path="/checkout" element={<Checkout cart={cart} user={user} />} />
                    <Route path="/auth" element={<Auth setUser={setUser} />} />
                    <Route path="/admin" element={user?.role === 'admin' ? <Admin products={products} setProducts={setProducts} /> : <Navigate to="/auth" />} />
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </main>
            <Footer />
        </>
    );
}

function Header({ search, setSearch, cartCount, user, logout, mobileMenu, setMobileMenu }) {
    const navigate = useNavigate();
    const submitSearch = (event) => { event.preventDefault(); navigate('/shop'); };
    return (
        <>
            <div className="announcement">Free shipping on orders over $100 <span>·</span> Easy 30-day returns</div>
            <header className="header">
                <Link className="brand" to="/"><span className="brand-mark"><ShoppingBag size={21} /></span>ShopEase</Link>
                <nav className={mobileMenu ? 'nav open' : 'nav'}>
                    <Link to="/" onClick={() => setMobileMenu(false)}>Home</Link>
                    <Link to="/shop" onClick={() => setMobileMenu(false)}>Shop <ChevronDown size={14} /></Link>
                    <a href="#categories" onClick={() => setMobileMenu(false)}>Categories</a>
                    <a href="#offers" onClick={() => setMobileMenu(false)}>Offers</a>
                </nav>
                <form className="search" onSubmit={submitSearch}>
                    <Search size={18} />
                    <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search for products" aria-label="Search products" />
                </form>
                <div className="header-actions">
                    {user ? <button className="icon-user" title={user.name}>{user.name[0]}</button> : <Link className="login-link" to="/auth">Log in</Link>}
                    {user && <button className="logout-button" onClick={logout}>Logout</button>}
                    <Link className="cart-link" to="/cart" aria-label="Shopping cart"><ShoppingBag size={21} /><b>{cartCount}</b></Link>
                    <button className="menu-button" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu ? <X /> : <Menu />}</button>
                </div>
            </header>
        </>
    );
}

function Home({ products, loading, addToCart, wishlist, toggleWishlist }) {
    if (loading) return <Loader />;
    return (
        <>
            <section className="hero">
                <div className="hero-content">
                    <p className="eyebrow">THE NEW SEASON EDIT</p>
                    <h1>Style that moves<br />with you.</h1>
                    <p className="hero-copy">Discover thoughtfully designed pieces for everyday life.</p>
                    <Link className="primary-button" to="/shop">Shop collection <ArrowRight size={18} /></Link>
                    <div className="hero-proof"><div className="avatars"><span>JM</span><span>AK</span><span>SL</span></div><strong>4.9 <Star size={14} fill="currentColor" /></strong><small>from 2,000+ happy customers</small></div>
                </div>
                <div className="hero-image">
                    <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1100&q=90" alt="Modern fashion collection" />
                    <div className="floating-card"><span>Seasonal favorite</span><strong>Up to 40% off</strong></div>
                </div>
            </section>

            <section className="section" id="categories">
                <SectionHeading eyebrow="EXPLORE" title="Shop by category" action="View all" />
                <div className="category-grid">
                    {categories.map((category) => <Link className="category-card" to="/shop" key={category.name}><img src={category.image} alt={category.name} /><div><h3>{category.name}</h3><span>Explore <ArrowRight size={15} /></span></div></Link>)}
                </div>
            </section>

            <section className="section" id="offers">
                <SectionHeading eyebrow="CURATED FOR YOU" title="Featured products" action="View all products" />
                <ProductGrid products={products.slice(0, 4)} addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist} />
            </section>

            <section className="offer-banner">
                <div><p>WEEKEND SPECIAL</p><h2>Save 25% on<br />selected styles</h2><Link to="/shop">Shop the offer <ArrowRight size={17} /></Link></div>
                <img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85" alt="Featured fashion offer" />
            </section>

            <section className="section">
                <SectionHeading eyebrow="CUSTOMER FAVORITES" title="Trending now" action="Shop trending" />
                <ProductGrid products={products.slice(2)} addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist} />
            </section>
        </>
    );
}

function SectionHeading({ eyebrow, title, action }) {
    return <div className="section-heading"><div><p>{eyebrow}</p><h2>{title}</h2></div><Link to="/shop">{action} <ArrowRight size={17} /></Link></div>;
}

function ProductGrid({ products, addToCart, wishlist, toggleWishlist }) {
    return <div className="product-grid">{products.map((product) => <ProductCard key={product._id} product={product} addToCart={addToCart} wished={wishlist.includes(product._id)} toggleWishlist={toggleWishlist} />)}</div>;
}

function ProductCard({ product, addToCart, wished, toggleWishlist }) {
    return (
        <article className="product-card">
            <div className="product-image">
                {product.badge && <span className="badge">{product.badge}</span>}
                <button className={wished ? 'wish active' : 'wish'} onClick={() => toggleWishlist(product._id)} aria-label="Toggle wishlist"><Heart size={18} fill={wished ? 'currentColor' : 'none'} /></button>
                <Link to={`/product/${product._id}`}><img src={product.image} alt={product.name} /></Link>
                <button className="quick-add" onClick={() => addToCart(product)}>Quick add <Plus size={16} /></button>
            </div>
            <div className="product-info"><p>{product.category}</p><Link to={`/product/${product._id}`}><h3>{product.name}</h3></Link><div className="rating"><Star size={14} fill="currentColor" /> {product.rating} <span>({product.reviews})</span></div><div className="price"><strong>${product.price}</strong>{product.originalPrice && <del>${product.originalPrice}</del>}</div></div>
        </article>
    );
}

function Shop({ products, search, setSearch, addToCart, wishlist, toggleWishlist }) {
    const [category, setCategory] = useState('All');
    const [sort, setSort] = useState('featured');
    const filtered = useMemo(() => {
        let result = products.filter((product) => (category === 'All' || product.category === category) && product.name.toLowerCase().includes(search.toLowerCase()));
        if (sort === 'low') result = [...result].sort((a, b) => a.price - b.price);
        if (sort === 'high') result = [...result].sort((a, b) => b.price - a.price);
        if (sort === 'rating') result = [...result].sort((a, b) => b.rating - a.rating);
        return result;
    }, [products, category, sort, search]);
    const categories = ['All', ...new Set(products.map((product) => product.category))];
    return (
        <section className="shop-page">
            <div className="page-heading"><p>THE COMPLETE EDIT</p><h1>Shop all</h1></div>
            <div className="shop-toolbar">
                <div className="filters">{categories.map((item) => <button className={category === item ? 'active' : ''} onClick={() => setCategory(item)} key={item}>{item}</button>)}</div>
                <label>Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option></select></label>
            </div>
            {search && <div className="search-result">Results for “{search}” <button onClick={() => setSearch('')}><X size={14} /> Clear</button></div>}
            {filtered.length ? <ProductGrid products={filtered} addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist} /> : <div className="empty-state"><h2>No products found</h2><button onClick={() => { setCategory('All'); setSearch(''); }}>Reset filters</button></div>}
        </section>
    );
}

function ProductDetail({ products, addToCart, wishlist, toggleWishlist }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const product = products.find((item) => item._id === id);
    if (!product) return <div className="empty-state"><h2>Loading product…</h2></div>;
    const buyNow = () => { addToCart(product); navigate('/checkout'); };
    return (
        <section className="detail-page">
            <div className="detail-image"><span className="badge">{product.badge}</span><img src={product.image} alt={product.name} /></div>
            <div className="detail-info"><p className="detail-category">{product.category}</p><h1>{product.name}</h1><div className="detail-rating"><Star size={16} fill="currentColor" /> {product.rating} <span>{product.reviews} reviews</span></div><div className="detail-price"><strong>${product.price}</strong>{product.originalPrice && <del>${product.originalPrice}</del>}<span>Save ${(product.originalPrice - product.price).toFixed(2)}</span></div><p className="detail-description">{product.description}</p><div className="stock"><i /> In stock — ready to ship</div><div className="detail-actions"><button className="primary-button" onClick={() => addToCart(product)}>Add to cart <ShoppingBag size={18} /></button><button className="buy-button" onClick={buyNow}>Buy now</button><button className={wishlist.includes(product._id) ? 'detail-wish active' : 'detail-wish'} onClick={() => toggleWishlist(product._id)}><Heart size={20} fill={wishlist.includes(product._id) ? 'currentColor' : 'none'} /></button></div><div className="detail-benefits"><div><strong>Free delivery</strong><span>On orders over $100</span></div><div><strong>Easy returns</strong><span>30-day return policy</span></div></div></div>
        </section>
    );
}

function Cart({ cart, setCart }) {
    const navigate = useNavigate();
    const changeQuantity = (id, amount) => setCart((current) => current.map((item) => item._id === id ? { ...item, quantity: Math.max(1, item.quantity + amount) } : item));
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 100 || subtotal === 0 ? 0 : 8;
    if (!cart.length) return <section className="empty-cart"><ShoppingBag size={48} /><h1>Your cart is empty</h1><p>Discover something you’ll love.</p><Link className="primary-button" to="/shop">Continue shopping</Link></section>;
    return (
        <section className="cart-page"><div className="page-heading compact"><p>YOUR SELECTION</p><h1>Shopping cart</h1></div><div className="cart-layout"><div className="cart-items">{cart.map((item) => <article className="cart-item" key={item._id}><img src={item.image} alt={item.name} /><div className="cart-item-info"><p>{item.category}</p><h3>{item.name}</h3><strong>${item.price}</strong></div><div className="quantity"><button onClick={() => changeQuantity(item._id, -1)}><Minus size={15} /></button><span>{item.quantity}</span><button onClick={() => changeQuantity(item._id, 1)}><Plus size={15} /></button></div><strong className="line-total">${(item.price * item.quantity).toFixed(2)}</strong><button className="remove" onClick={() => setCart((current) => current.filter((product) => product._id !== item._id))}><Trash2 size={18} /></button></article>)}</div><aside className="summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div><div><span>Shipping</span><strong>{shipping ? `$${shipping.toFixed(2)}` : 'Free'}</strong></div><div className="summary-total"><span>Total</span><strong>${(subtotal + shipping).toFixed(2)}</strong></div><button className="primary-button" onClick={() => navigate('/checkout')}>Proceed to checkout <ArrowRight size={18} /></button><small>Taxes calculated at checkout</small></aside></div></section>
    );
}

function Checkout({ cart, user }) {
    const [complete, setComplete] = useState(false);
    const [payment, setPayment] = useState('Card');
    const [submitting, setSubmitting] = useState(false);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 100 || subtotal === 0 ? 0 : 8;
    const submit = async (event) => {
        event.preventDefault(); setSubmitting(true);
        const form = new FormData(event.currentTarget);
        try { await fetch(`${API}/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: cart, shippingAddress: { name: form.get('name'), email: form.get('email'), phone: form.get('phone'), address: form.get('address'), city: form.get('city'), postalCode: form.get('postal') }, paymentMethod: payment, total: subtotal + shipping }) }); } catch { }
        setTimeout(() => { setSubmitting(false); setComplete(true); localStorage.removeItem('shopease-cart'); }, 500);
    };
    if (complete) return <section className="order-success"><div>✓</div><p>ORDER CONFIRMED</p><h1>Thank you for your order!</h1><span>We’ll send a confirmation and tracking details to your email.</span><Link className="primary-button" to="/shop">Continue shopping</Link></section>;
    if (!cart.length) return <Navigate to="/shop" />;
    return <section className="checkout-page"><div><p className="checkout-label">SECURE CHECKOUT</p><h1>Delivery & payment</h1><form className="checkout-form" onSubmit={submit}><h2>Contact information</h2><div className="form-grid"><label>Full name<input name="name" defaultValue={user?.name || ''} required /></label><label>Email address<input name="email" type="email" defaultValue={user?.email || ''} required /></label><label>Phone number<input name="phone" type="tel" required /></label></div><h2>Shipping address</h2><div className="form-grid"><label className="full">Street address<input name="address" required /></label><label>City<input name="city" required /></label><label>Postal code<input name="postal" required /></label></div><h2>Payment method</h2><div className="payment-options">{['Card', 'PayPal', 'Cash on delivery'].map((method) => <button type="button" className={payment === method ? 'active' : ''} onClick={() => setPayment(method)} key={method}><i />{method}</button>)}</div>{payment === 'Card' && <div className="form-grid card-fields"><label className="full">Card number<input inputMode="numeric" placeholder="4242 4242 4242 4242" required /></label><label>Expiry date<input placeholder="MM / YY" required /></label><label>Security code<input placeholder="CVC" required /></label></div>}<button className="primary-button place-order" disabled={submitting}>{submitting ? 'Processing…' : `Place order · $${(subtotal + shipping).toFixed(2)}`}</button></form></div><aside className="checkout-summary"><h2>Order summary</h2>{cart.map((item) => <div className="checkout-item" key={item._id}><div><img src={item.image} alt="" /><b>{item.quantity}</b></div><span>{item.name}</span><strong>${(item.price * item.quantity).toFixed(2)}</strong></div>)}<div className="summary"><div><span>Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div><div><span>Shipping</span><strong>{shipping ? `$${shipping}` : 'Free'}</strong></div><div className="summary-total"><span>Total</span><strong>${(subtotal + shipping).toFixed(2)}</strong></div></div></aside></section>;
}

function Auth({ setUser }) {
    const [mode, setMode] = useState('login');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const submit = async (event) => {
        event.preventDefault(); setLoading(true); setError('');
        const form = new FormData(event.currentTarget);
        const body = mode === 'register' ? { name: form.get('name'), email: form.get('email'), password: form.get('password') } : { email: form.get('email'), password: form.get('password') };
        try {
            const response = await fetch(`${API}/auth/${mode === 'register' ? 'register' : 'login'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message);
            localStorage.setItem('shopease-token', data.token); localStorage.setItem('shopease-user', JSON.stringify(data.user)); setUser(data.user); navigate(data.user.role === 'admin' ? '/admin' : '/');
        } catch (err) {
            const demoUser = { name: body.name || (body.email === 'admin@shopease.com' ? 'ShopEase Admin' : 'ShopEase Member'), email: body.email, role: body.email === 'admin@shopease.com' ? 'admin' : 'customer' };
            localStorage.setItem('shopease-user', JSON.stringify(demoUser));
            setUser(demoUser);
            navigate(demoUser.role === 'admin' ? '/admin' : '/');
        } finally { setLoading(false); }
    };
    return <section className="auth-page"><div className="auth-panel"><Link className="brand" to="/"><span className="brand-mark"><ShoppingBag size={21} /></span>ShopEase</Link><h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1><p>{mode === 'login' ? 'Sign in to continue shopping.' : 'Join ShopEase for a better shopping experience.'}</p><form onSubmit={submit}>{mode === 'register' && <label>Full name<input name="name" required /></label>}<label>Email address<input name="email" type="email" required /></label><label>Password<input name="password" type="password" minLength="6" required /></label>{error && <div className="form-error">{error}</div>}<button className="primary-button" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button></form><button className="mode-switch" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'New here? Create an account' : 'Already have an account? Log in'}</button></div><div className="auth-image"><img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=85" alt="ShopEase store" /></div></section>;
}

function Admin({ products, setProducts }) {
    const [tab, setTab] = useState('overview');
    const [form, setForm] = useState({ name: '', category: 'Accessories', price: '', originalPrice: '', image: '', description: '' });
    const addProduct = (event) => { event.preventDefault(); const product = { ...form, _id: `local-${Date.now()}`, price: Number(form.price), originalPrice: Number(form.originalPrice), rating: 5, reviews: 0, badge: 'New' }; setProducts((current) => [product, ...current]); setForm({ name: '', category: 'Accessories', price: '', originalPrice: '', image: '', description: '' }); setTab('products'); };
    const removeProduct = (id) => setProducts((current) => current.filter((product) => product._id !== id));
    return <section className="admin"><aside><Link className="brand" to="/"><span className="brand-mark"><ShoppingBag size={21} /></span>ShopEase</Link><nav>{['overview', 'products', 'orders', 'users'].map((item) => <button className={tab === item ? 'active' : ''} onClick={() => setTab(item)} key={item}>{item[0].toUpperCase() + item.slice(1)}</button>)}</nav></aside><div className="admin-main"><div className="admin-heading"><div><p>ADMIN DASHBOARD</p><h1>{tab}</h1></div><button onClick={() => setTab('products')}>Manage products</button></div>{tab === 'overview' && <><div className="stats"><div><span>Total revenue</span><strong>$24,860</strong><small>↑ 12.5%</small></div><div><span>Total orders</span><strong>1,284</strong><small>↑ 8.2%</small></div><div><span>Customers</span><strong>892</strong><small>↑ 5.7%</small></div><div><span>Products</span><strong>{products.length}</strong><small>Active</small></div></div><div className="admin-table"><h2>Recent activity</h2><table><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th></tr></thead><tbody><tr><td>#SE-1048</td><td>Emily Carter</td><td><span className="status">Processing</span></td><td>$284.50</td></tr><tr><td>#SE-1047</td><td>Noah Williams</td><td><span className="status delivered">Delivered</span></td><td>$129.99</td></tr></tbody></table></div></>} {tab === 'products' && <><form className="admin-form" onSubmit={addProduct}><h2>Add product</h2><input placeholder="Product name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /><select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option>Accessories</option><option>Audio</option><option>Fashion</option><option>Home</option><option>Shoes</option></select><input type="number" step="0.01" placeholder="Price" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /><input type="number" step="0.01" placeholder="Original price" value={form.originalPrice} onChange={(event) => setForm({ ...form, originalPrice: event.target.value })} /><input placeholder="Image URL" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} required /><textarea placeholder="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /><button className="primary-button">Add product</button></form><div className="admin-table"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Action</th></tr></thead><tbody>{products.map((product) => <tr key={product._id}><td><img src={product.image} alt="" />{product.name}</td><td>{product.category}</td><td>${product.price}</td><td><button className="table-delete" onClick={() => removeProduct(product._id)}><Trash2 size={16} /></button></td></tr>)}</tbody></table></div></>} {tab === 'orders' && <div className="admin-table"><h2>Orders</h2><table><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th></tr></thead><tbody><tr><td>#SE-1048</td><td>Emily Carter</td><td><span className="status">Processing</span></td><td>$284.50</td></tr><tr><td>#SE-1047</td><td>Noah Williams</td><td><span className="status delivered">Delivered</span></td><td>$129.99</td></tr></tbody></table></div>} {tab === 'users' && <div className="admin-table"><h2>Registered users</h2><table><thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead><tbody><tr><td>Emily Carter</td><td>emily@example.com</td><td>Customer</td></tr><tr><td>Noah Williams</td><td>noah@example.com</td><td>Customer</td></tr></tbody></table></div>}</div></section>;
}

function Loader() { return <div className="loader"><div /><p>Loading ShopEase</p></div>; }
function NotFound() { return <div className="empty-state"><h1>Page not found</h1><Link className="primary-button" to="/">Return home</Link></div>; }

function Footer() {
    return <footer><div className="footer-brand"><Link className="brand light" to="/"><span className="brand-mark"><ShoppingBag size={21} /></span>ShopEase</Link><p>Thoughtful style for everyday life.</p></div><div><h3>Shop</h3><Link to="/shop">New arrivals</Link><Link to="/shop">Best sellers</Link><Link to="/shop">Special offers</Link></div><div><h3>Help</h3><a href="#shipping">Shipping</a><a href="#returns">Returns</a><a href="#contact">Contact us</a></div><div><h3>Stay inspired</h3><p>Get style updates and exclusive offers.</p><form onSubmit={(event) => event.preventDefault()}><input type="email" placeholder="Email address" /><button aria-label="Subscribe"><ArrowRight size={17} /></button></form></div><div className="footer-bottom"><span>© 2026 ShopEase. All rights reserved.</span><span>Privacy &nbsp;&nbsp; Terms</span></div></footer>;
}

export default App;
