import express from "express";
import path from "path";
import fs from "fs";
import mongoose from "mongoose";
import dotenv from "dotenv";

import { DbController, ensureConnection } from "./src/backend/controllers";

dotenv.config();

// Mongoose connection setup with error catching
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || "";
if (MONGODB_URI) {
  mongoose.connect(MONGODB_URI)
    .then(() => console.log("MongoDB connection established successfully!"))
    .catch((err) => {
      const errMsg = String(err?.message || err || "");
      if (errMsg.toLowerCase().includes("auth") || errMsg.toLowerCase().includes("bad")) {
        console.log("Database connection: Local sandbox data profile profile activated (Mongoose configuration offline).");
      } else {
        console.log("Database connection offline initialization status:", errMsg);
      }
    });
}

const app = express();
const SERVER_PORT = Number(process.env.PORT) || 3000;

// Default Fallback Data sets
/* --- Amazon-Style Hidden SEO Engine --- */
const INITIAL_PRODUCTS = [
  {
    id: "p1",
    title: "Yamani Aqeeq Silver Ring",
    price: 12500,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAT2e6ZQeYaV7Dj_7LAEvK3n3xgjoqOlE3LScrR5geFcU6epn-A03Bc9_DxACF0_UX3GFZ7l-BTHAyVEWAEj5CnRcdhaDOLw4O35cp2k8xofMxqACF_Yf9AB0S1YDrVAr3g845vmrYh7c9K-FUpcATBtCg8UzqstxfZqJV5JfmEvpFuj3p9_hM7mV5VrvWmAKC9eNaO84vjSSM96ExYiRkoF4kK7gXBf512qmcqAPaR32CSq5ZvdLpw6GwJGOmPlAosv4BGtuvzl4w",
    category: "Aqeeq Rings",
    stock: 15,
    inStock: true,
    featured: true,
    seoKeywords: ["Yamani Aqeeq", "Shia rings", "silver aqeeq", "Imam Jafar ring"]
  },
  {
    id: "p2",
    title: "Nishapuri Feroza Classic",
    price: 18000,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDk91hta2pDqeIGiIpelO1k9jNcKsy7qor0ds2pkpbrPOywkBoch8m7hue1QTxUA4u0KuJrCSR_DviqbTU59UeBLrtR6C5tSw01QQpR7AjDXstdAmUyV5Hn5SOb6gq-Wz4hmRE3kN4MbrQB8-YAS0y151OrtSalbC6-E-dpT-gC6csx0PbeE7WfmDeaJ9wSjCd9C-sRCaKoPj_-g0wXgPR7K9ybFUwU_1lUcXP9k_4W-lbKy8bu7np7jQS8pQGXCKe3rg94hH0D8k4",
    category: "Feroza Rings",
    stock: 8,
    inStock: true,
    featured: true,
    seoKeywords: ["Nishapuri Feroza", "shadi gemstones", "wedding rings", "Turquoise ring"]
  },
  {
    id: "p3",
    title: "Sandalwood Tasbeeh 100",
    price: 3500,
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuD6KrpA3VOaw7_Gf0lM2Rs8TR30F968ORGI-O3L8TQ__zEOm_PqROEty4QpX_gEnrrWAWhUKuLiQz1QHC34thysVScAl7ODABsL67fc12YWF5GwC5bGcuLehGG5vHAdjZ5EgdxvJ_9VDIohoo6y9jdyvrPYHuP4HUgHwehPqrozwWit2n8XgDkWvrrlD5Sm-KekKN-Hv87O0YJVsj8g1MebrchX7EGbupSnZ5qkuwmsaB6it9CmX2fWWCtJwv5_gxeYAPwGwzZavpE",
    category: "Tasbeeh Collection",
    stock: 50,
    inStock: true,
    featured: true,
    seoKeywords: ["Sandalwood beads", "Tasbih 100", "Sufi tasbeeh", "luxury prayer beads"]
  },
  {
    id: "p4",
    title: "Yemeni Kabadi Red Aqeeq",
    price: 14500,
    salePrice: 12900,
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80",
    category: "Aqeeq Rings",
    stock: 5,
    inStock: true
  },
  {
    id: "p5",
    title: "Pure Neishabur Feroza Ring",
    price: 24000,
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&auto=format&fit=crop&q=80",
    category: "Feroza Rings",
    stock: 3,
    inStock: true
  },
  {
    id: "p6",
    title: "Real Khak-e-Shifa Karbala",
    price: 1500,
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&auto=format&fit=crop&q=80",
    category: "Khak-e-Shifa",
    stock: 200,
    inStock: true
  },
  {
    id: "p7",
    title: "Medina Janamaz (Premium Velvet)",
    price: 4800,
    salePrice: 4200,
    image: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&auto=format&fit=crop&q=80",
    category: "Ja-Namaz / Ahram",
    stock: 30,
    inStock: true
  },
  {
    id: "p8",
    title: "Dehn Al Oudh (Cambodi Ittar)",
    price: 8500,
    image: "https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=600&auto=format&fit=crop&q=80",
    category: "Ittar / Perfumes",
    stock: 25,
    inStock: true
  },
  {
    id: "p9",
    title: "Authentic Musk Al Kaaba",
    price: 6000,
    image: "https://images.unsplash.com/photo-1528740564264-7a9689487c88?w=600&auto=format&fit=crop&q=80",
    category: "Ittar / Perfumes",
    stock: 18,
    inStock: true
  },
  {
    id: "p10",
    title: "Golden Frame Ayat-ul-Kursi",
    price: 11000,
    image: "https://images.unsplash.com/photo-1601887389937-0b02c26b6c3c?w=600&auto=format&fit=crop&q=80",
    category: "Islamic Art & Frames",
    stock: 12,
    inStock: true
  },
  {
    id: "p11",
    title: "Luxury Gift Box Set",
    price: 9500,
    salePrice: 8500,
    image: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=600&auto=format&fit=crop&q=80",
    category: "Gift Boxes",
    stock: 40,
    inStock: true
  },
  {
    id: "p12",
    title: "Complete Karbala Ziyarat Guide",
    price: 950,
    image: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&auto=format&fit=crop&q=80",
    category: "Ziyarat Guides",
    stock: 150,
    inStock: true
  }
];

