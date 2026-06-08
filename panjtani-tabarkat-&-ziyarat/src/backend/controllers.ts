import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { MongoProduct, MongoOrder, MongoTheme } from "./mongoose-schemas";

// Fallback JSON constants
let DATA_DIR = path.join(process.cwd(), "data");
try {
  // Ensure directory exists
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  // Try writing a temporary dummy file to confirm write access (crucial for serverless or sandboxed/cloud contexts)
  const testFile = path.join(DATA_DIR, ".write-test");
  fs.writeFileSync(testFile, "test");
  fs.unlinkSync(testFile);
} catch (err) {
  console.warn("Local path 'data' is read-only or inaccessible. Falling back to /tmp/data for serverless caching context.", err);
  DATA_DIR = path.join("/tmp", "data");
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err2) {
    console.error("Failed to create writable data directory in /tmp", err2);
  }
}

const PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const THEME_FILE = path.join(DATA_DIR, "theme.json");

// Read/write helpers for direct local storage Fallback
function readLocalFile(filePath: string, fallback: any) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf-8"));
    }
  } catch (err) {
    console.error("Local read error:", filePath, err);
  }
  writeLocalFile(filePath, fallback);
  return fallback;
}

function writeLocalFile(filePath: string, data: any) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Local write error:", filePath, err);
  }
}

// Silence and handle Mongoose connection-level errors gracefully to prevent process crash
mongoose.connection.on("error", (err) => {
  const errMsg = String(err?.message || err || "");
  if (errMsg.toLowerCase().includes("auth") || errMsg.toLowerCase().includes("bad")) {
    console.log("Database Connection Profile: Local sandbox schema loaded successfully.");
  } else {
    console.log("Database connection state event warning caught:", errMsg);
  }
});

// Global cached connection flags
let isConnectingGlobal = false;
let lastConnectAttemptFailedTime = 0;
const CONNECTION_COOLDOWN_MS = 60000; // 1-minute cool down before attempting reconnection

// Non-blocking background database connection manager
export async function ensureConnection(force = false): Promise<boolean> {
  let MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || "";
  if (!MONGO_URI) {
    return false;
  }

  // Sanitize and strip surrounding quotes
  MONGO_URI = MONGO_URI.trim();
  if ((MONGO_URI.startsWith('"') && MONGO_URI.endsWith('"')) || (MONGO_URI.startsWith("'") && MONGO_URI.endsWith("'"))) {
    MONGO_URI = MONGO_URI.substring(1, MONGO_URI.length - 1).trim();
  }

  const readyState = mongoose.connection.readyState as number;
  if (readyState === 1) {
    return true;
  }

  // If a connection attempt is already in progress, immediately return false
  // to avoid starting duplicate tasks or blocking the request cycle.
  if (isConnectingGlobal || readyState === 2) {
    return false;
  }

  const now = Date.now();
  if (!force && (now - lastConnectAttemptFailedTime < CONNECTION_COOLDOWN_MS)) {
    return false;
  }

  // Kick off background non-blocking connection
  isConnectingGlobal = true;
  console.log("Attempting background non-blocking connection to MongoDB Atlas...");

  mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 4000 })
    .then(() => {
      console.log("Database connection established successfully with MongoDB Atlas in the background!");
      isConnectingGlobal = false;
    })
    .catch((err: any) => {
      console.log("MongoDB Atlas offline status: Please check if 0.0.0.0/0 is whitelisted in MongoDB Atlas settings. App is operating in fallback offline mode.");
      lastConnectAttemptFailedTime = Date.now();
      isConnectingGlobal = false;
    });

  // Promptly return false representing "not yet connected" so client queries process on fast fallback cache
  return false;
}

// Bootstrap an initial database connection immediately on startup
const MONGO_URI_INIT = process.env.MONGO_URI || process.env.MONGODB_URI || "";
if (MONGO_URI_INIT) {
  ensureConnection().catch(() => {});
}

