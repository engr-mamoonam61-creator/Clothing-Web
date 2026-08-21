const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public');
const files = fs.readdirSync(publicDir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const filePath = path.join(publicDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // 1. Remove any floating whatsapp button completely
  const floatRegex = /<!-- Floating WhatsApp Button[\s\S]*?<\/a>/gi;
  if (floatRegex.test(content)) {
    content = content.replace(floatRegex, '');
    changed = true;
  }

  const floatRegex2 = /<a href="https:\/\/wa\.me\/923171954797" class="vt-whatsapp-float"[\s\S]*?<\/a>/gi;
  if (floatRegex2.test(content)) {
    content = content.replace(floatRegex2, '');
    changed = true;
  }

  // 2. In index.html hero section, remove the second WhatsApp button completely
  if (file === 'index.html') {
    const heroBtnRegex = /<a href="https:\/\/wa\.me\/923171954797" target="_blank" rel="noopener noreferrer" class="btn-outline-gold"[\s\S]*?<\/a>/gi;
    if (heroBtnRegex.test(content)) {
      content = content.replace(heroBtnRegex, '');
      changed = true;
    }
  }

  // 3. Remove any remaining Chat with Mamoona text
  if (content.includes('Chat with Mamoona')) {
    content = content.replace(/Chat with Mamoona/g, '');
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Cleaned:', file);
  }
});
console.log('Finished purging chat buttons.');
