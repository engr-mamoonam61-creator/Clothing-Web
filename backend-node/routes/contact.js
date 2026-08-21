const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { pool } = require('../config/db');

const contactJsonPath = path.join(__dirname, '..', '..', 'database', 'contact.json');

router.post('/', async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'Name, email, and message are required.' });
  }

  try {
    if (pool) {
      await pool.query(
        'INSERT INTO contact_inquiries (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
        [name, email, phone || null, subject || 'General Atelier Inquiry', message]
      );
    }
  } catch (err) {}

  try {
    const inquiries = fs.existsSync(contactJsonPath) ? JSON.parse(fs.readFileSync(contactJsonPath, 'utf8')) : [];
    inquiries.unshift({
      id: 'inq_' + Date.now(),
      name,
      email,
      phone,
      subject,
      message,
      createdAt: new Date().toISOString()
    });
    fs.writeFileSync(contactJsonPath, JSON.stringify(inquiries, null, 2));
  } catch (err) {}

  res.json({
    success: true,
    message: 'Thank you for contacting MAMOONA Concierge. A fashion consultant will attend to your request within 24 hours.'
  });
});

module.exports = router;
