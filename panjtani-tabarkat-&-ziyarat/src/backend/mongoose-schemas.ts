import mongoose from "mongoose";

// Product Database Schema Setup
export const productSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  salePrice: Number,
  image: { type: String, required: true },
  category: { type: String, required: true },
  stock: { type: Number, required: true, default: 0 },
  inStock: { type: Boolean, required: true, default: true },
  featured: { type: Boolean, default: false },
  images: [String],
  seoKeywords: { type: [String], default: [] }
}, { timestamps: true });

// Order Invoice Database Schema Setup
export const orderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  customerName: { type: String, required: true },
  customerPhone: { type: String, required: true },
  customerAddress: { type: String, required: true },
  items: [{
    productId: { type: String, required: true },
    productTitle: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true }
  }],
  total: { type: Number, required: true },
  status: { type: String, enum: ['Pending', 'Ready to Ship', 'Shipped', 'Delivered', 'Canceled'], default: 'Pending' },
  courierName: { type: String },
  trackingId: { type: String },
  packageWeight: { type: Number },
  packageDimensions: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// Store Design and CMS layout Configuration Schema Setup
export const themeSchema = new mongoose.Schema({
  brandName: { type: String, required: true },
  logoUrl: { type: String, required: true },
  headline: { type: String, required: true },
  subHeadline: { type: String, required: true },
  primaryColor: { type: String, required: true },
  secondaryColor: { type: String, required: true },
  buttonColor: { type: String, required: true },
  typography: { type: String, required: true },
  sliderImages: [String],
  sliderItems: [{
    id: String,
    image: String,
    headline: String,
    subHeadline: String,
    ctaLink: String
  }],
  googleAdSenseCode: String,
  collections: [String]
}, { timestamps: true });

// Exports Compilation Models (Safe Multi-Load Check)
export const MongoProduct = mongoose.models.Product || mongoose.model("Product", productSchema);
export const MongoOrder = mongoose.models.Order || mongoose.model("Order", orderSchema);
export const MongoTheme = mongoose.models.Theme || mongoose.model("Theme", themeSchema);
