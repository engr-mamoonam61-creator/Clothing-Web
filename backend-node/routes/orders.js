const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { pool } = require('../config/db');
const { sendReturnExchangeEmail } = require('../config/mailer');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '..', '..', 'public', 'uploads', 'returns');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const cleanOrderId = (req.body.orderId || 'order').replace(/[^a-zA-Z0-9_-]/g, '');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E4);
    cb(null, `return-${cleanOrderId}-${uniqueSuffix}${ext}`);
  }
});

// File filter (JPG, PNG, WebP)
const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedMimes.includes(file.mimetype.toLowerCase())) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPG, PNG, and WebP images are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

const ordersJsonPath = path.join(__dirname, '..', '..', 'database', 'orders.json');
const exchangesJsonPath = path.join(__dirname, '..', '..', 'database', 'exchanges.json');
const adminNotifPath = path.join(__dirname, '..', '..', 'database', 'admin_notifications.json');

const getJsonOrders = () => {
  try {
    if (fs.existsSync(ordersJsonPath)) {
      return JSON.parse(fs.readFileSync(ordersJsonPath, 'utf8'));
    }
  } catch (err) {}
  return [];
};

const saveJsonOrder = (order) => {
  const orders = getJsonOrders();
  orders.unshift(order);
  fs.writeFileSync(ordersJsonPath, JSON.stringify(orders, null, 2));
};

const getJsonExchanges = () => {
  try {
    if (fs.existsSync(exchangesJsonPath)) {
      return JSON.parse(fs.readFileSync(exchangesJsonPath, 'utf8'));
    }
  } catch (err) {}
  return [];
};

// Dispatch Owner/Admin Notification
const dispatchAdminNotification = (returnRecord) => {
  try {
    let notifs = [];
    if (fs.existsSync(adminNotifPath)) {
      notifs = JSON.parse(fs.readFileSync(adminNotifPath, 'utf8'));
    }
    const notifItem = {
      id: 'NOTIF-' + Date.now(),
      type: 'RETURN_EXCHANGE_REQUEST',
      title: `New Return/Exchange Request: ${returnRecord.referenceId}`,
      details: returnRecord,
      status: 'Unread',
      createdAt: new Date().toISOString()
    };
    notifs.unshift(notifItem);
    fs.writeFileSync(adminNotifPath, JSON.stringify(notifs, null, 2));

    console.log(`====================================================`);
    console.log(` 🔔 ATELIER ADMIN NOTIFICATION DISPATCHED`);
    console.log(` 📋 Reference ID: ${returnRecord.referenceId}`);
    console.log(` 👤 Customer: ${returnRecord.customerName} (${returnRecord.contactInfo})`);
    console.log(` 📦 Order ID: ${returnRecord.orderId}`);
    console.log(` 🏷️  Reason: ${returnRecord.reason} | Action: ${returnRecord.preferredAction}`);
    console.log(` 🖼️  Proof Image: ${returnRecord.proofImage || 'None provided'}`);
    console.log(` ⏰ Timestamp: ${returnRecord.createdAt}`);
    console.log(`====================================================`);
  } catch (err) {
    console.error('Error dispatching admin notification:', err);
  }
};

// POST /api/orders/returns or /api/orders/exchange — Create return/exchange request
router.post('/returns', (req, res, next) => {
  upload.single('proofImage')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    handleReturnSubmission(req, res);
  });
});

router.post('/exchange', (req, res, next) => {
  upload.single('proofImage')(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });
    handleReturnSubmission(req, res);
  });
});

