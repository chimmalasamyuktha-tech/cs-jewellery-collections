import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { PRODUCTS } from './src/data/catalog.ts';
import { JEWELRY_QUIZ_QUESTIONS } from './src/data/quiz.ts';
import type {
  Coupon,
  Order,
  OrderItem,
  QuizResult,
  ShippingAddress,
  UserProfile,
} from './src/types.ts';
import { chatWithJewelryStylist, visualJewelrySearch, type ChatTurn } from './server/ai.ts';
import {
  hashPassword,
  requireAuth,
  signAuthToken,
  verifyAuthToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth.ts';
import { dbStore, DYNAMODB_TABLES, type StoredUser } from './server/db.ts';

dotenv.config();

const PORT = 3000;

function toPublicUser(user: StoredUser): UserProfile {
  return {
    userId: user.userId,
    name: user.name,
    email: user.email,
    phone: user.phone,
    city: user.city,
    createdAt: user.createdAt,
  };
}

function getOptionalAuthUser(req: express.Request): { userId: string; email: string } | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const payload = verifyAuthToken(header.slice('Bearer '.length).trim());
  return payload ? { userId: payload.userId, email: payload.email } : null;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      storageMode: dbStore.getMode(),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      tables: Object.values(DYNAMODB_TABLES),
    });
  });

  // --- Products ---
  app.get('/api/products', async (req, res) => {
    try {
      const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
      const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
      const tag = typeof req.query.tag === 'string' ? req.query.tag.trim() : '';

      let items = await dbStore.getProducts();
      if (category && category !== 'All') {
        items = items.filter((p) => p.category === category);
      }
      if (tag === 'featured') items = items.filter((p) => p.featured);
      if (tag === 'trending') items = items.filter((p) => p.trending);
      if (tag === 'newArrival') items = items.filter((p) => p.newArrival);
      if (search) {
        items = items.filter(
          (p) =>
            p.name.toLowerCase().includes(search) ||
            p.category.toLowerCase().includes(search) ||
            p.description.toLowerCase().includes(search) ||
            p.stones.toLowerCase().includes(search)
        );
      }
      res.json({ products: items });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message || 'Failed to load catalog.' });
    }
  });

  app.get('/api/products/:id', async (req, res) => {
    const products = await dbStore.getProducts();
    const product = products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Jewelry item not found.' });
      return;
    }
    res.json({ product });
  });

  // --- Authentication ---
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password, phone, city } = req.body as Record<string, unknown>;
      if (
        typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !name.trim() ||
        !email.trim() ||
        password.length < 6
      ) {
        res.status(400).json({
          error: 'Please provide your full name, a valid email address, and a password of at least 6 characters.',
        });
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
      const existing = await dbStore.getUserByEmail(normalizedEmail);
      if (existing) {
        res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
        return;
      }

      const user: StoredUser = {
        userId: `user-${crypto.randomUUID()}`,
        name: name.trim(),
        email: normalizedEmail,
        phone: typeof phone === 'string' && phone.trim() ? phone.trim() : '+91 98400 00000',
        city: typeof city === 'string' && city.trim() ? city.trim() : 'Chennai, Tamil Nadu',
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword(password),
      };

      await dbStore.saveUser(user);
      const token = signAuthToken(user.userId, user.email);
      res.status(201).json({ token, user: toPublicUser(user) });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message || 'Registration failed.' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body as Record<string, unknown>;
      if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const user = await dbStore.getUserByEmail(email.trim().toLowerCase());
      if (!user || !verifyPassword(password, user.passwordHash)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      const token = signAuthToken(user.userId, user.email);
      res.json({ token, user: toPublicUser(user) });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message || 'Login failed.' });
    }
  });

  app.post('/api/auth/demo', async (_req, res) => {
    const demoUser = await dbStore.getUserByEmail('ananya@srianandha.in');
    if (!demoUser) {
      res.status(404).json({ error: 'Demo customer account is unavailable.' });
      return;
    }
    const token = signAuthToken(demoUser.userId, demoUser.email);
    res.json({ token, user: toPublicUser(demoUser) });
  });

  app.get('/api/auth/me', requireAuth, async (req: AuthenticatedRequest, res) => {
    const user = await dbStore.getUserById(req.authUser!.userId);
    if (!user) {
      res.status(404).json({ error: 'User profile not found.' });
      return;
    }
    res.json({ user: toPublicUser(user) });
  });

  // --- Wishlist ---
  app.get('/api/wishlist', requireAuth, async (req: AuthenticatedRequest, res) => {
    const wishlistIds = await dbStore.getWishlist(req.authUser!.userId);
    res.json({ wishlistIds });
  });

  app.post('/api/wishlist', requireAuth, async (req: AuthenticatedRequest, res) => {
    const { productId } = req.body as Record<string, unknown>;
    if (typeof productId !== 'string' || !PRODUCTS.some((p) => p.id === productId)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const wishlistIds = await dbStore.addToWishlist(req.authUser!.userId, productId);
    res.json({ wishlistIds });
  });

  app.delete('/api/wishlist/:productId', requireAuth, async (req: AuthenticatedRequest, res) => {
    const productId = String(req.params.productId || '');
    const wishlistIds = await dbStore.removeFromWishlist(req.authUser!.userId, productId);
    res.json({ wishlistIds });
  });

  // --- Cart ---
  app.get('/api/cart', requireAuth, async (req: AuthenticatedRequest, res) => {
    const cart = await dbStore.getCart(req.authUser!.userId);
    res.json({ cart });
  });

  app.post('/api/cart', requireAuth, async (req: AuthenticatedRequest, res) => {
    const { productId, quantity } = req.body as Record<string, unknown>;
    if (typeof productId !== 'string' || !PRODUCTS.some((p) => p.id === productId)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const qty = typeof quantity === 'number' && Number.isInteger(quantity) && quantity > 0 ? quantity : 1;
    const cart = await dbStore.upsertCartItem(req.authUser!.userId, productId, qty, 'add');
    res.json({ cart });
  });

  app.patch('/api/cart/:productId', requireAuth, async (req: AuthenticatedRequest, res) => {
    const productId = String(req.params.productId || '');
    const { quantity } = req.body as Record<string, unknown>;
    if (!PRODUCTS.some((p) => p.id === productId)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    if (typeof quantity !== 'number' || !Number.isInteger(quantity)) {
      res.status(400).json({ error: 'Quantity must be an integer.' });
      return;
    }
    const cart = await dbStore.upsertCartItem(req.authUser!.userId, productId, quantity, 'set');
    res.json({ cart });
  });

  app.delete('/api/cart/:productId', requireAuth, async (req: AuthenticatedRequest, res) => {
    const productId = String(req.params.productId || '');
    const cart = await dbStore.removeCartItem(req.authUser!.userId, productId);
    res.json({ cart });
  });

  app.delete('/api/cart', requireAuth, async (req: AuthenticatedRequest, res) => {
    await dbStore.clearCart(req.authUser!.userId);
    res.json({ cart: [] });
  });

  // --- Jewelry Quiz & Coupons ---
  app.post('/api/quiz/submit', async (req, res) => {
    const { answers } = req.body as { answers?: unknown };
    if (!Array.isArray(answers) || answers.length !== JEWELRY_QUIZ_QUESTIONS.length) {
      res.status(400).json({ error: 'Please answer all 6 quiz questions before submitting.' });
      return;
    }

    let score = 0;
    const breakdown = JEWELRY_QUIZ_QUESTIONS.map((q, idx) => {
      const selected = typeof answers[idx] === 'number' ? answers[idx] : -1;
      const isCorrect = selected === q.correctIndex;
      if (isCorrect) score += 1;
      return {
        questionId: q.id,
        selectedIndex: selected,
        correctIndex: q.correctIndex,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const passed = score >= 4;
    let issuedCoupon: Coupon | undefined;
    if (passed) {
      const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
      issuedCoupon = {
        code: `ANANDHA10-${suffix}`,
        discountPercent: 10,
        label: 'South Indian Bridal Heritage Quiz 10% Privilege',
        isUsed: false,
        issuedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString(),
      };
    }

    const result: QuizResult = {
      id: `quiz-${crypto.randomUUID()}`,
      score,
      totalQuestions: JEWELRY_QUIZ_QUESTIONS.length,
      passed,
      couponCode: issuedCoupon?.code,
      completedAt: new Date().toISOString(),
    };

    const authUser = getOptionalAuthUser(req);
    if (authUser) {
      await dbStore.saveQuizResult(authUser.userId, result);
      if (issuedCoupon) {
        await dbStore.saveCoupon(authUser.userId, issuedCoupon);
      }
    }

    res.json({ result, coupon: issuedCoupon || null, breakdown });
  });

  app.get('/api/coupons', requireAuth, async (req: AuthenticatedRequest, res) => {
    const coupons = await dbStore.getCoupons(req.authUser!.userId);
    res.json({ coupons });
  });

  app.post('/api/coupons/validate', async (req, res) => {
    const { code } = req.body as { code?: unknown };
    if (typeof code !== 'string' || !code.trim()) {
      res.status(400).json({ error: 'Please enter a coupon code.' });
      return;
    }
    const normalized = code.trim().toUpperCase();
    const authUser = getOptionalAuthUser(req);

    if (authUser) {
      const userCoupons = await dbStore.getCoupons(authUser.userId);
      const found = userCoupons.find((c) => c.code.toUpperCase() === normalized);
      if (found) {
        if (found.isUsed) {
          res.status(400).json({ error: 'This coupon has already been redeemed on a prior order.' });
          return;
        }
        res.json({ valid: true, coupon: found });
        return;
      }
    }

    // Allow freshly earned quiz codes starting with ANANDHA10- for guest or cross-session verification
    if (/^ANANDHA10-[A-Z0-9]{4,12}$/.test(normalized)) {
      res.json({
        valid: true,
        coupon: {
          code: normalized,
          discountPercent: 10,
          label: 'South Indian Bridal Heritage Quiz 10% Privilege',
          isUsed: false,
          issuedAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString(),
        } satisfies Coupon,
      });
      return;
    }

    res.status(404).json({ error: 'Invalid or unrecognized coupon code. Complete the Jewelry Quiz to earn 10% off.' });
  });

  // --- Orders & Checkout ---
  app.get('/api/orders', requireAuth, async (req: AuthenticatedRequest, res) => {
    const orders = await dbStore.getOrders(req.authUser!.userId);
    res.json({ orders });
  });

  app.post('/api/orders', async (req, res) => {
    try {
      const { items, couponCode, paymentMethod, shippingAddress } = req.body as {
        items?: Array<{ productId: string; quantity: number }>;
        couponCode?: string;
        paymentMethod?: 'Card' | 'UPI' | 'Cash on Delivery';
        shippingAddress?: ShippingAddress;
      };

      if (!Array.isArray(items) || items.length === 0) {
        res.status(400).json({ error: 'Your shopping cart is empty.' });
        return;
      }

      if (
        !shippingAddress ||
        !shippingAddress.fullName?.trim() ||
        !shippingAddress.phone?.trim() ||
        !shippingAddress.street?.trim() ||
        !shippingAddress.city?.trim() ||
        !shippingAddress.state?.trim() ||
        !shippingAddress.postalCode?.trim()
      ) {
        res.status(400).json({ error: 'Please complete all required shipping address fields.' });
        return;
      }

      const catalog = await dbStore.getProducts();
      const orderItems: OrderItem[] = [];
      let subtotal = 0;

      for (const reqItem of items) {
        const prod = catalog.find((p) => p.id === reqItem.productId);
        if (!prod) {
          res.status(400).json({ error: `Unknown product: ${reqItem.productId}` });
          return;
        }
        const qty = Math.max(1, Math.min(10, Math.floor(Number(reqItem.quantity) || 1)));
        subtotal += prod.price * qty;
        orderItems.push({
          productId: prod.id,
          name: prod.name,
          category: prod.category,
          price: prod.price,
          quantity: qty,
          imageUrl: prod.imageUrl,
          svgMotif: prod.svgMotif,
        });
      }

      const authUser = getOptionalAuthUser(req);
      let discountAmount = 0;
      let appliedCode: string | undefined;

      if (typeof couponCode === 'string' && couponCode.trim()) {
        const normalizedCode = couponCode.trim().toUpperCase();
        if (authUser) {
          const userCoupons = await dbStore.getCoupons(authUser.userId);
          const matched = userCoupons.find((c) => c.code.toUpperCase() === normalizedCode);
          if (matched && !matched.isUsed) {
            discountAmount = Math.round(subtotal * (matched.discountPercent / 100));
            appliedCode = matched.code;
            await dbStore.saveCoupon(authUser.userId, { ...matched, isUsed: true });
          } else if (!matched && /^ANANDHA10-[A-Z0-9]{4,12}$/.test(normalizedCode)) {
            discountAmount = Math.round(subtotal * 0.1);
            appliedCode = normalizedCode;
          }
        } else if (/^ANANDHA10-[A-Z0-9]{4,12}$/.test(normalizedCode)) {
          discountAmount = Math.round(subtotal * 0.1);
          appliedCode = normalizedCode;
        }
      }

      const discountedSubtotal = Math.max(0, subtotal - discountAmount);
      const gstAmount = Math.round(discountedSubtotal * 0.03); // 3% Gold Jewelry GST in India
      const shippingFee = discountedSubtotal >= 50000 ? 0 : 1200;
      const totalAmount = discountedSubtotal + gstAmount + shippingFee;

      const order: Order = {
        orderId: `SAJ-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        userId: authUser?.userId || 'guest',
        items: orderItems,
        subtotal,
        discountAmount,
        couponCode: appliedCode,
        gstAmount,
        shippingFee,
        totalAmount,
        paymentMethod:
          paymentMethod === 'UPI' || paymentMethod === 'Cash on Delivery' ? paymentMethod : 'Card',
        shippingAddress: {
          fullName: shippingAddress.fullName.trim(),
          phone: shippingAddress.phone.trim(),
          street: shippingAddress.street.trim(),
          city: shippingAddress.city.trim(),
          state: shippingAddress.state.trim(),
          postalCode: shippingAddress.postalCode.trim(),
        },
        status: 'Confirmed',
        createdAt: new Date().toISOString(),
      };

      if (authUser) {
        await dbStore.saveOrder(order);
        await dbStore.clearCart(authUser.userId);
      }

      res.status(201).json({ order });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message || 'Could not place order.' });
    }
  });

  // --- User Dashboard Aggregator ---
  app.get('/api/dashboard', requireAuth, async (req: AuthenticatedRequest, res) => {
    const userId = req.authUser!.userId;
    const user = await dbStore.getUserById(userId);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const [wishlistIds, cart, orders, coupons, quizResults] = await Promise.all([
      dbStore.getWishlist(userId),
      dbStore.getCart(userId),
      dbStore.getOrders(userId),
      dbStore.getCoupons(userId),
      dbStore.getQuizResults(userId),
    ]);

    res.json({
      user: toPublicUser(user),
      wishlistIds,
      cart,
      orders,
      coupons,
      quizResults,
    });
  });

  // --- Gemini AI Jewelry Assistant ---
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { messages } = req.body as { messages?: ChatTurn[] };
      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Please enter a message for the AI Jewelry Concierge.' });
        return;
      }

      const catalog = await dbStore.getProducts();
      const result = await chatWithJewelryStylist(messages, catalog);
      const recommendedProducts = catalog.filter((p) =>
        result.recommendedProductIds.includes(p.id)
      );

      res.json({
        reply: result.reply,
        stylingTip: result.stylingTip,
        recommendedProducts,
      });
    } catch (err) {
      const message = (err as Error).message || 'AI Concierge could not respond right now.';
      const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: message });
    }
  });

  // --- Gemini AI Visual Jewelry Search ---
  app.post('/api/ai/visual-search', async (req, res) => {
    try {
      const { imageBase64, mimeType, notes } = req.body as {
        imageBase64?: unknown;
        mimeType?: unknown;
        notes?: unknown;
      };

      const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp']);
      if (
        typeof imageBase64 !== 'string' ||
        !imageBase64.trim() ||
        typeof mimeType !== 'string' ||
        !allowedMimes.has(mimeType)
      ) {
        res.status(400).json({
          error: 'Please upload a valid JPEG, PNG, or WebP jewelry reference image.',
        });
        return;
      }

      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z]+;base64,/, '');
      const catalog = await dbStore.getProducts();
      const analysis = await visualJewelrySearch(
        cleanBase64,
        mimeType,
        typeof notes === 'string' ? notes.trim() : '',
        catalog
      );

      const matchingProducts = catalog.filter((p) =>
        analysis.recommendedProductIds.includes(p.id)
      );

      res.json({
        analysis,
        matchingProducts,
      });
    } catch (err) {
      const message = (err as Error).message || 'Visual jewelry search failed.';
      const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: message });
    }
  });

  // --- Vite / Static Frontend Serving ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sri Anandha Jewelers server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