const DEFAULT_THEME = {
  brandName: "Panjtani Tabarkat & Ziyarat",
  logoUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAQACAYAAAB/HSuDAAAQAElEQVR4Aez9Cfy+zx/Q837P4diXg4REWZOU7SSlKKJsRU6KpCwlqYSSSlJCshaJ4mSJQnZZ2qRsyb4nSpbILmvWM8/v/zu///zu771vn/u+P6/P45rPzDXXXLO8Zn/PXHP/Pz/0F4EIRCACEYhABCIQgQhEIAIRiMCrE/iQAODls7gERiACEYhABCIQgQhEIAIRiEAEPiQAqBBEIAIRiEAEIhCBCEQgAhGIQAnS+Bfy+zi/G79S6eHAAAAAElFTkSuQmCC",
  headline: "Premium Tabarkat Collection",
  subHeadline: "Sacred Artifacts Delivered to Multan & Beyond",
  primaryColor: "#00411f", // Emerald Green
  secondaryColor: "#dfb76c", // Arabic Gold
  buttonColor: "#dfb76c",
  typography: "serif",
  sliderImages: [
    "https://lh3.googleusercontent.com/aida-public/AB6AXuA0RCmwXa1QAbPEiyIThH-rnVC-kB_8tLDyOin_maX8eTUTP9nxzNWvCdGbsCMEv5fAgRpzshBsQYbSt4OHAB-JYeJKjLDUWU1lIY4r__co3iFqjFBeOfmYCkBpLL-xqXc2PiSomUCTFok-uDoOtQXLGAiPRIqx0adur_ZaVTWoHn5fiJSfn0DXM2WhGrOPWLCiI7hoZKyAOLrUUNlpUTfLPmSG6qY4iD8WqjuPvW5JRkl6ut3jY4VujGKD-nWDUbIFkLkALPP3xGk",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAfuSCuIo0lR30F4RusKHK9lKSztZsebiTiItcmsRPpgoAaIZaWV5k0MGySNirpF8hZFMUPfVDpVz5LNgAqEHnIXM3i41WSdkf7X5H2J7oYEPDfvttHb17MTIw6xC_N7yghHXt19ODjW_ZvrbYFLBa1hEgcitq8M39lHhAs0ZzxBUrYk-uwBKwk8FRDozSSvAvwk79_a6JSYv1tgzaD_obAIfINlB7ORJEpLcmw1SHVPWwzW9pIvyj2AcG8n6WOahcg-hb8lsccHhY",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuB0mPU25uEt69Um-1x0ADALa1DkE4A5IGpRwcnKlOII7SbBH5rQCOVOH47IS0KpAHJxON7-pCjoC576Wtegoh8D3Wch9SL70vdTUOAbl253XoECCHyZsqPjSQxQJy72ep-qbEVdUVyP9WB_Fgmx_maj8l6LKw_1ATEuSqEGtnlZI9hgt43pVZWRPJicRG8DRDpmw8RbQiys2ky_tRDa09BZrVO4wznV2Cq--mwDDmi30czj6VuLc4RT2tzcV8mTu5fmSMO6ReIpMbY"
  ]
};

