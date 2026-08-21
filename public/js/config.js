/**
 * MAMOONA — Global Configuration
 */

const CONFIG = {
  BRAND_NAME: 'MAMOONA',
  TAGLINE: 'Haute Couture & Fine Pret',
  
  // API URLs for Node.js Express and PHP Backends
  NODE_API_BASE: 'http://localhost:5000/api',
  PHP_API_BASE: 'http://localhost:8000/api',
  
  // Fallback active backend: 'auto' checks Node first, then PHP, then local embedded dataset
  API_MODE: 'auto',

  // Currency Exchange Rates (Base: PKR)
  CURRENCIES: {
    PKR: { code: 'PKR', symbol: 'Rs.', rate: 1.0, prefix: 'Rs. ' },
    USD: { code: 'USD', symbol: '$', rate: 0.0036, prefix: '$' },
    GBP: { code: 'GBP', symbol: '£', rate: 0.0028, prefix: '£' },
    AED: { code: 'AED', symbol: 'AED', rate: 0.0132, prefix: 'AED ' }
  },

  DEFAULT_CURRENCY: 'PKR',

  // Promo Codes
  PROMO_CODES: {
    'VELVET10': { discountPercent: 10, description: 'VIP Atelier 10% Off' },
    'COUTURE20': { discountPercent: 20, description: 'Haute Couture 20% Off' }
  },

  FREE_SHIPPING_THRESHOLD_PKR: 25000,
  STANDARD_SHIPPING_FEE_PKR: 1500
};
