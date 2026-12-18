import fs from 'node:fs';
import path from 'node:path';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  DeleteCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';
import { PRODUCTS } from '../src/data/catalog.ts';
import type {
  CartItem,
  Coupon,
  Order,
  Product,
  QuizResult,
  UserProfile,
} from '../src/types.ts';
import { hashPassword } from './auth.ts';

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

interface LocalDatabaseSchema {
  users: Record<string, StoredUser>;
  products: Product[];
  wishlists: Record<string, string[]>;
  carts: Record<string, CartItem[]>;
  orders: Record<string, Order[]>;
  coupons: Record<string, Coupon[]>;
  quizResults: Record<string, QuizResult[]>;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'sri_anandha_store.json');

const TABLE_PREFIX = process.env.DYNAMODB_TABLE_PREFIX?.trim() || 'SriAnandha_';
export const DYNAMODB_TABLES = {
  users: `${TABLE_PREFIX}Users`,
  products: `${TABLE_PREFIX}Products`,
  wishlist: `${TABLE_PREFIX}Wishlist`,
  cart: `${TABLE_PREFIX}Cart`,
  orders: `${TABLE_PREFIX}Orders`,
  coupons: `${TABLE_PREFIX}Coupons`,
};

class StoreEngine {
  private storageMode: 'dynamodb' | 'demo-local' = 'demo-local';
  private docClient: DynamoDBDocumentClient | null = null;
  private localCache: LocalDatabaseSchema | null = null;

  constructor() {
    this.init();
  }

  private init(): void {
    const awsRegion = process.env.AWS_REGION?.trim();
    if (awsRegion) {
      try {
        // Uses AWS SDK default credential provider chain (EC2 IAM Role automatically)
        const client = new DynamoDBClient({ region: awsRegion });
        this.docClient = DynamoDBDocumentClient.from(client);
        this.storageMode = 'dynamodb';
        return;
      } catch {
        this.storageMode = 'demo-local';
      }
    }
    this.storageMode = 'demo-local';
    this.ensureLocalStore();
  }

  getMode(): 'dynamodb' | 'demo-local' {
    return this.storageMode;
  }