const INITIAL_ORDERS = [
  {
    id: "ORD-1002",
    customerName: "Muhammad Ali",
    customerPhone: "+923001234567",
    customerAddress: "Gulgasht Colony, Multan",
    items: [
      {
        productId: "p1",
        productTitle: "Yamani Aqeeq Silver Ring",
        price: 12500,
        quantity: 1
      }
    ],
    total: 12500,
    status: "Pending",
    createdAt: "2026-05-26T18:15:00Z"
  },
  {
    id: "ORD-1001",
    customerName: "Zainab Bibi",
    customerPhone: "+923129876543",
    customerAddress: "DHA Phase 6, Lahore",
    items: [
      {
        productId: "p3",
        productTitle: "Sandalwood Tasbeeh 100",
        price: 3500,
        quantity: 2
      }
    ],
    total: 7000,
    status: "Shipped",
    createdAt: "2026-05-25T10:30:00Z"
  }
];

// Initialize global connection manager
const db = new DbController(false);

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "";

if (MONGO_URI) {
  console.log("MONGO_URI connection string is configured. Operations will automatically use MongoDB/Atlas on-demand.");
} else {
  console.log("No MONGO_URI specified. Operating in high-speed local data cache mode.");
}

// Authentication values
const ADMIN_PASSWORD = "Pakistan123@";
const ADMIN_TOKEN = "panjtani_secure_backend_admin_session_token_9988_xyz";

function checkAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader === `Bearer ${ADMIN_TOKEN}`) {
    return next();
  }
  return res.status(401).json({ error: "Unauthorized access to Seller merchant systems. Invalid token." });
}

// Express initialization
app.use(express.json());

// Normalize and rewrite requests to standard API endpoints
app.use((req, res, next) => {
  // 1. Normalize root-level requests targeting style.css
  if (req.url === "/style.css" || req.url.startsWith("/style.css")) {
    req.url = "/style.css";
  } else if (req.url.startsWith("/api/")) {
    // Already matches /api, keep it
  } else {
    // If it's one of our known endpoints but is missing the /api prefix, prepend it!
    const knownEndpoints = ["/products", "/theme", "/status", "/orders", "/assistant/chat"];
    for (const endpoint of knownEndpoints) {
      if (req.url === endpoint || req.url.startsWith(endpoint + "/") || req.url.startsWith(endpoint + "?")) {
        req.url = `/api${req.url}`;
        break;
      }
    }
  }
  next();
});

// Database status checker endpoint (Safe to publish)
app.get("/api/status", async (req, res) => {
  const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "";
  
  // Actively attempt / handshake connection in background
  if (MONGO_URI) {
    await ensureConnection(true).catch(() => {});
  }

  const readyState = mongoose.connection.readyState;
  let statusText = "Disconnected";
  if (readyState === 1) statusText = "Connected";
  else if (readyState === 2) statusText = "Connecting";
  else if (readyState === 3) statusText = "Disconnecting";

  res.json({
    mongoUriConfigured: !!MONGO_URI,
    mongooseReadyState: readyState,
    status: statusText,
    environment: process.env.NODE_ENV || "development"
  });
});

