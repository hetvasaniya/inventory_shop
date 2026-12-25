const crypto = require('crypto');

/**
 * Resolve the HMAC signing secret from environment configuration.
 * Prefers a dedicated INVOICE_VERIFICATION_SECRET, falling back to JWT_SECRET.
 */
function getHmacSecret() {
  const secret =
    process.env.INVOICE_VERIFICATION_SECRET ||
    process.env.JWT_SECRET ||
    process.env.JWT_REFRESH_SECRET;

  if (!secret) {
    throw new Error('Invoice verification secret is not configured in environment.');
  }
  return secret;
}

/**
 * Generate a cryptographically random, URL-safe verification ID.
 */
function generateVerificationId() {
  return `BGV-${crypto.randomBytes(12).toString('hex').toUpperCase()}`;
}

/**
 * Build a deterministic, canonical representation of immutable invoice fields.
 * Any unauthorized database change to totals, taxes, items, shop, or dates alters this payload.
 */
function buildCanonicalInvoicePayload(bill) {
  const shopId =
    bill.shop && bill.shop._id ? bill.shop._id.toString() : String(bill.shop || '');

  const items = Array.isArray(bill.items)
    ? bill.items.map((item) => ({
        productId: item.productId ? String(item.productId) : '',
        sku: String(item.sku || ''),
        name: String(item.name || ''),
        quantity: Number(item.quantity || 0),
        priceAtSale: Number(item.priceAtSale || 0).toFixed(2),
        gstRate: Number(item.gstRate || 0).toFixed(2),
        cgst: Number(item.cgst || 0).toFixed(2),
        sgst: Number(item.sgst || 0).toFixed(2),
        itemTotal: Number(item.itemTotal || 0).toFixed(2),
      }))
    : [];

  return JSON.stringify({
    billId: bill._id ? String(bill._id) : '',
    verificationId: String(bill.verificationId || ''),
    billNumber: String(bill.billNumber || ''),
    shopId,
    createdAt: bill.createdAt ? new Date(bill.createdAt).toISOString() : '',
    customerName: String(bill.customer?.name || 'Walk-in Customer'),
    subtotal: Number(bill.subtotal || 0).toFixed(2),
    totalCgst: Number(bill.totalCgst || 0).toFixed(2),
    totalSgst: Number(bill.totalSgst || 0).toFixed(2),
    totalGst: Number(bill.totalGst || 0).toFixed(2),
    discount: Number(bill.discount || 0).toFixed(2),
    couponCode: bill.couponCode ? String(bill.couponCode) : '',
    grandTotal: Number(bill.grandTotal || 0).toFixed(2),
    paymentMethod: String(bill.paymentMethod || 'cash'),
    items,
  });
}

/**
 * Compute HMAC-SHA256 hex digest over the canonical invoice payload.
 */
function computeInvoiceHmac(bill) {
  const payload = buildCanonicalInvoicePayload(bill);
  return crypto
    .createHmac('sha256', getHmacSecret())
    .update(payload)
    .digest('hex');
}

/**
 * Verify an invoice's stored HMAC signature in constant time.
 */
function verifyInvoiceHmac(bill) {
  if (!bill || !bill.verificationId || !bill.verificationSignature) {
    return false;
  }

  const expectedHex = computeInvoiceHmac(bill);
  const actualBuf = Buffer.from(String(bill.verificationSignature), 'hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');

  if (actualBuf.length === 0 || actualBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

/**
 * Ensure a saved bill has both verificationId and verificationSignature persisted.
 * Uses updateOne to avoid duplicating records or mutating updatedAt/createdAt.
 */
async function ensureBillVerification(BillModel, bill, options = {}) {
  if (!bill) return null;

  let changed = false;
  if (!bill.verificationId) {
    bill.verificationId = generateVerificationId();
    changed = true;
  }

  if (!bill.verificationSignature || changed) {
    bill.verificationSignature = computeInvoiceHmac(bill);
    changed = true;
  }

  if (changed) {
    await BillModel.updateOne(
      { _id: bill._id },
      {
        $set: {
          verificationId: bill.verificationId,
          verificationSignature: bill.verificationSignature,
        },
      },
      options.session ? { session: options.session } : undefined
    );
  }

  return {
    verificationId: bill.verificationId,
    verificationSignature: bill.verificationSignature,
  };
}

/**
 * Resolve frontend base URL for verification links without hardcoding production hosts.
 */
function resolveClientBaseUrl(req) {
  if (process.env.CLIENT_URL) {
    return process.env.CLIENT_URL.trim().replace(/\/$/, '');
  }
  const origin = req && typeof req.get === 'function' ? req.get('origin') : null;
  if (origin) {
    return origin.trim().replace(/\/$/, '');
  }
  return 'http://localhost:3000';
}

/**
 * Build a read-only, privacy-safe public invoice projection for verification views.
 * Excludes customer phone/email, internal user IDs, cost prices, payment tender details, and HMAC signature.
 */
function sanitizePublicInvoice(bill) {
  const shopDoc = bill.shop && typeof bill.shop === 'object' ? bill.shop : {};
  const addressParts = shopDoc.address
    ? [shopDoc.address.city, shopDoc.address.state].filter(Boolean).join(', ')
    : '';

  return {
    billNumber: bill.billNumber,
    invoiceDate: bill.createdAt,
    verificationId: bill.verificationId,
    shop: {
      shopName: shopDoc.shopName || 'BizGrow Store',
      gstin: shopDoc.gstin || '',
      location: addressParts,
    },
    customerName: bill.customer?.name || 'Walk-in Customer',
    items: (bill.items || []).map((item) => ({
      name: item.name,
      quantity: item.quantity,
      priceAtSale: item.priceAtSale,
      gstRate: item.gstRate,
      cgst: item.cgst,
      sgst: item.sgst,
      itemTotal: item.itemTotal,
    })),
    subtotal: bill.subtotal,
    totalCgst: bill.totalCgst,
    totalSgst: bill.totalSgst,
    totalGst: bill.totalGst,
    discount: bill.discount || 0,
    couponCode: bill.couponCode || null,
    grandTotal: bill.grandTotal,
    paymentMethod: bill.paymentMethod || 'cash',
  };
}

module.exports = {
  generateVerificationId,
  buildCanonicalInvoicePayload,
  computeInvoiceHmac,
  verifyInvoiceHmac,
  ensureBillVerification,
  resolveClientBaseUrl,
  sanitizePublicInvoice,
};
