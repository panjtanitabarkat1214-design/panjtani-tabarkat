export interface Product {
  id: string;
  title: string;
  description?: string;
  price: number;
  salePrice?: number;
  image: string;
  category: string;
  stock: number;
  inStock: boolean;
  featured?: boolean;
  images?: string[];
  seoKeywords?: string[];
}

export interface OrderItem {
  productId: string;
  productTitle: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItem[];
  total: number;
  status: 'Pending' | 'Ready to Ship' | 'Shipped' | 'Delivered' | 'Canceled';
  createdAt: string;
  courierName?: string;
  trackingId?: string;
  packageWeight?: number;
  packageDimensions?: string;
}

export interface SlideItem {
  id: string;
  image: string;
  headline?: string;
  subHeadline?: string;
  ctaLink?: string;
}

export interface ThemeConfig {
  brandName: string;
  logoUrl: string;
  headline: string;
  subHeadline: string;
  primaryColor: string; // hex
  secondaryColor: string; // hex
  buttonColor: string; // hex
  typography: 'serif' | 'sans' | 'cinzel';
  sliderImages: string[];
  sliderItems?: SlideItem[];
  googleAdSenseCode?: string;
  collections?: string[];
}
