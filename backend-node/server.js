
const express = require('express');
const cors = require('cors');
const path = require('path');
const { checkDbConnection } = require('./config/db');

const productsRouter = require('./routes/products');
const ordersRouter = require('./routes/orders');
const newsletterRouter = require('./routes/newsletter');
const contactRouter = require('./routes/contact');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '..', 'public')));

// API Routes
app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/newsletter', newsletterRouter);
app.use('/api/contact', contactRouter);

// Health check endpoint
app.get('/api/health', async (req, res) => {
  const dbStatus = await checkDbConnection();
  res.json({
    status: 'ok',
    brand: 'MAMOONA — Node.js Express REST API',
    version: '2.0.0',
    port: PORT,
    databaseConnected: dbStatus,
    timestamp: new Date().toISOString()
  });
});

// Fallback for HTML5 client routing if accessed via Node server
app.get('*', (req, res) => {
  // If not an API request, serve index.html
  if (!req.path.startsWith('/api')) {
    const file = path.join(__dirname, '..', 'public', req.path.endsWith('.html') ? req.path : req.path + '.html');
    res.sendFile(file, (err) => {
      if (err) {
        res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
      }
    });
  } else {
    res.status(404).json({ success: false, message: 'API route not found' });
  }
});

app.listen(PORT, async () => {
  console.log(`====================================================`);
  console.log(` ✨ MAMOONA Node.js API Server`);
  console.log(` 🌐 URL: http://localhost:${PORT}`);
  console.log(` 📦 REST Endpoints: /api/products, /api/orders, /api/newsletter, /api/contact`);
  console.log(`====================================================`);
  
  const connected = await checkDbConnection();
  if (connected) {
    console.log(` ✅ MySQL Database 'velvet_thread_db' connected successfully.`);
  } else {
    console.log(` ℹ️ MySQL not connected directly. Using high-speed JSON fallback database engine.`);
  }
});