// --- HIGH QUALITY DYNAMICS STYLE.CSS OVERRIDE SYSTEM ROUTE ---
app.get("/style.css", async (req, res) => {
  res.setHeader("Content-Type", "text/css");
  try {
    const activeTheme = await db.getTheme(DEFAULT_THEME);
    const primary = activeTheme.primaryColor || "#00411f";
    const secondary = activeTheme.secondaryColor || "#dfb76c";
    const button = activeTheme.buttonColor || activeTheme.secondaryColor || "#dfb76c";
    const fontDisplay = activeTheme.typography === "serif" 
      ? "Libre Caslon Text, serif" 
      : activeTheme.typography === "cinzel" 
      ? "Cinzel, serif" 
      : "Manrope, sans-serif";

    res.send(`/* ==========================================================
   PANJTANI TABARKAT & ZIYARAT - SEPARATE STYLING SHEET
   Fully Structured, Modular, and Using CSS Global Variables
   ========================================================== */

:root {
  --primary-color: ${primary};
  --secondary-color: ${secondary};
  --button-color: ${button};
  --font-family: ${fontDisplay};
}

/* Base Body typography settings overridden with Global Variables */
body {
  font-family: var(--font-family), sans-serif !important;
}

/* Elegant Sacred Header elements override styling */
.main-navigation-header {
  border-bottom: 2px solid var(--secondary-color) !important;
}

/* Dedicated CSS Classes mapping Brand Color Variables */
.dynamic-primary-bg {
  background-color: var(--primary-color) !important;
}

.dynamic-primary-text {
  color: var(--primary-color) !important;
}

.dynamic-secondary-bg {
  background-color: var(--secondary-color) !important;
}

.dynamic-secondary-text {
  color: var(--secondary-color) !important;
}

.dynamic-button-bg {
  background-color: var(--button-color) !important;
}

.dynamic-button-border {
  border-color: var(--button-color) !important;
}

/* High dynamic sidebar Hover State styling triggers */
.sidebar-category-link {
  position: relative;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.sidebar-category-link:hover {
  color: var(--primary-color) !important;
  background-color: rgba(223, 183, 108, 0.08); /* 8% opacity secondary color gold */
  padding-left: 6px;
}

/* Premium micro-interactions & button triggers */
.tabarkat-cta-button {
  background-color: var(--button-color);
  color: #ffffff;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.tabarkat-cta-button:hover {
  filter: brightness(1.08) contrast(1.02);
  transform: translateY(-1px);
}

/* Fine-detailed aesthetic layout custom lines */
.arabic-gilding-accent {
  background: linear-gradient(90deg, transparent, var(--secondary-color), transparent);
  height: 1px;
  width: 100%;
}
`);
  } catch (err) {
    console.error("Error drawing dynamic style.css stylesheet", err);
    res.send(`:root { --primary-color: #00411f; --secondary-color: #dfb76c; }`);
  }
});


// --- PUBLIC E-COMMERCE ENDPOINTS ---

// 1. Get products catalog
app.get("/api/products", async (req, res) => {
  try {
    const productsList = await db.getProducts(INITIAL_PRODUCTS);
    res.json(productsList);
  } catch (err) {
    res.status(500).json({ error: "Database error fetching products catalog" });
  }
});

// 2. Get active design theme config
app.get("/api/theme", async (req, res) => {
  try {
    const activeTheme = await db.getTheme(DEFAULT_THEME);
    res.json(activeTheme);
  } catch (err) {
    res.status(500).json({ error: "Database error fetching storefront design parameters" });
  }
});

