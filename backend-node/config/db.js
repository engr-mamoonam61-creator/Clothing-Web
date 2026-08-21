const mysql = require('mysql2/promise');
const path = require('path');
const fs = require('fs');

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'velvet_thread_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool = null;
let isConnected = false;

try {
  pool = mysql.createPool(dbConfig);
} catch (err) {
  console.log('[MySQL Pool Notice]: MySQL pool initialized, verifying live connection...');
}

const checkDbConnection = async () => {
  if (!pool) return false;
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    isConnected = true;
    return true;
  } catch (err) {
    isConnected = false;
    return false;
  }
};

const getProductsFromJson = () => {
  try {
    const jsonPath = path.join(__dirname, '..', '..', 'database', 'products.json');
    if (fs.existsSync(jsonPath)) {
      return JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    }
  } catch (err) {
    console.error('Error reading fallback products JSON:', err.message);
  }
  return [];
};

module.exports = {
  pool,
  checkDbConnection,
  getIsConnected: () => isConnected,
  getProductsFromJson
};
