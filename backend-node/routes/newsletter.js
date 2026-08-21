const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { pool } = require('../config/db');

const subJsonPath = path.join(__dirname, '..', '..', 'database', 'newsletter.json');

router.post('/', async (req, res) => {
  const { email } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
  }

  try {
    if (pool) {
      await pool.query('INSERT INTO newsletter_subscribers (email, promo_code_issued) VALUES (?, "VELVET10") ON DUPLICATE KEY UPDATE status="Active"', [email]);
    }
  } catch (err) {}

  try {
    const existing = fs.existsSync(subJsonPath) ? JSON.parse(fs.readFileSync(subJsonPath, 'utf8')) : [];
    if (!existing.includes(email)) {
      existing.push(email);
      fs.writeFileSync(subJsonPath, JSON.stringify(existing, null, 2));
    }
  } catch (err) {}

  res.json({
    success: true,
    message: 'Welcome to the Mamoona VIP Atelier! Your 10% welcome coupon is ready.',
    promoCode: 'VELVET10'
  });
});

module.exports = router;
