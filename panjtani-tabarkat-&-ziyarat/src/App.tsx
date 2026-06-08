import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, MessageSquare, AlertCircle, ShoppingBag, X, Send, Award, Trash2, Minus, Plus, ShoppingCart, ChevronRight
} from 'lucide-react';
import { Header } from './components/Header';
import { HeroSlider } from './components/HeroSlider';
import { Storefront } from './components/Storefront';
import { AdminPanel } from './components/AdminPanel';
import { AdSenseBanner } from './components/AdSenseBanner';
import { Footer } from './components/Footer';

import { Product, Order, ThemeConfig, OrderItem } from './types';
import { INITIAL_PRODUCTS, DEFAULT_THEME, INITIAL_ORDERS } from './data';
import { getApiUrl } from './api';

export default function App() {
  // Public data state loaded from API
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [theme, setTheme] = useState<ThemeConfig>(DEFAULT_THEME);
  
  // Protected Admin content (loaded only when authenticated)
  const [orders, setOrders] = useState<Order[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [dbStatus, setDbStatus] = useState<{
    mongoUriConfigured: boolean;
    mongooseReadyState: number;
    status: string;
    environment: string;
  } | null>(null);
  
  // Routing checks
  const [isAdminRoute, setIsAdminRoute] = useState(() => {
    return window.location.pathname === '/admin' || window.location.pathname === '/seller-central';
  });

  // Client shopping items state
  const [cart, setCart] = useState<{ item: OrderItem; image: string }[]>(() => {
    const saved = localStorage.getItem('panjtani_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // UI state controllers
  const [selectedCollection, setSelectedCollection] = useState('All');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [latestOrderId, setLatestOrderId] = useState('');

  // Admin login credentials
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');

  // Shipping inputs
  const [orderName, setOrderName] = useState('');
  const [orderPhone, setOrderPhone] = useState('');
  const [orderAddress, setOrderAddress] = useState('');

  // Quick checkout selection helper
  const [quickOrderProduct, setQuickOrderProduct] = useState<Product | null>(null);

  // Sync Shopping cart to local storage
  useEffect(() => {
    localStorage.setItem('panjtani_cart', JSON.stringify(cart));
  }, [cart]);

  // Initial backend loading routine
  const fetchInitialData = async () => {
    setIsLoading(true);
    try {
      // Fetch database and configuration status
      try {
        const statusRes = await fetch(getApiUrl('/api/status'));
        if (statusRes.ok) {
          setDbStatus(await statusRes.json());
        }
      } catch (e) {
        console.warn("Quiet error fetching DB status indicators:", e);
      }

      // 1. Fetch public store theme
      const themeRes = await fetch(getApiUrl('/api/theme'));
      if (themeRes.ok) {
        setTheme(await themeRes.json());
      }
      
      // 2. Fetch public product listings
      const productsRes = await fetch(getApiUrl('/api/products'));
      if (productsRes.ok) {
        setProducts(await productsRes.json());
      }

      // 3. Admin credentials verified?
      if (isAdminRoute) {
        const activeToken = localStorage.getItem('panjtani_admin_token');
        if (activeToken) {
          const ordersRes = await fetch(getApiUrl('/api/admin/orders'), {
            headers: {
              'Authorization': `Bearer ${activeToken}`
            }
          });
          if (ordersRes.ok) {
            setOrders(await ordersRes.json());
            setIsAdmin(true);
          } else {
            // Invalid token
            localStorage.removeItem('panjtani_admin_token');
            setIsAdmin(false);
          }
        } else {
          setIsAdmin(false);
        }
      }
    } catch (err) {
      console.error("Connection issue loading state from servers", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();

    // Listen to client popstate or path changes
    const handleLocationChange = () => {
      setIsAdminRoute(window.location.pathname === '/admin' || window.location.pathname === '/seller-central');
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, [isAdminRoute]);

  // Handle Admin Verification and submission
  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError('');
    
    const hardcodedPassword = "Pakistan123@";
    const hardcodedToken = "panjtani_secure_backend_admin_session_token_9988_xyz";

    try {
      const res = await fetch(getApiUrl('/api/admin/login'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ password: adminPasswordInput })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          localStorage.setItem('panjtani_admin_token', data.token);
          
          // Fetch protected orders list
          const ordersRes = await fetch(getApiUrl('/api/admin/orders'), {
            headers: {
              'Authorization': `Bearer ${data.token}`
            }
          });
          if (ordersRes.ok) {
            setOrders(await ordersRes.json());
          }
          setIsAdmin(true);
          setAdminPasswordInput('');
          return;
        }
      }
    } catch (err) {
      console.warn("Express server backend API not available. Running client-side authentication fallback...");
    }

    // Client-side fallback: check if password matches the admin password
    if (adminPasswordInput === hardcodedPassword) {
      localStorage.setItem('panjtani_admin_token', hardcodedToken);
      setIsAdmin(true);
      setAdminPasswordInput('');
      
      // If initialized without orders, load default mock orders for state management
      if (orders.length === 0) {
        setOrders(INITIAL_ORDERS);
      }
    } else {
      setAdminLoginError("Incorrect password entered.");
    }
  };

  // Cart action triggers
  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.item.productId === product.id);
      if (existing) {
        return prev.map((i) => 
          i.item.productId === product.id
            ? { ...i, item: { ...i.item, quantity: i.item.quantity + 1 } }
            : i
        );
      }
      return [...prev, { 
        item: {
          productId: product.id,
          productTitle: product.title,
          price: product.salePrice || product.price,
          quantity: 1
        },
        image: product.image
      }];
    });
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.item.productId !== productId));
  };

  const handleUpdateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.item.productId === productId
          ? { ...i, item: { ...i.item, quantity } }
          : i
      )
    );
  };

  // Quick delivery direct trigger
  const handleQuickCheckout = (product: Product) => {
    setQuickOrderProduct(product);
    setIsCheckoutOpen(true);
  };

  // Wrapped Admin functions to sync state dynamically to Protected Backend REST Endpoint APIs
  const handleUpdateProductsAdmin = async (updateValue: React.SetStateAction<Product[]>) => {
    let nextProducts: Product[] = [];
    if (typeof updateValue === 'function') {
      nextProducts = (updateValue as any)(products);
    } else {
      nextProducts = updateValue;
    }

    setProducts(nextProducts);

    try {
      const token = localStorage.getItem("panjtani_admin_token");
      await fetch(getApiUrl("/api/admin/products"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(nextProducts)
      });
    } catch (err) {
      console.error("Failed to sync products to Express server", err);
    }
  };

  const handleUpdateOrdersAdmin = async (updateValue: React.SetStateAction<Order[]>) => {
    let nextOrders: Order[] = [];
    if (typeof updateValue === 'function') {
      nextOrders = (updateValue as any)(orders);
    } else {
      nextOrders = updateValue;
    }

    setOrders(nextOrders);

    const token = localStorage.getItem("panjtani_admin_token");
    for (const o of nextOrders) {
      const previousOrder = orders.find(x => x.id === o.id);
      if (previousOrder && (
        previousOrder.status !== o.status ||
        previousOrder.courierName !== o.courierName ||
        previousOrder.trackingId !== o.trackingId ||
        previousOrder.packageWeight !== o.packageWeight ||
        previousOrder.packageDimensions !== o.packageDimensions
      )) {
        try {
          await fetch(getApiUrl(`/api/admin/orders/${o.id}/status`), {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ 
              status: o.status,
              courierName: o.courierName,
              trackingId: o.trackingId,
              packageWeight: o.packageWeight,
              packageDimensions: o.packageDimensions
            })
          });
        } catch (err) {
          console.error("Failed to sync order updates remotely", err);
        }
      }
    }
  };

  const handleUpdateThemeAdmin = async (nextTheme: ThemeConfig) => {
    setTheme(nextTheme);

    try {
      const token = localStorage.getItem("panjtani_admin_token");
      await fetch(getApiUrl("/api/admin/theme"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(nextTheme)
      });
    } catch (err) {
      console.error("Failed to sync store theme changes, backend error.", err);
    }
  };

  const handleResetDefaultsAdmin = async () => {
    if (confirm("Reset store theme, products, and order registries back to default?")) {
      try {
        const token = localStorage.getItem("panjtani_admin_token");
        const res = await fetch(getApiUrl("/api/admin/reset"), {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        if (res.ok) {
          // Pull fresh initial sets
          await fetchInitialData();
          alert("Merchant Desk has been reset back to default values.");
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Submit checkouts invoice to Backend Express Server
  const handlePlaceOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderName.trim() || !orderPhone.trim() || !orderAddress.trim()) return;

    let itemsForOrder: OrderItem[] = [];
    let orderTotal = 0;

    if (quickOrderProduct) {
      const itemPrice = quickOrderProduct.salePrice || quickOrderProduct.price;
      itemsForOrder = [{
        productId: quickOrderProduct.id,
        productTitle: quickOrderProduct.title,
        price: itemPrice,
        quantity: 1
      }];
      orderTotal = itemPrice;
    } else {
      itemsForOrder = cart.map(c => c.item);
      orderTotal = cart.reduce((sum, c) => sum + c.item.price * c.item.quantity, 0);
    }

    if (itemsForOrder.length === 0) {
      alert("Your order cart is empty. Please add items before placing an order.");
      return;
    }

    try {
      const res = await fetch(getApiUrl('/api/orders'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          customerName: orderName,
          customerPhone: orderPhone,
          customerAddress: orderAddress,
          items: itemsForOrder,
          total: orderTotal
        })
      });

      if (!res.ok) {
        throw new Error("Checkout failed on servers.");
      }

      const orderResult = await res.json();
      setLatestOrderId(orderResult.orderId);

      // Instantly load refreshed product stock numbers from server
      const pRes = await fetch(getApiUrl('/api/products'));
      if (pRes.ok) {
        setProducts(await pRes.json());
      }

      // Reset buyer checkout helpers
      if (!quickOrderProduct) {
        setCart([]);
      }
      setOrderName('');
      setOrderPhone('');
      setOrderAddress('');
      setQuickOrderProduct(null);
      setIsCheckoutOpen(false);
      setIsSuccessOpen(true);
    } catch (err) {
      console.error(err);
      alert("Verification issue recording delivery. Please retry or tap WhatsApp for instant manual checkout.");
    }
  };

  // Generating pre-filled WhatsApp click link strings
  const getWhatsAppMessageLink = () => {
    const itemsStr = quickOrderProduct 
      ? `• ${quickOrderProduct.title} (x1) - Rs. ${(quickOrderProduct.salePrice || quickOrderProduct.price).toLocaleString()}`
      : cart.map(c => `• ${c.item.productTitle} (x${c.item.quantity}) - Rs. ${(c.item.price * c.item.quantity).toLocaleString()}`).join('\n');
    
    const totalVal = quickOrderProduct 
      ? (quickOrderProduct.salePrice || quickOrderProduct.price)
      : cart.reduce((sum, c) => sum + c.item.price * c.item.quantity, 0);

    const msg = `Salaam Alaikum,\n\nI want to place an order at *Panjtani Tabarkat & Ziyarat*.\n\n*Order ID:* ${latestOrderId || 'PENDING'}\n*Customer Name:* ${orderName || '(Please fill)'}\n*Phone:* ${orderPhone || '(Please fill)'}\n*Address:* ${orderAddress || '(Please fill)'}\n\n*Items Ordered:*\n${itemsStr}\n\n*Total Amount:* Rs. ${totalVal.toLocaleString()}\n\nPlease verify and send delivery updates.`;
    return `https://wa.me/923165512143?text=${encodeURIComponent(msg)}`;
  };

  // RENDER ADMIN GATE LOGIN SECURE PANEL if on /admin or /seller-central route
  if (isAdminRoute && !isAdmin) {
    return (
      <div className="min-h-screen bg-[#12161a] text-white flex flex-col items-center justify-center p-6"
        style={{
          fontFamily: theme.typography === 'serif' ? 'Libre Caslon Text, serif' : 'Manrope, sans-serif'
        }}
      >
        <div className="max-w-md w-full border border-gray-800 bg-[#161b22] p-8 space-y-6 shadow-2xl text-center">
          <div className="h-12 w-12 mx-auto bg-amber-500 text-neutral-900 font-bold flex items-center justify-center font-serif text-lg">
            P
          </div>
          <div>
            <h2 className="text-md font-bold uppercase tracking-widest text-amber-400">Merchant Desk Ingress</h2>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1.5">Authorized Sellers and Staff Only</p>
          </div>
          
          <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
            <div className="text-left">
              <label className="block text-[9px] uppercase tracking-widest text-gray-500 font-bold mb-1.5">Secret Access Key</label>
              <input
                type="password"
                placeholder="Enter Access Key"
                required
                className="w-full text-xs p-3.5 bg-neutral-900 border border-neutral-800 text-white font-mono outline-none focus:border-amber-400"
                value={adminPasswordInput}
                onChange={(e) => setAdminPasswordInput(e.target.value)}
              />
            </div>
            
            {adminLoginError && (
              <p className="text-[10px] uppercase tracking-widest font-bold text-red-500 flex items-center justify-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5" />
                {adminLoginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-amber-400 text-neutral-950 font-black text-[10px] tracking-widest uppercase hover:bg-amber-300 transition duration-150 cursor-pointer"
            >
              Verify Access Key
            </button>
          </form>

          <button
            onClick={() => {
              window.location.href = "/";
            }}
            className="text-[10px] text-gray-400 uppercase font-bold tracking-widest hover:text-white transition duration-150 mt-4 block mx-auto cursor-pointer"
          >
            ← Return to Public Storefront
          </button>
        </div>
      </div>
    );
  }

  // STANDARD VIEW RENDERER (Customer Storefront or Authenticated Merchant Panel)
  return (
    <div 
      className="min-h-screen bg-gray-50 flex flex-col antialiased transition-colors duration-300"
      style={{
        '--primary': theme.primaryColor,
        '--secondary': theme.secondaryColor,
        '--font-display': theme.typography === 'serif' ? 'Libre Caslon Text, serif' : theme.typography === 'cinzel' ? 'Cinzel, serif' : 'Manrope, sans-serif',
        fontFamily: theme.typography === 'serif' ? 'Libre Caslon Text, serif' : theme.typography === 'cinzel' ? 'Cinzel, serif' : 'Manrope, sans-serif'
      } as React.CSSProperties}
    >
      {/* Dynamic Nav-Header */}
      <Header
        theme={theme}
        cart={cart}
        onRemoveFromCart={handleRemoveFromCart}
        onUpdateCartQuantity={handleUpdateCartQuantity}
        onCheckout={() => {
          setQuickOrderProduct(null);
          setIsCheckoutOpen(true);
        }}
        isAdmin={isAdmin}
        setIsAdmin={setIsAdmin}
        onNavigateToCollection={(cat) => {
          setSelectedCollection(cat);
          const el = document.getElementById('collection-grid');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Main Workspace Frame */}
      {isLoading ? (
        <div className="pt-28 min-h-[60vh] max-w-7xl mx-auto px-4 md:px-12 py-12">
          {/* High-quality Shimmer Skeleton Loader matching Luxury theme outline */}
          <div className="animate-pulse space-y-8">
            {/* Mobile Horizon bar placeholder */}
            <div className="md:hidden w-full mb-6 text-left">
              <div className="h-2.5 w-32 bg-neutral-200 mb-3 rounded-none" />
              <div className="flex gap-2 overflow-x-auto pb-3">
                {[1, 2, 3, 4, 5].map((idx) => (
                  <div key={idx} className="h-8 w-24 bg-neutral-200 shrink-0" />
                ))}
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
              {/* Category sidebar skeleton */}
              <aside className="hidden md:block w-64 flex-shrink-0 text-left">
                <div className="bg-white border border-neutral-200 p-6 space-y-6">
                  <div className="border-b border-neutral-100 pb-3 space-y-1.5">
                    <div className="h-4 w-28 bg-neutral-200" />
                    <div className="h-2.5 w-20 bg-neutral-100" />
                  </div>
                  <div className="flex flex-col gap-4">
                    {[1, 2, 3, 4, 5, 6, 7].map((idx) => (
                      <div key={idx} className="flex justify-between items-center border-b border-neutral-50 pb-2">
                        <div className="h-3.5 w-24 bg-neutral-200" />
                        <div className="h-3 w-3 bg-neutral-200" />
                      </div>
                    ))}
                  </div>
                </div>
              </aside>

              {/* Right content layout skeleton */}
              <section className="flex-1 space-y-6 text-left">
                {/* Search / filter top bar */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 border border-neutral-200">
                  <div className="space-y-2 w-full sm:w-auto">
                    <div className="h-4 w-32 bg-neutral-200" />
                    <div className="h-2.5 w-40 bg-amber-100/60" />
                  </div>
                  <div className="h-8 w-full sm:w-72 bg-neutral-200" />
                </div>

                {/* Main Product Grid layout mimicking original classes */}
                <div className="grid grid-cols-1 min-[340px]:grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
                    <div key={idx} className="bg-white border border-neutral-200 flex flex-col justify-between h-[390px]">
                      {/* Image block aspect ratio 4/5 */}
                      <div className="aspect-[4/5] bg-neutral-100/70 border-b border-neutral-100 flex items-center justify-center">
                        <div className="h-8 w-8 text-neutral-300 animate-spin border-2 border-neutral-300 border-t-amber-400 rounded-full" />
                      </div>
                      {/* Text info areas */}
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <div className="h-3.5 bg-neutral-200 w-5/6 rounded-sm" />
                          <div className="h-3.5 bg-neutral-200 w-2/3 rounded-sm" />
                          <div className="h-3 bg-neutral-150 w-1/3 rounded-sm" />
                        </div>
                        {/* Dual CTA buttons block */}
                        <div className="flex gap-2 pt-2.5 mt-2.5 border-t border-neutral-100">
                          <div className="h-8 bg-neutral-200 flex-1" />
                          <div className="h-8 bg-neutral-300 flex-1" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      ) : isAdmin ? (
        <div className="pt-24 min-h-[60vh] max-w-6xl mx-auto px-4 md:px-8">
          <AdminPanel
            products={products}
            setProducts={handleUpdateProductsAdmin}
            orders={orders}
            setOrders={handleUpdateOrdersAdmin}
            theme={theme}
            setTheme={handleUpdateThemeAdmin}
            onResetDefaults={handleResetDefaultsAdmin}
            onLogout={() => {
              localStorage.removeItem('panjtani_admin_token');
              setIsAdmin(false);
            }}
            dbStatus={dbStatus}
            onRefreshDbStatus={fetchInitialData}
          />
        </div>
      ) : (
        <>
          {/* Main Hero Slider with sliding images */}
          <HeroSlider 
            theme={theme} 
            onCtaClick={() => {
              const el = document.getElementById('collection-grid');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          />

          {/* Interactive Split Storefront View */}
          <Storefront
            products={products}
            theme={theme}
            selectedCollection={selectedCollection}
            setSelectedCollection={setSelectedCollection}
            onAddToCart={handleAddToCart}
            onQuickCheckout={handleQuickCheckout}
          />

        </>
      )}

      {/* Dynamic AdSense Leaderboard container for aesthetic balance */}
      <AdSenseBanner theme={theme} />

      {/* Global Footer */}
      <Footer 
        theme={theme}
        onNavigateToCollection={(cat) => {
          setIsAdmin(false);
          setSelectedCollection(cat);
          const el = document.getElementById('collection-grid');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenPrivacyModal={() => setIsPrivacyOpen(true)}
      />

      {/* Checkout Shipping form Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 overflow-y-auto">
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsCheckoutOpen(false)} />
          <div className="relative bg-[#fdfcf8] max-w-lg w-full rounded-none p-6 md:p-8 shadow-2xl z-30 border-2 border-[var(--primary)] animate-in fade-in duration-200 overflow-y-auto max-h-[95vh]">
            <div className="flex items-center justify-between border-b border-gray-200 pb-4 mb-5">
              <h3 className="font-serif text-md font-bold text-gray-950 uppercase tracking-wider flex items-center gap-1.5">
                <ShoppingBag className="h-4 w-4 text-[var(--primary)]" />
                Shipping & Delivery Address
              </h3>
              <button onClick={() => setIsCheckoutOpen(false)} className="text-gray-400 hover:text-gray-600 p-1.5 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePlaceOrderSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">Your Full Name*</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ahatisham Kareem"
                  className="w-full text-xs p-3 bg-white border border-gray-200 rounded-none outline-none focus:border-[var(--primary)]"
                  value={orderName}
                  onChange={(e) => setOrderName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">WhatsApp / Contact Number*</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +923165512143"
                  className="w-full text-xs p-3 bg-white border border-gray-200 rounded-none outline-none focus:border-[var(--primary)]"
                  value={orderPhone}
                  onChange={(e) => setOrderPhone(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">Delivery Shipping Address*</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Street Address, Town, City, Pakistan"
                  className="w-full text-xs p-3 bg-white border border-gray-200 rounded-none outline-none focus:border-[var(--primary)] resize-none"
                  value={orderAddress}
                  onChange={(e) => setOrderAddress(e.target.value)}
                />
              </div>

              {/* Dynamic Summary Review & Change Mind Removal option */}
              <div className="pt-2 border-t border-gray-100">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#b45309] mb-1.5 flex items-center justify-between">
                  <span>🛒 ORDER SUMMARY (Review & Edit)</span>
                  <span className="text-[9px] lowercase font-normal text-gray-400">Changed your mind? Edit or remove below</span>
                </label>
                
                {quickOrderProduct ? (
                  <div className="flex items-center gap-2 bg-amber-50/50 p-2 border border-amber-100">
                    <img 
                      src={quickOrderProduct.image} 
                      alt={quickOrderProduct.title} 
                      className="h-10 w-8 object-cover rounded border border-gray-200 bg-white" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800 text-[11px] truncate">{quickOrderProduct.title}</p>
                      <p className="text-[10px] text-gray-500 font-mono">Rs. {(quickOrderProduct.salePrice || quickOrderProduct.price).toLocaleString()} x 1</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickOrderProduct(null);
                        setIsCheckoutOpen(false);
                      }}
                      className="p-1 px-2 text-[10px] text-red-500 hover:text-red-700 bg-white hover:bg-red-50 rounded border border-red-200 transition font-bold uppercase cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  cart.length === 0 ? (
                    <div className="text-center py-5 bg-orange-50 border border-orange-100 p-3">
                      <p className="text-xs text-orange-700 font-semibold">Your cart is currently empty.</p>
                      <button
                        type="button"
                        onClick={() => setIsCheckoutOpen(false)}
                        className="mt-2 text-[10px] font-bold uppercase tracking-widest text-white bg-[var(--primary)] px-3 py-1.5 hover:bg-neutral-800 transition cursor-pointer"
                      >
                        Keep Shopping
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                      {cart.map(({ item, image }) => (
                        <div key={item.productId} className="flex items-center gap-2 bg-neutral-50 p-2 border border-neutral-100">
                          <img 
                            src={image} 
                            alt={item.productTitle} 
                            className="h-10 w-8 object-cover rounded border border-gray-200 bg-white" 
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-800 text-[11px] truncate">{item.productTitle}</p>
                            <p className="text-[10px] text-gray-500 font-mono">Rs. {item.price.toLocaleString()}</p>
                          </div>
                          
                          {/* Interactive counters inside checkout */}
                          <div className="flex items-center border border-gray-200 rounded overflow-hidden bg-white shrink-0">
                            <button
                              type="button"
                              onClick={() => handleUpdateCartQuantity(item.productId, item.quantity - 1)}
                              className="h-6 w-6 flex items-center justify-center text-gray-500 hover:text-red-600 hover:bg-red-50 text-xs cursor-pointer font-bold border-r border-gray-150"
                            >
                              -
                            </button>
                            <span className="px-1.5 text-xs font-mono font-bold text-gray-800">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => handleUpdateCartQuantity(item.productId, item.quantity + 1)}
                              className="h-6 w-6 flex items-center justify-center text-gray-500 hover:text-amber-600 hover:bg-amber-50 text-xs cursor-pointer font-bold border-l border-gray-150"
                            >
                              +
                            </button>
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => handleRemoveFromCart(item.productId)}
                            className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition cursor-pointer shrink-0"
                            title="Remove completely"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>

              <div className="bg-white px-4 py-3 rounded-none flex justify-between items-center text-xs font-bold uppercase tracking-wider text-gray-800 border border-gray-200">
                <span>Total Amount Payable</span>
                <span className="font-mono text-xs text-[var(--secondary)] font-bold">
                  Rs.{' '}
                  {(quickOrderProduct 
                    ? (quickOrderProduct.salePrice || quickOrderProduct.price) 
                    : cart.reduce((sum, c) => sum + c.item.price * c.item.quantity, 0)
                  ).toLocaleString()}
                </span>
              </div>

              <div className="flex gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setIsCheckoutOpen(false)}
                  className="flex-1 py-3 border border-gray-200 text-gray-600 text-[10px] tracking-widest uppercase font-bold rounded-none"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-[var(--primary)] border border-[var(--primary)] hover:bg-transparent hover:text-[var(--primary)] text-white font-bold text-[10px] tracking-widest uppercase rounded-none flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  <Send className="h-4 w-4" />
                  Place Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Success Order Confirmation Modal */}
      {isSuccessOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 overflow-y-auto">
          <div className="absolute inset-0 bg-black/60" onClick={() => setIsSuccessOpen(false)} />
          <div className="relative bg-[#fdfcf8] max-w-md w-full rounded-none p-6 md:p-8 shadow-2xl z-30 border-2 border-[var(--primary)] text-center animate-in fade-in duration-200 overflow-y-auto max-h-[95vh]">
            <CheckCircle className="h-12 w-12 text-emerald-600 mx-auto mb-4" />
            <h3 className="font-serif text-base font-bold uppercase tracking-wider text-gray-900">Order Placed Successfully!</h3>
            <p className="text-xs text-gray-600 mt-3 max-w-sm mx-auto leading-relaxed font-light">
              Your order is recorded on our servers. Click below to submit this pre-packed order invoice directly to our verified WhatsApp support desk (+923165512143) for rapid dispatch confirmation and shipment receipts.
            </p>

            <div className="mt-6 space-y-2">
              <a
                href={getWhatsAppMessageLink()}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] tracking-widest uppercase rounded-none flex items-center justify-center gap-2 cursor-pointer transition inline-block text-center"
              >
                <MessageSquare className="h-4 w-4 fill-white text-emerald-600" />
                Submit Invoice on WhatsApp
              </a>
              <button
                onClick={() => setIsSuccessOpen(false)}
                className="w-full py-3 border border-gray-300 hover:bg-gray-50 text-gray-600 text-[10px] tracking-widest uppercase font-bold rounded-none cursor-pointer"
              >
                Close and Return to Store
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Policies Privacy Dialog helper */}
      {isPrivacyOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsPrivacyOpen(false)} />
          <div className="relative bg-[#fdfcf8] max-w-xl w-full rounded-none p-6 md:p-8 shadow-2xl z-35 text-left border-2 border-[var(--primary)] max-h-[80vh] overflow-y-auto animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
              <h3 className="font-serif text-xs font-bold uppercase tracking-widest text-[var(--primary)] flex items-center gap-2">
                <Award className="h-4 w-4" />
                Store Policies
              </h3>
              <button onClick={() => setIsPrivacyOpen(false)} className="text-gray-400 p-1 hover:text-gray-600 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-gray-700 leading-relaxed font-light">
              <div>
                <h4 className="font-bold text-gray-900 mb-1 uppercase tracking-wider text-[11px]">Privacy & Security Guidelines</h4>
                <p>We preserve full customer confidentiality. Your personal information, shipping addresses, and purchase statements are stored securely on our physical file-backed Express servers.</p>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1 uppercase tracking-wider text-[11px]">Worldwide Shipping & Handover Guidelines</h4>
                <p>All items originating from Multan, Pakistan are carefully sanitized, safely boxed and shipped via air transport DHL or equivalent carriers to ensure prompt delivery across Pakistan and internationally.</p>
              </div>
              <div>
                <h4 className="font-bold text-gray-900 mb-1 uppercase tracking-wider text-[11px]">Refund & Exchange Rules</h4>
                <p>Due to the spiritual and sacred nature of relics and custom ring dimensions, we carry standard zero-refund terms. Contact us via WhatsApp on instant verification of shipping damages for complete replacement units.</p>
              </div>
            </div>

            <button 
              onClick={() => setIsPrivacyOpen(false)}
              className="mt-6 w-full py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-[10px] tracking-widest uppercase rounded-none cursor-pointer"
            >
              Close Guidelines
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