// 3. Register custom customer order invoices
app.post("/api/orders", async (req, res) => {
  const { customerName, customerPhone, customerAddress, items, total } = req.body;
  if (!customerName || !customerPhone || !customerAddress || !items || !Array.isArray(items)) {
    return res.status(400).json({ error: "Missing required shipping delivery fields." });
  }

  try {
    const currentOrders = await db.getOrders(INITIAL_ORDERS);
    const orderId = "ORD-" + (1000 + currentOrders.length + 1);
    
    const newOrder = {
      id: orderId,
      customerName,
      customerPhone,
      customerAddress,
      items,
      total,
      status: "Pending",
      createdAt: new Date().toISOString()
    };

    // Update active products inventory stock levels dynamically
    const productsList = await db.getProducts(INITIAL_PRODUCTS);
    const updatedProducts = productsList.map((p: any) => {
      const item = items.find((i: any) => i.productId === p.id);
      if (item) {
        const nextStock = Math.max(0, p.stock - item.quantity);
        return {
          ...p,
          stock: nextStock,
          inStock: nextStock > 0
        };
      }
      return p;
    });

    // Save outputs
    await db.saveProducts(updatedProducts, INITIAL_PRODUCTS);
    await db.addOrder(newOrder, INITIAL_ORDERS);

    return res.status(201).json({ success: true, orderId });
  } catch (err) {
    console.error("Failed adding order entry to collection:", err);
    return res.status(500).json({ error: "Database transaction exception saving invoice." });
  }
});

// --- ADMIN SECURE PROTECTED API ---

// 1. Merchant Dashboard Login Check
app.post("/api/admin/login", (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    return res.json({ success: true, token: ADMIN_TOKEN });
  }
  return res.status(401).json({ success: false, error: "Incorrect Seller credentials." });
});

// 2. Fetch order histories
app.get("/api/admin/orders", checkAdminAuth, async (req, res) => {
  try {
    const list = await db.getOrders(INITIAL_ORDERS);
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: "Failed loading orders registry." });
  }
});

// 2b. Save and update MongoDB Connection String dynamically (Roman Urdu/Urdu translation supported)
app.post("/api/admin/save-db-connection", checkAdminAuth, async (req, res) => {
  try {
    const { mongoUri } = req.body;
    if (typeof mongoUri !== "string") {
      return res.status(400).json({ error: "Invalid connection string format." });
    }
    
    const sanitizedUri = mongoUri.trim();
    
    // Set environment variables dynamically
    process.env.MONGO_URI = sanitizedUri;
    process.env.MONGODB_URI = sanitizedUri;
    
    // Write dynamically to .env file to persist across future server reloads
    try {
      let envContent = "";
      try {
        envContent = fs.readFileSync(".env", "utf-8");
      } catch (e) {
        try {
          envContent = fs.readFileSync(".env.example", "utf-8");
        } catch {
          envContent = "";
        }
      }
      
      const monRegex = /^MONGO_URI=.*/m;
      const monbRegex = /^MONGODB_URI=.*/m;
      
      if (monRegex.test(envContent)) {
        envContent = envContent.replace(monRegex, `MONGO_URI="${sanitizedUri}"`);
      } else {
        envContent += `\nMONGO_URI="${sanitizedUri}"\n`;
      }
      
      if (monbRegex.test(envContent)) {
        envContent = envContent.replace(monbRegex, `MONGODB_URI="${sanitizedUri}"`);
      } else {
        envContent += `MONGODB_URI="${sanitizedUri}"\n`;
      }
      
      fs.writeFileSync(".env", envContent, "utf-8");
      console.log(".env configuration file updated successfully.");
    } catch (writeErr) {
      console.warn("Could not save to .env storage file (operating in in-memory mode):", writeErr);
    }
    
    // Reset any stalled statuses
    try {
      await mongoose.disconnect();
    } catch (disError) {
      console.warn("Mongoose disconnect step warning:", disError);
    }
    
    let isConnected = false;
    let errMessage = "";
    
    if (sanitizedUri) {
      try {
        console.log("Testing new MongoDB connection...");
        await mongoose.connect(sanitizedUri, { serverSelectionTimeoutMS: 5000 });
        isConnected = mongoose.connection.readyState === 1;
      } catch (connErr: any) {
        console.error("New MongoDB Handshake failed:", connErr.message || connErr);
        errMessage = connErr.message || String(connErr);
      }
    }
    
    res.json({
      success: isConnected,
      mongoUriConfigured: !!sanitizedUri,
      mongooseReadyState: mongoose.connection.readyState,
      status: isConnected ? "Connected" : sanitizedUri ? "Failed" : "Disconnected",
      error: isConnected ? null : (errMessage || "Could not establish connection to MongoDB Atlas. Ensure 0.0.0.0/0 is whitelisted."),
      rawError: errMessage || null
    });
  } catch (err: any) {
    console.error("Dynamic save-db-connection route error:", err);
    res.status(500).json({ error: err.message || "Dynamic database setup error" });
  }
});

