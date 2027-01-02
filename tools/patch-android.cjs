'use strict';
/* Patches the generated Capacitor Android project: landscape, fullscreen and launcher icons. */
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const android = path.join(root, 'android');
if (!fs.existsSync(android)) { console.log('android/ ainda não existe. Rode: npx cap add android'); process.exit(0); }
const manifest = path.join(android, 'app/src/main/AndroidManifest.xml');
if (fs.existsSync(manifest)) {
  let m = fs.readFileSync(manifest, 'utf8');
  if (!m.includes('screenOrientation')) m = m.replace('<activity', '<activity android:screenOrientation="sensorLandscape"');
  if (!m.includes('resizeableActivity')) m = m.replace('<activity', '<activity android:resizeableActivity="true"');
  fs.writeFileSync(manifest, m);
  console.log('AndroidManifest: landscape + resizeableActivity');
}
const styles = path.join(android, 'app/src/main/res/values/styles.xml');
if (fs.existsSync(styles)) {
  let st = fs.readFileSync(styles, 'utf8');
  st = st.replace(/<item name="android:windowFullscreen">.*<\/item>/g, '');
  st = st.replace(/<style name="AppTheme\.NoActionBar" parent="[^"]+">/, m => m + '\n        <item name="android:windowFullscreen">true</item>\n        <item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>');
  fs.writeFileSync(styles, st);
  console.log('styles.xml: fullscreen');
}
const dens = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
for (const [d, size] of Object.entries(dens)) {
  const dir = path.join(android, 'app/src/main/res', 'mipmap-' + d);
  fs.mkdirSync(dir, { recursive: true });
  const src = path.join(root, 'icons', 'icon-' + size + '.png');
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(dir, 'ic_launcher.png'));
    fs.copyFileSync(src, path.join(dir, 'ic_launcher_round.png'));
    fs.copyFileSync(src, path.join(dir, 'ic_launcher_foreground.png'));
  }
}
console.log('Ícones Android aplicados.');
/* Keep the APK version in sync with package.json (versionName + integer versionCode). */
const gradle = path.join(android, 'app/build.gradle');
if (fs.existsSync(gradle)) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const parts = String(pkg.version || '0.0.0').split('.').map(n => parseInt(n, 10) || 0);
  const code = parts[0] * 10000 + parts[1] * 100 + parts[2];
  let gr = fs.readFileSync(gradle, 'utf8');
  gr = gr.replace(/versionCode\s+\d+/, 'versionCode ' + code);
  gr = gr.replace(/versionName\s+"[^"]*"/, 'versionName "' + pkg.version + '"');
  fs.writeFileSync(gradle, gr);
  console.log('Versão Android: versionName ' + pkg.version + ' / versionCode ' + code);
}