  private ensureLocalStore(): LocalDatabaseSchema {
    if (this.localCache) return this.localCache;

    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DATA_FILE)) {
      try {
        const raw = fs.readFileSync(DATA_FILE, 'utf8');
        const parsed = JSON.parse(raw) as LocalDatabaseSchema;
        // Keep catalog products synced with latest code definitions
        parsed.products = PRODUCTS;
        this.localCache = parsed;
        return this.localCache;
      } catch {
        // Fall through to re-seed cleanly if corrupted
      }
    }

    const demoUserId = 'user-demo-ananya';
    const seed: LocalDatabaseSchema = {
      users: {
        [demoUserId]: {
          userId: demoUserId,
          name: 'Ananya Sundaram',
          email: 'ananya@srianandha.in',
          phone: '+91 98401 22489',
          city: 'Chennai, Tamil Nadu',
          createdAt: new Date().toISOString(),
          passwordHash: hashPassword('BridalGold2026'),
        },
      },
      products: PRODUCTS,
      wishlists: {
        [demoUserId]: ['lakshmi-temple-haram', 'kemp-bell-jhumkas'],
      },
      carts: {
        [demoUserId]: [
          {
            productId: 'kasu-mala-22k',
            quantity: 1,
            addedAt: new Date().toISOString(),
          },
        ],
      },
      orders: {
        [demoUserId]: [
          {
            orderId: 'SAJ-2026-1042',
            userId: demoUserId,
            items: [
              {
                productId: 'surya-netti-chutti',
                name: 'Surya Prabha Bridal Netti Chutti',
                category: 'Maang Tikka',
                price: 94500,
                quantity: 1,
                imageUrl: '/src/assets/images/surya_netti_chutti_1797612762351.jpg',
              },
            ],
            subtotal: 94500,
            discountAmount: 0,
            gstAmount: 2835,
            shippingFee: 0,
            totalAmount: 97335,
            paymentMethod: 'UPI',
            shippingAddress: {
              fullName: 'Ananya Sundaram',
              phone: '+91 98401 22489',
              street: '14 Poes Garden, Alwarpet',
              city: 'Chennai',
              state: 'Tamil Nadu',
              postalCode: '600086',
            },
            status: 'Delivered',
            createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
          },
        ],
      },
      coupons: {
        [demoUserId]: [
          {
            code: 'ANANDHA10-HERITAGE',
            discountPercent: 10,
            label: 'South Indian Heritage Quiz 10% Bridal Privilege',
            isUsed: false,
            issuedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString(),
          },
        ],
      },
      quizResults: {
        [demoUserId]: [
          {
            id: 'quiz-demo-1',
            score: 6,
            totalQuestions: 6,
            passed: true,
            couponCode: 'ANANDHA10-HERITAGE',
            completedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
          },
        ],
      },
    };

    this.localCache = seed;
    this.persistLocal();
    return this.localCache;
  }

  private persistLocal(): void {
    if (!this.localCache) return;
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(this.localCache, null, 2), 'utf8');
  }

  async getProducts(): Promise<Product[]> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        const res = await this.docClient.send(
          new ScanCommand({ TableName: DYNAMODB_TABLES.products })
        );
        if (res.Items && res.Items.length > 0) {
          return res.Items as Product[];
        }
      } catch {
        // Fallback smoothly to local catalog
      }
    }
    return this.ensureLocalStore().products;
  }

  async getUserByEmail(email: string): Promise<StoredUser | null> {
    const normalized = email.trim().toLowerCase();
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        const res = await this.docClient.send(
          new ScanCommand({
            TableName: DYNAMODB_TABLES.users,
            FilterExpression: 'email = :email',
            ExpressionAttributeValues: { ':email': normalized },
          })
        );
        if (res.Items && res.Items.length > 0) {
          return res.Items[0] as StoredUser;
        }
        return null;
      } catch {
        // Fallback to local
      }
    }
    const db = this.ensureLocalStore();
    return Object.values(db.users).find((u) => u.email.toLowerCase() === normalized) || null;
  }

  async getUserById(userId: string): Promise<StoredUser | null> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        const res = await this.docClient.send(
          new GetCommand({
            TableName: DYNAMODB_TABLES.users,
            Key: { userId },
          })
        );
        return (res.Item as StoredUser) || null;
      } catch {
        // Fallback
      }
    }
    return this.ensureLocalStore().users[userId] || null;
  }

  async saveUser(user: StoredUser): Promise<void> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        await this.docClient.send(
          new PutCommand({
            TableName: DYNAMODB_TABLES.users,
            Item: user,
          })
        );
        return;
      } catch {
        // Fallback
      }
    }
    const db = this.ensureLocalStore();
    db.users[user.userId] = user;
    this.persistLocal();
  }

  async getWishlist(userId: string): Promise<string[]> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        const res = await this.docClient.send(
          new QueryCommand({
            TableName: DYNAMODB_TABLES.wishlist,
            KeyConditionExpression: 'userId = :uid',
            ExpressionAttributeValues: { ':uid': userId },
          })
        );
        return (res.Items || []).map((i) => String(i.productId));
      } catch {
        // Fallback
      }
    }
    return this.ensureLocalStore().wishlists[userId] || [];
  }

  async addToWishlist(userId: string, productId: string): Promise<string[]> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        await this.docClient.send(
          new PutCommand({
            TableName: DYNAMODB_TABLES.wishlist,
            Item: { userId, productId, addedAt: new Date().toISOString() },
          })
        );
        return this.getWishlist(userId);
      } catch {
        // Fallback
      }
    }
    const db = this.ensureLocalStore();
    const list = db.wishlists[userId] || [];
    if (!list.includes(productId)) {
      db.wishlists[userId] = [...list, productId];
      this.persistLocal();
    }
    return db.wishlists[userId];
  }

  async removeFromWishlist(userId: string, productId: string): Promise<string[]> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        await this.docClient.send(
          new DeleteCommand({
            TableName: DYNAMODB_TABLES.wishlist,
            Key: { userId, productId },
          })
        );
        return this.getWishlist(userId);
      } catch {
        // Fallback
      }
    }
    const db = this.ensureLocalStore();
    db.wishlists[userId] = (db.wishlists[userId] || []).filter((id) => id !== productId);
    this.persistLocal();
    return db.wishlists[userId];
  }

  async getCart(userId: string): Promise<CartItem[]> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        const res = await this.docClient.send(
          new QueryCommand({
            TableName: DYNAMODB_TABLES.cart,
            KeyConditionExpression: 'userId = :uid',
            ExpressionAttributeValues: { ':uid': userId },
          })
        );
        return (res.Items || []) as CartItem[];
      } catch {
        // Fallback
      }
    }
    return this.ensureLocalStore().carts[userId] || [];
  }

  async upsertCartItem(userId: string, productId: string, quantityDeltaOrSet: number, mode: 'add' | 'set'): Promise<CartItem[]> {
    const current = await this.getCart(userId);
    const existing = current.find((c) => c.productId === productId);
    const nextQty =
      mode === 'add'
        ? (existing?.quantity || 0) + quantityDeltaOrSet
        : quantityDeltaOrSet;

    if (nextQty <= 0) {
      return this.removeCartItem(userId, productId);
    }

    const updatedItem: CartItem = {
      productId,
      quantity: Math.min(nextQty, 10),
      addedAt: existing?.addedAt || new Date().toISOString(),
    };

    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        await this.docClient.send(
          new PutCommand({
            TableName: DYNAMODB_TABLES.cart,
            Item: { userId, ...updatedItem },
          })
        );
        return this.getCart(userId);
      } catch {
        // Fallback
      }
    }

    const db = this.ensureLocalStore();
    const list = db.carts[userId] || [];
    const idx = list.findIndex((c) => c.productId === productId);
    if (idx >= 0) {
      list[idx] = updatedItem;
    } else {
      list.push(updatedItem);
    }
    db.carts[userId] = list;
    this.persistLocal();
    return db.carts[userId];
  }

  async removeCartItem(userId: string, productId: string): Promise<CartItem[]> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        await this.docClient.send(
          new DeleteCommand({
            TableName: DYNAMODB_TABLES.cart,
            Key: { userId, productId },
          })
        );
        return this.getCart(userId);
      } catch {
        // Fallback
      }
    }
    const db = this.ensureLocalStore();
    db.carts[userId] = (db.carts[userId] || []).filter((c) => c.productId !== productId);
    this.persistLocal();
    return db.carts[userId];
  }

  async clearCart(userId: string): Promise<void> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        const items = await this.getCart(userId);
        for (const item of items) {
          await this.docClient.send(
            new DeleteCommand({
              TableName: DYNAMODB_TABLES.cart,
              Key: { userId, productId: item.productId },
            })
          );
        }
        return;
      } catch {
        // Fallback
      }
    }
    const db = this.ensureLocalStore();
    db.carts[userId] = [];
    this.persistLocal();
  }

  async getCoupons(userId: string): Promise<Coupon[]> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        const res = await this.docClient.send(
          new QueryCommand({
            TableName: DYNAMODB_TABLES.coupons,
            KeyConditionExpression: 'userId = :uid',
            ExpressionAttributeValues: { ':uid': userId },
          })
        );
        return (res.Items || []) as Coupon[];
      } catch {
        // Fallback
      }
    }
    return this.ensureLocalStore().coupons[userId] || [];
  }

  async saveCoupon(userId: string, coupon: Coupon): Promise<void> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        await this.docClient.send(
          new PutCommand({
            TableName: DYNAMODB_TABLES.coupons,
            Item: { userId, ...coupon },
          })
        );
        return;
      } catch {
        // Fallback
      }
    }
    const db = this.ensureLocalStore();
    const list = db.coupons[userId] || [];
    const idx = list.findIndex((c) => c.code === coupon.code);
    if (idx >= 0) {
      list[idx] = coupon;
    } else {
      list.unshift(coupon);
    }
    db.coupons[userId] = list;
    this.persistLocal();
  }

  async getQuizResults(userId: string): Promise<QuizResult[]> {
    return this.ensureLocalStore().quizResults[userId] || [];
  }

  async saveQuizResult(userId: string, result: QuizResult): Promise<void> {
    const db = this.ensureLocalStore();
    const list = db.quizResults[userId] || [];
    list.unshift(result);
    db.quizResults[userId] = list;
    this.persistLocal();
  }

  async getOrders(userId: string): Promise<Order[]> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        const res = await this.docClient.send(
          new QueryCommand({
            TableName: DYNAMODB_TABLES.orders,
            KeyConditionExpression: 'userId = :uid',
            ExpressionAttributeValues: { ':uid': userId },
          })
        );
        return ((res.Items || []) as Order[]).sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt)
        );
      } catch {
        // Fallback
      }
    }
    return this.ensureLocalStore().orders[userId] || [];
  }

  async saveOrder(order: Order): Promise<void> {
    if (this.storageMode === 'dynamodb' && this.docClient) {
      try {
        await this.docClient.send(
          new PutCommand({
            TableName: DYNAMODB_TABLES.orders,
            Item: order,
          })
        );
        return;
      } catch {
        // Fallback
      }
    }
    const db = this.ensureLocalStore();
    const list = db.orders[order.userId] || [];
    list.unshift(order);
    db.orders[order.userId] = list;
    this.persistLocal();
  }
}

export const dbStore = new StoreEngine();
