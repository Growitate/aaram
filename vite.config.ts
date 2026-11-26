import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

interface AdminAuthConfig {
  email: string;
  username: string;
  name: string;
  salt: string;
  passwordHash: string;
  sessionSecret: string;
}

interface AdminSessionRecord {
  tokenHash: string;
  email: string;
  name: string;
  role: 'Super Administrator';
  createdAt: string;
  expiresAt: number;
}

interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  webhookSecret?: string;
}

interface PendingRazorpayOrder {
  orderId: string;
  razorpayOrderId: string;
  amountPaise: number;
  currency: string;
  subtotal: number;
  totalAmount: number;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: any[];
  createdAt: string;
}

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function getMimeType(ext: string): string {
  switch (ext.toLowerCase()) {
    case '.webp':
      return 'image/webp';
    case '.png':
      return 'image/png';
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.avif':
      return 'image/avif';
    case '.gif':
      return 'image/gif';
    case '.svg':
      return 'image/svg+xml';
    default:
      return 'application/octet-stream';
  }
}

function fileDatabasePlugin(): Plugin {
  const dbDir = path.resolve(process.cwd(), 'db');
  const productsFile = path.join(dbDir, 'products.json');
  const ordersFile = path.join(dbDir, 'orders.json');
  const authFile = path.join(dbDir, 'admin-auth.json');
  const sessionsFile = path.join(dbDir, 'admin-sessions.json');
  const razorpayConfigFile = path.join(dbDir, 'razorpay-config.json');
  const razorpayPendingFile = path.join(dbDir, 'razorpay-pending.json');
  const razorpayEventsFile = path.join(dbDir, 'razorpay-webhook-events.json');
  const uploadsPublicDir = path.resolve(process.cwd(), 'public', 'images', 'uploads');
  const uploadsDistDir = path.resolve(process.cwd(), 'dist', 'images', 'uploads');

  const ensureDb = () => {
    if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
    if (!fs.existsSync(productsFile)) fs.writeFileSync(productsFile, '[]', 'utf-8');
    if (!fs.existsSync(ordersFile)) fs.writeFileSync(ordersFile, '[]', 'utf-8');
    if (!fs.existsSync(sessionsFile)) fs.writeFileSync(sessionsFile, '[]', 'utf-8');
    if (!fs.existsSync(razorpayPendingFile)) fs.writeFileSync(razorpayPendingFile, '[]', 'utf-8');
    if (!fs.existsSync(razorpayEventsFile)) fs.writeFileSync(razorpayEventsFile, '[]', 'utf-8');
    if (!fs.existsSync(uploadsPublicDir)) fs.mkdirSync(uploadsPublicDir, { recursive: true });

    if (!fs.existsSync(authFile)) {
      const salt = crypto.randomBytes(16).toString('hex');
      const defaultPass = process.env.AARAM_ADMIN_PASSWORD || 'Aaram#Admin@2026!';
      const passwordHash = crypto.scryptSync(defaultPass, salt, 64).toString('hex');
      const config: AdminAuthConfig = {
        email: process.env.AARAM_ADMIN_EMAIL || 'admin@aaram.in',
        username: 'admin',
        name: 'AARAM Administrator',
        salt,
        passwordHash,
        sessionSecret: crypto.randomBytes(32).toString('hex'),
      };
      fs.writeFileSync(authFile, JSON.stringify(config, null, 2), 'utf-8');
    }
  };

  const readAuthConfig = (): AdminAuthConfig => {
    ensureDb();
    return JSON.parse(fs.readFileSync(authFile, 'utf-8')) as AdminAuthConfig;
  };

  const readRazorpayConfig = (): RazorpayConfig => {
    ensureDb();
    const fileConfig = fs.existsSync(razorpayConfigFile)
      ? JSON.parse(fs.readFileSync(razorpayConfigFile, 'utf-8'))
      : {};
    const keyId = (process.env.RAZORPAY_KEY_ID || fileConfig?.keyId || '').trim();
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || fileConfig?.keySecret || '').trim();
    const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || fileConfig?.webhookSecret || '').trim();

    if (keyId && keySecret) {
      return { keyId, keySecret, ...(webhookSecret ? { webhookSecret } : {}) };
    }
    throw new Error('Razorpay API credentials are not configured on the server.');
  };

  const readWebhookEvents = (): string[] => {
    ensureDb();
    try {
      const parsed = JSON.parse(fs.readFileSync(razorpayEventsFile, 'utf-8') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const recordWebhookEvent = (eventId: string) => {
    if (!eventId) return;
    const events = readWebhookEvents();
    if (!events.includes(eventId)) {
      events.unshift(eventId);
      fs.writeFileSync(razorpayEventsFile, JSON.stringify(events.slice(0, 500), null, 2), 'utf-8');
    }
  };

  const promotePendingOrderToPaid = (params: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    paymentMethodLabel?: string;
    sourceNote: string;
  }) => {
    const { razorpayOrderId, razorpayPaymentId, paymentMethodLabel = 'online', sourceNote } = params;
    let orders = JSON.parse(fs.readFileSync(ordersFile, 'utf-8') || '[]') as any[];
    const existing = orders.find(
      (o) => o.razorpayPaymentId === razorpayPaymentId || (razorpayOrderId && o.razorpayOrderId === razorpayOrderId)
    );
    if (existing) {
      return existing;
    }

    const pendingList = readPendingRazorpay();
    const pending = pendingList.find((p) => p.razorpayOrderId === razorpayOrderId);
    if (!pending) {
      return null;
    }

    const confirmedOrder = {
      id: pending.orderId,
      createdAt: new Date().toISOString(),
      customer: pending.customer,
      items: pending.items,
      subtotal: pending.subtotal,
      shipping: 0,
      totalAmount: pending.totalAmount,
      paymentMethod: 'Razorpay (UPI/Card/NetBanking)',
      paymentStatus: 'Paid',
      status: 'Processing',
      razorpayOrderId,
      razorpayPaymentId,
      notes: `${sourceNote} (${paymentMethodLabel}) • ID: ${razorpayPaymentId}`,
    };

    orders.unshift(confirmedOrder);
    fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2), 'utf-8');
    writePendingRazorpay(pendingList.filter((p) => p.razorpayOrderId !== razorpayOrderId));
    return confirmedOrder;
  };

  const readPendingRazorpay = (): PendingRazorpayOrder[] => {
    ensureDb();
    try {
      const parsed = JSON.parse(fs.readFileSync(razorpayPendingFile, 'utf-8') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const writePendingRazorpay = (records: PendingRazorpayOrder[]) => {
    fs.writeFileSync(razorpayPendingFile, JSON.stringify(records.slice(0, 100), null, 2), 'utf-8');
  };

  const computeAuthoritativeOrder = (rawItems: any[], rawCustomer: any) => {
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      throw new Error('Bag cannot be empty.');
    }
    const customerName = String(rawCustomer?.name || '').trim();
    const customerPhone = String(rawCustomer?.phone || '').trim();
    const customerAddress = String(rawCustomer?.address || '').trim();
    const customerCity = String(rawCustomer?.city || '').trim();
    const customerPincode = String(rawCustomer?.pincode || '').trim();
    if (customerName.length < 2 || customerPhone.length < 8 || customerAddress.length < 4 || !customerCity || !customerPincode) {
      throw new Error('Please fill in complete name, phone, address, city, and pincode.');
    }

    const catalog = JSON.parse(fs.readFileSync(productsFile, 'utf-8') || '[]') as any[];
    const lineItems = rawItems.map((entry) => {
      const productId = String(entry.productId || entry.id || '');
      const quantity = Math.floor(Number(entry.quantity) || 0);
      if (quantity < 1 || quantity > 50) {
        throw new Error('Invalid item quantity.');
      }
      const prod = catalog.find((p) => p.id === productId || p.slug === productId);
      if (!prod) {
        throw new Error(`Product "${productId}" is no longer available.`);
      }
      const unitPrice = Number(prod.price);
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        throw new Error(`Invalid price configured for "${prod.name}".`);
      }
      return {
        id: prod.id,
        name: prod.name,
        image: prod.image,
        size: String(entry.size || prod.sizes?.[0] || 'One Size'),
        quantity,
        unitPrice,
        totalPrice: unitPrice * quantity,
      };
    });

    const subtotal = lineItems.reduce((sum, item) => sum + item.totalPrice, 0);
    return {
      customer: {
        name: customerName,
        email: String(rawCustomer?.email || '').trim() || 'not-provided@aaram.in',
        phone: customerPhone,
        address: customerAddress,
        city: customerCity,
        state: String(rawCustomer?.state || '').trim() || 'India',
        pincode: customerPincode,
      },
      items: lineItems,
      subtotal,
      shipping: 0,
      totalAmount: subtotal,
    };
  };

  const readSessions = (): AdminSessionRecord[] => {
    ensureDb();
    try {
      const parsed = JSON.parse(fs.readFileSync(sessionsFile, 'utf-8') || '[]');
      const now = Date.now();
      return Array.isArray(parsed)
        ? parsed.filter((s: AdminSessionRecord) => s && s.expiresAt > now)
        : [];
    } catch {
      return [];
    }
  };

  const writeSessions = (sessions: AdminSessionRecord[]) => {
    fs.writeFileSync(sessionsFile, JSON.stringify(sessions, null, 2), 'utf-8');
  };

  const extractBearerToken = (req: any): string | null => {
    const authHeader = req.headers?.authorization || req.headers?.Authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      return authHeader.slice(7).trim();
    }
    return null;
  };

  const verifyRequestSession = (req: any): AdminSessionRecord | null => {
    const token = extractBearerToken(req);
    if (!token) return null;
    const tokenHash = hashToken(token);
    const sessions = readSessions();
    const match = sessions.find((s) => {
      try {
        return crypto.timingSafeEqual(
          Buffer.from(s.tokenHash, 'hex'),
          Buffer.from(tokenHash, 'hex')
        );
      } catch {
        return false;
      }
    });
    return match || null;
  };

  const readRawBody = (req: any, maxBytes = 15 * 1024 * 1024): Promise<string> => {
    if (typeof req.body === 'string') {
      return Promise.resolve(req.body);
    }
    if (req.body && typeof req.body === 'object') {
      return Promise.resolve(JSON.stringify(req.body));
    }
    return new Promise((resolve, reject) => {
      if (req.readableEnded || req.complete) {
        return resolve('');
      }
      const chunks: Buffer[] = [];
      let totalBytes = 0;
      let settled = false;

      req.on('data', (chunk: Buffer) => {
        totalBytes += chunk.length;
        if (totalBytes > maxBytes) {
          if (!settled) {
            settled = true;
            reject(new Error('Payload too large'));
          }
          req.destroy();
          return;
        }
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });
      req.on('end', () => {
        if (settled) return;
        settled = true;
        resolve(Buffer.concat(chunks).toString('utf-8'));
      });
      req.on('error', () => {
        if (!settled) {
          settled = true;
          resolve('');
        }
      });
    });
  };

  const parseBody = async (req: any, maxBytes = 15 * 1024 * 1024): Promise<any> => {
    if (req.body && typeof req.body === 'object') {
      return req.body;
    }
    const raw = await readRawBody(req, maxBytes);
    try {
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  };

  const sendJson = (res: any, statusCode: number, data: unknown) => {
    res.statusCode = statusCode;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(data));
  };

  const handleMiddleware = async (req: any, res: any, next: any) => {
    const fullUrl = req.url || '';
    const pathname = fullUrl.split('?')[0];

    // Serve dynamically uploaded product images in both dev and preview modes
    if (pathname.startsWith('/images/uploads/') && req.method === 'GET') {
      const safeName = path.basename(pathname);
      const filePath = path.join(uploadsPublicDir, safeName);
      if (filePath.startsWith(uploadsPublicDir) && fs.existsSync(filePath)) {
        res.statusCode = 200;
        res.setHeader('Content-Type', getMimeType(path.extname(safeName)));
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        return fs.createReadStream(filePath).pipe(res);
      }
    }

    if (!pathname.startsWith('/api/')) {
      return next();
    }

    ensureDb();

    // 0. ADMIN AUTHENTICATION API
    if (pathname === '/api/admin/login' && req.method === 'POST') {
      try {
        const body = await parseBody(req, 64 * 1024);
        const inputPassword = String(body.password || '');

        if (!inputPassword) {
          return sendJson(res, 400, { error: 'Password is required.' });
        }

        const config = readAuthConfig();
        const candidateHash = crypto.scryptSync(inputPassword, config.salt, 64);
        const expectedHash = Buffer.from(config.passwordHash, 'hex');
        const validPassword =
          candidateHash.length === expectedHash.length &&
          crypto.timingSafeEqual(candidateHash, expectedHash);

        if (!validPassword) {
          return sendJson(res, 401, { error: 'Invalid password. Please try again.' });
        }

        const rawToken = crypto.randomBytes(32).toString('hex');
        const now = Date.now();
        const record: AdminSessionRecord = {
          tokenHash: hashToken(rawToken),
          email: config.email,
          name: config.name,
          role: 'Super Administrator',
          createdAt: new Date(now).toISOString(),
          expiresAt: now + SESSION_TTL_MS,
        };

        const existingSessions = readSessions();
        existingSessions.unshift(record);
        writeSessions(existingSessions.slice(0, 20));

        return sendJson(res, 200, {
          token: rawToken,
          user: {
            id: 'adm-aaram-01',
            name: record.name,
            email: record.email,
            role: record.role,
            loginTime: record.createdAt,
          },
        });
      } catch {
        return sendJson(res, 500, { error: 'Authentication failed.' });
      }
    }

    if (pathname === '/api/admin/session' && req.method === 'GET') {
      const session = verifyRequestSession(req);
      if (!session) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      return sendJson(res, 200, {
        user: {
          id: 'adm-aaram-01',
          name: session.name,
          email: session.email,
          role: session.role,
          loginTime: session.createdAt,
        },
      });
    }

    if (pathname === '/api/admin/logout' && req.method === 'POST') {
      const token = extractBearerToken(req);
      if (token) {
        const tHash = hashToken(token);
        const sessions = readSessions().filter((s) => s.tokenHash !== tHash);
        writeSessions(sessions);
      }
      return sendJson(res, 200, { success: true });
    }

    // 1. IMAGE UPLOAD API (Admin only)
    if (pathname === '/api/upload-image' && req.method === 'POST') {
      if (!verifyRequestSession(req)) {
        return sendJson(res, 401, { error: 'Admin authentication required.' });
      }
      try {
        const body = await parseBody(req, 15 * 1024 * 1024);
        const dataUrl = String(body.dataUrl || '');
        const baseName = String(body.name || 'product')
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/(^-|-$)+/g, '')
          .slice(0, 40) || 'product';

        const match = /^data:image\/(webp|png|jpeg|jpg|avif|gif|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i.exec(dataUrl);
        if (!match) {
          return sendJson(res, 400, { error: 'Invalid image format. Use WebP, PNG, JPEG, AVIF, or GIF.' });
        }

        const rawType = match[1].toLowerCase();
        const ext = rawType === 'jpeg' ? 'jpg' : rawType === 'svg+xml' ? 'svg' : rawType;
        const buffer = Buffer.from(match[2], 'base64');
        const filename = `${baseName}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.${ext}`;

        fs.writeFileSync(path.join(uploadsPublicDir, filename), buffer);
        if (fs.existsSync(path.resolve(process.cwd(), 'dist'))) {
          fs.mkdirSync(uploadsDistDir, { recursive: true });
          fs.writeFileSync(path.join(uploadsDistDir, filename), buffer);
        }

        return sendJson(res, 200, { url: `/images/uploads/${filename}` });
      } catch (err: any) {
        return sendJson(res, 500, { error: err?.message || 'Failed to save uploaded image.' });
      }
    }

    // 2. PRODUCTS API
    if (pathname === '/api/products' && req.method === 'GET') {
      try {
        const data = fs.readFileSync(productsFile, 'utf-8');
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        return res.end(data || '[]');
      } catch {
        return sendJson(res, 500, { error: 'Failed to read products file' });
      }
    }

    if (pathname === '/api/products' && req.method === 'POST') {
      if (!verifyRequestSession(req)) {
        return sendJson(res, 401, { error: 'Admin authentication required.' });
      }
      try {
        const payload = await parseBody(req, 15 * 1024 * 1024);
        let products = JSON.parse(fs.readFileSync(productsFile, 'utf-8') || '[]');
        if (Array.isArray(payload)) {
          products = payload;
        } else if (payload && payload.id) {
          const idx = products.findIndex((p: any) => p.id === payload.id);
          if (idx >= 0) {
            products[idx] = payload;
          } else {
            products.unshift(payload);
          }
        }
        fs.writeFileSync(productsFile, JSON.stringify(products, null, 2), 'utf-8');
        return sendJson(res, 200, { success: true, count: products.length, products });
      } catch {
        return sendJson(res, 500, { error: 'Failed to save product to file database' });
      }
    }

    if (pathname.startsWith('/api/products/') && req.method === 'DELETE') {
      if (!verifyRequestSession(req)) {
        return sendJson(res, 401, { error: 'Admin authentication required.' });
      }
      try {
        const id = decodeURIComponent(pathname.replace('/api/products/', ''));
        let products = JSON.parse(fs.readFileSync(productsFile, 'utf-8') || '[]');
        products = products.filter((p: any) => p.id !== id);
        fs.writeFileSync(productsFile, JSON.stringify(products, null, 2), 'utf-8');
        return sendJson(res, 200, { success: true, count: products.length, products });
      } catch {
        return sendJson(res, 500, { error: 'Failed to delete product from file database' });
      }
    }

    // 3. RAZORPAY LIVE PAYMENTS API
    if (pathname === '/api/payments/razorpay/create-order' && req.method === 'POST') {
      try {
        const body = await parseBody(req, 512 * 1024);
        const { keyId, keySecret } = readRazorpayConfig();
        const orderSpec = computeAuthoritativeOrder(body.items, body.customer);
        const amountPaise = Math.round(orderSpec.totalAmount * 100);
        if (amountPaise < 100) {
          return sendJson(res, 400, { error: 'Order total must be at least ₹1.' });
        }

        const orderId = `ARM-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
        const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
        const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${basicAuth}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: amountPaise,
            currency: 'INR',
            receipt: orderId,
            notes: {
              store: 'AARAM',
              customerName: orderSpec.customer.name,
              customerPhone: orderSpec.customer.phone,
            },
          }),
        });

        const rzpOrder = (await rzpRes.json().catch(() => ({}))) as any;
        if (!rzpRes.ok || !rzpOrder?.id) {
          return sendJson(res, 502, {
            error: rzpOrder?.error?.description || 'Failed to create Razorpay order.',
          });
        }

        const pending = readPendingRazorpay();
        pending.unshift({
          orderId,
          razorpayOrderId: rzpOrder.id,
          amountPaise,
          currency: 'INR',
          subtotal: orderSpec.subtotal,
          totalAmount: orderSpec.totalAmount,
          customer: orderSpec.customer,
          items: orderSpec.items,
          createdAt: new Date().toISOString(),
        });
        writePendingRazorpay(pending);

        return sendJson(res, 200, {
          keyId,
          orderId,
          razorpayOrderId: rzpOrder.id,
          amountPaise,
          currency: 'INR',
          totalAmount: orderSpec.totalAmount,
        });
      } catch (err: any) {
        return sendJson(res, 400, { error: err?.message || 'Unable to initiate payment.' });
      }
    }

    if (pathname === '/api/payments/razorpay/verify' && req.method === 'POST') {
      try {
        const body = await parseBody(req, 512 * 1024);
        const razorpayOrderId = String(body.razorpay_order_id || '').trim();
        const razorpayPaymentId = String(body.razorpay_payment_id || '').trim();
        const razorpaySignature = String(body.razorpay_signature || '').trim();

        if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
          return sendJson(res, 400, { error: 'Missing Razorpay payment verification fields.' });
        }

        const { keyId, keySecret } = readRazorpayConfig();
        const expectedSig = crypto
          .createHmac('sha256', keySecret)
          .update(`${razorpayOrderId}|${razorpayPaymentId}`)
          .digest('hex');

        const sigMatches =
          expectedSig.length === razorpaySignature.length &&
          crypto.timingSafeEqual(Buffer.from(expectedSig, 'hex'), Buffer.from(razorpaySignature, 'hex'));

        if (!sigMatches) {
          return sendJson(res, 400, { error: 'Invalid Razorpay payment signature.' });
        }

        // Idempotency check if payment was already recorded
        let orders = JSON.parse(fs.readFileSync(ordersFile, 'utf-8') || '[]') as any[];
        const existingOrder = orders.find((o) => o.razorpayPaymentId === razorpayPaymentId);
        if (existingOrder) {
          return sendJson(res, 200, { success: true, order: existingOrder });
        }

        const pendingList = readPendingRazorpay();
        const pending = pendingList.find((p) => p.razorpayOrderId === razorpayOrderId);
        if (!pending) {
          return sendJson(res, 404, { error: 'Matching pending checkout session not found.' });
        }

        // Cross-check payment state & amount directly with Razorpay API
        const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
        const paymentRes = await fetch(
          `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}`,
          {
            headers: { Authorization: `Basic ${basicAuth}` },
          }
        );
        const paymentInfo = (await paymentRes.json().catch(() => ({}))) as any;
        if (!paymentRes.ok || paymentInfo?.order_id !== razorpayOrderId) {
          return sendJson(res, 400, { error: 'Payment record mismatch with Razorpay.' });
        }
        if (Number(paymentInfo?.amount) !== pending.amountPaise) {
          return sendJson(res, 400, { error: 'Paid amount does not match order total.' });
        }
        if (paymentInfo?.status !== 'captured' && paymentInfo?.status !== 'authorized') {
          return sendJson(res, 400, {
            error: `Payment is in "${paymentInfo?.status || 'unknown'}" state.`,
          });
        }

        const confirmedOrder = promotePendingOrderToPaid({
          razorpayOrderId,
          razorpayPaymentId,
          paymentMethodLabel: paymentInfo?.method || 'online',
          sourceNote: 'Verified online payment via Razorpay',
        });

        if (!confirmedOrder) {
          return sendJson(res, 404, { error: 'Matching pending checkout session not found.' });
        }

        return sendJson(res, 200, { success: true, order: confirmedOrder });
      } catch (err: any) {
        return sendJson(res, 500, { error: err?.message || 'Payment verification failed.' });
      }
    }

    if (pathname === '/api/payments/razorpay/webhook' && req.method === 'POST') {
      try {
        const rawBody = await readRawBody(req, 2 * 1024 * 1024);
        const signature = String(req.headers['x-razorpay-signature'] || '').trim();
        const eventId = String(req.headers['x-razorpay-event-id'] || '').trim();

        const { webhookSecret } = readRazorpayConfig();
        if (!webhookSecret) {
          return sendJson(res, 503, { error: 'Razorpay webhook secret is not configured.' });
        }
        if (!signature) {
          return sendJson(res, 400, { error: 'Missing X-Razorpay-Signature header.' });
        }

        const expectedSig = crypto
          .createHmac('sha256', webhookSecret)
          .update(rawBody)
          .digest('hex');

        const sigMatches =
          expectedSig.length === signature.length &&
          crypto.timingSafeEqual(Buffer.from(expectedSig, 'hex'), Buffer.from(signature, 'hex'));

        if (!sigMatches) {
          return sendJson(res, 400, { error: 'Invalid webhook signature.' });
        }

        if (eventId && readWebhookEvents().includes(eventId)) {
          return sendJson(res, 200, { status: 'already_processed' });
        }

        const payload = rawBody ? JSON.parse(rawBody) : {};
        const eventName = String(payload?.event || '');

        if (eventName === 'payment.captured' || eventName === 'order.paid') {
          const paymentEntity = payload?.payload?.payment?.entity;
          const orderEntity = payload?.payload?.order?.entity;
          const rzpOrderId = String(paymentEntity?.order_id || orderEntity?.id || '');
          const rzpPaymentId = String(paymentEntity?.id || '');

          if (rzpOrderId && rzpPaymentId) {
            promotePendingOrderToPaid({
              razorpayOrderId: rzpOrderId,
              razorpayPaymentId: rzpPaymentId,
              paymentMethodLabel: paymentEntity?.method || 'online',
              sourceNote: `Confirmed via Razorpay webhook (${eventName})`,
            });
          }
        } else if (eventName === 'payment.failed') {
          const paymentEntity = payload?.payload?.payment?.entity;
          const rzpOrderId = String(paymentEntity?.order_id || '');
          if (rzpOrderId) {
            const pendingList = readPendingRazorpay();
            const updatedPending = pendingList.map((p) =>
              p.razorpayOrderId === rzpOrderId
                ? {
                    ...p,
                    notes: `Last attempt failed: ${paymentEntity?.error_description || 'Payment failed'}`,
                  }
                : p
            );
            writePendingRazorpay(updatedPending);
          }
        } else if (eventName === 'refund.processed' || eventName === 'refund.created') {
          const refundEntity = payload?.payload?.refund?.entity;
          const rzpPaymentId = String(refundEntity?.payment_id || '');
          const refundId = String(refundEntity?.id || '');
          if (rzpPaymentId) {
            let orders = JSON.parse(fs.readFileSync(ordersFile, 'utf-8') || '[]') as any[];
            let changed = false;
            orders = orders.map((o) => {
              if (o.razorpayPaymentId === rzpPaymentId) {
                changed = true;
                return {
                  ...o,
                  paymentStatus: 'Refunded',
                  notes: `${o.notes ? o.notes + ' | ' : ''}Razorpay ${eventName}${refundId ? ` (${refundId})` : ''}`,
                };
              }
              return o;
            });
            if (changed) {
              fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2), 'utf-8');
            }
          }
        }

        if (eventId) {
          recordWebhookEvent(eventId);
        }

        return sendJson(res, 200, { status: 'ok', event: eventName });
      } catch (err: any) {
        return sendJson(res, 500, { error: err?.message || 'Webhook processing failed.' });
      }
    }

    // 4. ORDERS API
    if (pathname === '/api/orders' && req.method === 'GET') {
      if (!verifyRequestSession(req)) {
        return sendJson(res, 401, { error: 'Admin authentication required.' });
      }
      try {
        const data = fs.readFileSync(ordersFile, 'utf-8');
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        return res.end(data || '[]');
      } catch {
        return sendJson(res, 500, { error: 'Failed to read orders file' });
      }
    }

    if (pathname === '/api/orders' && req.method === 'POST') {
      try {
        const payload = await parseBody(req, 1024 * 1024);
        const orderSpec = computeAuthoritativeOrder(payload.items, payload.customer);
        const orderId = `ARM-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
        const codOrder = {
          id: orderId,
          createdAt: new Date().toISOString(),
          customer: orderSpec.customer,
          items: orderSpec.items,
          subtotal: orderSpec.subtotal,
          shipping: 0,
          totalAmount: orderSpec.totalAmount,
          paymentMethod: 'Cash on Delivery',
          paymentStatus: 'Pending',
          status: 'Processing',
          notes: 'Cash on Delivery order placed via storefront bag',
        };
        let orders = JSON.parse(fs.readFileSync(ordersFile, 'utf-8') || '[]');
        orders.unshift(codOrder);
        fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2), 'utf-8');
        return sendJson(res, 200, { success: true, count: orders.length, order: codOrder });
      } catch (err: any) {
        return sendJson(res, 400, { error: err?.message || 'Invalid order payload' });
      }
    }

    if (pathname.startsWith('/api/orders/') && req.method === 'PUT') {
      if (!verifyRequestSession(req)) {
        return sendJson(res, 401, { error: 'Admin authentication required.' });
      }
      try {
        const id = decodeURIComponent(pathname.replace('/api/orders/', ''));
        const updates = await parseBody(req, 512 * 1024);
        let orders = JSON.parse(fs.readFileSync(ordersFile, 'utf-8') || '[]');
        orders = orders.map((o: any) => (o.id === id ? { ...o, ...updates } : o));
        fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2), 'utf-8');
        return sendJson(res, 200, { success: true, orders });
      } catch {
        return sendJson(res, 500, { error: 'Failed to update order in file database' });
      }
    }

    if (pathname.startsWith('/api/orders/') && req.method === 'DELETE') {
      if (!verifyRequestSession(req)) {
        return sendJson(res, 401, { error: 'Admin authentication required.' });
      }
      try {
        const id = decodeURIComponent(pathname.replace('/api/orders/', ''));
        let orders = JSON.parse(fs.readFileSync(ordersFile, 'utf-8') || '[]');
        orders = orders.filter((o: any) => o.id !== id);
        fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2), 'utf-8');
        return sendJson(res, 200, { success: true, orders });
      } catch {
        return sendJson(res, 500, { error: 'Failed to delete order from file database' });
      }
    }

    return next();
  };

  return {
    name: 'file-database-api',
    configureServer(server) {
      server.middlewares.use(handleMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handleMiddleware);
    },
  };
}

export default defineConfig({
  plugins: [react(), fileDatabasePlugin()],
  server: {
    host: '0.0.0.0',
    port: 1926,
    strictPort: true,
    allowedHosts: ['aaram.cyberpunk.co.in', 'navonmesa.co.in', '.navonmesa.co.in', 'localhost', '127.0.0.1'],
  },
  preview: {
    host: '0.0.0.0',
    port: 1926,
    strictPort: true,
    allowedHosts: ['aaram.cyberpunk.co.in', 'navonmesa.co.in', '.navonmesa.co.in', 'localhost', '127.0.0.1'],
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion', 'lenis'],
        },
      },
    },
  },
});
