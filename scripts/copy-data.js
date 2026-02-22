const fs = require('fs');
const path = require('path');
const src = path.join(__dirname, '..', 'src', 'data');
const dest = path.join(__dirname, '..', 'dist', 'data');
fs.mkdirSync(dest, { recursive: true });
for (const file of fs.readdirSync(src)) {
  if (file.endsWith('.json')) {
    fs.copyFileSync(path.join(src, file), path.join(dest, file));
  }
}
