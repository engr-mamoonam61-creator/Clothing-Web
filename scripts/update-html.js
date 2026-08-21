const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public');
const files = fs.readdirSync(publicDir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const filePath = path.join(publicDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // 1. Remove 'Chat with Mamoona' text
  if (content.includes('Chat with Mamoona')) {
    content = content.replace(/Chat with Mamoona/g, 'VIP Concierge');
    changed = true;
  }

  // 2. Add Return / Exchange link in footer if not already present
  if (!content.includes('href="returns.html"') && !content.includes("href='returns.html'")) {
    if (content.includes('<li><a href="shipping-returns.html">Shipping &amp; Returns</a></li>')) {
      content = content.replace(
        '<li><a href="shipping-returns.html">Shipping &amp; Returns</a></li>',
        '<li><a href="returns.html" style="color:var(--color-gold); font-weight:600;">Return / Exchange</a></li>\n            <li><a href="shipping-returns.html">Shipping &amp; Returns</a></li>'
      );
      changed = true;
    } else if (content.includes('<li><a href="shipping-returns.html">Worldwide Delivery &amp; Returns</a></li>')) {
      content = content.replace(
        '<li><a href="shipping-returns.html">Worldwide Delivery &amp; Returns</a></li>',
        '<li><a href="returns.html" style="color:var(--color-gold); font-weight:600;">Return / Exchange</a></li>\n            <li><a href="shipping-returns.html">Worldwide Delivery &amp; Returns</a></li>'
      );
      changed = true;
    } else if (content.includes('<li><a href="about.html">Our Atelier Story</a></li>')) {
      content = content.replace(
        '<li><a href="about.html">Our Atelier Story</a></li>',
        '<li><a href="returns.html" style="color:var(--color-gold); font-weight:600;">Return / Exchange</a></li>\n            <li><a href="about.html">Our Atelier Story</a></li>'
      );
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Updated: ' + file);
  }
});
console.log('Batch processing completed.');