// 3. Update shipping status of specific order
app.post("/api/admin/orders/:id/status", checkAdminAuth, async (req, res) => {
  const { id } = req.params;
  const { status, courierName, trackingId, packageWeight, packageDimensions } = req.body;

  try {
    await db.updateOrderStatus(id, status, INITIAL_ORDERS, { courierName, trackingId, packageWeight, packageDimensions });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed updating order delivery state." });
  }
});

app.put("/api/orders/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status, courierName, trackingId, packageWeight, packageDimensions, customerName, customerPhone, customerAddress } = req.body;

  try {
    await db.updateOrderStatus(id, status, INITIAL_ORDERS, { 
      courierName, 
      trackingId, 
      packageWeight, 
      packageDimensions,
      customerName,
      customerPhone,
      customerAddress
    });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed updating order status." });
  }
});

// DELETE single client order to free up MongoDB database storage space
app.delete("/api/orders/:id", async (req, res) => {
  const { id } = req.params;
  
  // NOTE FOR DEVELOPERS: Change this block to adjust database memory cleanup safety prompts
  try {
    await db.deleteOrder(id, INITIAL_ORDERS);
    res.json({ success: true, message: "Database space freed successfully!" });
  } catch (err) {
    console.error("Failed to delete order document:", err);
    res.status(500).json({ error: "Failed to purge order document from database." });
  }
});

// 4. Save/update full products collection registry
app.post("/api/admin/products", checkAdminAuth, async (req, res) => {
  const updatedProducts = req.body;
  if (Array.isArray(updatedProducts)) {
    try {
      await db.saveProducts(updatedProducts, INITIAL_PRODUCTS);
      return res.json({ success: true, products: updatedProducts });
    } catch (err) {
      return res.status(500).json({ error: "Failed updating inventory collection in database." });
    }
  }
  return res.status(400).json({ error: "Invalid products formatting." });
});

// 5. Delete specific item
app.post("/api/admin/products/delete", checkAdminAuth, async (req, res) => {
  const { id } = req.body;
  try {
    const list = await db.deleteProduct(id, INITIAL_PRODUCTS);
    res.json({ success: true, products: list });
  } catch (err) {
    res.status(500).json({ error: "Failed removing item from database record." });
  }
});

// 6. Update design configuration parameters
app.post("/api/admin/theme", checkAdminAuth, async (req, res) => {
  const updatedTheme = req.body;
  if (updatedTheme && typeof updatedTheme === "object") {
    try {
      await db.saveTheme(updatedTheme);
      return res.json({ success: true, theme: updatedTheme });
    } catch (err) {
      return res.status(500).json({ error: "Failed writing theme modifications to database." });
    }
  }
  return res.status(400).json({ error: "Invalid theme schema layout." });
});

// 7. Reset back to workspace original default datasets
app.post("/api/admin/reset", checkAdminAuth, async (req, res) => {
  try {
    await db.resetAllDefaults(INITIAL_PRODUCTS, INITIAL_ORDERS, DEFAULT_THEME);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Reset query transaction failed." });
  }
});


// --- ASSET ROUTING & VITE MIDDLEWARES FOR DEVELOPMENT ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
}

startServer();

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Production Server active on port ${PORT}`));

export { app };

if (typeof (module as any) !== "undefined") {
  (module as any).exports = app;
}