const handleReturnSubmission = async (req, res) => {
  const { customerName, contactInfo, orderId, purchaseDate, reason, preferredAction, comments } = req.body;

  if (!orderId || !reason || !customerName || !contactInfo || !purchaseDate || !preferredAction) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed: Customer Name, Email/Phone, Order ID, Purchase Date, Reason, and Preferred Action are required.'
    });
  }

  const exchanges = getJsonExchanges();
  
  // Prevent duplicate active requests for the exact same order and action within last 5 minutes
  const recentDuplicate = exchanges.find(e => 
    e.orderId === orderId && 
    e.reason === reason &&
    (Date.now() - new Date(e.createdAt).getTime()) < 300000
  );

  if (recentDuplicate) {
    return res.status(409).json({
      success: false,
      message: `A return/exchange request (${recentDuplicate.referenceId}) has already been submitted for Order ${orderId}. Our concierge is currently reviewing it.`
    });
  }

  const refId = 'VT-RET-' + Date.now().toString().slice(-6);
  const proofImageUrl = req.file ? `/uploads/returns/${req.file.filename}` : (req.body.proofImageUrl || null);

  const newReturn = {
    id: refId,
    referenceId: refId,
    customerName: customerName.trim(),
    contactInfo: contactInfo.trim(),
    orderId: orderId.trim(),
    purchaseDate: purchaseDate,
    reason: reason,
    preferredAction: preferredAction,
    comments: (comments || '').trim(),
    proofImage: proofImageUrl,
    proofImageOriginalName: req.file ? req.file.originalname : null,
    status: 'Under Review',
    createdAt: new Date().toISOString()
  };

  // 1. MySQL Persistence if connected
  try {
    if (pool) {
      await pool.query(
        `INSERT INTO returns_exchanges 
        (id, reference_id, order_id, customer_name, contact_info, purchase_date, reason, preferred_action, comments, proof_image, status, admin_notified) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        [
          newReturn.id,
          newReturn.referenceId,
          newReturn.orderId,
          newReturn.customerName,
          newReturn.contactInfo,
          newReturn.purchaseDate,
          newReturn.reason,
          newReturn.preferredAction,
          newReturn.comments,
          newReturn.proofImage,
          newReturn.status
        ]
      );
    }
  } catch (dbErr) {
    console.error('MySQL persistence warning:', dbErr.message);
  }

  // 2. Server-side JSON persistence
  exchanges.unshift(newReturn);
  try {
    fs.writeFileSync(exchangesJsonPath, JSON.stringify(exchanges, null, 2));
  } catch (e) {}

  // 3. Dispatch Admin Notification (JSON record)
  dispatchAdminNotification(newReturn);

  // 4. Send real owner/admin email notification (non-blocking)
  sendReturnExchangeEmail(newReturn).catch(err => {
    console.error('[Mailer] Failed to send email notification:', err.message);
  });

  res.status(201).json({
    success: true,
    message: 'Your return/exchange request has been submitted successfully. Our team will review your request and contact you shortly.',
    referenceId: refId,
    data: newReturn
  });
};

// GET /api/orders/returns — Query returns
router.get('/returns', async (req, res) => {
  const query = (req.query.query || '').toLowerCase().trim();
  
  if (pool) {
    try {
      let sql = 'SELECT * FROM returns_exchanges ORDER BY created_at DESC';
      let params = [];
      if (query) {
        sql = 'SELECT * FROM returns_exchanges WHERE LOWER(order_id) LIKE ? OR LOWER(reference_id) LIKE ? OR LOWER(customer_name) LIKE ? ORDER BY created_at DESC';
        params = [`%${query}%`, `%${query}%`, `%${query}%`];
      }
      const [rows] = await pool.query(sql, params);
      if (rows && rows.length > 0) {
        return res.json({ success: true, data: rows, source: 'mysql' });
      }
    } catch (e) {}
  }

  const exchanges = getJsonExchanges();
  if (!query) return res.json({ success: true, data: exchanges });

  const matched = exchanges.filter(e => 
    (e.orderId && e.orderId.toLowerCase().includes(query)) ||
    (e.referenceId && e.referenceId.toLowerCase().includes(query)) ||
    (e.id && e.id.toLowerCase().includes(query)) ||
    (e.customerName && e.customerName.toLowerCase().includes(query))
  );

  res.json({ success: true, data: matched });
});

// GET /api/orders/exchange/:orderId — Get exchanges for an order
router.get('/exchange/:orderId', (req, res) => {
  const { orderId } = req.params;
  const exchanges = getJsonExchanges();
  const matched = exchanges.filter(e => e.orderId === orderId);

  res.json({
    success: true,
    data: matched
  });
});

// GET /api/orders/:id — Retrieve order details
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    if (pool) {
      const [rows] = await pool.query('SELECT * FROM orders WHERE order_id = ? LIMIT 1', [id]);
      if (rows && rows.length > 0) {
        const order = rows[0];
        const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [id]);
        order.items = items;
        return res.json({ success: true, data: order, source: 'mysql' });
      }
    }
  } catch (err) {}

  const orders = getJsonOrders();
  const matched = orders.find(o => o.order_id === id || o.orderId === id);

  if (matched) {
    return res.json({ success: true, data: matched, source: 'json' });
  }

  res.status(404).json({ success: false, message: 'Haute couture order not found' });
});

// POST /api/orders — Create new order
router.post('/', async (req, res) => {
  const { customer, items, totalAmount, subtotal, discount, shippingFee, currency, paymentMethod, notes } = req.body;

  if (!customer || !customer.name || !customer.email || !customer.phone || !customer.address || !items || !items.length) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed: Customer details, address, and shopping items are required.'
    });
  }

  const orderId = 'VT-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900);
  let dbSuccess = false;

  if (pool) {
    let connection;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();

      await connection.query(
        `INSERT INTO orders 
        (order_id, customer_name, customer_email, customer_phone, shipping_address, city, country, postal_code, subtotal, discount, shipping_fee, total_amount, currency, payment_method, order_notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          customer.name,
          customer.email,
          customer.phone,
          customer.address,
          customer.city || 'Lahore',
          customer.country || 'Pakistan',
          customer.postalCode || '',
          subtotal || totalAmount,
          discount || 0,
          shippingFee || 0,
          totalAmount,
          currency || 'PKR',
          paymentMethod || 'Cash on Delivery',
          notes || ''
        ]
      );

      for (const item of items) {
        await connection.query(
          `INSERT INTO order_items (order_id, product_id, product_name, selected_size, selected_color, unit_price, quantity, subtotal, product_image)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            item.product.id,
            item.product.name,
            item.selectedSize || 'M',
            item.selectedColor || 'Standard',
            item.product.price,
            item.quantity,
            item.product.price * item.quantity,
            item.product.image
          ]
        );
      }

      await connection.commit();
      dbSuccess = true;
    } catch (err) {
      if (connection) await connection.rollback();
      console.error('MySQL Order Transaction failed, using JSON backup:', err.message);
    } finally {
      if (connection) connection.release();
    }
  }

  const orderRecord = {
    order_id: orderId,
    customer,
    items,
    pricing: {
      subtotal: subtotal || totalAmount,
      discount: discount || 0,
      shippingFee: shippingFee || 0,
      totalAmount: totalAmount
    },
    currency: currency || 'PKR',
    paymentMethod: paymentMethod || 'Cash on Delivery',
    notes: notes || '',
    orderStatus: 'Confirmed',
    createdAt: new Date().toISOString(),
    dbPersisted: dbSuccess
  };

  saveJsonOrder(orderRecord);

  res.status(201).json({
    success: true,
    message: 'Thank you! Your bespoke couture order has been confirmed.',
    orderId,
    data: orderRecord
  });
});

module.exports = router;
