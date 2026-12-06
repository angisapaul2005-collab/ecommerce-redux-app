import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Alert, AppBar, Avatar, Badge, Box, Button, Card, CardContent, CardMedia,
  Chip, CircularProgress, Container, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, Drawer, FormControl, IconButton, InputAdornment,
  InputLabel, LinearProgress, MenuItem, Rating, Select, Snackbar, Stack,
  TextField, Toolbar, Tooltip, Typography,
} from "@mui/material";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import LocalMallOutlinedIcon from "@mui/icons-material/LocalMallOutlined";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import { fetchProducts } from "./features/products/productsSlice.js";
import { addToCart, clearCart, removeFromCart, setQuantity } from "./features/cart/cartSlice.js";
import { login, logout } from "./features/auth/authSlice.js";
import { clearLatestOrder, placeOrder } from "./features/orders/ordersSlice.js";
import { clearFilters, setCategory, setTopRatedOnly, setSearch, setSort } from "./features/preferences/preferencesSlice.js";
import { selectCartLines, selectCartTotals, selectFilteredProducts, selectProductCategories } from "./selectors.js";
import "./styles.css";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function Header({ onCart, onLogin, onOrders, onShop, view }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const itemCount = useSelector((state) => selectCartTotals(state).itemCount);
  return <AppBar position="sticky" elevation={0} className="store-header">
    <Toolbar className="store-toolbar">
      <button className="wordmark" onClick={onShop} aria-label="Good Goods home"><span className="wordmark-icon"><ShoppingBagOutlinedIcon /></span><span>good<span className="wordmark-accent">goods</span><small>EVERYDAY FINDS, THOUGHTFULLY PICKED</small></span></button>
      <nav className="main-nav" aria-label="Main navigation">
        <Button className={view === "shop" ? "nav-active" : ""} onClick={onShop}>Shop</Button>
        <Button className={view === "orders" ? "nav-active" : ""} onClick={onOrders}>Orders</Button>
      </nav>
      <Stack direction="row" spacing={1} alignItems="center">
        {user ? <Tooltip title={`Signed in as ${user.email}`}><IconButton className="user-avatar" onClick={() => dispatch(logout())} aria-label="Sign out"><Avatar>{user.name.slice(0, 1).toUpperCase()}</Avatar></IconButton></Tooltip>
          : <Button className="sign-in-button" startIcon={<PersonOutlineRoundedIcon />} onClick={onLogin}>Sign in</Button>}
        <Button className="cart-button" startIcon={<Badge badgeContent={itemCount} color="secondary"><ShoppingCartOutlinedIcon /></Badge>} onClick={onCart}>Cart</Button>
      </Stack>
    </Toolbar>
  </AppBar>;
}

function ProductCard({ product, onOpen, onAdd, added }) {
  return <Card className="product-card" elevation={0}>
    <button className="product-media-button" onClick={() => onOpen(product)} aria-label={`View ${product.title} details`}>
      <CardMedia component="img" image={product.image} alt={product.title} className="product-image" onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} />
      <span className="product-category">{product.category}</span>
    </button>
    <CardContent className="product-info">
      <Typography className="product-title" title={product.title}>{product.title}</Typography>
      <Stack direction="row" alignItems="center" spacing={0.75} className="product-rating"><Rating value={product.rating?.rate || 0} precision={0.1} size="small" readOnly /><span>{product.rating?.rate?.toFixed(1) || "—"}</span><span className="rating-count">({product.rating?.count || 0})</span></Stack>
      <div className="product-card-bottom"><strong>{usd.format(product.price)}</strong><Button aria-label={`Add ${product.title} to cart`} className={`add-button ${added ? "added" : ""}`} onClick={() => onAdd(product)}>{added ? "Added" : "Add to cart"}</Button></div>
    </CardContent>
  </Card>;
}

