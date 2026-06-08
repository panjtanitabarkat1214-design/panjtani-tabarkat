import React, { useState } from 'react';
import { ShoppingCart, Send, Image as ImageIcon, Search, Tag, Eye, Layers, X } from 'lucide-react';
import { Product, ThemeConfig } from '../types';

interface StorefrontProps {
  products: Product[];
  theme: ThemeConfig;
  selectedCollection: string;
  setSelectedCollection: (category: string) => void;
  onAddToCart: (product: Product) => void;
  onQuickCheckout: (product: Product) => void;
}

export const Storefront: React.FC<StorefrontProps> = ({
  products,
  theme,
  selectedCollection,
  setSelectedCollection,
  onAddToCart,
  onQuickCheckout,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductDetail, setSelectedProductDetail] = useState<Product | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const openProductDetail = (p: Product) => {
    setSelectedProductDetail(p);
    setActiveImageIndex(0);
  };

  // Dynamically obtain raw collections from theme configuration with proper fallback
  const rawCollections = theme.collections && theme.collections.length > 0
    ? theme.collections
    : [
        'Aqeeq Rings',
        'Feroza Rings',
        'Tasbeeh Collection',
        'Khak-e-Shifa',
        'Ja-Namaz / Ahram',
        'Ittar / Perfumes',
        'Islamic Art & Frames',
        'Gift Boxes',
        'Ziyarat Guides',
        'New Arrivals'
      ];

  // Helper with 'All' prepended automatically for complete unfiltered views
  const collections = rawCollections.includes('All')
    ? rawCollections
    : ['All', ...rawCollections];

  // Filters
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCollection === 'All' || p.category === selectedCollection;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-12 py-12" id="collection-grid">
      
      {/* Mobile-Friendly Horizontal Swipeable Collections Bar */}
      <div className="md:hidden w-full mb-6">
        <p className="text-[10px] text-left uppercase font-bold tracking-widest text-gray-400 mb-2">🕋 Shop by Collection</p>
        <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-none snap-x snap-mandatory">
          {collections.map((cat) => {
            const isActive = selectedCollection === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCollection(cat)}
                className={`snap-start px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-150 border whitespace-nowrap rounded-none cursor-pointer ${
                  isActive
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar Category Navigation (Desktop only) */}
        <aside className="hidden md:block w-md md:w-64 flex-shrink-0">
          <div className="sticky top-28 bg-white border border-gray-200 p-6 space-y-4">
            <div className="pb-3 mb-3 border-b border-gray-100 text-left">
              <h2 className="font-serif text-xs font-bold uppercase tracking-widest text-[var(--primary)]">
                Collections
              </h2>
              <p className="text-gray-400 text-[10px] uppercase tracking-wider font-semibold">Spiritual Artifacts</p>
            </div>
            
            <nav className="flex flex-col gap-2">
              {collections.map((cat) => {
                const isActive = selectedCollection === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCollection(cat)}
                    className={`w-full text-left py-2 border-b border-gray-50 text-xs tracking-wider uppercase font-semibold flex items-center justify-between transition-all cursor-pointer ${
                      isActive
                        ? 'text-[var(--primary)] border-b-2 border-[var(--secondary)] pb-1'
                        : 'text-gray-500 hover:text-[var(--primary)]'
                    }`}
                  >
                    <span>{cat}</span>
                    <span className="text-gray-300 font-mono">→</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Right Grid Content */}
        <section className="flex-1 space-y-6">
          {/* Top Search & Filter Info Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 border border-gray-200">
            <div className="text-left w-full sm:w-auto">
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-widest flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-[var(--primary)]" />
                {selectedCollection} Catalog
              </h3>
              <p className="text-[10px] uppercase tracking-widest text-[#d4af37] font-semibold mt-0.5">{filteredProducts.length} premium items available</p>
            </div>
            
            {/* Search inputs */}
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                placeholder="Search sacred relics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-none focus:border-[var(--primary)] transition-all outline-none"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            </div>
          </div>

          {/* Products Cards Grid: displays items */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-24 bg-white border border-gray-200">
              <ImageIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h4 className="text-xs font-bold text-gray-800 uppercase tracking-widest">No items found matching criteria</h4>
              <p className="text-xs text-gray-400 mt-1">Please try modifying your keywords or select another collection.</p>
              <button 
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCollection('All');
                }} 
                className="mt-4 px-6 py-2 border border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white text-xs font-bold transition-all cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 min-[340px]:grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6" id="storefront-product-grid">
              {filteredProducts.map((p) => {
                const hasDiscount = p.salePrice && p.salePrice < p.price;
                const keywordsString = (p.seoKeywords || []).join(',');
                return (
                  <div 
                    key={p.id} 
                    className="product-card group flex flex-col bg-white border border-gray-200 rounded-none transition-all duration-300 hover:border-[var(--secondary)] relative"
                    data-seo-keywords={keywordsString}
                  >
                    {/* --- Amazon-Style Hidden SEO Engine --- */}
                    {p.seoKeywords && p.seoKeywords.length > 0 && (
                      <script type="application/ld+json">
                        {JSON.stringify({
                          "@context": "https://schema.org",
                          "@type": "Product",
                          "name": p.title,
                          "description": p.description || p.title,
                          "image": p.image,
                          "category": p.category,
                          "keywords": keywordsString,
                          "offers": {
                            "@type": "Offer",
                            "priceCurrency": "PKR",
                            "price": p.salePrice || p.price,
                            "availability": p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
                          }
                        })}
                      </script>
                    )}
                    {/* Sale Badge */}
                    {hasDiscount && (
                      <div className="absolute top-2 left-2 z-10 bg-red-700 text-white text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 shadow-xs flex items-center gap-1">
                        <Tag className="h-2.5 w-2.5" />
                        Sale
                      </div>
                    )}

                    {/* Stock Alert */}
                    {!p.inStock || p.stock === 0 ? (
                      <div className="absolute top-2 right-2 z-10 bg-[var(--primary)] text-white text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5">
                        Out of stock
                      </div>
                    ) : p.stock <= 5 ? (
                      <div className="absolute top-2 right-2 z-10 bg-amber-600 text-white text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5">
                        Only {p.stock} left
                      </div>
                    ) : (
                      <div className="absolute top-2 right-2 z-10 bg-gray-100 text-[var(--primary)] text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 border border-gray-200">
                        NEW
                      </div>
                    )}

                    {/* Image Area */}
                    <div className="aspect-[4/5] bg-gray-50 flex items-center justify-center relative overflow-hidden border-b border-gray-100">
                      <img 
                        src={p.image} 
                        alt={p.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80";
                        }}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 flex items-center justify-center">
                        <button 
                          onClick={() => openProductDetail(p)}
                          className="p-2 md:p-3 bg-white border border-gray-200 rounded-none shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer text-gray-800 hover:text-[var(--primary)] text-xs"
                          title="Quick View"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Meta area */}
                    <div className="p-3 md:p-4 flex-1 flex flex-col justify-between text-left">
                      <div className="space-y-1">
                        <h4 className="font-serif text-[11px] min-[360px]:text-xs md:text-sm line-clamp-2 min-h-[2.25rem] md:min-h-auto font-bold text-[var(--primary)] group-hover:text-[var(--secondary)] transition-colors">
                          {p.title}
                        </h4>
                        
                        {/* Prices block */}
                        <div className="flex items-center gap-1.5 md:gap-2">
                          {hasDiscount ? (
                            <div className="flex flex-wrap items-baseline gap-1 md:gap-1.5">
                              <span className="text-[9px] md:text-[10px] font-mono text-gray-400 line-through">Rs. {p.price.toLocaleString()}</span>
                              <span className="text-[11px] md:text-xs font-mono font-bold text-red-600">Rs. {p.salePrice?.toLocaleString()}</span>
                            </div>
                          ) : (
                            <span className="text-[11px] md:text-xs font-mono text-[var(--secondary)] font-bold">Rs. {p.price.toLocaleString()}</span>
                          )}
                        </div>
                      </div>

                      {/* Store Card CTA dual button set */}
                      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-1.5 md:gap-2 pt-2.5 mt-2.5 border-t border-gray-100">
                        <button
                          onClick={() => onAddToCart(p)}
                          disabled={!p.inStock || p.stock === 0}
                          className="w-full lg:flex-1 py-1.5 md:py-2 border border-gray-300 text-[var(--primary)] hover:border-[var(--primary)] font-bold text-[9px] md:text-[10px] tracking-widest uppercase rounded-none transition-colors flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer min-h-[34px] md:min-h-auto"
                        >
                          <ShoppingCart className="h-3 w-3" />
                          <span>Add</span>
                        </button>
                        <button
                          onClick={() => onQuickCheckout(p)}
                          disabled={!p.inStock || p.stock === 0}
                          className="w-full lg:flex-1 py-1.5 md:py-2 bg-[var(--primary)] border border-[var(--primary)] hover:bg-transparent hover:text-[var(--primary)] text-white font-bold text-[9px] md:text-[10px] tracking-widest uppercase rounded-none transition-all flex items-center justify-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer min-h-[34px] md:min-h-auto"
                        >
                          <Send className="h-3 w-3" />
                          <span>Order</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Quick View Dialog / Modal */}
      {selectedProductDetail && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSelectedProductDetail(null)} />
          <div className="relative bg-white max-w-2xl w-full rounded-2xl overflow-hidden shadow-2xl z-30 flex flex-col sm:flex-row border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            {/* Image side */}
            {(() => {
              const productImages = selectedProductDetail.images && selectedProductDetail.images.length > 0 
                ? selectedProductDetail.images 
                : [selectedProductDetail.image];
              const currentDisplayImage = productImages[activeImageIndex] || selectedProductDetail.image;
              
              return (
                <div className="w-full sm:w-1/2 bg-gray-50 flex flex-col justify-between p-4 relative">
                  <div className="aspect-square w-full flex items-center justify-center overflow-hidden rounded-xl bg-white border border-gray-100">
                    <img 
                      src={currentDisplayImage} 
                      alt={selectedProductDetail.title} 
                      className="h-full w-full object-cover" 
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80";
                      }}
                    />
                  </div>
                  
                  {productImages.length > 1 && (
                    <div className="flex gap-1.5 mt-3 overflow-x-auto py-1 scrollbar-none justify-center">
                      {productImages.map((src, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveImageIndex(idx)}
                          className={`h-11 w-11 rounded-md border-2 overflow-hidden flex-shrink-0 cursor-pointer transition-all ${
                            activeImageIndex === idx 
                              ? 'border-[var(--secondary)] scale-105 shadow-xs' 
                              : 'border-transparent hover:border-gray-200'
                          }`}
                        >
                          <img 
                            src={src} 
                            alt={`Thumbnail ${idx + 1}`} 
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1544816155-12df9643f363?w=100&auto=format&fit=crop&q=80";
                            }}
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <button 
                    onClick={() => setSelectedProductDetail(null)}
                    className="absolute top-6 left-6 p-1.5 rounded-full bg-black/60 text-white sm:hidden z-10"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              );
            })()}

            {/* Details side */}
            <div className="w-full sm:w-1/2 p-6 flex flex-col justify-between text-left">
              <div>
                <div className="flex justify-between items-start">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                    {selectedProductDetail.category}
                  </span>
                  <button 
                    onClick={() => setSelectedProductDetail(null)}
                    className="p-1 text-gray-400 hover:text-gray-600 hidden sm:block cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <h3 className="font-cinzel text-lg font-bold text-gray-900 mt-3">{selectedProductDetail.title}</h3>
                
                <div className="flex items-center gap-2 mt-2">
                  {selectedProductDetail.salePrice && selectedProductDetail.salePrice < selectedProductDetail.price ? (
                    <>
                      <span className="text-sm text-gray-400 line-through">Rs. {selectedProductDetail.price.toLocaleString()}</span>
                      <span className="text-lg font-black text-red-600">Rs. {selectedProductDetail.salePrice.toLocaleString()}</span>
                    </>
                  ) : (
                    <span className="text-lg font-black text-gray-900">Rs. {selectedProductDetail.price.toLocaleString()}</span>
                  )}
                </div>

                <p className="text-xs text-gray-500 mt-4 leading-relaxed">
                  Authentic relic sourced carefully by {theme.brandName}. Excellent spiritual companion or thoughtful gift set for loved ones.
                </p>

                <div className="mt-4 space-y-2">
                  <div className="text-xs font-semibold text-gray-600 flex items-center gap-2">
                    <div className={`h-2 w-2 rounded-full ${selectedProductDetail.inStock ? 'bg-green-500' : 'bg-red-500'}`} />
                    {selectedProductDetail.inStock ? 'In Stock & Ready for Worldwide Shipping' : 'Currently Unavailable'}
                  </div>
                  <div className="text-[10px] text-gray-400 font-medium">
                    Inventory Status: {selectedProductDetail.stock} units tracked
                  </div>
                  
                  {/* --- Amazon-Style Hidden SEO Engine --- */}
                  {selectedProductDetail.seoKeywords && selectedProductDetail.seoKeywords.length > 0 && (
                    <div className="hidden" data-seo-keywords={(selectedProductDetail.seoKeywords || []).join(',')}>
                      {selectedProductDetail.seoKeywords.join(', ')}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 mt-6 pt-4 border-t border-gray-100">
                <button
                  onClick={() => {
                    onAddToCart(selectedProductDetail);
                    setSelectedProductDetail(null);
                  }}
                  disabled={!selectedProductDetail.inStock || selectedProductDetail.stock === 0}
                  className="flex-1 py-3 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-[var(--secondary)] font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Add to Cart
                </button>
                <button
                  onClick={() => {
                    onQuickCheckout(selectedProductDetail);
                    setSelectedProductDetail(null);
                  }}
                  disabled={!selectedProductDetail.inStock || selectedProductDetail.stock === 0}
                  className="flex-1 py-3 bg-[var(--primary)] hover:opacity-95 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  Order Instantly
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
