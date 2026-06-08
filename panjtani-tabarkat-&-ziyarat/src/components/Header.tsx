import React, { useState } from 'react';
import { ShoppingBag, ChevronRight, X, Trash2, ShieldCheck, Store, MessageSquare, Menu } from 'lucide-react';
import { ThemeConfig, OrderItem } from '../types';

interface HeaderProps {
  theme: ThemeConfig;
  cart: { item: OrderItem; image: string }[];
  onRemoveFromCart: (productId: string) => void;
  onUpdateCartQuantity?: (productId: string, quantity: number) => void;
  onCheckout: () => void;
  isAdmin: boolean;
  setIsAdmin: (admin: boolean) => void;
  onNavigateToCollection: (category: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  cart,
  onRemoveFromCart,
  onUpdateCartQuantity,
  onCheckout,
  isAdmin,
  setIsAdmin,
  onNavigateToCollection,
}) => {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const cartTotal = cart.reduce((sum, item) => sum + item.item.price * item.item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.item.quantity, 0);

  return (
    <nav className="fixed top-0 w-full z-50 bg-white border-b-2 border-[var(--primary)] h-20 transition-all duration-300">
      <div className="flex justify-between items-center w-full px-4 md:px-12 max-w-7xl mx-auto h-full">
        {/* Brand / Logo */}
        <div 
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => {
            setIsAdmin(false);
            onNavigateToCollection('All');
          }}
        >
          {theme.logoUrl ? (
            <img 
              alt="Logo" 
              className="h-10 w-10 object-contain rounded-none border-2 border-[var(--secondary)] p-0.5 bg-[var(--primary)]" 
              src={theme.logoUrl} 
              onError={(e) => {
                // If base64 fails or image fails, use fallback symbol
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : null}
          <div className="flex flex-col text-left">
            <span className={`font-serif text-md md:text-lg font-bold tracking-tight text-[var(--primary)] uppercase transition-colors duration-300`}>
              {theme.brandName}
            </span>
            <span className="text-[9px] font-semibold text-[var(--secondary)] tracking-widest uppercase">MULTAN, PAKISTAN</span>
          </div>
        </div>

        {/* Central Nav Links */}
        {!isAdmin && (
          <div className="hidden md:flex items-center gap-8 font-medium">
            <button 
              onClick={() => onNavigateToCollection('All')} 
              className="text-[var(--primary)] font-bold tracking-widest uppercase text-xs border-b-2 border-[var(--secondary)] pb-1 transition-all"
            >
              Home
            </button>
            <button 
              onClick={() => onNavigateToCollection('New Arrivals')} 
              className="text-gray-500 hover:text-[var(--primary)] font-bold tracking-widest uppercase text-xs transition-colors"
            >
              New Arrivals
            </button>
            <button 
              onClick={() => onNavigateToCollection('All')} 
              className="text-gray-500 hover:text-[var(--primary)] font-bold tracking-widest uppercase text-xs transition-colors"
            >
              Collection
            </button>
          </div>
        )}

        {/* Actions Row */}
        <div className="flex items-center gap-3 md:gap-5">
          {/* Secure Admin Session Control Button */}
          {isAdmin && (
            <button
              onClick={() => {
                localStorage.removeItem("panjtani_admin_token");
                setIsAdmin(false);
                window.location.href = "/";
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-none text-[10px] font-bold uppercase tracking-widest transition-all duration-200 border cursor-pointer bg-red-50 text-red-800 border-red-300 hover:bg-red-100"
              title="Log out and return to Storefront"
            >
              <Store className="h-3.5 w-3.5 hover:scale-105" />
              <span>LOGOUT</span>
            </button>
          )}

          {/* WhatsApp Button */}
          <a
            href="https://wa.me/923165512143"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366] text-white border border-[#25D366] rounded-none text-[10px] font-bold uppercase tracking-widest hover:bg-transparent hover:text-[#25D366] transition-all"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">WhatsApp</span>
          </a>

          {/* Cart Icon Button */}
          {!isAdmin && (
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-[var(--primary)] hover:text-[var(--secondary)] transition-all cursor-pointer"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 h-4 w-4 bg-[var(--secondary)] text-white text-[9px] flex items-center justify-center rounded-none font-bold animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* Mobile hamburger menu toggle */}
          {!isAdmin && (
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-[var(--primary)] hover:text-[var(--secondary)] transition-all cursor-pointer focus:outline-none"
              title="Open Navigation Menu"
            >
              <Menu className="h-5 w-5 animate-in fade-in duration-200" />
            </button>
          )}
        </div>
      </div>

      {/* AJAX-like Shopping Cart Sidebar Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-100 overflow-hidden">
          <div className="absolute inset-0 bg-black/50 transition-opacity" onClick={() => setIsCartOpen(false)} />
          <div className="absolute inset-y-0 right-0 max-w-full flex">
            <div className="w-screen max-w-md bg-white shadow-xl flex flex-col">
              <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-[var(--primary)]" />
                  Your Shopping Cart
                </h2>
                <button onClick={() => setIsCartOpen(false)} className="text-gray-400 hover:text-gray-500 p-2 cursor-pointer">
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-20">
                    <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">Your cart is currently empty.</p>
                    <button 
                      onClick={() => setIsCartOpen(false)} 
                      className="mt-4 text-xs font-semibold uppercase tracking-wider text-[var(--primary)] hover:underline"
                    >
                      Continue Shopping
                    </button>
                  </div>
                ) : (
                  cart.map(({ item, image }) => (
                    <div key={item.productId} className="flex py-4 border-b border-gray-50 gap-4">
                      <div className="h-20 w-16 bg-gray-50 rounded overflow-hidden flex-shrink-0 border border-gray-100">
                        <img src={image} alt={item.productTitle} className="h-full w-full object-cover" />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="text-sm font-semibold text-gray-900 line-clamp-1">{item.productTitle}</h4>
                          <div className="flex items-center justify-between mt-1.5 flex-wrap gap-2">
                            <span className="text-xs text-gray-500">Rs. {item.price.toLocaleString()}</span>
                            
                            <div className="flex items-center border border-gray-200 rounded overflow-hidden bg-white">
                              <button
                                type="button"
                                onClick={() => onUpdateCartQuantity && onUpdateCartQuantity(item.productId, item.quantity - 1)}
                                className="h-6 w-6 flex items-center justify-center text-gray-500 hover:text-red-500 hover:bg-red-50 transition font-bold text-xs cursor-pointer border-r border-gray-200"
                                title="Decrease/Remove"
                              >
                                -
                              </button>
                              <span className="px-2 text-xs font-mono font-bold text-gray-800">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => onUpdateCartQuantity && onUpdateCartQuantity(item.productId, item.quantity + 1)}
                                className="h-6 w-6 flex items-center justify-center text-gray-500 hover:text-amber-600 hover:bg-amber-50 transition font-bold text-xs cursor-pointer border-l border-gray-200"
                                title="Increase"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-sm font-bold text-gray-900">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                          <button 
                            onClick={() => onRemoveFromCart(item.productId)}
                            className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1 cursor-pointer font-medium hover:underline"
                            title="Remove entire item"
                          >
                            <Trash2 className="h-3 w-3" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="border-t border-gray-100 p-6 space-y-4 bg-gray-50">
                  <div className="flex justify-between items-center text-base font-bold text-gray-900">
                    <span>Subtotal</span>
                    <span>Rs. {cartTotal.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-gray-500">Shipping rates & taxes will be collected during order processing.</p>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      onCheckout();
                    }}
                    className="w-full py-3.5 bg-[var(--primary)] hover:opacity-95 text-white font-bold text-center rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Proceed to Bag Checkout
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Elegant Slide-Over Mobile Navigation Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-100 overflow-hidden md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 max-w-xs w-full flex">
            <div className="w-full bg-white shadow-2xl flex flex-col justify-between">
              <div>
                {/* Drawer Header */}
                <div className="px-6 py-6 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {theme.logoUrl && (
                      <img 
                        src={theme.logoUrl} 
                        alt="Logo" 
                        className="h-8 w-8 object-contain border border-[var(--secondary)] p-0.5 bg-[var(--primary)]" 
                      />
                    )}
                    <span className="font-serif text-sm font-bold text-[var(--primary)] line-clamp-1">{theme.brandName}</span>
                  </div>
                  <button 
                    onClick={() => setIsMobileMenuOpen(false)} 
                    className="text-gray-400 hover:text-gray-600 p-1 bg-white border border-gray-100 rounded-full"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Navigation Items list */}
                <div className="px-6 py-6 flex flex-col gap-5 text-left">
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase font-bold tracking-widest text-gray-400">Navigation Menu</p>
                    <div className="h-0.5 w-10 bg-[var(--secondary)] mt-1"></div>
                  </div>

                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      onNavigateToCollection('All');
                    }}
                    className="text-left font-bold text-sm text-[var(--primary)] uppercase tracking-wider py-2 border-b border-gray-50 w-full"
                  >
                    Home Store
                  </button>

                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      onNavigateToCollection('New Arrivals');
                    }}
                    className="text-left font-bold text-sm text-gray-600 hover:text-[var(--primary)] uppercase tracking-wider py-2 border-b border-gray-50 w-full"
                  >
                    ✨ New Arrivals
                  </button>

                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      onNavigateToCollection('All');
                      setTimeout(() => {
                        const target = document.getElementById('collection-grid');
                        if (target) target.scrollIntoView({ behavior: 'smooth' });
                      }, 100);
                    }}
                    className="text-left font-bold text-sm text-gray-600 hover:text-[var(--primary)] uppercase tracking-wider py-2 border-b border-gray-50 w-full"
                  >
                    🕋 Browse Collections
                  </button>
                </div>
              </div>

              {/* Mobile Drawer Footer with dynamic adjustments info */}
              <div className="p-6 bg-gray-50 border-t border-gray-100 text-left">
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Global Spiritual Shipments</p>
                <div className="flex items-center gap-2 mt-2 text-xs text-gray-600 font-semibold h-8">
                  <ShieldCheck className="h-4 w-4 text-[var(--secondary)] flex-shrink-0" />
                  <span>100% Tested Authentic Tabarkat</span>
                </div>
                <div className="text-[9px] text-[#25D366] font-bold tracking-wider mt-2">
                  🟢 HELP DESK: +92 316 5512143
                </div>
                <div className="text-[8px] text-gray-400 mt-4 leading-normal">
                  Standard Mobile-Auto-Response enabled. Optimized for all modern mobile and tablet displays.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