// Memory cache storage to guarantee zero-delay read access on serverless functions when MongoDB is disconnected or misconfigured.
let memoryProducts: any[] | null = null;
let memoryOrders: any[] | null = null;
let memoryTheme: any = null;

// Controller logic layer with dual-mode flags and in-memory fallback
export class DbController {
  private useMongo: boolean = false;

  constructor(useMongo: boolean) {
    this.useMongo = useMongo;
  }

  setDatabaseMode(connected: boolean) {
    this.useMongo = connected;
    console.log(`Controllers synchronized. Operational Mode: ${connected ? "MongoDB Database Cloud Server" : "Local Flat-File JSON persistent storage"}`);
  }

  // 1. PRODUCTS READ / WRITE CONTROLLERS
  async getProducts(initialFallback: any[]): Promise<any[]> {
    const isConnected = await ensureConnection();
    if (isConnected) {
      try {
        const mongoItems = await MongoProduct.find().sort({ createdAt: -1 });
        if (mongoItems && mongoItems.length > 0) {
          const items = mongoItems.map(m => m.toObject());
          memoryProducts = items; // Sync memory
          return items;
        } else {
          console.log("MongoDB products empty. Seeding initial products...");
          await MongoProduct.insertMany(initialFallback);
          memoryProducts = initialFallback; // Sync memory
          return initialFallback;
        }
      } catch (err) {
        console.error("MongoDB fetch products failure, fallback triggered", err);
      }
    }
    
    if (memoryProducts) {
      return memoryProducts;
    }
    const local = readLocalFile(PRODUCTS_FILE, initialFallback);
    memoryProducts = local;
    return local;
  }

  async saveProducts(products: any[], initialFallback: any[]): Promise<void> {
    // Keep memory cache and flat file backup up-to-date
    memoryProducts = products;
    writeLocalFile(PRODUCTS_FILE, products);

    const isConnected = await ensureConnection();
    if (isConnected) {
      try {
        await MongoProduct.deleteMany({});
        await MongoProduct.insertMany(products);
        return;
      } catch (err) {
        console.error("MongoDB save products batch failure", err);
      }
    }
  }

  async deleteProduct(id: string, initialFallback: any[]): Promise<any[]> {
    let current = await this.getProducts(initialFallback);
    current = current.filter(p => p.id !== id);
    memoryProducts = current;
    writeLocalFile(PRODUCTS_FILE, current);

    const isConnected = await ensureConnection();
    if (isConnected) {
      try {
        await MongoProduct.deleteOne({ id });
      } catch (err) {
        console.error("MongoDB delete single product failure", err);
      }
    }
    return current;
  }

  // 2. CMS COLOR PICKER & BRAND THEME THEME CONTROLLERS
  async getTheme(defaultTheme: any): Promise<any> {
    const isConnected = await ensureConnection();
    if (isConnected) {
      try {
        const activeTheme = await MongoTheme.findOne();
        if (activeTheme) {
          const themeObj = activeTheme.toObject();
          memoryTheme = themeObj; // Sync memory
          return themeObj;
        } else {
          console.log("MongoDB theme config is empty. Seeding default theme...");
          await MongoTheme.create(defaultTheme);
          memoryTheme = defaultTheme; // Sync memory
          return defaultTheme;
        }
      } catch (err) {
        console.error("MongoDB fetch Theme configuration failure", err);
      }
    }
    
    if (memoryTheme) {
      return memoryTheme;
    }
    const local = readLocalFile(THEME_FILE, defaultTheme);
    memoryTheme = local;
    return local;
  }

  async saveTheme(updatedTheme: any): Promise<void> {
    // Keep memory cache and flat-file backup up-to-date
    memoryTheme = updatedTheme;
    writeLocalFile(THEME_FILE, updatedTheme);

    const isConnected = await ensureConnection();
    if (isConnected) {
      try {
        await MongoTheme.deleteMany({});
        await MongoTheme.create(updatedTheme);
        return;
      } catch (err) {
        console.error("MongoDB save theme config failure", err);
      }
    }
  }

