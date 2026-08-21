const fs = require('fs');
const path = require('path');

const jsonPath = path.join(__dirname, '..', 'database', 'products.json');
const jsPath = path.join(__dirname, '..', 'public', 'js', 'data-fallback.js');

const products = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

products.forEach(p => {
  if (p.image && !p.image.includes('fm=webp')) {
    p.image = p.image.includes('?') ? (p.image + '&fm=webp') : (p.image + '?w=600&q=80&fm=webp');
  }
  if (p.secondaryImage && !p.secondaryImage.includes('fm=webp')) {
    p.secondaryImage = p.secondaryImage.includes('?') ? (p.secondaryImage + '&fm=webp') : (p.secondaryImage + '?w=600&q=80&fm=webp');
  }
});

// Write updated JSON
fs.writeFileSync(jsonPath, JSON.stringify(products, null, 2), 'utf8');

// Write updated JS fallback
const jsContent = `/**\n * MAMOONA — Embedded 60 Luxury Products Dataset (WebP Optimized)\n */\nwindow.EMBEDDED_PRODUCTS = ${JSON.stringify(products, null, 2)};\n`;
fs.writeFileSync(jsPath, jsContent, 'utf8');

console.log('Successfully optimized products dataset with WebP URLs:', products.length);
