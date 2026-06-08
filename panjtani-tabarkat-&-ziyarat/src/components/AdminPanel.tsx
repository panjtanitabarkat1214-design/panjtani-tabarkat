import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Package, FolderOpen, Palette, Megaphone, LogOut, Plus, Trash2, Edit2, Check, X, RefreshCw, FileText, CheckCircle, Truck, AlertCircle, Image, List, Sliders, Code, Eye, ArrowUpRight, Activity, Sparkles, ChevronRight, ShoppingBag
} from 'lucide-react';
import { Product, Order, ThemeConfig } from '../types';
import { getApiUrl } from '../api';

interface AdminPanelProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  theme: ThemeConfig;
  setTheme: (theme: ThemeConfig) => void;
  onResetDefaults: () => void;
  onLogout?: () => void;
  dbStatus?: {
    mongoUriConfigured: boolean;
    mongooseReadyState: number;
    status: string;
    environment: string;
  } | null;
  onRefreshDbStatus?: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  products,
  setProducts,
  orders,
  setOrders,
  theme,
  setTheme,
  onResetDefaults,
  onLogout,
  dbStatus,
  onRefreshDbStatus,
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'collections' | 'theme' | 'adsense' | 'render'>('dashboard');
  const [orderFulfillmentTab, setOrderFulfillmentTab] = useState<Order['status']>('Pending');
  
  // Dynamic Database wizard state
  const [mongoUriInput, setMongoUriInput] = useState('');
  const [isDbTesting, setIsDbTesting] = useState(false);
  const [dbSetupMessage, setDbSetupMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSaveDbConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mongoUriInput.trim()) {
      setDbSetupMessage({ 
        type: 'error', 
        text: 'Meherbani farmake database ki connection string (URI) likhein. Please enter a valid connection string.' 
      });
      return;
    }

    setIsDbTesting(true);
    setDbSetupMessage(null);

    try {
      const activeToken = localStorage.getItem('panjtani_admin_token');
      const response = await fetch(getApiUrl('/api/admin/save-db-connection'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeToken || ''}`
        },
        body: JSON.stringify({ mongoUri: mongoUriInput })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setDbSetupMessage({ 
          type: 'success', 
          text: '🎉 Mubarak Ho! MongoDB successfully connect ho gaya hai. Ab aapka data live cloud database mein save aur sync hai.' 
        });
        if (onRefreshDbStatus) {
          onRefreshDbStatus();
        }
      } else {
        const errorDetail = data.rawError || data.error || 'Connection fail ho gayi. Connection string check karein aur Network Access (IP whitelist) settings check karein.';
        setDbSetupMessage({ 
          type: 'error', 
          text: `❌ Fail: ${errorDetail}` 
        });
      }
    } catch (err: any) {
      setDbSetupMessage({ 
        type: 'error', 
        text: `❌ Request failed: ${err.message || err}` 
      });
    } finally {
      setIsDbTesting(false);
    }
  };

  // Document printing simulators (Shipping Label and Invoice/Packing Slip)
  const [activePrintOrder, setActivePrintOrder] = useState<Order | null>(null);
  const [printDocType, setPrintDocType] = useState<'label' | 'invoice' | null>(null);

  // TCS / Leopards Logistics Handover parameters
  const [activeHandoverOrder, setActiveHandoverOrder] = useState<Order | null>(null);
  const [handoverCourier, setHandoverCourier] = useState('TCS Express & COD');
  const [handoverTracking, setHandoverTracking] = useState('');
  const [handoverWeight, setHandoverWeight] = useState(0.5);
  const [handoverDimensions, setHandoverDimensions] = useState('15 x 10 x 5 cm');

  // Active Customer profile modal for detailed view / editing (styled like checkout)
  const [activeDetailsOrder, setActiveDetailsOrder] = useState<Order | null>(null);
  const [detailsName, setDetailsName] = useState('');
  const [detailsPhone, setDetailsPhone] = useState('');
  const [detailsAddress, setDetailsAddress] = useState('');

  const handleOpenDetails = (order: Order) => {
    setActiveDetailsOrder(order);
    setDetailsName(order.customerName);
    setDetailsPhone(order.customerPhone);
    setDetailsAddress(order.customerAddress);
  };

  const handleSaveDetailsOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDetailsOrder) return;

    try {
      const res = await fetch(getApiUrl(`/api/orders/${activeDetailsOrder.id}/status`), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: activeDetailsOrder.status,
          customerName: detailsName,
          customerPhone: detailsPhone,
          customerAddress: detailsAddress,
          courierName: activeDetailsOrder.courierName,
          trackingId: activeDetailsOrder.trackingId,
          packageWeight: activeDetailsOrder.packageWeight,
          packageDimensions: activeDetailsOrder.packageDimensions
        })
      });

      if (res.ok) {
        setOrders((prev) => prev.map((o) => {
          if (o.id === activeDetailsOrder.id) {
            return {
              ...o,
              customerName: detailsName,
              customerPhone: detailsPhone,
              customerAddress: detailsAddress
            };
          }
          return o;
        }));
        alert("Success: Customer profile has been updated!");
        setActiveDetailsOrder(null);
      } else {
        alert("Error: Failed to save changes.");
      }
    } catch (err) {
      console.error(err);
      alert("Error: Failed to communicate with server.");
    }
  };
  
  // Local editable draft state for the Merchant settings configurations
  const [localTheme, setLocalTheme] = useState<ThemeConfig>(theme);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Synchronize when the upstream prop theme updates (or resets)
  useEffect(() => {
    setLocalTheme(theme);
  }, [theme]);

  const updateLocalTheme = (nextTheme: ThemeConfig) => {
    setLocalTheme(nextTheme);
    setHasUnsavedChanges(true);
  };

  const handleSaveAllSettings = async () => {
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await setTheme(localTheme);
      setHasUnsavedChanges(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert("Failed to save settings to secure backend database. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };
  
  // Product state helpers
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  
  // New Product Form state
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPrice, setNewPrice] = useState(0);
  const [newSalePrice, setNewSalePrice] = useState(0);
  const [newImage, setNewImage] = useState('');
  const [newImagesText, setNewImagesText] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newStock, setNewStock] = useState(10);
  const [newStockToggle, setNewStockToggle] = useState(true);
  const [newSeoKeywords, setNewSeoKeywords] = useState('');

  // Edit Product Form state
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrice, setEditPrice] = useState(0);
  const [editSalePrice, setEditSalePrice] = useState(0);
  const [editImage, setEditImage] = useState('');
  const [editImagesText, setEditImagesText] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editStock, setEditStock] = useState(0);
  const [editSeoKeywords, setEditSeoKeywords] = useState('');

  // New Collection Form state
  const [newCollectionName, setNewCollectionName] = useState('');
  const [addCollectionToSidebar, setAddCollectionToSidebar] = useState(true);
  const [editingCollectionIdx, setEditingCollectionIdx] = useState<number | null>(null);
  const [editCollectionName, setEditCollectionName] = useState('');

  // AdSense active toggle
  const [adSenseToggle, setAdSenseToggle] = useState(true);

  // Render copy-to-clipboard tracking states
  const [copiedText, setCopiedText] = useState<'build' | 'start' | 'port' | 'mongo' | 'gemini' | null>(null);
  const handleCopyToClipboard = (text: string, marker: 'build' | 'start' | 'port' | 'mongo' | 'gemini') => {
    navigator.clipboard.writeText(text);
    setCopiedText(marker);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Synchronize CSS custom properties on the container root in real-time
  useEffect(() => {
    document.documentElement.style.setProperty('--primary', localTheme.primaryColor);
    document.documentElement.style.setProperty('--secondary', localTheme.secondaryColor);
    document.documentElement.style.setProperty('--button-bg', localTheme.buttonColor || localTheme.secondaryColor);
  }, [localTheme.primaryColor, localTheme.secondaryColor, localTheme.buttonColor]);

  const colorPresets = [
    { name: 'Emerald / Gold (Sacred)', primary: '#00411f', secondary: '#dfb76c', description: 'Sacred spirit' },
    { name: 'Royal Navy / Bronze (Noble)', primary: '#0a1d37', secondary: '#c9963b', description: 'Noble elegant depth' },
    { name: 'Rich Burgundy / Silver (Holy)', primary: '#4a0e17', secondary: '#a8b2c1', description: 'Warm holy devotion' },
    { name: 'Deep Coal / Amber (Modern)', primary: '#1a1a1a', secondary: '#f59e0b', description: 'Charcoal minimalist design' }
  ];

  const typographyOptions: { id: 'serif' | 'sans' | 'cinzel'; label: string; preview: string }[] = [
    { id: 'serif', label: 'Traditional Serif Style', preview: 'Inter & Georgia Classy Pairings' },
    { id: 'sans', label: 'Clean Modern Geometric', preview: 'Inter Pro Sans Typography' },
    { id: 'cinzel', label: 'Noble Royal Calligraphy', preview: 'Cinzel Decorative Headers Font' }
  ];

  const currentCollections = localTheme.collections && localTheme.collections.length > 0
    ? localTheme.collections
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

  const currentSliderItems = localTheme.sliderItems && localTheme.sliderItems.length > 0
    ? localTheme.sliderItems
    : [];

  // Set default category for product form once collections load
  useEffect(() => {
    if (currentCollections.length > 0 && !newCategory) {
      setNewCategory(currentCollections.filter(c => c !== 'All')[0] || currentCollections[0]);
    }
  }, [currentCollections]);

  // Handle local image file loading and converting to Base64
  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>, 
    type: 'newPrimary' | 'newAdditional' | 'editPrimary' | 'editAdditional' | 'logoUrl'
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 2 * 1024 * 1024) {
        alert(`File "${file.name}" is too large! Please choose an image smaller than 2MB.`);
        continue;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (type === 'newPrimary') {
          setNewImage(base64String);
        } else if (type === 'newAdditional') {
          setNewImagesText(prev => prev ? prev + '\n' + base64String : base64String);
        } else if (type === 'editPrimary') {
          setEditImage(base64String);
        } else if (type === 'editAdditional') {
          setEditImagesText(prev => prev ? prev + '\n' + base64String : base64String);
        } else if (type === 'logoUrl') {
          updateLocalTheme({ ...localTheme, logoUrl: base64String });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Create new product
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const extraImages = newImagesText.split('\n').map(s => s.trim()).filter(Boolean);
    const primaryImg = newImage.trim() || 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80';
    const combinedImages = [primaryImg, ...extraImages];

    const actualStock = newStockToggle ? Number(newStock) : 0;

    const newProduct: Product = {
      id: 'p-' + Date.now(),
      title: newTitle,
      description: newDescription.trim() || undefined,
      price: Number(newPrice),
      salePrice: newSalePrice > 0 ? Number(newSalePrice) : undefined,
      image: primaryImg,
      images: combinedImages,
      category: newCategory,
      stock: actualStock,
      inStock: actualStock > 0,
      seoKeywords: newSeoKeywords.split(',').map(s => s.trim()).filter(Boolean),
    };

    setProducts((prev) => [newProduct, ...prev]);
    setIsAddingProduct(false);
    
    // Clear product form
    setNewTitle('');
    setNewDescription('');
    setNewPrice(0);
    setNewSalePrice(0);
    setNewImage('');
    setNewImagesText('');
    setNewStock(10);
    setNewSeoKeywords('');
  };

  const handleStartEdit = (p: Product) => {
    setEditingProductId(p.id);
    setEditTitle(p.title);
    setEditDescription(p.description || '');
    setEditPrice(p.price);
    setEditSalePrice(p.salePrice || 0);
    setEditImage(p.image);
    setEditImagesText((p.images || []).join('\n'));
    setEditCategory(p.category);
    setEditStock(p.stock);
    setEditSeoKeywords((p.seoKeywords || []).join(', '));
  };

  const handleSaveEdit = (id: string) => {
    setProducts((prev) => prev.map((p) => {
      if (p.id === id) {
        const parsedImages = editImagesText.split('\n').map(s => s.trim()).filter(Boolean);
        const finalMainImage = editImage.trim() || parsedImages[0] || p.image;
        const finalImagesList = parsedImages.length > 0 ? parsedImages : [finalMainImage];
        
        return {
          ...p,
          title: editTitle,
          description: editDescription.trim() || undefined,
          price: Number(editPrice),
          salePrice: editSalePrice > 0 ? Number(editSalePrice) : undefined,
          image: finalMainImage,
          images: finalImagesList,
          category: editCategory,
          stock: Number(editStock),
          inStock: Number(editStock) > 0,
          seoKeywords: editSeoKeywords.split(',').map(s => s.trim()).filter(Boolean),
        };
      }
      return p;
    }));
    setEditingProductId(null);
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm('Are you certain you want to delete this spiritual relic listing?')) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  // Collection management logic
  const handleAddNewCollection = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newCollectionName.trim();
    if (!name) return;
    if (currentCollections.includes(name)) {
      alert("This collection category already exists!");
      return;
    }
    
    // Push into custom theme collections
    updateLocalTheme({
      ...localTheme,
      collections: [...currentCollections, name]
    });
    setNewCollectionName('');
    
    if (addCollectionToSidebar) {
      alert(`Collection "${name}" added. Please click the "Save Settings" button to persist changes to the database.`);
    }
  };

  const handleDeleteCollection = (nameToDelete: string) => {
    if (nameToDelete === 'All') {
      alert("The default category 'All' cannot be deleted.");
      return;
    }
    if (confirm(`Are you sure you want to delete the "${nameToDelete}" collection? Existing products will not be lost, but they may need to be re-assigned.`)) {
      const nextCollections = currentCollections.filter(c => c !== nameToDelete);
      updateLocalTheme({
        ...localTheme,
        collections: nextCollections
      });
    }
  };

  const handleStartRenameCollection = (idx: number, name: string) => {
    setEditingCollectionIdx(idx);
    setEditCollectionName(name);
  };

  const handleSaveRenameCollection = (oldName: string, idx: number) => {
    const trimmed = editCollectionName.trim();
    if (!trimmed) return;
    if (trimmed === oldName) {
      setEditingCollectionIdx(null);
      return;
    }

    const nextCollections = [...currentCollections];
    nextCollections[idx] = trimmed;

    // Migrate linked products categories to avoid breaking existing associations
    setProducts(prev => prev.map(p => {
      if (p.category === oldName) {
        return { ...p, category: trimmed };
      }
      return p;
    }));

    updateLocalTheme({
      ...localTheme,
      collections: nextCollections
    });
    setEditingCollectionIdx(null);
  };

  // Slider controls
  const handleUpdateSlideField = (slideId: string, field: 'image' | 'headline' | 'subHeadline' | 'ctaLink', val: string) => {
    const nextSlides = currentSliderItems.map(s => {
      if (s.id === slideId) {
        return { ...s, [field]: val };
      }
      return s;
    });
    updateLocalTheme({ ...localTheme, sliderItems: nextSlides });
  };

  const handleAddNewSlide = () => {
    const newSlideId = 'slide-' + Date.now();
    const nextSlides = [
      ...currentSliderItems,
      {
        id: newSlideId,
        image: 'https://images.unsplash.com/photo-1627856013091-fed6e4e30025?w=1600&auto=format&fit=crop&q=80',
        headline: 'Blessed New Relics Onward',
        subHeadline: 'Premium hand-selected articles delivered to your door',
        ctaLink: '#collection-top'
      }
    ];
    updateLocalTheme({ ...localTheme, sliderItems: nextSlides });
  };

  const handleDeleteSlide = (slideId: string) => {
    if (currentSliderItems.length <= 1) {
      alert("At least one slider slot is required for homepage rendering stability.");
      return;
    }
    const nextSlides = currentSliderItems.filter(s => s.id !== slideId);
    updateLocalTheme({ ...localTheme, sliderItems: nextSlides });
  };

  const handleUpdateOrderStatus = (
    orderId: string, 
    status: Order['status'], 
    extraData?: Partial<Pick<Order, 'courierName' | 'trackingId' | 'packageWeight' | 'packageDimensions'>>
  ) => {
    setOrders((prev) => prev.map((o) => {
      if (o.id === orderId) {
        return { ...o, status, ...extraData };
      }
      return o;
    }));
  };

  // Permanently wipe out finished, settled or canceled order documents to free Mongo storage space
  const handleDeleteOrder = async (orderId: string) => {
    // NOTE FOR DEVELOPERS: Change this block to adjust database memory cleanup safety prompts
    const confirmed = window.confirm("Are you sure you want to permanently delete this order record to free up MongoDB space?");
    if (!confirmed) return;

    try {
      const res = await fetch(getApiUrl(`/api/orders/${orderId}`), {
        method: "DELETE"
      });
      if (res.ok) {
        alert("Order record purged successfully from server database memory!");
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
      } else {
        alert("Failed to free up database storage.");
      }
    } catch (err) {
      console.error("Failed to delete order record from memory:", err);
      alert("Network error: Could not complete order record deletion.");
    }
  };

  // Log calculation properties
  const totalSalesVal = orders.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + o.total, 0);
  const totalOrdersCount = orders.length;

  return (
    <div id="seller-admin-panel" className="max-w-[1440px] mx-auto px-4 lg:px-10 py-6 text-left">
      
      {/* Top Welcome Title Grid */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-neutral-100 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-amber-500 text-white font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded shadow-sm">
              Live Console
            </span>
            <span className="text-gray-400 font-mono text-xs">2026 UTC Setup</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900 font-cinzel tracking-tight mt-1 flex items-center gap-2.5">
            Panjtani Seller Center
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Complete high-fidelity storefront and inventory administrative workspace. Built specifically for 100% intuitive UI operations.
          </p>
        </div>
        
        {/* Actions row */}
        <div className="flex items-center gap-3">
          <button
            onClick={onResetDefaults}
            className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer"
            title="Reset system database to initial values"
          >
            <RefreshCw className="h-3.5 w-3.5 animate-spin-reverse" />
            Reset Defaults
          </button>
          
          <button
            onClick={() => {
              if (onLogout) {
                onLogout();
              } else {
                localStorage.removeItem('panjtani_admin_token');
                window.location.reload();
              }
            }}
            className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout Settings
          </button>
        </div>
      </div>

      {/* MOBILE / TABLET NAV (Horizontal Scrolling Bar) - Only visible on screen < lg */}
      <div className="block lg:hidden mb-6 bg-neutral-950 text-neutral-300 border border-neutral-800 rounded-3xl p-3.5 shadow-xl overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-2 min-w-max">
          <div className="flex items-center gap-2 border-r border-neutral-800 pr-3.5 mr-1.5 shrink-0">
            <div className="h-7 w-7 bg-amber-500 text-neutral-950 font-black flex items-center justify-center rounded-lg text-xs shadow">
              P
            </div>
            <span className="font-extrabold text-[11px] text-white">Panjtani Admin</span>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
            }`}
          >
            📊 Dashboard
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('products')}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'products'
                ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
            }`}
          >
            🛍️ Products
            <span className="text-[10px] bg-neutral-900 px-1.5 py-0.5 rounded text-neutral-300 font-bold border border-neutral-800">
              {products.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('collections')}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'collections'
                ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
            }`}
          >
            📁 Collections
            <span className="text-[10px] bg-neutral-900 px-1.5 py-0.5 rounded text-neutral-300 font-bold border border-neutral-800">
              {currentCollections.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('theme')}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === 'theme'
                ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
            }`}
          >
            🎨 Theme
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('adsense')}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'adsense'
                ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
            }`}
          >
            📢 AdSense
            <span className={`h-1.5 w-1.5 rounded-full ${adSenseToggle ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('render')}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'render'
                ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
            }`}
          >
            🚀 Render Deploy
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (confirm("Are you sure you want to end your administration session?")) {
                if (onLogout) {
                  onLogout();
                } else {
                  localStorage.removeItem('panjtani_admin_token');
                  window.location.reload();
                }
              }
            }}
            className="px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-all cursor-pointer"
          >
            🔒 Exit
          </button>
        </div>
      </div>

      {/* Primary Workspace Frame */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* SIDEBAR NAVIGATION PANEL (Left align) - Hidden on mobile/tablet */}
        <div className="col-span-1 hidden lg:block">
          <div className="bg-neutral-950 text-neutral-300 border border-neutral-800 rounded-3xl p-5 shadow-xl space-y-6">
            
            {/* Merchant Identity header inside sidebar */}
            <div className="border-b border-neutral-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black flex items-center justify-center rounded-xl text-lg shadow">
                  P
                </div>
                <div className="text-left">
                  <h3 className="font-extrabold text-[13px] text-white font-cinzel">Panjtani Admin</h3>
                  <p className="text-[10px] text-neutral-500 mt-0.5">ahatishamkareem5@gmail.com</p>
                </div>
              </div>
            </div>

            {/* Sidebar navigation tabs list */}
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                    : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                📊 Dashboard Overview
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                  activeTab === 'products'
                    ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                    : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
                }`}
              >
                <Package className="h-4 w-4" />
                🛍️ Manage Products
                <span className="ml-auto text-[10px] bg-neutral-850 px-2 py-0.5 rounded-full text-neutral-300">
                  {products.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('collections')}
                className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                  activeTab === 'collections'
                    ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                    : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
                }`}
              >
                <FolderOpen className="h-4 w-4" />
                📁 Manage Collections
                <span className="ml-auto text-[10px] bg-neutral-850 px-2 py-0.5 rounded-full text-neutral-300">
                  {currentCollections.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('theme')}
                className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                  activeTab === 'theme'
                    ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                    : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
                }`}
              >
                <Palette className="h-4 w-4" />
                🎨 Theme Color Customizer
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('adsense')}
                className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                  activeTab === 'adsense'
                    ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                    : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
                }`}
              >
                <Megaphone className="h-4 w-4" />
                📢 Google AdSense Settings
                <span className={`h-1.5 w-1.5 rounded-full ml-auto ${adSenseToggle ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('render')}
                className={`w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-3 transition-all cursor-pointer ${
                  activeTab === 'render'
                    ? 'bg-amber-500 text-neutral-950 shadow-md font-black'
                    : 'text-neutral-400 hover:bg-neutral-900 hover:text-white'
                }`}
              >
                <Code className="h-4 w-4 text-blue-400" />
                🚀 Render App Deployment
                <span className="h-2 w-2 rounded-full bg-blue-500 ml-auto animate-pulse" />
              </button>

              <div className="border-t border-neutral-800 my-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Are you sure you want to end your administration session?")) {
                      if (onLogout) {
                        onLogout();
                      } else {
                        localStorage.removeItem('panjtani_admin_token');
                        window.location.reload();
                      }
                    }
                  }}
                  className="w-full px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-3 text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-all cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  🔒 Terminate Session
                </button>
              </div>
            </div>

            {/* Micro Quick info */}
            <div className="bg-neutral-900 p-4 rounded-2xl border border-neutral-800 text-[10px] space-y-2 text-neutral-400">
              <div className="flex justify-between">
                <span>Database Client:</span>
                <span className="text-white font-mono font-bold">Client LocalState</span>
              </div>
              <div className="flex justify-between">
                <span>Active CSS Node:</span>
                <span className="text-amber-400 font-mono">Var Root alteration</span>
              </div>
            </div>

          </div>
        </div>

        {/* WORKSPACE CONTENT AREA (Right components panel) */}
        <div className="col-span-1 lg:col-span-3 space-y-6">
          
          {/* Unsaved Changes Banner */}
          {hasUnsavedChanges && (activeTab === 'collections' || activeTab === 'theme' || activeTab === 'adsense') && (
            <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs animate-fade-in text-left">
              <div className="flex gap-3 items-start select-none">
                <div className="p-2.5 bg-amber-100 rounded-2xl text-amber-800 shrink-0">
                  <Sparkles className="h-5 w-5 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-stone-900 font-extrabold text-xs">You have unsaved changes!</h4>
                  <p className="text-[11px] text-stone-500 leading-normal mt-0.5">
                    Modifications to brand name, colors, hero sliders, collection categories, or Google AdSense codes are pending. You must save to persist them to the database.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2 w-full md:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setLocalTheme(theme);
                    setHasUnsavedChanges(false);
                  }}
                  className="px-3.5 py-2.5 bg-white border border-stone-200 text-stone-750 font-extrabold text-xs rounded-xl hover:bg-stone-50 transition cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={handleSaveAllSettings}
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs rounded-xl transition flex items-center gap-1.5 shadow-sm disabled:opacity-55 cursor-pointer"
                >
                  {isSaving ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5 animate-pulse" />}
                  Save Settings
                </button>
              </div>
            </div>
          )}

          {/* Success Notification */}
          {saveSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-3xl p-4 flex items-center gap-3 animate-fade-in text-left">
              <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-800 shrink-0">
                <Check className="h-4 w-4" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-900">Success! Configurations saved.</h4>
                <p className="text-[10px] text-emerald-700">The sacred store brand settings have been synchronized and persisted permanently onto the database.</p>
              </div>
            </div>
          )}
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">

              {/* MongoDB Connection Status and IP Whitelist Guide Banner */}
              {(!dbStatus || dbStatus.mongooseReadyState !== 1) ? (
                <div className="space-y-4 animate-in fade-in duration-300 text-left">
                  <div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-5 text-left shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-amber-800">
                        <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 animate-bounce" />
                        <span className="font-extrabold uppercase tracking-wider text-xs">MongoDB Connection & IP Whitelisting Alert</span>
                      </div>
                      <p className="text-xs text-amber-900 font-medium leading-relaxed max-w-2xl">
                        Your store database is currently running on <span className="font-bold">Offline Flat-File Local JSON storage</span>. Connect your MongoDB Atlas to sync all collections in real-time.
                      </p>
                      <div className="text-[11px] text-amber-800 space-y-1">
                        <p className="font-semibold text-slate-800">How to connect successfully (Asaan Tareeka):</p>
                        <ol className="list-decimal list-inside space-y-0.5 pl-1 text-slate-700">
                          <li>Log into your <a href="https://cloud.mongodb.com" target="_blank" rel="noreferrer" className="underline font-bold hover:text-amber-950">MongoDB Atlas Console</a></li>
                          <li>Go to <span className="font-bold">Security &gt; Network Access</span> on the left sidebar</li>
                          <li>Click <span className="font-bold">Add IP Address</span></li>
                          <li>Click <span className="font-bold">Allow Access from Anywhere</span> (adds <code className="bg-amber-100/80 px-1.5 py-0.5 rounded font-mono text-[10.5px]">0.0.0.0/0</code>)</li>
                          <li>Paste your connection string below and click <span className="font-bold">Connect &amp; Save Database</span>.</li>
                        </ol>
                      </div>
                    </div>
                    <div className="flex-shrink-0 bg-white border border-amber-200 rounded-2xl p-4 flex flex-col justify-center items-center text-center shadow-2xs md:w-52">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">State:</span>
                      <span className="px-2 py-0.5 text-[9px] bg-red-50 text-red-700 font-extrabold rounded-full uppercase tracking-wider mb-2">Offline Fallback</span>
                      <p className="text-[10.5px] text-slate-500 max-w-[170px] leading-relaxed font-semibold">Abhi data Local storage me save ho raha hai. Isay aap kabhi bhi MongoDB me swap kr saktay hain.</p>
                    </div>
                  </div>

                  {/* Non-Technical Super Easy MongoDB Connect Form */}
                  <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 text-left shadow-xs">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-2">
                      <Sliders className="h-4 w-4 text-emerald-600" />
                      Easy MongoDB Cloud Integration (Non-Tech Helper)
                    </h3>
                    <p className="text-[11px] text-slate-600 mb-4">
                      Apni connection string database console se copy karke niche paste karein. Hamara dynamic system automatic settings configure karkay test karay ga.
                    </p>

                    <form onSubmit={handleSaveDbConnection} className="space-y-4">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">
                          Paste Connection URI / String:
                        </label>
                        <input
                          type="text"
                          className="w-full bg-white border border-slate-300 rounded-2xl p-3 text-xs font-mono text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          placeholder="mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/myDatabase?retryWrites=true&w=majority"
                          value={mongoUriInput}
                          onChange={(e) => setMongoUriInput(e.target.value)}
                        />
                      </div>

                      {dbSetupMessage && (
                        <div className={`p-4 rounded-2xl border text-xs leading-relaxed ${
                          dbSetupMessage.type === 'success' 
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 font-semibold' 
                            : 'bg-red-50 border-red-200 text-red-800 font-semibold'
                        }`}>
                          {dbSetupMessage.text}
                        </div>
                      )}

                      <div className="flex items-center gap-3">
                        <button
                          type="submit"
                          disabled={isDbTesting}
                          className="bg-emerald-800 hover:bg-emerald-950 text-white font-extrabold text-[11px] uppercase tracking-wider py-2.5 px-6 rounded-2xl transition-all shadow-sm flex items-center gap-2 disabled:opacity-50"
                        >
                          {isDbTesting && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                          {isDbTesting ? 'Connecting & Testing ...' : 'Connect & Save Database'}
                        </button>
                        
                        {onRefreshDbStatus && (
                          <button
                            type="button"
                            onClick={() => {
                              onRefreshDbStatus();
                              alert("Database connection state refreshed!");
                            }}
                            className="bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-extrabold text-[11px] uppercase tracking-wider py-2.5 px-4 rounded-2xl transition-all"
                          >
                            Check Connection Again
                          </button>
                        )}
                      </div>
                    </form>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in duration-300 text-left">
                  <div className="bg-emerald-50 border-2 border-emerald-200 rounded-3xl p-4 text-left shadow-xs flex items-center gap-3 animate-in fade-in duration-300">
                    <span className="p-1.5 bg-emerald-100 rounded-full text-emerald-800">
                      <CheckCircle className="h-5 w-5 animate-pulse" />
                    </span>
                    <div>
                      <span className="font-extrabold uppercase tracking-wider text-[10px] text-emerald-800 block">Database Connected (Cloud Active)</span>
                      <p className="text-xs text-emerald-900 font-medium">🎉 Successfully connected to your MongoDB Atlas cloud cluster! All changes are live synced.</p>
                    </div>
                  </div>

                  {/* MongoDB Connected State: Option to Change Connection */}
                  <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 text-left shadow-xs">
                    <details className="group cursor-pointer">
                      <summary className="flex items-center justify-between text-xs font-black text-slate-800 uppercase tracking-wider">
                        <span>Change / Disconnect MongoDB Connection (Config Settings)</span>
                        <ChevronRight className="h-4 w-4 transform group-open:rotate-90 transition-transform" />
                      </summary>
                      <div className="mt-4 pt-4 border-t border-slate-200 space-y-4 cursor-default">
                        <p className="text-[11px] text-slate-600">
                          Agar aap connection string change karna chahtay hain ya connection delete karna chahtay hain, to nichay naya URL paste karein ya khali chor kar safe karein (Local storage par wapas aanay k liye).
                        </p>
                        <form onSubmit={handleSaveDbConnection} className="space-y-3">
                          <input
                            type="text"
                            className="w-full bg-white border border-slate-300 rounded-2xl p-3 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            placeholder="Enter new connection string or leave blank to disconnect"
                            value={mongoUriInput}
                            onChange={(e) => setMongoUriInput(e.target.value)}
                          />
                          {dbSetupMessage && (
                            <div className={`p-4 rounded-2xl border text-xs leading-relaxed ${
                              dbSetupMessage.type === 'success' 
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                                : 'bg-red-50 border-red-200 text-red-800'
                            }`}>
                              {dbSetupMessage.text}
                            </div>
                          )}
                          <div className="flex items-center gap-3">
                            <button
                              type="submit"
                              disabled={isDbTesting}
                              className="bg-emerald-800 hover:bg-emerald-950 text-white font-extrabold text-[11px] uppercase tracking-wider py-2 px-5 rounded-2xl transition-all"
                            >
                              {isDbTesting ? 'Updating connection...' : 'Update / Save Connection'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                if (confirm("Kya aap such me MongoDB band karke offline flat-file JSON mode pr jana chahtay hain?")) {
                                  setMongoUriInput('');
                                  setIsDbTesting(true);
                                  try {
                                    const activeToken = localStorage.getItem('panjtani_admin_token');
                                    const response = await fetch(getApiUrl('/api/admin/save-db-connection'), {
                                      method: 'POST',
                                      headers: {
                                        'Content-Type': 'application/json',
                                        'Authorization': `Bearer ${activeToken || ''}`
                                      },
                                      body: JSON.stringify({ mongoUri: '' })
                                    });
                                    if (response.ok) {
                                      alert("Mubarak Ho! App is operating on Local JSON storage offline fallback mode successfully.");
                                      if (onRefreshDbStatus) onRefreshDbStatus();
                                    }
                                  } catch (e) {
                                    console.error(e);
                                  } finally {
                                    setIsDbTesting(false);
                                  }
                                }
                              }}
                              className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-extrabold text-[11px] uppercase tracking-wider py-2 px-5 rounded-2xl transition-all"
                            >
                              Disconnect MongoDB & Go Offline
                            </button>
                          </div>
                        </form>
                      </div>
                    </details>
                  </div>
                </div>
              )}
              
              {/* Dynamic Header */}
              <div className="bg-gradient-to-r from-slate-900 via-neutral-900 to-slate-950 text-white rounded-3xl p-6 relative overflow-hidden shadow-md">
                <div className="absolute right-0 top-0 opacity-20 transform translate-x-12 -translate-y-12">
                  <Activity className="h-96 w-96 text-amber-500 stroke-[0.5]" />
                </div>
                <div className="relative z-10 max-w-xl text-left">
                  <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold px-3 py-1 rounded-full text-[10px] tracking-wider uppercase inline-flex items-center gap-1 mb-3">
                    <Sparkles className="h-3.5 w-3.5" /> High Precision Workspace
                  </span>
                  <h2 className="text-xl md:text-2xl font-black font-cinzel leading-snug">
                    Sufi & Islamic Tabarkat Executive Panel
                  </h2>
                  <p className="text-neutral-300 text-xs mt-1.5 leading-relaxed">
                    Instantly monitor system states, fulfillment statuses, customer pipelines, and live layout themes right inside a highly unified interface dashboard.
                  </p>
                </div>
              </div>

              {/* CORE STATS GRID (Dynamic based on data) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Stat 1: Total Sales */}
                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Total Sales</span>
                    <span className="p-1 px-2 text-[10px] bg-emerald-50 text-emerald-700 font-black rounded-full">
                      +PKR Live
                    </span>
                  </div>
                  <div className="mt-4 text-left">
                    <h2 className="text-xl font-extrabold text-slate-800">
                      Rs. {totalSalesVal.toLocaleString()}
                    </h2>
                    <p className="text-[10px] text-gray-400 mt-1">Based on Delivered status</p>
                  </div>
                </div>

                {/* Stat 2: Total Orders */}
                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Total Orders</span>
                    <span className="p-1 px-2 text-[10px] bg-blue-50 text-blue-700 font-black rounded-full">
                      All Statuses
                    </span>
                  </div>
                  <div className="mt-4 text-left">
                    <h2 className="text-xl font-extrabold text-slate-800">
                      {totalOrdersCount}
                    </h2>
                    <p className="text-[10px] text-gray-400 mt-1">
                      {orders.filter(o => o.status === 'Pending').length} Pending Shippable
                    </p>
                  </div>
                </div>

                {/* Stat 3: Active Collections */}
                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Active Collections</span>
                    <span className="p-1 px-2 text-[10px] bg-amber-50 text-amber-700 font-bold rounded-full">Explore</span>
                  </div>
                  <div className="mt-4 text-left">
                    <h2 className="text-xl font-extrabold text-slate-800">
                      {currentCollections.length}
                    </h2>
                    <p className="text-[10px] text-gray-400 mt-1">Synced to index catalogs</p>
                  </div>
                </div>

                {/* Stat 4: System Status */}
                <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm flex flex-col justify-between hover:shadow-md transition">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">System Status</span>
                    <div className="flex items-center gap-1 bg-emerald-50 text-emerald-800 text-[10px] font-bold p-1 px-2 rounded-full">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                      Active
                    </div>
                  </div>
                  <div className="mt-4 text-left">
                    <h2 className="text-md font-extrabold text-emerald-700 flex items-center gap-1.5">
                      Ready / Fresh DB
                    </h2>
                    <p className="text-[10px] text-gray-400 mt-1">HTML Variable Injection OK</p>
                  </div>
                </div>

              </div>

              {/* STUNNING VISUAL SVG CHART FOR REVENUE TRENDS */}
              <div className="bg-white border border-slate-100 p-6 rounded-3xl shadow-sm text-left">
                <div className="flex items-center justify-between border-b border-gray-50 pb-4 mb-4">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-[14px] flex items-center gap-1.5">
                      <Activity className="h-4 w-4 text-amber-500" /> Executive Revenue Flow Simulation
                    </h3>
                    <p className="text-[11px] text-gray-400">Visitor activity & shopping cart conversion trend graph</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                    <span className="inline-block h-2 w-2 rounded-full bg-amber-500" /> Simulated Visits
                    <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 ml-2" /> conversions
                  </div>
                </div>

                {/* HTML/CSS Inline-styled dynamic charts line */}
                <div className="relative h-44 w-full pt-2">
                  <svg className="h-full w-full" viewBox="0 0 600 150" fill="none" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                      </linearGradient>
                      <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    
                    {/* Grid lines */}
                    <line x1="0" y1="30" x2="600" y2="30" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="0" y1="75" x2="600" y2="75" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="0" y1="120" x2="600" y2="120" stroke="#f1f5f9" strokeWidth="1" />
                    
                    {/* Visits Trend Path */}
                    <path d="M 0,110 C 60,115 100,50 150,60 C 200,70 250,30 300,40 C 350,50 400,90 450,85 C 500,80 540,40 600,45" stroke="#f59e0b" strokeWidth="3" fill="none" />
                    <path d="M 0,110 C 60,115 100,50 150,60 C 200,70 250,30 300,40 C 350,50 400,90 450,85 C 500,80 540,40 600,45 L 600,150 L 0,150 Z" fill="url(#chartGradient)" />

                    {/* Conversions Trend Path */}
                    <path d="M 0,140 C 60,135 100,110 150,115 C 200,120 250,80 300,90 C 350,105 400,130 450,110 C 500,105 540,85 600,75" stroke="#10b981" strokeWidth="2" fill="none" />
                    <path d="M 0,140 C 60,135 100,110 150,115 C 200,120 250,80 300,90 C 350,105 400,130 450,110 C 500,105 540,85 600,75 L 600,150 L 0,150 Z" fill="url(#emeraldGradient)" />
                  </svg>
                  
                  {/* Micro timeline markers */}
                  <div className="flex justify-between text-[9px] font-mono text-gray-400 mt-2">
                    <span>Mon</span>
                    <span>Tue</span>
                    <span>Wed</span>
                    <span>Thu</span>
                    <span>Fri</span>
                    <span>Sat</span>
                    <span>Sun</span>
                  </div>
                </div>
              </div>

              {/* INTEGRATED RECENT ORDERS MATRIX - DARAZ SELLER CENTER COMPLIANT SYSTEM */}
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5">
                
                {/* Table Title Block */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-50 pb-4 gap-2">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-[14px] flex items-center gap-1.5 uppercase tracking-wider">
                      <FileText className="h-4.5 w-4.5 text-amber-500 animate-pulse" /> Daraz Shipping Fulfillment Pipeline
                    </h3>
                    <p className="text-[11px] text-gray-500 font-sans">
                      Verify & pack items, handover parcels to logistics, monitor cash-on-delivery tracking logs in real-time.
                    </p>
                  </div>
                  <span className="text-[10px] bg-neutral-900 text-white font-mono font-bold px-3 py-1 rounded">
                    Total Active Orders: {orders.length}
                  </span>
                </div>

                {/* Horizontal Tab bar: Pending, Ready to Ship, Shipped, Delivered, Canceled */}
                <div className="flex border-b border-gray-100 overflow-x-auto gap-2 pb-0.5 scrollbar-none">
                  {(['Pending', 'Ready to Ship', 'Shipped', 'Delivered', 'Canceled'] as const).map((tabName) => {
                    const countForTab = orders.filter((o) => o.status === tabName).length;
                    const isActive = orderFulfillmentTab === tabName;
                    
                    // Style attributes based on current state alignment
                    return (
                      <button
                        key={tabName}
                        onClick={() => setOrderFulfillmentTab(tabName)}
                        className={`py-3 px-4 font-extrabold text-[11px] uppercase tracking-widest border-b-2 whitespace-nowrap transition-all duration-200 cursor-pointer flex items-center gap-2 ${
                          isActive
                            ? 'border-amber-600 text-amber-600 bg-amber-50/20'
                            : 'border-transparent text-gray-500 hover:text-gray-950 hover:bg-gray-50/50'
                        }`}
                      >
                        <span>{tabName === 'Canceled' ? 'Canceled' : tabName}</span>
                        <span className={`text-[10px] font-mono font-black rounded px-1.5 py-0.5 ${
                          isActive 
                            ? 'bg-amber-100 text-amber-800' 
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {countForTab}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Filter and display the list of orders for the selected tab */}
                {(() => {
                  const filteredOrders = orders.filter(o => o.status === orderFulfillmentTab);

                  if (filteredOrders.length === 0) {
                    return (
                      <div className="text-center py-16 bg-neutral-50/60 rounded-2xl border border-dashed border-neutral-200">
                        <FileText className="h-12 w-12 text-neutral-300 mx-auto mb-3" />
                        <p className="text-xs font-bold text-neutral-500 uppercase tracking-wider">No Orders Found</p>
                        <p className="text-[10px] text-neutral-400 mt-1">
                          No client orders are currently logged under the <span className="font-bold">"{orderFulfillmentTab}"</span> status column.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-4">
                      {/* DESKTOP/TABLET TABLE VIEW (Visible on tablet & desktop screens md and up) */}
                      <div className="hidden md:block overflow-x-auto border border-neutral-100 rounded-xl">
                        {/* 
                          HINT FOR DEVELOPERS (VS CODE PRESET):
                          - To change the vertical row cell padding: adjust the "py-4" and "px-4" classes in the <td> tags.
                          - To resize product thumbnails: tweak the width and height classes on the wrapper container (currently "h-11 w-11").
                        */}
                        <table className="w-full text-left border-collapse font-sans min-w-[750px]">
                          <thead>
                            <tr className="bg-neutral-50 border-b border-neutral-100 text-[10px] font-extrabold uppercase tracking-widest text-neutral-400">
                              <th className="py-3 px-4 w-12 text-center">
                                <input type="checkbox" defaultChecked className="rounded border-gray-300 text-amber-600 focus:ring-amber-500" />
                              </th>
                              <th className="py-3 px-4 font-bold">Order ID</th>
                              <th className="py-3 px-4 font-bold">Customer Contacts</th>
                              <th className="py-3 px-4 font-bold">Purchased Items</th>
                              <th className="py-3 px-4 font-bold text-right">Total Net</th>
                              <th className="py-3 px-4 font-bold text-center">Payment LOG</th>
                              <th className="py-3 px-4 font-bold text-center">Action Pipeline</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-100 text-xs">
                            {filteredOrders.map((o) => (
                              <tr key={o.id} className="hover:bg-neutral-50/50 transition duration-150">
                                {/* CHECKBOX SELECTION COLUMN */}
                                <td className="py-4 px-4 text-center">
                                  <input type="checkbox" defaultChecked className="rounded border-gray-300 text-amber-600 focus:ring-amber-500" />
                                </td>

                                {/* ORDER IDENTIFIER & DATE */}
                                <td className="py-4 px-4">
                                  <div className="space-y-1">
                                    <div className="font-mono font-bold text-amber-800 bg-amber-50 border border-amber-200/60 px-2 py-0.5 text-[10px] rounded inline-block">
                                      #PT-{o.id.replace('ORD-', '')}
                                    </div>
                                    <div className="text-[10px] text-gray-400 font-mono">
                                      {new Date(o.createdAt).toLocaleDateString()}
                                      <span className="block text-[8px] truncate">{new Date(o.createdAt).toLocaleTimeString()}</span>
                                    </div>
                                  </div>
                                </td>

                                {/* USER CUSTOMER METADATA */}
                                <td className="py-4 px-4">
                                  <div className="space-y-0.5">
                                    <p onClick={() => handleOpenDetails(o)} className="font-bold text-slate-800 text-[11px] hover:text-amber-600 transition-colors cursor-pointer" title="Click to view/edit customer details">{o.customerName}</p>
                                    <div className="flex items-center gap-1.5 text-[10px] text-gray-600 font-mono font-medium">
                                      <span className="inline-block w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                                      <span>{o.customerPhone}</span>
                                    </div>
                                    <p className="text-[9px] text-gray-400 max-w-[155px] truncate" title={o.customerAddress}>
                                      📍 {o.customerAddress}
                                    </p>
                                  </div>
                                </td>

                                {/* PRODUCT VISUAL THUMBNAIL DETAILS */}
                                <td className="py-4 px-4">
                                  <div className="space-y-2 max-w-[220px]">
                                    {o.items.map((item, idx) => {
                                      // Lookup the image and collection category in storefront products list
                                      const matchingStoreProd = products.find(p => p.id === item.productId);
                                      const thumbnailImage = matchingStoreProd ? matchingStoreProd.image : "https://images.unsplash.com/photo-1544816155-12df9643f363?w=100&auto=format&fit=crop&q=80";
                                      const categoryLabel = matchingStoreProd ? matchingStoreProd.category : "Sacred Relics";

                                      return (
                                        <div key={idx} className="flex items-center gap-2">
                                          {/* DEVELOPER TIP: Adjust 'h-11 w-11' to change thumbnail size */}
                                          <div className="h-11 w-11 bg-neutral-100 rounded border border-neutral-200 shrink-0 overflow-hidden shadow-sm">
                                            <img 
                                              src={thumbnailImage} 
                                              alt={item.productTitle} 
                                              className="h-full w-full object-cover select-none" 
                                              referrerPolicy="no-referrer"
                                            />
                                          </div>
                                          <div className="truncate text-left leading-normal">
                                            <p className="font-bold text-slate-800 text-[10px] truncate max-w-[150px]" title={item.productTitle}>
                                              {item.productTitle}
                                            </p>
                                            <div className="flex items-center gap-1.5">
                                              <span className="text-[9px] text-amber-700 bg-amber-50 border border-amber-100 font-medium px-1 rounded">
                                                {categoryLabel}
                                              </span>
                                              <span className="text-[9px] text-gray-400 font-mono font-bold">Qty: {item.quantity}</span>
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </td>

                                {/* TOTAL INVOICE PRICE */}
                                <td className="py-4 px-4 text-right">
                                  <div className="space-y-0.5 text-right">
                                    <span className="font-mono font-bold text-slate-900 text-xs block">
                                      Rs. {o.total.toLocaleString()}
                                    </span>
                                    <span className="text-[8px] text-slate-400 block font-sans">
                                      ({o.items.reduce((sum, item) => sum + item.quantity, 0)} Items)
                                    </span>
                                  </div>
                                </td>

                                {/* ACCOUNTING MARKER & PRINT SHORTCUTS */}
                                <td className="py-4 px-4 text-center">
                                  <div className="flex flex-col items-center gap-1.5">
                                    <span className="text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200/60 rounded px-2 py-0.5 uppercase tracking-wider font-mono">
                                      COD
                                    </span>
                                    
                                    {/* Quick slip printing generators */}
                                    {o.status !== 'Canceled' && (
                                      <div className="flex items-center gap-1 mt-0.5">
                                        <button
                                          onClick={() => {
                                            setActivePrintOrder(o);
                                            setPrintDocType('invoice');
                                          }}
                                          className="p-1 px-1.5 text-[9px] font-bold text-gray-500 hover:text-amber-800 hover:bg-amber-50 rounded border border-gray-200 flex items-center gap-0.5 transition cursor-pointer"
                                          title="Print Invoiced Packing Slip"
                                        >
                                          <FileText className="h-2.5 w-2.5" />
                                          <span>Slip</span>
                                        </button>
                                        <button
                                          onClick={() => {
                                            setActivePrintOrder(o);
                                            setPrintDocType('label');
                                          }}
                                          className="p-1 px-1.5 text-[9px] font-bold text-gray-500 hover:text-emerald-800 hover:bg-emerald-50 rounded border border-gray-200 flex items-center gap-0.5 transition cursor-pointer"
                                          title="Print Logistics Shipping Label"
                                        >
                                          <Image className="h-2.5 w-2.5" />
                                          <span>Label</span>
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </td>

                                {/* ACTIONS PIPELINE PIPELINE TRIGGERS */}
                                <td className="py-4 px-4 text-center">
                                  <div className="flex flex-col gap-1 items-center justify-center">
                                    
                                    {o.status === 'Pending' && (
                                      <>
                                        <button
                                          onClick={() => {
                                            handleUpdateOrderStatus(o.id, 'Ready to Ship', {
                                              packageWeight: 0.5,
                                              packageDimensions: '15 x 10 x 5 cm'
                                            });
                                            alert(`Success: Order #PT-${o.id.replace('ORD-', '')} verified! Sub-items packed and moved to the "Ready to Ship" queue.`);
                                          }}
                                          className="w-full max-w-[155px] py-1.5 px-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-[9px] uppercase tracking-wider transition duration-150 cursor-pointer shadow-sm rounded flex items-center justify-center gap-1"
                                        >
                                          <Check className="h-3 w-3" /> Verify & Pack
                                        </button>
                                        <button
                                          onClick={() => {
                                            if (confirm(`Cancel Order #PT-${o.id.replace('ORD-', '')}?`)) {
                                              handleUpdateOrderStatus(o.id, 'Canceled');
                                            }
                                          }}
                                          className="w-full max-w-[155px] py-1 text-gray-400 hover:bg-gray-100 hover:text-red-500 font-bold text-[8px] uppercase tracking-wider transition duration-150 cursor-pointer border border-neutral-150 rounded"
                                        >
                                          Reject Order
                                        </button>
                                      </>
                                    )}

                                    {o.status === 'Ready to Ship' && (
                                      <>
                                        <button
                                          onClick={() => {
                                            // Auto-generate tracker signature
                                            const randomId = Math.floor(10000000 + Math.random() * 90000000);
                                            setHandoverTracking(`TCS-${randomId}-PK`);
                                            setActiveHandoverOrder(o);
                                          }}
                                          className="w-full max-w-[155px] py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[9px] uppercase tracking-wider transition-all duration-150 cursor-pointer shadow-sm rounded flex items-center justify-center gap-1"
                                        >
                                          <Truck className="h-3 w-3" /> Handover Courier
                                        </button>
                                        <button
                                          onClick={() => {
                                            if (confirm(`Cancel Order #PT-${o.id.replace('ORD-', '')}?`)) {
                                              handleUpdateOrderStatus(o.id, 'Canceled');
                                            }
                                          }}
                                          className="w-full max-w-[155px] py-1 text-gray-400 hover:bg-gray-100 hover:text-red-500 font-bold text-[8px] uppercase tracking-wider transition duration-150 cursor-pointer border border-neutral-150 rounded"
                                        >
                                          Cancel Order
                                        </button>
                                      </>
                                    )}

                                    {o.status === 'Shipped' && (
                                      <div className="space-y-1.5">
                                        <div className="text-center">
                                          <span className="text-[9px] font-bold text-slate-500 block uppercase font-mono">{o.courierName || 'TCS COD Express'}</span>
                                          <span className="text-[8.5px] font-mono text-emerald-700 hover:underline cursor-copy block animate-pulse" title="Courier Tracking ID">
                                            {o.trackingId || 'TCS-89281512'}
                                          </span>
                                        </div>
                                        <button
                                          onClick={() => {
                                            handleUpdateOrderStatus(o.id, 'Delivered');
                                            alert(`Success: Delivery settled for Order #PT-${o.id.replace('ORD-', '')}. COD cash received!`);
                                          }}
                                          className="w-full max-w-[155px] py-1 px-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[9px] uppercase tracking-wider transition duration-150 cursor-pointer shadow-sm rounded"
                                        >
                                          Mark as Delivered
                                        </button>
                                      </div>
                                    )}

                                    {o.status === 'Delivered' && (
                                      <div className="flex flex-col gap-1 items-center justify-center">
                                        <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold">
                                          <CheckCircle className="h-3 w-3 text-emerald-500" /> Settled COD
                                        </span>
                                        {o.courierName && (
                                          <span className="text-[8px] text-gray-400 font-mono block">
                                            via {o.courierName}
                                          </span>
                                        )}
                                        <button
                                          onClick={() => handleDeleteOrder(o.id)}
                                          className="py-0.5 px-1.5 text-[8px] font-bold uppercase text-red-500 hover:text-white hover:bg-red-500 border border-red-100 rounded transition duration-150 cursor-pointer bg-white mt-1"
                                          title="Purge order document to clear Atlas limits"
                                        >
                                          Wipe Record
                                        </button>
                                      </div>
                                    )}

                                    {o.status === 'Canceled' && (
                                      <div className="flex flex-col gap-1 items-center justify-center">
                                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                                          Void / Canceled
                                        </span>
                                        <button
                                          onClick={() => handleDeleteOrder(o.id)}
                                          className="py-0.5 px-1.5 text-[8px] font-bold uppercase text-red-500 hover:text-white hover:bg-red-500 border border-red-100 rounded transition duration-150 cursor-pointer bg-white mt-1"
                                        >
                                          Wipe Record
                                        </button>
                                      </div>
                                    )}
                                    
                                  </div>
                                </td>

                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* MOBILE SENSITIVE ORDER CARDS LIST (Visible on screen < 768px ONLY) */}
                      <div className="block md:hidden space-y-4">
                        {filteredOrders.map((o) => (
                          <div key={o.id} className="p-4 bg-neutral-50/50 border border-neutral-100 rounded-2xl flex flex-col gap-4">
                            {/* Card Header: Order ID & Amount */}
                            <div className="flex justify-between items-center pb-2 border-b border-neutral-200/50">
                              <div className="font-mono font-bold text-amber-800 bg-amber-50 border border-amber-200/60 px-2 py-0.5 text-[10px] rounded inline-block">
                                #PT-{o.id.replace('ORD-', '')}
                              </div>
                              <div className="text-right">
                                <span className="font-mono font-bold text-slate-900 text-xs">
                                  Rs. {o.total.toLocaleString()}
                                </span>
                                <span className="block text-[8px] text-amber-700 font-bold uppercase tracking-wider font-sans">COD</span>
                              </div>
                            </div>

                            {/* Customer info stack */}
                            <div className="space-y-1 bg-white p-3 rounded-xl border border-neutral-100 shadow-sm leading-relaxed">
                              <div className="flex items-center justify-between">
                                <p onClick={() => handleOpenDetails(o)} className="font-bold text-slate-800 text-xs hover:text-amber-600 transition-colors cursor-pointer" title="Click to view/edit customer details">{o.customerName}</p>
                                <span className="text-[10px] text-gray-400 font-mono">{new Date(o.createdAt).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px] text-gray-600 font-mono font-medium">
                                <span className="inline-block w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                                <span>{o.customerPhone}</span>
                              </div>
                              <p className="text-[10px] text-gray-400 mt-1">
                                📍 {o.customerAddress}
                              </p>
                            </div>

                            {/* Products Details List */}
                            <div className="space-y-2">
                              {o.items.map((item, idx) => {
                                const matchingStoreProd = products.find(p => p.id === item.productId);
                                const thumbnailImage = matchingStoreProd ? matchingStoreProd.image : "https://images.unsplash.com/photo-1544816155-12df9643f363?w=100&auto=format&fit=crop&q=80";
                                const categoryLabel = matchingStoreProd ? matchingStoreProd.category : "Sacred Relics";

                                return (
                                  <div key={idx} className="flex gap-3 bg-white p-2.5 rounded-xl border border-neutral-150/70 items-center">
                                    <div className="h-12 w-12 bg-neutral-100 rounded border border-neutral-200 shrink-0 overflow-hidden shadow-sm">
                                      <img 
                                        src={thumbnailImage} 
                                        alt={item.productTitle} 
                                        className="h-full w-full object-cover" 
                                        referrerPolicy="no-referrer"
                                      />
                                    </div>
                                    <div className="flex-1 text-left min-w-0">
                                      <p className="font-bold text-slate-800 text-[10.5px] truncate" title={item.productTitle}>
                                        {item.productTitle}
                                      </p>
                                      <div className="flex items-center gap-1.5 mt-0.5">
                                        <span className="text-[8.5px] text-amber-700 bg-amber-50 border border-amber-100 px-1 rounded font-semibold">
                                          {categoryLabel}
                                        </span>
                                        <span className="text-[9px] text-gray-400 font-mono font-bold">Qty: {item.quantity}</span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                                           {/* Actions block footer */}
                            <div className="pt-2 border-t border-neutral-200/50 flex flex-col gap-2">
                              {/* Quick documents trigger */}
                              {o.status !== 'Canceled' && (
                                <div className="flex gap-2 justify-center py-1">
                                  <button
                                    onClick={() => {
                                      setActivePrintOrder(o);
                                      setPrintDocType('invoice');
                                    }}
                                    className="flex-1 py-1.5 px-2 text-[9.5px] font-bold text-gray-700 bg-white hover:bg-amber-50 rounded border border-gray-200 flex items-center justify-center gap-1.5 transition cursor-pointer min-h-[32px]"
                                  >
                                    <FileText className="h-3 w-3 text-slate-500" />
                                    <span>Print Invoice Slip</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      setActivePrintOrder(o);
                                      setPrintDocType('label');
                                    }}
                                    className="flex-1 py-1.5 px-2 text-[9.5px] font-bold text-gray-700 bg-white hover:bg-emerald-50 rounded border border-gray-200 flex items-center justify-center gap-1.5 transition cursor-pointer min-h-[32px]"
                                  >
                                    <Image className="h-3 w-3 text-slate-500" />
                                    <span>Shipping Label</span>
                                  </button>
                                </div>
                              )}

                              <div className="flex gap-2 w-full">
                                {o.status === 'Pending' && (
                                  <>
                                    <button
                                      onClick={() => {
                                        handleUpdateOrderStatus(o.id, 'Ready to Ship', {
                                          packageWeight: 0.5,
                                          packageDimensions: '15 x 10 x 5 cm'
                                        });
                                        alert(`Success: Order #PT-${o.id.replace('ORD-', '')} verified! Packed and moved to Ready to Ship.`);
                                      }}
                                      className="flex-1 py-1.5 px-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-extrabold text-[10px] uppercase tracking-wider rounded min-h-[38px] cursor-pointer"
                                    >
                                      Verify & Pack
                                    </button>
                                    <button
                                      onClick={() => {
                                        if (confirm(`Cancel Order #PT-${o.id.replace('ORD-', '')}?`)) {
                                          handleUpdateOrderStatus(o.id, 'Canceled');
                                        }
                                      }}
                                      className="px-3 py-1.5 text-gray-400 font-bold text-[10px] uppercase border border-neutral-200 rounded min-h-[38px] cursor-pointer"
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}

                                {o.status === 'Ready to Ship' && (
                                  <>
                                    <button
                                      onClick={() => {
                                        const randomId = Math.floor(10000000 + Math.random() * 90000000);
                                        setHandoverTracking(`TCS-${randomId}-PK`);
                                        setActiveHandoverOrder(o);
                                      }}
                                      className="flex-1 py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] uppercase tracking-wider rounded min-h-[38px] flex items-center justify-center gap-1 cursor-pointer"
                                    >
                                      <Truck className="h-3.5 w-3.5" /> Handover Courier
                                    </button>
                                    <button
                                      onClick={() => {
                                        if (confirm(`Cancel Order #PT-${o.id.replace('ORD-', '')}?`)) {
                                          handleUpdateOrderStatus(o.id, 'Canceled');
                                        }
                                      }}
                                      className="px-3 py-1.5 text-gray-455 font-bold text-[10px] uppercase border border-neutral-200 rounded min-h-[38px] cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                )}

                                {o.status === 'Shipped' && (
                                  <div className="w-full space-y-2">
                                    <div className="text-center bg-gray-50 border border-gray-150 p-2 rounded-xl text-[10.5px]">
                                      <p className="text-[10px] font-bold text-slate-500 uppercase">{o.courierName || 'TCS COD Express'}</p>
                                      <p className="font-mono text-emerald-800 font-semibold select-all mt-0.5" title="Copy tracking code">
                                        Tracker: {o.trackingId || 'TCS-89281512'}
                                      </p>
                                    </div>
                                    <button
                                      onClick={() => {
                                        handleUpdateOrderStatus(o.id, 'Delivered');
                                        alert(`Success: Delivery settled for Order #PT-${o.id.replace('ORD-', '')}. COD completed!`);
                                      }}
                                      className="w-full py-2 bg-blue-600 text-white font-extrabold text-[10px] uppercase tracking-wider rounded min-h-[38px] cursor-pointer"
                                    >
                                      Mark as Delivered
                                    </button>
                                  </div>
                                )}

                                {o.status === 'Delivered' && (
                                  <div className="flex items-center justify-between w-full">
                                    <div className="text-left font-mono text-[10px] text-gray-400">
                                      <span className="flex items-center gap-1 text-emerald-600 font-bold">
                                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500 font-semibold" /> Complete
                                      </span>
                                      {o.courierName && <p className="text-[8px] italic mt-0.5">via {o.courierName}</p>}
                                    </div>
                                    <button
                                      onClick={() => handleDeleteOrder(o.id)}
                                      className="py-1.5 px-3.5 text-[9px] font-bold uppercase text-red-650 border border-red-200 hover:bg-red-500 hover:text-white rounded transition cursor-pointer"
                                    >
                                      Wipe Record
                                    </button>
                                  </div>
                                )}

                                {o.status === 'Canceled' && (
                                  <div className="flex items-center justify-between w-full">
                                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                                      Void / Rejected
                                    </span>
                                    <button
                                      onClick={() => handleDeleteOrder(o.id)}
                                      className="py-1.5 px-3.5 text-[9px] font-bold uppercase text-red-650 border border-red-200 hover:bg-red-500 hover:text-white rounded transition cursor-pointer"
                                    >
                                      Wipe Record
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

              </div>

            </div>
          )}

          {/* TAB 2: MANAGE PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Holy Store Relics Inventory</h3>
                  <p className="text-xs text-gray-400">Configure specifications, change original vs. sale promotions, upload files, and assign categories.</p>
                </div>
                {!isAddingProduct && (
                  <button
                    onClick={() => setIsAddingProduct(true)}
                    className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs rounded-xl flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <Plus className="h-4.5 w-4.5" /> Add New Item
                  </button>
                )}
              </div>

              {/* PRODUCT MANAGER FORM (Fully Functional) */}
              {isAddingProduct && (
                <form onSubmit={handleAddProduct} className="bg-slate-50/70 py-6 px-6 border border-slate-100 rounded-3xl space-y-4 text-left max-w-4xl shadow-xs">
                  <div className="flex justify-between items-center border-b border-gray-200 pb-3">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Plus className="h-4.5 w-4.5 text-amber-500" /> New Sacred Product Parameters
                    </h4>
                    <button 
                      type="button" 
                      onClick={() => setIsAddingProduct(false)}
                      className="text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Product Title</label>
                      <input
                        type="text"
                        placeholder="e.g. Rare Imam Jafar-as-Sadiq (a.s) Special Aqeeq Silver Ring"
                        required
                        className="w-full text-xs p-3 bg-white border border-gray-200 rounded-xl outline-none"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Description (Detailed Spiritual Relic Info)</label>
                      <textarea
                        rows={3}
                        placeholder="Detail the spiritual history, stone purity, silversmith design description, sizing specs, origins..."
                        className="w-full text-xs p-3 bg-white border border-gray-200 rounded-xl outline-none resize-none font-sans"
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Original Price (PKR)</label>
                      <input
                        type="number"
                        placeholder="5200"
                        required
                        className="w-full text-xs p-3 bg-white border border-gray-200 rounded-xl outline-none"
                        value={newPrice || ''}
                        onChange={(e) => setNewPrice(Number(e.target.value))}
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Sale Promotional Price (PKR) - Optional</label>
                      <input
                        type="number"
                        placeholder="Discounted sale price (Leave 0 if none)"
                        className="w-full text-xs p-3 bg-white border border-gray-200 rounded-xl outline-none"
                        value={newSalePrice || ''}
                        onChange={(e) => setNewSalePrice(Number(e.target.value))}
                      />
                    </div>

                    {/* Stock level toggle & setting */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-[11px] font-bold text-gray-600">Stock Availability Status</label>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-gray-400 font-semibold">{newStockToggle ? 'Available' : 'Sold Out'}</span>
                          <input 
                            type="checkbox" 
                            className="cursor-pointer"
                            checked={newStockToggle}
                            onChange={(e) => setNewStockToggle(e.target.checked)}
                          />
                        </div>
                      </div>
                      <input
                        type="number"
                        placeholder="Stock Quantity"
                        disabled={!newStockToggle}
                        className="w-full text-xs p-3 bg-white border border-gray-200 rounded-xl outline-none disabled:bg-gray-100 disabled:text-gray-400"
                        value={newStock}
                        onChange={(e) => setNewStock(Number(e.target.value))}
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Associated Collection Directory</label>
                      <select
                        className="w-full text-xs p-3 bg-white border border-gray-200 rounded-xl outline-none"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                      >
                        {currentCollections.filter(c => c !== 'All').map((cat, idx) => (
                          <option key={idx} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    {/* Primary Photo Drag & Drop / File base64 Upload Area */}
                    <div className="p-4 bg-white rounded-2xl border border-gray-200 hover:border-amber-400 transition-all">
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Primary Display Image</label>
                      
                      <div className="space-y-2 mt-2">
                        <input
                          type="text"
                          placeholder="Or paste direct HTTP Web Image Address URL link"
                          className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-lg outline-none"
                          value={newImage}
                          onChange={(e) => setNewImage(e.target.value)}
                        />
                        
                        {/* Base64 upload zone */}
                        <div className="border-2 border-dashed border-gray-200 rounded-xl px-4 py-3 text-center bg-slate-50 relative hover:bg-slate-100 transition">
                          <span className="text-amber-500 font-bold block text-sm">📁 Local Files Explorer</span>
                          <span className="text-[10px] text-gray-400 block mt-1">Convert image automatically to secure storage string (Base64)</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="absolute inset-0 opacity-0 cursor-pointer w-full"
                            onChange={(e) => handleImageUpload(e, 'newPrimary')}
                          />
                        </div>
                        {newImage && (
                          <div className="flex items-center gap-1.5 text-[9px] text-emerald-600 font-black">
                            <span>✓ Loaded Asset:</span>
                            <span className="line-clamp-1 max-w-[200px] font-mono">{newImage.slice(0, 40)}...</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Additional Multi-Image slider Upload Area */}
                    <div className="p-4 bg-white rounded-2xl border border-gray-200 hover:border-amber-400 transition-all">
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">Additional Slider Album Carousel</label>
                      
                      <div className="space-y-2 mt-2">
                        <textarea
                          placeholder="Paste additional image URLs (one per line) or use files explorer below"
                          rows={2}
                          className="w-full text-xs p-2.5 bg-gray-50 border border-gray-200 rounded-lg outline-none resize-none font-mono text-[10px]"
                          value={newImagesText}
                          onChange={(e) => setNewImagesText(e.target.value)}
                        />
                        
                        {/* Base64 uploads */}
                        <div className="border-2 border-dashed border-gray-200 rounded-xl px-4 py-3 text-center bg-slate-50 relative hover:bg-slate-100 transition">
                          <span className="text-emerald-500 font-bold block text-sm">➕ Multi-Image Selective Upload</span>
                          <span className="text-[10px] text-gray-400 block mt-1">Select and append unlimited slide previews</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="absolute inset-0 opacity-0 cursor-pointer w-full"
                            onChange={(e) => handleImageUpload(e, 'newAdditional')}
                          />
                        </div>
                      </div>
                    </div>

                    {/* --- Amazon-Style Hidden SEO Engine --- */}
                    <div className="md:col-span-2 p-4 bg-amber-50/20 border border-amber-200/50 rounded-2xl">
                      <label className="block text-[11px] font-bold text-amber-900 mb-1">
                        Backend Search Terms / SEO Keywords (Hidden from Customers)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Enter keywords separated by commas (e.g., Imam Zamin, Nikkah ribbon, Ya Ali arm ribbon). Amazon Seller Central style."
                        className="w-full text-xs p-3 bg-white border border-gray-200 rounded-xl outline-none font-sans"
                        value={newSeoKeywords}
                        onChange={(e) => setNewSeoKeywords(e.target.value)}
                      />
                      <p className="text-[10px] text-amber-700/80 mt-1">
                        * Essential for organic search optimization. These descriptors are indexed directly by search engine crawlers but remain 100% hidden from store catalog buyers.
                      </p>
                    </div>

                  </div>

                  <div className="pt-3 border-t border-gray-150 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingProduct(false)}
                      className="px-4 py-2 bg-gray-200 hover:bg-gray-350 text-gray-700 font-bold text-xs rounded-xl"
                    >
                      Cancel Product
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl cursor-pointer"
                    >
                      Save Secure Listing
                    </button>
                  </div>
                </form>
              )}

              {/* PRODUCTS INVENTORY MATRIX TABLE */}
              <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-gray-500">
                    <thead className="bg-slate-105 uppercase text-gray-600 text-[10px] whitespace-nowrap font-bold border-b border-gray-150/70">
                      <tr>
                        <th className="px-5 py-4">Relic Meta Detail</th>
                        <th className="px-5 py-4">Active Collection</th>
                        <th className="px-4 py-4">Retail Price</th>
                        <th className="px-4 py-4">Sale Price</th>
                        <th className="px-4 py-4">Stock Status</th>
                        <th className="px-4 py-4 text-center">Admin Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {products.map((p) => {
                        const isEditing = editingProductId === p.id;
                        return (
                          <tr key={p.id} className="hover:bg-slate-50/10">
                            
                            {/* Meta & Thumb */}
                            <td className="px-5 py-3">
                              <div className="flex items-start gap-3">
                                <img
                                  src={isEditing ? editImage : p.image}
                                  alt={p.title}
                                  className="h-11 w-11 object-cover rounded-xl border border-gray-200"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1544816155-12df9643f363?w=100&auto=format&fit=crop&q=80";
                                  }}
                                />
                                <div className="max-w-[180px] md:max-w-xs">
                                  {isEditing ? (
                                    <div className="space-y-1 py-1 text-left">
                                      <input 
                                        type="text" 
                                        className="text-[11px] p-2 bg-white border border-gray-200 rounded-lg w-full outline-none"
                                        value={editTitle} 
                                        onChange={(e) => setEditTitle(e.target.value)} 
                                      />
                                      <textarea 
                                        className="text-[10px] p-2 bg-white border border-gray-200 rounded-lg w-full outline-none resize-none"
                                        rows={2}
                                        value={editDescription} 
                                        onChange={(e) => setEditDescription(e.target.value)} 
                                      />
                                      {/* --- Amazon-Style Hidden SEO Engine --- */}
                                      <input 
                                        type="text" 
                                        placeholder="Backend Search Terms / SEO (comma sep)"
                                        className="text-[10px] p-2 bg-amber-50/50 border border-amber-200/60 rounded-lg w-full outline-none"
                                        value={editSeoKeywords} 
                                        onChange={(e) => setEditSeoKeywords(e.target.value)} 
                                      />
                                      <div className="flex items-center gap-1.5 mt-1">
                                        <input
                                          type="text"
                                          placeholder="Edit Primary Image Link"
                                          className="text-[9px] p-1.5 bg-white border border-gray-200 rounded w-full outline-none"
                                          value={editImage}
                                          onChange={(e) => setEditImage(e.target.value)}
                                        />
                                        <label className="text-[9px] bg-sky-50 text-sky-800 p-1 px-1.5 rounded cursor-pointer font-bold border">
                                          file
                                          <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => handleImageUpload(e, 'editPrimary')}
                                          />
                                        </label>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="text-left">
                                      <p className="font-extrabold text-slate-900 text-[12px] leading-snug">{p.title}</p>
                                      <p className="text-[10px] text-gray-400 mt-0.5 max-h-12 overflow-hidden text-ellipsis line-clamp-2 leading-relaxed">
                                        {p.description || "No custom specifications added for this listing."}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* Collection Directory selection */}
                            <td className="px-5 py-3 text-slate-700 font-extrabold">
                              {isEditing ? (
                                <select
                                  className="text-[11px] p-1.5 bg-white border border-gray-200 rounded-lg outline-none"
                                  value={editCategory}
                                  onChange={(e) => setEditCategory(e.target.value)}
                                >
                                  {currentCollections.filter(c => c !== 'All').map((cat, idx) => (
                                    <option key={idx} value={cat}>{cat}</option>
                                  ))}
                                </select>
                              ) : (
                                p.category
                              )}
                            </td>

                            {/* Original retail price */}
                            <td className="px-4 py-3 font-bold text-slate-800">
                              {isEditing ? (
                                <input 
                                  type="number"
                                  className="text-[11px] p-1 bg-white border border-gray-200 rounded w-16 outline-none"
                                  value={editPrice}
                                  onChange={(e) => setEditPrice(Number(e.target.value))}
                                />
                              ) : (
                                `Rs. ${p.price.toLocaleString()}`
                              )}
                            </td>

                            {/* Sale Promo price */}
                            <td className="px-4 py-3 font-extrabold text-amber-600">
                              {isEditing ? (
                                <input 
                                  type="number"
                                  className="text-[11px] p-1 bg-white border border-gray-200 rounded w-16 outline-none"
                                  value={editSalePrice}
                                  onChange={(e) => setEditSalePrice(Number(e.target.value))}
                                />
                              ) : (
                                p.salePrice ? `Rs. ${p.salePrice.toLocaleString()}` : <span className="text-gray-300 font-normal">—</span>
                              )}
                            </td>

                            {/* Inventory count levels */}
                            <td className="px-4 py-3">
                              {isEditing ? (
                                <input 
                                  type="number"
                                  className="text-[11px] p-1 bg-white border border-gray-200 rounded w-12 outline-none"
                                  value={editStock}
                                  onChange={(e) => setEditStock(Number(e.target.value))}
                                />
                              ) : (
                                <span className={`p-1 px-2 rounded-full font-bold text-[9px] ${
                                  p.stock > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                                }`}>
                                  {p.stock > 0 ? `${p.stock} Units` : 'Sold Out'}
                                </span>
                              )}
                            </td>

                            {/* Table administrative settings icons */}
                            <td className="px-4 py-3 text-center">
                              <div className="flex items-center justify-center gap-1 text-xs">
                                {isEditing ? (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleSaveEdit(p.id)}
                                      className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                                      title="Save modified listing"
                                    >
                                      <Check className="h-4 w-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingProductId(null)}
                                      className="p-1 text-gray-400 hover:bg-gray-100 rounded"
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleStartEdit(p)}
                                      className="p-1 px-2 border border-blue-200 text-blue-600 hover:bg-blue-50 rounded-lg font-bold text-[10px] flex items-center gap-0.5"
                                      title="Alter listing"
                                    >
                                      <Edit2 className="h-3 w-3" /> Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteProduct(p.id)}
                                      className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg"
                                      title="Delete relic"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>

                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: MANAGE COLLECTIONS */}
          {activeTab === 'collections' && (
            <div className="space-y-6">
              
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Collections Directory Setup</h3>
                <p className="text-xs text-gray-400">Manage categories, directories, and catalog lists. Any added directory automatically connects filters.</p>
              </div>

              {/* UNLIMITED COLLECTIONS FORM */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Addition Card form */}
                <form onSubmit={handleAddNewCollection} className="col-span-1 p-5 border border-slate-100 bg-slate-50/50 rounded-2xl flex flex-col justify-between space-y-4">
                  <div className="space-y-3 text-left">
                    <span className="font-bold text-[10px] text-amber-600 uppercase tracking-widest block">Collection Builder</span>
                    
                    <div>
                      <label className="block text-[11px] font-bold text-gray-600 mb-1">New Collection Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Gemstone Rings"
                        required
                        className="w-full text-xs p-3 bg-white border border-gray-200 rounded-xl outline-none"
                        value={newCollectionName}
                        onChange={(e) => setNewCollectionName(e.target.value)}
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-2 select-none cursor-pointer">
                      <input
                        type="checkbox"
                        id="autoSync"
                        className="cursor-pointer"
                        checked={addCollectionToSidebar}
                        onChange={(e) => setAddCollectionToSidebar(e.target.checked)}
                      />
                      <label htmlFor="autoSync" className="text-[10px] text-gray-500 font-bold cursor-pointer">
                        Add to Sidebar Automatically
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-neutral-900 hover:bg-neutral-850 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Add Collection
                  </button>
                </form>

                {/* Lists Grid */}
                <div className="col-span-1 md:col-span-2 bg-white border border-gray-150/70 rounded-2xl overflow-hidden shadow-xs">
                  <div className="p-4 bg-slate-105 border-b border-gray-150 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-800">Available Directories</span>
                    <span className="text-[10px] font-mono text-gray-400">{currentCollections.length} units listed</span>
                  </div>

                  <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
                    {currentCollections.map((col, idx) => {
                      const isEditing = editingCollectionIdx === idx;
                      // Calculate linked items size
                      const linkedItemsSize = products.filter(p => p.category === col).length;

                      return (
                        <div key={idx} className="p-3.5 px-4 flex items-center justify-between hover:bg-slate-50/50 transition">
                          <div>
                            {isEditing ? (
                              <div className="flex items-center gap-1.5 text-left">
                                <input
                                  type="text"
                                  className="text-xs p-1.5 bg-white border border-gray-200 rounded-lg outline-none max-w-xs"
                                  value={editCollectionName}
                                  onChange={(e) => setEditCollectionName(e.target.value)}
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSaveRenameCollection(col, idx)}
                                  className="p-1 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingCollectionIdx(null)}
                                  className="p-1 bg-gray-50 text-gray-500 rounded-lg hover:bg-gray-100"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="text-left">
                                <span className="font-extrabold text-slate-800 text-xs">{col}</span>
                                <span className="text-[9px] ml-2 text-gray-405 italic">
                                  {linkedItemsSize} Active Products
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Collection line options */}
                          {!isEditing && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleStartRenameCollection(idx, col)}
                                className="p-1 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded"
                                title="Rename Collection"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              
                              <button
                                type="button"
                                onClick={() => handleDeleteCollection(col)}
                                className={`p-1 rounded ${col === 'All' ? 'text-gray-150 cursor-not-allowed' : 'text-red-500 hover:bg-red-50'}`}
                                disabled={col === 'All'}
                                title="Delete Collection"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 4: THEME COLOR CUSTOMIZER & BRAND STYLING */}
          {activeTab === 'theme' && (
            <div className="space-y-6">
              
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Visual Styling & Branding Customizer</h3>
                <p className="text-xs text-gray-400">Instantly dictate background styles, hero sliders, color palettes, logo settings, and typography guidelines.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                
                {/* Left Side: Branding and Slider upload slots */}
                <div className="space-y-4">
                  <span className="font-bold text-[10px] text-amber-600 uppercase tracking-widest block">Identity Details</span>
                  
                  {/* Company header Text */}
                  <div className="bg-slate-50/50 p-4 rounded-2xl border border-gray-150 text-left space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-500 mb-1">Navbar Display Name</label>
                      <input
                        type="text"
                        className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl outline-none font-bold"
                        value={localTheme.brandName}
                        onChange={(e) => updateLocalTheme({ ...localTheme, brandName: e.target.value })}
                      />
                    </div>
                    
                    {/* Brand Logo with upload options */}
                    <div>
                      <label className="block text-[11px] font-bold text-gray-500 mb-1">Website Logo Asset (HTTP Web Link URL)</label>
                      <input
                        type="text"
                        className="w-full text-xs p-2.5 bg-white border border-gray-200 rounded-xl outline-none font-mono text-[10px]"
                        value={localTheme.logoUrl}
                        onChange={(e) => updateLocalTheme({ ...localTheme, logoUrl: e.target.value })}
                      />
                      
                      <div className="flex items-center gap-2 mt-2">
                        <label className="inline-flex items-center gap-1 px-2.5 py-1 text-[9px] bg-slate-200 hover:bg-slate-250 font-bold rounded cursor-pointer transition border select-none">
                          📁 Select File
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageUpload(e, 'logoUrl')}
                          />
                        </label>
                        {localTheme.logoUrl && (
                          <img
                            src={localTheme.logoUrl}
                            alt="Brand Logo"
                            className="h-6 w-16 object-contain bg-white px-1.5 py-0.5 rounded border"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1544816155-12df9643f363?w=100&auto=format&fit=crop&q=80";
                            }}
                          />
                        )}
                        <span className="text-[9px] text-gray-400">Recommended dimension 120x40px</span>
                      </div>
                    </div>
                  </div>

                  {/* UNLIMITED HERO SLIDER CMS BANNER MANAGER */}
                  <div className="border border-gray-150 rounded-2xl p-4 bg-slate-50/50 space-y-4 text-left">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[10px] text-amber-600 uppercase tracking-widest">Slider Carousel Manager</span>
                      <button
                        type="button"
                        onClick={handleAddNewSlide}
                        className="p-1 px-2.5 bg-neutral-900 text-white font-bold hover:bg-neutral-800 text-[10px] rounded flex items-center gap-0.5"
                      >
                        <Plus className="h-3 w-3" /> Add Slide
                      </button>
                    </div>

                    <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
                      {currentSliderItems.map((slide, sIdx) => (
                        <div key={slide.id || sIdx} className="p-3 bg-white border border-gray-200 rounded-xl relative space-y-2">
                          <button
                            type="button"
                            onClick={() => handleDeleteSlide(slide.id)}
                            className="absolute top-2 right-2 p-1 bg-red-50 text-red-600 rounded hover:bg-red-100 transition cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>

                          <div className="text-[9px] font-bold text-gray-400">Slide #{sIdx + 1} Settings</div>
                          
                          <div>
                            <label className="block text-[9px] text-gray-500 font-bold mb-0.5">Image Link</label>
                            <input
                              type="text"
                              className="w-full text-[10px] p-2 bg-slate-50 border rounded-lg outline-none font-mono"
                              value={slide.image}
                              onChange={(e) => handleUpdateSlideField(slide.id, 'image', e.target.value)}
                            />
                          </div>

                          <div>
                            <label className="block text-[9px] text-gray-500 font-bold mb-0.5">Heading</label>
                            <input
                              type="text"
                              className="w-full text-[10px] p-2 bg-slate-50 border rounded-lg outline-none font-bold"
                              value={slide.headline}
                              onChange={(e) => handleUpdateSlideField(slide.id, 'headline', e.target.value)}
                            />
                          </div>

                          <div>
                            <label className="block text-[9px] text-gray-500 font-bold mb-0.5">Subtitle</label>
                            <input
                              type="text"
                              className="w-full text-[10px] p-2 bg-slate-50 border rounded-lg outline-none"
                              value={slide.subHeadline}
                              onChange={(e) => handleUpdateSlideField(slide.id, 'subHeadline', e.target.value)}
                            />
                          </div>

                          <div>
                            <label className="block text-[9px] text-gray-500 font-bold mb-0.5">Button Anchor Link</label>
                            <input
                              type="text"
                              className="w-full text-[10px] p-2 bg-slate-50 border rounded-lg outline-none font-mono"
                              value={slide.ctaLink}
                              onChange={(e) => handleUpdateSlideField(slide.id, 'ctaLink', e.target.value)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Right Side: LIVE THEME COLOR PICKE COMPONENT */}
                <div className="space-y-4">
                  <span className="font-bold text-[10px] text-amber-600 uppercase tracking-widest block font-sans">
                    COLOR SCHEMES & CSS INTERPLAY
                  </span>

                  <div className="bg-white p-5 border border-slate-100 rounded-3xl shadow-3xs space-y-4 text-left">
                    <p className="text-[11px] text-gray-400">
                      Use specialized HTML color spectrums. Mutation is fully propagated onto active CSS custom roots.
                    </p>

                    {/* Standard Sacred presets */}
                    <div className="flex flex-wrap gap-2 py-1">
                      {colorPresets.map((preset, idx) => {
                        const isSelected = localTheme.primaryColor === preset.primary;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => updateLocalTheme({
                              ...localTheme,
                              primaryColor: preset.primary,
                              secondaryColor: preset.secondary,
                              buttonColor: preset.secondary
                            })}
                            className={`p-2 border rounded-xl text-[10px] flex items-center gap-1.5 transition cursor-pointer ${
                              isSelected ? 'border-amber-400 bg-amber-50/20 font-bold text-neutral-900' : 'border-gray-200 text-gray-500'
                            }`}
                          >
                            <span className="h-3 w-3 rounded-full border border-gray-205" style={{ backgroundColor: preset.primary }} />
                            {preset.name.split(' /')[0]}
                          </button>
                        );
                      })}
                    </div>

                    {/* DYNAMIC COLOR PICKERS */}
                    <div className="space-y-3 pt-2">
                      <div className="p-3 bg-slate-50 rounded-xl border flex items-center justify-between">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-800">Primary BG Palette</label>
                          <span className="text-[10px] text-gray-400">Header overlays & backgrounds</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-gray-600">{localTheme.primaryColor}</span>
                          <input
                            type="color"
                            className="w-8 h-8 rounded border cursor-pointer outline-none bg-transparent"
                            value={localTheme.primaryColor}
                            onChange={(e) => updateLocalTheme({ ...localTheme, primaryColor: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl border flex items-center justify-between">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-800">Change Website Global Accent Color</label>
                          <span className="text-[10px] text-gray-400">Active selections and title items</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-gray-600">{localTheme.secondaryColor}</span>
                          <input
                            type="color"
                            className="w-8 h-8 rounded border cursor-pointer outline-none bg-transparent"
                            value={localTheme.secondaryColor}
                            onChange={(e) => updateLocalTheme({ ...localTheme, secondaryColor: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl border flex items-center justify-between">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-800">Purchase Buttons Color</label>
                          <span className="text-[10px] text-gray-400">Calls to action inside cart/checkout</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-gray-600">{localTheme.buttonColor || localTheme.secondaryColor}</span>
                          <input
                            type="color"
                            className="w-8 h-8 rounded border cursor-pointer outline-none bg-transparent"
                            value={localTheme.buttonColor || localTheme.secondaryColor}
                            onChange={(e) => updateLocalTheme({ ...localTheme, buttonColor: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>

                    {/* CSS EXPLANATION BOX */}
                    <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2 text-left">
                      <h4 className="text-amber-400 font-mono text-[10px] font-bold flex items-center gap-1">
                        <Code className="h-3 w-3" /> Root CSS Variables Mapping Details
                      </h4>
                      <p className="text-[10px] text-neutral-300 font-sans leading-relaxed">
                        Color choices instantly translate onto custom themes in <code className="text-pink-400 font-mono">index.css</code> or <code className="text-pink-400 font-mono">style.css</code> variables on the client viewport.
                      </p>
                      
                      <div className="bg-neutral-950 p-2.5 rounded-lg border border-neutral-850 text-[9px] text-emerald-400 font-mono space-y-0.5 leading-normal">
                        <p className="text-gray-500">// targets and alters root variables</p>
                        <p><span className="text-sky-305">document</span>.documentElement.style.</p>
                        <p>&nbsp;&nbsp;setProperty(<span className="text-amber-300">"--primary"</span>, <span className="text-indigo-300">"{localTheme.primaryColor}"</span>);</p>
                        <p><span className="text-sky-305">document</span>.documentElement.style.</p>
                        <p>&nbsp;&nbsp;setProperty(<span className="text-amber-300">"--secondary"</span>, <span className="text-indigo-300">"{localTheme.secondaryColor}"</span>);</p>
                      </div>
                    </div>

                  </div>

                </div>

              </div>

              {/* Bottom Quick Save actions */}
              <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 text-left">
                {hasUnsavedChanges && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocalTheme(theme);
                      setHasUnsavedChanges(false);
                    }}
                    className="px-4 py-2 bg-gray-105 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Discard Changes
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSaveAllSettings}
                  disabled={isSaving}
                  className="px-6 py-3 bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold text-xs rounded-xl transition flex items-center gap-1.5 shadow-md disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4 text-emerald-400" />}
                  {isSaving ? 'Saving Configurations...' : 'Save Theme Customizations'}
                </button>
              </div>

            </div>
          )}

          {/* TAB 5: GOOGLE ADSENSE CODE SETTINGS */}
          {activeTab === 'adsense' && (
            <div className="space-y-6">
              
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">Google AdSense script Engine</h3>
                  <p className="text-xs text-gray-400">Control active promotional spaces, inject banner HTML nodes, and activate the Horizontal Layout Ad space.</p>
                </div>
                
                {/* Active Slider toggle switch */}
                <div className="flex items-center gap-2 cursor-pointer select-none">
                  <span className="text-xs font-bold text-gray-500">Enable Ad Space Banner</span>
                  <div 
                    onClick={() => setAdSenseToggle(!adSenseToggle)}
                    className={`w-12 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${adSenseToggle ? 'bg-emerald-500' : 'bg-gray-300'}`}
                  >
                    <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${adSenseToggle ? 'translate-x-6' : 'translate-x-0'}`} />
                  </div>
                </div>
              </div>

              {/* ADSENSE SCRIPT TEXTAREA AND BANNER LAYOUT */}
              <div className="bg-white p-6 border border-slate-100 rounded-3xl shadow-3xs space-y-4 text-left">
                <span className="font-bold text-[10px] text-amber-600 uppercase tracking-widest block">Script Ingress Code Block</span>
                
                <h4 className="text-xs font-extrabold text-slate-800">Paste Google AdSense Script Code Here</h4>
                <p className="text-[11px] text-gray-400 leading-normal">
                  Our app template includes global layout containers to receive custom AdSense monetization scripts. If you paste your AdSense unit script code (ins or wrapper tag) below, the application storefront automatically parses and displays it.
                </p>

                <div className="space-y-3">
                  <textarea
                    rows={6}
                    className="w-full bg-slate-50 border border-gray-200 rounded-2xl p-4 font-mono text-[10px] outline-none focus:bg-white focus:border-amber-400 transition"
                    placeholder="<!-- Paste your premium Google AdSense javascript code block or custom marketing HTML here -->"
                    value={localTheme.googleAdSenseCode || ''}
                    onChange={(e) => updateLocalTheme({ ...localTheme, googleAdSenseCode: e.target.value })}
                  />
                  <div className="flex justify-between items-center text-[10px] text-gray-400">
                    <span>* Automatically injected between products grid and footer.</span>
                    <span>Support dynamic scripts execution</span>
                  </div>
                </div>

                {/* VISUAL LAYOUT UNIT PREVIEW CARD (970x90px Mock space) */}
                <div className="pt-4 border-t border-gray-150 space-y-2">
                  <span className="font-bold text-[10px] text-amber-500 uppercase tracking-widest block">
                    Ad Unit Mock preview (Horizontal Layout Unit - 970 x 90px)
                  </span>

                  {adSenseToggle ? (
                    <div className="w-full bg-amber-50/20 border border-dashed border-amber-300 rounded-2xl py-6 p-4 text-center space-y-1 mt-2 relative overflow-hidden">
                      <div className="absolute top-2 left-2 text-[8px] bg-amber-500 text-white font-mono px-1 rounded uppercase tracking-widest font-bold">
                        Layout Place
                      </div>
                      
                      {localTheme.googleAdSenseCode ? (
                        <div className="text-left font-mono text-[9px] text-gray-500 bg-white p-3 border border-gray-200 rounded-lg max-h-16 overflow-hidden select-none whitespace-pre-wrap">
                          {localTheme.googleAdSenseCode}
                        </div>
                      ) : (
                        <div className="py-2">
                          <span className="font-mono text-xs font-bold block text-amber-700">970 x 90px Horizontal Banner Placeholder Active</span>
                          <span className="text-[10px] text-gray-405 block">No script pasted. Storefront will fallback to internal marketing segment safely.</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-full bg-gray-50 border border-dashed text-center py-6 rounded-2xl text-[11px] text-gray-400">
                      Ad Banner Container Disabled on Storefront layout.
                    </div>
                  )}
                </div>

              </div>

              {/* Bottom Quick Save actions */}
              <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 flex-row">
                {hasUnsavedChanges && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocalTheme(theme);
                      setHasUnsavedChanges(false);
                    }}
                    className="px-4 py-2 bg-gray-105 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl transition cursor-pointer"
                  >
                    Discard Changes
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSaveAllSettings}
                  disabled={isSaving}
                  className="px-6 py-3 bg-neutral-900 hover:bg-neutral-800 text-white font-extrabold text-xs rounded-xl transition flex items-center gap-1.5 shadow-md disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4 text-emerald-400" />}
                  {isSaving ? 'Saving Configurations...' : 'Save AdSense Parameters'}
                </button>
              </div>

            </div>
          )}

          {/* TAB 6: RENDER CLOUD DEPLOYMENT GUIDE */}
          {activeTab === 'render' && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Header card with dark gradient and blue rocket highlights */}
              <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 relative overflow-hidden shadow-lg border border-blue-500/10">
                <div className="absolute right-0 top-0 opacity-10 transform translate-x-12 -translate-y-12">
                  <Sliders className="h-96 w-96 text-blue-400 stroke-[0.5]" />
                </div>
                <div className="relative z-10 max-w-2xl text-left">
                  <span className="bg-blue-500/10 text-blue-300 border border-blue-500/20 font-bold px-3 py-1 rounded-full text-[10px] tracking-wider uppercase inline-flex items-center gap-1.5 mb-3 font-sans">
                    🚀 Cloud Integration Active
                  </span>
                  <h2 className="text-xl md:text-2xl font-black font-cinzel leading-snug text-white">
                    Render Hosting & Deployment Center
                  </h2>
                  <p className="text-blue-200 text-xs mt-1.5 leading-relaxed font-sans">
                    Render par apna multi-user functional portal host karein! Humne root directory me exclusive 
                    <strong className="text-blue-300 ml-1">render.yaml (Blueprint file)</strong> pehle se hi bana kar rakh di hai takay aap 1-Click setup complete kar sakein.
                  </p>
                </div>
              </div>

              {/* Step By Step Instructions segment */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Columns - Steps list */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Step 1 Card */}
                  <div className="bg-white p-6 border border-slate-100 rounded-3xl shadow-3xs text-left space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-7 w-7 rounded-full bg-blue-100 text-blue-800 font-extrabold flex items-center justify-center text-xs">
                        1
                      </div>
                      <h4 className="text-xs uppercase font-black tracking-widest text-[#0a1d37]">Git / GitHub Repository Setup</h4>
                    </div>
                    <p className="text-[11px] text-gray-500 leading-normal font-sans">
                      Sabse pehle is complete code base ko apne computer par export karke ya directly zip se high-speed upload karke apne <strong>GitHub profile</strong> par ek naya (Public ya Private) repository banayein.
                    </p>
                    <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 font-mono text-[10px] text-gray-600 space-y-1">
                      <div>📁 Repo includes: <strong>render.yaml</strong>, package.json, server.ts, dist production assets directory.</div>
                      <div className="text-[9px] text-[#dfb76c] font-black">✅ Render parses render.yaml automatically to load setup settings on connection.</div>
                    </div>
                  </div>

                  {/* Step 2 Card - Build & Start Command Settings with Copy actions */}
                  <div className="bg-white p-6 border border-slate-100 rounded-3xl shadow-3xs text-left space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-7 w-7 rounded-full bg-blue-100 text-blue-800 font-extrabold flex items-center justify-center text-xs font-sans">
                        2
                      </div>
                      <h4 className="text-xs uppercase font-black tracking-widest text-[#0a1d37]">Web Service Settings On Render</h4>
                    </div>
                    
                    <p className="text-[11px] text-gray-500 leading-normal font-sans">
                      Agar aap bina Blueprint (render.yaml) k manual <strong>"Web Service"</strong> banana chahte hain, toh Render dashboard par new Web Service click karein aur ye exact settings copy karke fields me paste karein:
                    </p>

                    <div className="space-y-3.5">
                      {/* Environment Node parameter */}
                      <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-150 rounded-2xl">
                        <div className="text-left select-none">
                          <span className="block text-[9px] text-gray-400 uppercase font-black tracking-wider">Runtime Environment</span>
                          <span className="font-mono text-xs font-bold text-[#0a1d37]">NodeJS (v18 or higher)</span>
                        </div>
                        <span className="text-[9px] bg-slate-200 py-1 px-3 rounded font-bold uppercase tracking-wider text-gray-400">Auto Detected</span>
                      </div>

                      {/* Build Command Copy Grid */}
                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="text-left select-text">
                          <span className="block text-[9px] text-gray-400 uppercase font-bold tracking-wider">BUILD COMMAND</span>
                          <code className="text-xs font-mono font-extrabold text-[#00411f]">npm install && npm run build</code>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyToClipboard("npm install && npm run build", "build")}
                          className="px-4 py-2 bg-[#0a1d37] text-white hover:bg-[#c9963b] font-bold text-[10px] rounded-lg tracking-wider uppercase transition inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          {copiedText === "build" ? "Copied! 👍" : "Copy Command"}
                        </button>
                      </div>

                      {/* Start Command Copy Grid */}
                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="text-left select-text">
                          <span className="block text-[9px] text-gray-400 uppercase font-bold tracking-wider">START COMMAND</span>
                          <code className="text-xs font-mono font-extrabold text-[#00411f]">npm start</code>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyToClipboard("npm start", "start")}
                          className="px-4 py-2 bg-[#0a1d37] text-white hover:bg-[#c9963b] font-bold text-[10px] rounded-lg tracking-wider uppercase transition inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          {copiedText === "start" ? "Copied! 👍" : "Copy Command"}
                        </button>
                      </div>

                      {/* Port Copy Grid */}
                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="text-left select-text">
                          <span className="block text-[9px] text-gray-400 uppercase font-bold tracking-wider">PORT VARIABLE (OPTIONAL)</span>
                          <code className="text-xs font-mono font-extrabold text-[#00411f]">3000</code>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyToClipboard("3000", "port")}
                          className="px-4 py-2 bg-[#0a1d37] text-white hover:bg-[#c9963b] font-bold text-[10px] rounded-lg tracking-wider uppercase transition inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          {copiedText === "port" ? "Copied! 👍" : "Copy Port"}
                        </button>
                      </div>

                    </div>
                  </div>

                </div>

                {/* Right Column - Env variables & Whitelisting alerts */}
                <div className="col-span-1 space-y-6">
                  
                  {/* Environment Variables highlight container */}
                  <div className="bg-slate-900 text-white p-6 rounded-3xl text-left space-y-4 border border-slate-800 shadow-sm">
                    <span className="font-extrabold text-[10px] text-blue-400 uppercase tracking-widest block">
                      required Env Variables
                    </span>
                    <h4 className="text-xs font-black font-cinzel text-[#dfb76c] uppercase tracking-wide">
                      Environmental Secrets (Render Dashboard)
                    </h4>
                    <p className="text-[11px] text-gray-405 leading-relaxed font-sans">
                      Aap apne Render portal settings me "Environment" tab me niche diye gaye variables zaroor set karein:
                    </p>

                    <div className="space-y-4 text-xs font-mono">
                      
                      {/* Env 1: MONGO_URI */}
                      <div className="p-3 bg-neutral-850 rounded-2xl border border-neutral-800 space-y-1.5 relative group">
                        <span className="block text-[8px] text-gray-500 font-bold tracking-widest">KEY</span>
                        <span className="text-[11px] font-black tracking-normal text-amber-400">MONGO_URI</span>
                        <p className="text-[10px] text-gray-400 leading-normal font-sans">
                          MongoDB connection string.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopyToClipboard("MONGO_URI", "mongo")}
                          className="absolute right-3 top-3 text-[9px] text-gray-400 hover:text-white font-bold uppercase"
                        >
                          {copiedText === "mongo" ? "Copied" : "Copy"}
                        </button>
                      </div>

                      {/* Env 2: GEMINI_API_KEY */}
                      <div className="p-3 bg-neutral-850 rounded-2xl border border-neutral-800 space-y-1.5 relative group">
                        <span className="block text-[8px] text-gray-500 font-bold tracking-widest">KEY</span>
                        <span className="text-[11px] font-black tracking-normal text-amber-400">GEMINI_API_KEY</span>
                        <p className="text-[10px] text-gray-400 leading-normal font-sans">
                          Aap ka Google Gemini API key spiritual chat assistant k liye.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopyToClipboard("GEMINI_API_KEY", "gemini")}
                          className="absolute right-3 top-3 text-[9px] text-gray-400 hover:text-white font-bold uppercase font-sans"
                        >
                          {copiedText === "gemini" ? "Copied" : "Copy"}
                        </button>
                      </div>

                      {/* Env 3: NODE_ENV */}
                      <div className="p-3 bg-neutral-850 rounded-2xl border border-neutral-800 space-y-1.5">
                        <span className="block text-[8px] text-gray-500 font-bold tracking-widest">KEY / VALUE</span>
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="text-[11px] font-black text-amber-400">NODE_ENV</span>
                          <span className="text-white font-bold bg-blue-600/20 px-1.5 py-0.5 rounded text-[10px]">production</span>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* MongoDB Network Access Alert checkmark card */}
                  <div className="bg-amber-50/50 border border-amber-200/90 rounded-3xl p-5 text-left space-y-3.5">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-amber-700" />
                      <h4 className="text-xs font-black uppercase text-amber-950 tracking-wider">⚠️ MongoDB Network IP Whitelist</h4>
                    </div>
                    <p className="text-[11px] text-amber-900 leading-normal font-sans">
                      Render web service call karne par IP badalti rehti hai. Is ke liye MongoDB Atlas Network settings me:
                    </p>
                    <div className="space-y-1.5 text-[10px] text-amber-950 font-bold font-sans">
                      <div className="flex items-start gap-1.5 font-sans">
                        <span className="text-amber-800 font-serif">•</span>
                        <span>MongoDB Atlas tab me "Network Access" click karein.</span>
                      </div>
                      <div className="flex items-start gap-1.5 font-sans">
                        <span className="text-amber-800 font-serif">•</span>
                        <span>"Add IP Address" dabayein.</span>
                      </div>
                      <div className="flex items-start gap-1.5 font-sans">
                        <span className="text-amber-800 font-serif">•</span>
                        <span>Allow Access From Anywhere (<code>0.0.0.0/0</code>) verify karein takay connect ho sake!</span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>

              {/* Blueprint automatic link card representation */}
              <div className="bg-slate-50 border border-slate-100 p-6 rounded-3xl text-left space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="font-extrabold text-[10px] text-emerald-700 uppercase tracking-widest block font-sans">Automatic 1-Click Deployment</span>
                    <h4 className="text-xs font-bold text-slate-800 font-sans">Are you deploying using Blueprint?</h4>
                    <p className="text-[11px] text-slate-500 leading-normal font-sans">
                      Humare banaye gaye <code>render.yaml</code> se aap 1-click automatic group service link bana sakte hain. 
                      Is se Render khud saare build settings, environment placeholder, aur setup automate kar lega!
                    </p>
                  </div>
                  
                  <div className="flex select-none gap-2 font-mono text-[10px] border border-blue-100 bg-white p-3 rounded-2xl text-slate-500 shadow-3xs hover:shadow-xs transition duration-150 shrink-0">
                    <span className="text-blue-600 font-bold font-sans">Active Blueprint config:</span>
                    <code>/render.yaml</code>
                    <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                  </div>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* 1. COURIER HANDOVER DISPATCH DIALOG MODAL */}
      {activeHandoverOrder && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in font-sans">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md border border-neutral-100 overflow-hidden text-left relative flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-5 text-white flex justify-between items-center shrink-0 shadow-sm">
              <div className="space-y-0.5">
                <h4 className="text-sm font-extrabold uppercase tracking-wider flex items-center gap-1.5 font-sans leading-none">
                  <Truck className="h-4.5 w-4.5 text-emerald-100 shrink-0" /> Courier Shipment Dispatch
                </h4>
                <p className="text-[10px] text-emerald-100/90 leading-none mt-1">Register cargo consignment for Order #PT-{activeHandoverOrder.id.replace('ORD-', '')}</p>
              </div>
              <button 
                onClick={() => setActiveHandoverOrder(null)}
                className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 space-y-4 overflow-y-auto font-sans text-xs">
              {/* Courier service dropdown selection */}
              <div className="space-y-1">
                <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Logistics Partner Service</label>
                <select
                  value={handoverCourier}
                  onChange={(e) => {
                    setHandoverCourier(e.target.value);
                    const randomId = Math.floor(10000000 + Math.random() * 90000000);
                    const prefix = e.target.value.includes('Leopards') ? 'LPD' : e.target.value.includes('Trax') ? 'TRX' : 'TCS';
                    setHandoverTracking(`${prefix}-${randomId}-PK`);
                  }}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-xs font-semibold focus:border-emerald-500 transition-colors"
                >
                  <option value="TCS Express & COD">TCS Express & COD (National Dispatch)</option>
                  <option value="Leopards Courier Cargo">Leopards Express Courier Cargo</option>
                  <option value="Trax Logistics">TRAX Quick COD Express</option>
                  <option value="Rider COD Delivery">Rider COD Logistics Services</option>
                  <option value="Pakistan Post Office">Pakistan Post Office (Postal Standard)</option>
                </select>
              </div>

              {/* Tracking signature field input */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Consignment Tracking ID</label>
                  <button
                    type="button"
                    onClick={() => {
                      const randomId = Math.floor(10000000 + Math.random() * 90000000);
                      const prefix = handoverCourier.includes('Leopards') ? 'LPD' : handoverCourier.includes('Trax') ? 'TRX' : 'TCS';
                      setHandoverTracking(`${prefix}-${randomId}-PK`);
                    }}
                    className="text-[9px] font-bold text-emerald-600 hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    <RefreshCw className="h-2.5 w-2.5 shrink-0" /> Re-generate
                  </button>
                </div>
                <input
                  type="text"
                  value={handoverTracking}
                  onChange={(e) => setHandoverTracking(e.target.value)}
                  placeholder="e.g. TCS-74820152-PK"
                  className="w-full font-mono border border-gray-200 rounded-xl px-3.5 py-2 text-slate-800 text-xs focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 placeholder-slate-400"
                />
              </div>

              {/* Weight selection and dimensions */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Physical Weight (Kg)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0.1"
                    value={handoverWeight}
                    onChange={(e) => setHandoverWeight(parseFloat(e.target.value) || 0.5)}
                    className="w-full font-mono border border-gray-200 rounded-xl px-3.5 py-2 text-slate-800 text-xs focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-black uppercase text-slate-500 tracking-wider">Box scale dimensions</label>
                  <input
                    type="text"
                    value={handoverDimensions}
                    onChange={(e) => setHandoverDimensions(e.target.value)}
                    placeholder="e.g. 15 x 10 x 5 cm"
                    className="w-full font-mono border border-gray-200 rounded-xl px-3.5 py-2 text-slate-800 text-xs focus:ring-2 focus:ring-emerald-500 placeholder-slate-400"
                  />
                </div>
              </div>

              {/* Recipient Address Details info summary card */}
              <div className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-100 flex gap-2">
                <div className="space-y-1 leading-normal w-full">
                  <div className="flex justify-between text-[8px] font-black text-slate-400 tracking-widest uppercase">
                    <span>Shipping Address</span>
                    <span>Consignee Details</span>
                  </div>
                  <p className="font-bold text-slate-800 text-[10px]">{activeHandoverOrder.customerName} ({activeHandoverOrder.customerPhone})</p>
                  <p className="text-[9.5px] text-slate-500 italic truncate max-w-[340px]" title={activeHandoverOrder.customerAddress}>📍 {activeHandoverOrder.customerAddress}</p>
                </div>
              </div>
            </div>

            {/* Footer triggers */}
            <div className="p-5 border-t border-neutral-100 bg-neutral-50 flex gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setActiveHandoverOrder(null)}
                className="flex-1 py-2 text-center text-slate-500 border border-neutral-200 hover:bg-neutral-100 cursor-pointer font-bold text-xs rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!handoverTracking.trim()) {
                    alert("Please provide or generate a valid tracking reference code first.");
                    return;
                  }
                  handleUpdateOrderStatus(activeHandoverOrder.id, 'Shipped', {
                    courierName: handoverCourier,
                    trackingId: handoverTracking,
                    packageWeight: handoverWeight,
                    packageDimensions: handoverDimensions
                  });
                  alert(`Success: Consignment handover successfully registered!\nCourier Partner: ${handoverCourier}\nTracking Code: ${handoverTracking}`);
                  setActiveHandoverOrder(null);
                }}
                className="flex-1 py-2 text-center text-white bg-gradient-to-r from-emerald-600 to-teal-700 hover:brightness-105 cursor-pointer font-bold text-xs rounded-xl transition shadow-sm"
              >
                Dispatch Parcel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. PRINT DESIGN SLIP SIMULATOR MODAL (Invoice and Shipping Label) */}
      {activePrintOrder && printDocType && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-5 animate-fade-in font-sans">
          <div className="bg-stone-100 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col my-auto max-h-[96vh]">
            
            {/* Top document controls */}
            <div className="bg-slate-900 px-5 py-4 text-white flex justify-between items-center border-b border-slate-800 shrink-0 select-none">
              <div className="flex items-center gap-3">
                <div className="bg-amber-500 text-slate-950 p-1.5 rounded-xl font-bold font-sans text-xs">
                  SLIP-SYS
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider block font-sans">Document Print Hub Simulator</h4>
                  <p className="text-[10px] text-slate-400 font-mono">Order: #PT-{activePrintOrder.id.replace('ORD-', '')} | Type: {printDocType === 'invoice' ? 'Accounting Slip' : 'Logistics Label'}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    alert("Simulated: Dispatching print spool commands to connected retail thermal label hardware...");
                    window.print();
                  }}
                  className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-[10.5px] font-extrabold uppercase tracking-wider rounded-xl transition cursor-pointer"
                >
                  Confirm Print (Spool)
                </button>
                <button
                  onClick={() => {
                    setActivePrintOrder(null);
                    setPrintDocType(null);
                  }}
                  className="p-1 px-2.5 bg-slate-800 hover:bg-red-650 rounded-xl transition-colors cursor-pointer text-slate-300 text-xs font-bold"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Interactive Selector Toolbar inside Modal */}
            <div className="py-2.5 px-5 flex justify-between items-center border-b border-slate-700 font-mono text-[10px] text-slate-300 shrink-0 bg-slate-950">
              <div className="flex items-center gap-1">
                <span>Toggle Output Document:</span>
              </div>
              <div className="flex gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-850 font-sans">
                <button
                  onClick={() => setPrintDocType('invoice')}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition cursor-pointer ${printDocType === 'invoice' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                >
                  Accounting Invoice Slip
                </button>
                <button
                  onClick={() => setPrintDocType('label')}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition cursor-pointer ${printDocType === 'label' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'}`}
                >
                  Courier Shipping Label
                </button>
              </div>
            </div>

            {/* Document display viewport - styled like real paper */}
            <div className="p-4 sm:p-8 bg-neutral-200 flex-1 overflow-y-auto flex items-center justify-center font-sans">
              
              {printDocType === 'invoice' ? (
                /* OFFICIAL STORE INVOICE DECAL SPECIFICATIONS */
                <div className="bg-white p-6 sm:p-8 rounded-none shadow-md border border-neutral-300 w-full max-w-[580px] text-left leading-relaxed text-slate-800 relative font-sans text-xs">
                  {/* Watermark accent */}
                  <div className="absolute right-6 top-6 opacity-5 select-none pointer-events-none">
                    <CheckCircle className="h-24 w-24 text-slate-900" />
                  </div>

                  {/* Merchant heading */}
                  <div className="flex justify-between items-start pb-5 border-b border-gray-300">
                    <div>
                      <h2 className="text-sm font-black uppercase tracking-widest text-slate-955 leading-none font-sans">PANJTANI</h2>
                      <p className="text-[9px] text-slate-500 font-mono uppercase mt-1 leading-none">Holy Store Merchandise Merchant Center</p>
                      <p className="text-[8px] text-slate-400 tracking-wider mt-1 leading-relaxed">Rawalpindi / Islamabad Metropolitan, Pakistan<br />Support Helpdesk: panjtanitabarkat1214_db_user</p>
                    </div>
                    <div className="text-right">
                      <h3 className="text-xs font-black uppercase text-amber-800 tracking-wider font-sans leading-none">RETAIL INVOICE</h3>
                      <p className="text-[9.5px] font-mono text-slate-500 font-semibold mt-1.5 leading-none">Invoice #: INV-PT-{activePrintOrder.id.replace('ORD-', '')}</p>
                      <p className="text-[8.5px] text-slate-400 mt-1">Date: {new Date(activePrintOrder.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>

                  {/* Customer and payment blocks */}
                  <div className="grid grid-cols-2 gap-4 py-5 text-[10.5px]">
                    <div className="space-y-1">
                      <h4 className="text-[9px] font-black uppercase tracking-wider text-slate-400 leading-none">Billed Customer Recipient</h4>
                      <p className="font-bold text-slate-900 text-xs">{activePrintOrder.customerName}</p>
                      <p className="text-slate-600 font-mono">{activePrintOrder.customerPhone}</p>
                      <p className="text-[10px] text-slate-500 leading-normal max-w-[200px]" title={activePrintOrder.customerAddress}>📍 {activePrintOrder.customerAddress}</p>
                    </div>
                    <div className="space-y-1 text-right">
                      <h4 className="text-[9px] font-black uppercase tracking-wider text-slate-400 leading-none col-span-2">Payment method logged</h4>
                      <p className="font-black text-amber-800 bg-amber-55 border border-amber-200/60 inline-block px-1.5 py-0.5 rounded text-[10px] uppercase font-mono">Cash on Delivery (COD)</p>
                      <p className="text-[10px] text-slate-500 mt-1">Fulfillment: Standard Delivery Channel</p>
                      {activePrintOrder.courierName && (
                        <p className="text-[9px] text-slate-400 font-mono">Dispatched by: {activePrintOrder.courierName}</p>
                      )}
                    </div>
                  </div>

                  {/* Items list matrix table */}
                  <div className="border border-neutral-200 rounded-sm overflow-hidden mt-2 font-sans">
                    <table className="w-full text-left border-collapse text-[10.5px] leading-relaxed">
                      <thead>
                        <tr className="bg-neutral-50 border-b border-neutral-200 font-bold text-slate-900 uppercase">
                          <th className="py-2 px-3 w-8 text-center text-[9px] font-bold">#</th>
                          <th className="py-2 px-3 text-[9px] font-bold">Product Item Name</th>
                          <th className="py-2 px-3 text-right w-20 text-[9px] font-bold">Rate</th>
                          <th className="py-2 px-3 text-center w-12 text-[9px] font-bold">Qty</th>
                          <th className="py-2 px-3 text-right w-24 text-[9px] font-bold">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-150">
                        {activePrintOrder.items.map((item, index) => (
                          <tr key={index} className="hover:bg-neutral-50/25">
                            <td className="py-2.5 px-3 text-center font-mono text-slate-400">{index + 1}</td>
                            <td className="py-2.5 px-3 font-semibold text-slate-800">{item.productTitle}</td>
                            <td className="py-2.5 px-3 text-right font-mono text-slate-700">Rs. {item.price.toLocaleString()}</td>
                            <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-900">{item.quantity}</td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">Rs. {(item.price * item.quantity).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Calculations summary breakdown */}
                  <div className="mt-4 flex justify-end">
                    <div className="w-full max-w-xs space-y-1.5 text-[10.5px] border-t border-neutral-250 pt-3">
                      <div className="flex justify-between font-sans">
                        <span className="text-neutral-500 font-bold">Cart Goods Subtotal:</span>
                        <span className="font-mono text-slate-800">Rs. {activePrintOrder.total.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between font-sans text-neutral-500">
                        <span>Dispatch Courier Care:</span>
                        <span className="font-mono text-emerald-600 font-bold">FREE SHIPPING</span>
                      </div>
                      <div className="flex justify-between font-sans text-xs border-t border-dashed border-neutral-250 pt-2 font-black text-slate-900">
                        <span>Total COD Cash Collection:</span>
                        <span className="font-mono text-amber-900 text-sm">Rs. {activePrintOrder.total.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pakistan Islamic Trade Footer Stamp */}
                  <div className="mt-8 pt-5 border-t border-neutral-200 text-center space-y-1.5">
                    <p className="font-bold text-[9px] uppercase tracking-widest text-slate-500">Authorized Merchant Handshake Dispatch Invoice Receipt</p>
                    <p className="text-[10px] text-slate-400 font-serif italic text-center">"Humari koshish hai ke har Tabarruk aur relic aap tak nihayat ahtiyat k sabh safely pohanchaye jaye."</p>
                    <p className="text-[8px] text-slate-400 tracking-wider mt-1 leading-none">This document is electronically verified under Panjtani Seller Center Hub. No manual signature is legally required.</p>
                  </div>
                </div>
              ) : (
                /* OFFICIAL THERMAL LOGISTICS SHIPPING WAYBILL LABEL */
                <div className="bg-white p-5 rounded-none shadow-md border-2 border-dashed border-neutral-450 w-full max-w-[420px] text-left leading-relaxed text-slate-900 relative font-sans text-xs select-none">
                  
                  {/* Top section: COD details */}
                  <div className="flex justify-between items-stretch border-b-2 border-stone-1000 pb-3 h-14">
                    <div className="w-2/3 border-r-2 border-stone-1000 pr-3 flex flex-col justify-center">
                      <h4 className="text-base font-black tracking-tighter uppercase leading-none text-slate-950 font-sans">
                        {activePrintOrder.courierName || 'TCS LOGISTICS'}
                      </h4>
                      <p className="text-[8.5px] text-slate-500 font-mono mt-1 font-bold leading-none uppercase">STANDARD RECIPIENT CASH ON DELIVERY</p>
                    </div>
                    <div className="w-1/3 flex flex-col justify-center items-center bg-stone-950 text-white font-black max-h-full">
                      <span className="text-[11px] uppercase tracking-wider font-extrabold pb-0.5">COD CASH</span>
                      <span className="text-xs font-mono font-black border-t border-white/20 pt-0.5 leading-none">Rs. {activePrintOrder.total}</span>
                    </div>
                  </div>

                  {/* Barcode representation */}
                  <div className="py-4 text-center border-b border-stone-800 space-y-1.5 shrink-0">
                    <div className="text-[26px] font-mono tracking-[0.25em] text-neutral-850 block h-8 text-slate-950 opacity-90 overflow-hidden text-center justify-center font-bold">
                      ||| | ||||| || ||| |||| | ||| | ||| | ||||
                    </div>
                    <div className="text-center">
                      <span className="text-xs font-mono font-black bg-neutral-100 px-3.5 py-1 rounded inline-block border border-neutral-250">
                        {activePrintOrder.trackingId || `KTR-${activePrintOrder.id.replace('ORD-', '')}-PK`}
                      </span>
                    </div>
                  </div>

                  {/* Consignee Target destination inputs */}
                  <div className="py-3 border-b border-stone-850 leading-relaxed text-[11px] grid grid-cols-3 gap-2">
                    <div className="col-span-2 space-y-0.5">
                      <span className="text-[8px] tracking-widest text-slate-400 uppercase font-black">Ship Delivery To (Consignee)</span>
                      <p className="font-extrabold text-slate-955 text-xs">{activePrintOrder.customerName}</p>
                      <p className="font-medium text-slate-700 max-w-[220px] font-sans pr-1" title={activePrintOrder.customerAddress}>📍 {activePrintOrder.customerAddress}</p>
                      <p className="font-mono text-slate-800 font-bold">{activePrintOrder.customerPhone}</p>
                    </div>
                    <div className="border-l border-neutral-200 pl-2 space-y-1 text-right flex flex-col justify-center shrink-0">
                      <div>
                        <span className="text-[8px] tracking-widest text-slate-400 uppercase font-black block">Weight (KG)</span>
                        <span className="font-mono font-extrabold text-slate-850 block">{activePrintOrder.packageWeight || 0.5} kg</span>
                      </div>
                      <div className="pt-1">
                        <span className="text-[8px] tracking-widest text-slate-400 uppercase font-black block">Scale Size</span>
                        <span className="font-mono text-[9px] font-bold block">{activePrintOrder.packageDimensions || 'Small Box'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Sender merchant metadata details */}
                  <div className="py-3 border-b border-stone-900 leading-relaxed text-[10px] grid grid-cols-2 gap-2 bg-neutral-50/50 -mx-5 px-5">
                    <div className="space-y-0.5 text-left">
                      <span className="text-[8px] tracking-widest text-slate-400 uppercase font-black block">Shipped From (Consignor)</span>
                      <span className="font-bold text-slate-850 block text-[9.5px]">Panjtani Tabarkat Shop House</span>
                      <span className="text-slate-500 italic block text-[9px]">Holy Relics and Tabarkaat Center</span>
                      <span className="text-slate-400 block text-[8px]">Rawalpindi GPO Hub Islamabad, Pakistan</span>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="text-[8px] tracking-widest text-slate-400 uppercase font-black block">Order Log Registry</span>
                      <span className="font-mono font-bold block">Ref: PT-ORD-{activePrintOrder.id.replace('ORD-', '')}</span>
                      <span className="text-[8.5px] text-slate-450 block">Creation: {new Date(activePrintOrder.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {/* Cautionary text block statement */}
                  <div className="pt-3 text-[9px] text-slate-500 leading-relaxed space-y-1">
                    <span className="font-semibold text-slate-800 uppercase text-[8.5px] block">⚠️ Delivery Instructions & Warnings</span>
                    <p className="italic text-center font-sans tracking-wide">
                      Do not deliver open package or accept broken tape. Total collectible amount printed above is final. 
                      Collect the total COD price of Rs. {activePrintOrder.total.toLocaleString()} from recipient customer before delivering cargo.
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Customer Details & Checkout Form Simulator Modal */}
      {activeDetailsOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="absolute inset-0 bg-black/50" onClick={() => setActiveDetailsOrder(null)} />
          <div className="relative bg-[#fdfcf8] max-w-lg w-full rounded-none p-6 md:p-8 shadow-2xl z-50 border-2 border-[var(--primary)] text-left animate-in fade-in duration-200 overflow-y-auto max-h-[92vh]">
            <div className="flex items-center justify-between border-b border-gray-200 pb-4 mb-5">
              <h3 className="font-serif text-md font-bold text-gray-950 uppercase tracking-wider flex items-center gap-1.5 leading-none">
                <ShoppingBag className="h-4.5 w-4.5 text-[var(--primary)]" />
                Customer Shipping Profile
              </h3>
              <button onClick={() => setActiveDetailsOrder(null)} className="text-gray-400 hover:text-gray-600 p-1.5 cursor-pointer">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleSaveDetailsOrder} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">Customer Full Name*</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ahatisham Kareem"
                  className="w-full text-xs p-3 bg-white border border-gray-200 rounded-none outline-none focus:border-[var(--primary)] text-gray-900 font-semibold"
                  value={detailsName}
                  onChange={(e) => setDetailsName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">WhatsApp / Contact Number*</label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. +923165512143"
                  className="w-full text-xs p-3 bg-white border border-gray-200 rounded-none outline-none focus:border-[var(--primary)] text-gray-900 font-semibold"
                  value={detailsPhone}
                  onChange={(e) => setDetailsPhone(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">Delivery Shipping Address*</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Street Address, Town, City, Pakistan"
                  className="w-full text-xs p-3 bg-white border border-gray-200 rounded-none outline-none focus:border-[var(--primary)] text-gray-900 font-semibold resize-none"
                  value={detailsAddress}
                  onChange={(e) => setDetailsAddress(e.target.value)}
                />
              </div>

              {/* Ordered items collection breakdown list */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1.5">Conveighed items ordered</label>
                <div className="space-y-1.5 max-h-[140px] overflow-y-auto border border-gray-150 p-2 bg-neutral-50/50">
                  {activeDetailsOrder.items.map((item, idx) => {
                    const matchingStoreProd = products.find(p => p.id === item.productId);
                    const thumbnailImage = matchingStoreProd ? matchingStoreProd.image : "https://images.unsplash.com/photo-1544816155-12df9643f363?w=100&auto=format&fit=crop&q=80";
                    return (
                      <div key={idx} className="flex items-center gap-2 bg-white p-1.5 border border-neutral-150">
                        <div className="h-9 w-9 bg-neutral-100 rounded border border-neutral-200 shrink-0 overflow-hidden">
                          <img src={thumbnailImage} alt={item.productTitle} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-extrabold text-slate-800 text-[10px] truncate">{item.productTitle}</p>
                          <p className="text-[9px] text-gray-500 font-mono">Rs. {item.price.toLocaleString()} x {item.quantity}</p>
                        </div>
                        <div className="text-right shrink-0 pr-1">
                          <p className="text-[10px] font-bold font-mono text-slate-900">Rs. {(item.price * item.quantity).toLocaleString()}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white px-4 py-3 rounded-none flex justify-between items-center text-xs font-bold uppercase tracking-wider text-gray-800 border border-gray-200">
                <span>Total Amount Payable</span>
                <span className="font-mono text-xs text-[var(--secondary)] font-bold">
                  Rs. {activeDetailsOrder.total.toLocaleString()}
                </span>
              </div>

              <div className="flex gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setActiveDetailsOrder(null)}
                  className="flex-1 py-3 border border-gray-200 text-gray-600 text-[10px] tracking-widest uppercase font-bold rounded-none cursor-pointer hover:bg-neutral-100 transition"
                >
                  Close Profile
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-[var(--primary)] border border-[var(--primary)] hover:bg-neutral-800 text-white font-bold text-[10px] tracking-widest uppercase rounded-none flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                >
                  Update Customer Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