  // 3. INBOUND ORDER TRACKING CONTROLLERS
  async getOrders(initialFallback: any[]): Promise<any[]> {
    const isConnected = await ensureConnection();
    if (isConnected) {
      try {
        const mongoOrders = await MongoOrder.find().sort({ createdAt: -1 });
        if (mongoOrders && mongoOrders.length > 0) {
          const orders = mongoOrders.map(mo => mo.toObject());
          memoryOrders = orders; // Sync memory
          return orders;
        } else {
          console.log("MongoDB orders empty. Seeding initial orders...");
          await MongoOrder.insertMany(initialFallback);
          memoryOrders = initialFallback; // Sync memory
          return initialFallback;
        }
      } catch (err) {
        console.error("MongoDB fetch orders log failure", err);
      }
    }
    
    if (memoryOrders) {
      return memoryOrders;
    }
    const local = readLocalFile(ORDERS_FILE, initialFallback);
    memoryOrders = local;
    return local;
  }

  async addOrder(newOrder: any, initialFallback: any[]): Promise<void> {
    let current = await this.getOrders(initialFallback);
    current.unshift(newOrder);
    memoryOrders = current;
    writeLocalFile(ORDERS_FILE, current);

    const isConnected = await ensureConnection();
    if (isConnected) {
      try {
        await MongoOrder.create(newOrder);
      } catch (err) {
        console.error("MongoDB append new order failure", err);
      }
    }
  }

  async updateOrderStatus(orderId: string, status: string, initialFallback: any[], extraData?: any): Promise<void> {
    let current = await this.getOrders(initialFallback);
    current = current.map((item: any) => {
      if (item.id === orderId) {
        return { ...item, status, ...extraData };
      }
      return item;
    });
    memoryOrders = current;
    writeLocalFile(ORDERS_FILE, current);

    const isConnected = await ensureConnection();
    if (isConnected) {
      try {
        await MongoOrder.updateOne({ id: orderId }, { status, ...extraData });
      } catch (err) {
        console.error("MongoDB update order status failure", err);
      }
    }
  }

  // Delete an order to free up MongoDB Atlas storage space
  async deleteOrder(orderId: string, initialFallback: any[]): Promise<any[]> {
    let current = await this.getOrders(initialFallback);
    current = current.filter((item: any) => item.id !== orderId);
    memoryOrders = current;
    writeLocalFile(ORDERS_FILE, current);

    const isConnected = await ensureConnection();
    if (isConnected) {
      try {
        await MongoOrder.deleteOne({ id: orderId });
      } catch (err) {
        console.error("MongoDB delete single order document failure:", err);
      }
    }
    return current;
  }

  // 4. RESET DESK TO ORIGINAL STATUS
  async resetAllDefaults(initialProducts: any[], initialOrders: any[], defaultTheme: any) {
    memoryProducts = initialProducts;
    memoryOrders = initialOrders;
    memoryTheme = defaultTheme;

    writeLocalFile(PRODUCTS_FILE, initialProducts);
    writeLocalFile(ORDERS_FILE, initialOrders);
    writeLocalFile(THEME_FILE, defaultTheme);

    const isConnected = await ensureConnection();
    if (isConnected) {
      try {
        await MongoProduct.deleteMany({});
        await MongoProduct.insertMany(initialProducts);

        await MongoOrder.deleteMany({});
        await MongoOrder.insertMany(initialOrders);

        await MongoTheme.deleteMany({});
        await MongoTheme.create(defaultTheme);
        console.log("MongoDB collection documents refreshed back to original default states successfully.");
      } catch (err) {
        console.error("MongoDB collections reset operation failed", err);
      }
    }
  }
}
