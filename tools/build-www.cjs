'use strict';
/* Copies the offline web app into www/ for Capacitor packaging. */
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'www');
function cp(src, dst) {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const name of fs.readdirSync(src)) cp(path.join(src, name), path.join(dst, name));
  } else {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest', 'sw.js']) cp(path.join(root, f), path.join(out, f));
for (const d of ['js', 'icons', 'assets']) {
  if (fs.existsSync(path.join(root, d))) cp(path.join(root, d), path.join(out, d));
}
console.log('www/ pronto:', fs.readdirSync(out).join(', '));