function Totals({ totals, compact = false }) {
  return <div className={`totals ${compact ? "totals-compact" : ""}`}>
    <div><span>Subtotal</span><b>{usd.format(totals.subtotal)}</b></div>
    <div><span>Discount <small>{totals.discount ? "(10% over $100)" : "(10% over $100)"}</small></span><b className="discount-value">−{usd.format(totals.discount)}</b></div>
    <div><span>Tax <small>(8%)</small></span><b>{usd.format(totals.tax)}</b></div>
    <Divider />
    <div className="total-line"><span>Total</span><b>{usd.format(totals.total)}</b></div>
  </div>;
}

export default function App() {
  const dispatch = useDispatch();
  const status = useSelector((state) => state.products.status);
  const error = useSelector((state) => state.products.error);
  const products = useSelector(selectFilteredProducts);
  const categories = useSelector(selectProductCategories);
  const prefs = useSelector((state) => state.preferences);
  const cartLines = useSelector(selectCartLines);
  const totals = useSelector(selectCartTotals);
  const user = useSelector((state) => state.auth.user);
  const authStatus = useSelector((state) => state.auth.status);
  const authError = useSelector((state) => state.auth.error);
  const orders = useSelector((state) => state.orders.items);
  const orderStatus = useSelector((state) => state.orders.status);
  const orderError = useSelector((state) => state.orders.error);
  const [cartOpen, setCartOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [protectedAction, setProtectedAction] = useState(null);
  const [detailProduct, setDetailProduct] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [toast, setToast] = useState("");
  const [view, setView] = useState("shop");

  useEffect(() => {
    if (status === "idle") dispatch(fetchProducts());
  }, [dispatch, status]);

  useEffect(() => {
    if (view === "orders" && !user) setView("shop");
  }, [view, user]);

  function requireLogin(action) {
    if (!user) {
      setProtectedAction(action);
      setLoginOpen(true);
      return false;
    }
    return true;
  }

  async function submitLogin(event) {
    event.preventDefault();
    try {
      await dispatch(login({ email: loginEmail, password: loginPassword })).unwrap();
      setLoginOpen(false);
      setLoginPassword("");
      setToast("Signed in — demo session started");
      if (protectedAction === "checkout") setCheckoutOpen(true);
      if (protectedAction === "orders") setView("orders");
      setProtectedAction(null);
    } catch { /* The rejected state is displayed in the dialog. */ }
  }

  async function submitOrder() {
    try {
      const order = await dispatch(placeOrder({ items: cartLines, totals, email: user.email })).unwrap();
      dispatch(clearCart());
      dispatch(clearLatestOrder());
      setCheckoutOpen(false);
      setCartOpen(false);
      setConfirmation(order);
    } catch { /* The rejected state is displayed in the checkout dialog. */ }
  }

  function openOrders() {
    if (!requireLogin("orders")) return;
    dispatch(setCategory("All"));
    setProtectedAction(null);
    setView("orders");
  }

  function goShop() { setView("shop"); dispatch(clearLatestOrder()); }
  function handleAdd(product) { dispatch(addToCart(product)); setToast("Added to your cart"); }

  return <div className="store-app">
    <Header onCart={() => setCartOpen(true)} onLogin={() => setLoginOpen(true)} onOrders={openOrders} onShop={goShop} view={view} />
    <main>
      <Container maxWidth="lg" className="page-container">
        {view === "orders" && user ? <section className="orders-page">
          <Button startIcon={<ArrowBackRoundedIcon />} onClick={goShop} className="back-link">Continue shopping</Button>
          <div className="section-title-row"><div><p className="eyebrow">YOUR ACCOUNT</p><Typography component="h1" className="section-title">Order history</Typography><Typography color="text.secondary">Signed in as {user?.email}</Typography></div><Chip label={`${orders.length} ${orders.length === 1 ? "order" : "orders"}`} /></div>
          {!orders.length ? <div className="empty-panel"><LocalMallOutlinedIcon /><Typography variant="h6">No orders yet</Typography><Typography color="text.secondary">Your confirmed purchases will appear here.</Typography><Button variant="contained" onClick={goShop}>Explore the shop</Button></div>
            : <Stack spacing={2}>{orders.map((order) => <article className="order-card" key={order.id}><div className="order-card-head"><div><span className="order-number">{order.id}</span><span className="order-date">{new Date(order.placedAt).toLocaleString()}</span></div><Chip color="success" size="small" label={order.status} /></div><Divider />{order.items.map((item) => <div className="order-line" key={item.id}><img src={item.image} alt="" /><span>{item.title}</span><span>× {item.quantity}</span><b>{usd.format(item.price * item.quantity)}</b></div>)}<div className="order-total">Order total <b>{usd.format(order.totals.total)}</b></div></article>)}</Stack>}
        </section> : <>
          <section className="hero-banner">
            <div className="hero-text"><Chip label="THE GOOD GOODS EDIT" className="hero-tag" /><Typography component="h1">Little things.<br /><span>Big joy.</span></Typography><Typography>Find your next everyday favorite, picked just for you.</Typography><Button variant="contained" onClick={() => document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" })}>Explore the collection <span aria-hidden="true">↘</span></Button></div>
            <div className="hero-art" aria-hidden="true"><div className="hero-orbit orbit-a" /><div className="hero-orbit orbit-b" /><div className="hero-sun" /><div className="hero-bag"><ShoppingBagOutlinedIcon /><span>GOOD<br />GOODS</span><i>✳</i></div><span className="hero-spark spark-one">✦</span><span className="hero-spark spark-two">✧</span></div>
            <div className="hero-index">01 <span>/</span> 03</div>
          </section>

          <section id="catalog" className="catalog-section">
            <div className="catalog-heading"><div><p className="eyebrow">CURATED FOR YOU</p><Typography component="h2" className="section-title">The collection</Typography></div><span className="product-count">{status === "succeeded" ? `${products.length} items` : ""}</span></div>
            <div className="filter-bar">
              <TextField size="small" placeholder="Search products" value={prefs.search} onChange={(event) => dispatch(setSearch(event.target.value))} className="catalog-search" InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon /></InputAdornment> }} inputProps={{ "aria-label": "Search products" }} />
              <FormControl size="small" className="category-select"><InputLabel id="category-select-label">Category</InputLabel><Select labelId="category-select-label" label="Category" value={prefs.category} onChange={(event) => dispatch(setCategory(event.target.value))}>{categories.map((category) => <MenuItem value={category} key={category}>{category === "All" ? "All categories" : category}</MenuItem>)}</Select></FormControl>
              <FormControl size="small" className="sort-select"><InputLabel id="sort-select-label">Sort by</InputLabel><Select labelId="sort-select-label" label="Sort by" value={prefs.sort} onChange={(event) => dispatch(setSort(event.target.value))}><MenuItem value="featured">Featured</MenuItem><MenuItem value="price-low">Price: low to high</MenuItem><MenuItem value="price-high">Price: high to low</MenuItem><MenuItem value="rating">Top rated</MenuItem></Select></FormControl>
              <Button className={`top-rated-filter ${prefs.topRatedOnly ? "selected" : ""}`} startIcon={prefs.topRatedOnly ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />} onClick={() => dispatch(setTopRatedOnly(!prefs.topRatedOnly))}>Top rated</Button>
            </div>

            {status === "loading" && <div className="loading-state"><LinearProgress /><Typography>Finding your good things…</Typography></div>}
            {status === "failed" && <Alert severity="error" className="request-alert" action={<Button color="inherit" startIcon={<ReplayRoundedIcon />} onClick={() => dispatch(fetchProducts())}>Try again</Button>}>{error}</Alert>}
            {status === "succeeded" && products.length === 0 && <div className="empty-panel"><SearchRoundedIcon /><Typography variant="h6">No products found</Typography><Typography color="text.secondary">Try a different search or clear a filter.</Typography><Button onClick={() => dispatch(clearFilters())}>Clear filters</Button></div>}
            {status === "succeeded" && products.length > 0 && <div className="product-grid">{products.map((product, index) => <ProductCard key={product.id} product={product} onOpen={setDetailProduct} onAdd={handleAdd} added={false} style={{ "--stagger": index }} />)}</div>}
          </section>
          <section className="assurance-strip"><div><span>✦</span> Thoughtfully selected</div><div><span>◈</span> Secure checkout</div><div><span>↗</span> Good finds, fair prices</div></section>
        </>}
      </Container>
    </main>

    <Drawer anchor="right" open={cartOpen} onClose={() => setCartOpen(false)} PaperProps={{ className: "cart-drawer" }}>
      <div className="drawer-head"><div><p className="eyebrow">YOUR BAG</p><Typography variant="h5" fontWeight={800}>Shopping cart <span className="drawer-count">{totals.itemCount}</span></Typography></div><IconButton onClick={() => setCartOpen(false)} aria-label="Close cart">×</IconButton></div>
      {!cartLines.length ? <div className="cart-empty"><ShoppingBagOutlinedIcon /><Typography variant="h6">Your cart is taking a little break.</Typography><Typography color="text.secondary">Add something you love and it’ll show up here.</Typography><Button variant="contained" onClick={() => { setCartOpen(false); goShop(); }}>Browse products</Button></div>
        : <><div className="cart-lines">{cartLines.map((line) => <div className="cart-line" key={line.id}><img src={line.image} alt={line.title} /><div className="cart-line-info"><Typography title={line.title}>{line.title}</Typography><b>{usd.format(line.price)}</b><div className="quantity-control"><IconButton size="small" onClick={() => dispatch(setQuantity({ id: line.id, quantity: line.quantity - 1 }))} aria-label="Decrease quantity"><RemoveRoundedIcon /></IconButton><span>{line.quantity}</span><IconButton size="small" onClick={() => dispatch(setQuantity({ id: line.id, quantity: line.quantity + 1 }))} aria-label="Increase quantity"><AddRoundedIcon /></IconButton><IconButton size="small" className="remove-item" onClick={() => dispatch(removeFromCart(line.id))} aria-label="Remove item"><DeleteOutlineRoundedIcon /></IconButton></div></div></div>)}</div><div className="cart-summary"><Totals totals={totals} compact /><Typography variant="caption" color="text.secondary">Demo store · Taxes estimated at checkout</Typography><Button variant="contained" fullWidth size="large" onClick={() => { if (requireLogin("checkout")) setCheckoutOpen(true); }}>Continue to checkout</Button><Button className="clear-cart" onClick={() => dispatch(clearCart())}>Clear cart</Button></div></>}
    </Drawer>

    <Dialog open={loginOpen} onClose={() => { setLoginOpen(false); setProtectedAction(null); }} fullWidth maxWidth="xs" PaperProps={{ className: "modal-paper" }}>
      <DialogTitle className="modal-heading">Welcome back <IconButton onClick={() => setLoginOpen(false)} aria-label="Close">×</IconButton></DialogTitle>
      <DialogContent><Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Sign in to check out and view your order history. This is a simulated demo account.</Typography><Box component="form" onSubmit={submitLogin} className="login-form"><TextField autoFocus label="Email" type="email" required value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} /><TextField label="Password" type="password" required inputProps={{ minLength: 4 }} value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} helperText="Use any password with at least 4 characters." />{authError && <Alert severity="error">{authError}</Alert>}<Button type="submit" variant="contained" disabled={authStatus === "loading"}>{authStatus === "loading" ? <CircularProgress size={20} /> : "Sign in"}</Button></Box></DialogContent>
    </Dialog>

    <Dialog open={checkoutOpen} onClose={() => setCheckoutOpen(false)} fullWidth maxWidth="sm" PaperProps={{ className: "modal-paper" }}>
      <DialogTitle className="modal-heading">Review your order <IconButton onClick={() => setCheckoutOpen(false)} aria-label="Close">×</IconButton></DialogTitle>
      <DialogContent><Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Order confirmation will be sent to {user?.email}.</Typography><Stack spacing={1.3} sx={{ mb: 2 }}>{cartLines.map((line) => <div className="checkout-line" key={line.id}><span>{line.title} × {line.quantity}</span><b>{usd.format(line.price * line.quantity)}</b></div>)}</Stack><Divider sx={{ mb: 1 }} /><Totals totals={totals} compact />{orderError && <Alert severity="error" sx={{ mt: 2 }}>{orderError}</Alert>}</DialogContent>
      <DialogActions className="checkout-actions"><Button onClick={() => setCheckoutOpen(false)}>Keep shopping</Button><Button variant="contained" disabled={!cartLines.length || orderStatus === "loading"} onClick={submitOrder}>{orderStatus === "loading" ? <CircularProgress size={20} /> : "Place order"}</Button></DialogActions>
    </Dialog>

    <Dialog open={Boolean(detailProduct)} onClose={() => setDetailProduct(null)} fullWidth maxWidth="sm" PaperProps={{ className: "modal-paper product-detail-dialog" }}>
      {detailProduct && <><DialogTitle className="modal-heading"><span>Product details</span><IconButton onClick={() => setDetailProduct(null)} aria-label="Close">×</IconButton></DialogTitle><DialogContent><div className="detail-product"><img src={detailProduct.image} alt={detailProduct.title} /><div><Chip label={detailProduct.category} size="small" /><Typography variant="h5" fontWeight={800} sx={{ mt: 1.5 }}>{detailProduct.title}</Typography><Stack direction="row" alignItems="center" spacing={1} sx={{ my: 1 }}><Rating value={detailProduct.rating.rate} precision={0.1} readOnly /><span>{detailProduct.rating.rate} / 5</span><Typography variant="caption" color="text.secondary">({detailProduct.rating.count} reviews)</Typography></Stack><Typography color="text.secondary" variant="body2" lineHeight={1.7}>{detailProduct.description}</Typography><Typography variant="h5" fontWeight={800} sx={{ mt: 2 }}>{usd.format(detailProduct.price)}</Typography><Button variant="contained" sx={{ mt: 2 }} onClick={() => { handleAdd(detailProduct); setDetailProduct(null); }}>Add to cart</Button></div></div></DialogContent></>}
    </Dialog>

    <Dialog open={Boolean(confirmation)} onClose={() => { setConfirmation(null); goShop(); }} fullWidth maxWidth="xs" PaperProps={{ className: "modal-paper confirmation-dialog" }}>
      {confirmation && <DialogContent><CheckCircleRoundedIcon className="success-icon" /><p className="eyebrow">ORDER CONFIRMED</p><Typography variant="h4" fontWeight={800}>That’s a good choice.</Typography><Typography color="text.secondary" sx={{ mt: 1 }}>Your order <b>{confirmation.id}</b> has been placed. A confirmation is ready for {confirmation.email}.</Typography><Button variant="contained" fullWidth sx={{ mt: 3 }} onClick={() => { setConfirmation(null); goShop(); }}>Back to the shop</Button><Button fullWidth sx={{ mt: 1 }} onClick={() => { setConfirmation(null); setView("orders"); }}>View order history</Button></DialogContent>}
    </Dialog>
    <Snackbar open={Boolean(toast)} autoHideDuration={2200} onClose={() => setToast("")} message={toast} anchorOrigin={{ vertical: "bottom", horizontal: "center" }} />
    <footer className="site-footer"><div className="footer-brand">good<span>goods</span></div><span>Redux Toolkit demo store · Products from Fake Store API</span></footer>
  </div>;
}
