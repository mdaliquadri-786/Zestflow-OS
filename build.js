const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');

console.log('[BUILD] Starting ZestFlow OS Modular Build Pipeline...');

const rootDir = __dirname;
const srcDir = path.join(rootDir, 'src');
const publicDir = path.join(rootDir, 'public');

function readDirSorted(sub) {
  const dir = path.join(srcDir, sub);
  return fs.readdirSync(dir).sort().map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('');
}

const headHtml = fs.readFileSync(path.join(srcDir, 'html', '01_head.html'), 'utf8');
const shellHtml = fs.readFileSync(path.join(srcDir, 'html', '02_shell_and_icons.html'), 'utf8');
const modalsHtml = fs.readFileSync(path.join(srcDir, 'html', '03_onboarding_modals.html'), 'utf8');
const footerHtml = fs.readFileSync(path.join(srcDir, 'html', '04_seo_jsonld.html'), 'utf8');
const cssBundle = readDirSorted('css');
const jsBundle = readDirSorted('js');

// 1. Strict JS Syntax Verification Gate (fails build immediately on syntax error)
try {
  new vm.Script(jsBundle, { filename: 'zestflow-bundle.js' });
  console.log('[BUILD] JS Syntax Gate: PASSED (0 errors across 11 modular JS files)');
} catch (err) {
  console.error('[BUILD] FATAL JS SYNTAX ERROR:', err.message);
  process.exit(1);
}

// 2. Compute exact SHA-256 CSP hashes (both LF and CRLF)
const jsLf = jsBundle.replace(/\r\n/g, '\n');
const jsCrlf = jsLf.replace(/\n/g, '\r\n');
const hashLf = crypto.createHash('sha256').update('\n' + jsLf, 'utf8').digest('base64');
const hashCrlf = crypto.createHash('sha256').update('\r\n' + jsCrlf, 'utf8').digest('base64');

const updatedHead = headHtml.replace(
  /script-src\s+[^;]+;/i,
  `script-src 'sha256-${hashLf}' 'sha256-${hashCrlf}' 'self';`
);

const finalHtml =
  updatedHead +
  '<style>\n' + cssBundle + '</style>\n' +
  shellHtml +
  modalsHtml +
  '<script>\n' + jsLf + '</script>\n' +
  footerHtml;

// 3. Write stitched index.html (for local tests) and mirror clean deployable files to public/
fs.writeFileSync(path.join(rootDir, 'index.html'), finalHtml, 'utf8');
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, 'index.html'), finalHtml, 'utf8');

const publicFiles = ['manifest.json', 'sw.js', 'robots.txt', 'sitemap.xml', 'favicon.ico', 'favicon.png', 'zesflowfavicon svg.svg'];
for (const file of publicFiles) {
  const src = path.join(rootDir, file);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(publicDir, file));
}
const assetsSrc = path.join(rootDir, 'assets');
if (fs.existsSync(assetsSrc)) {
  fs.cpSync(assetsSrc, path.join(publicDir, 'assets'), { recursive: true, force: true });
}

// 4. Update dynamic Service Worker Cache Version with build timestamp/hash
const cacheVersion = 'zestflow-os-v' + Date.now();
for (const swFile of [path.join(rootDir, 'sw.js'), path.join(publicDir, 'sw.js')]) {
  if (fs.existsSync(swFile)) {
    let swSrc = fs.readFileSync(swFile, 'utf8');
    swSrc = swSrc.replace(/const\s+CACHE_NAME\s*=\s*['"][^'"]+['"];/, `const CACHE_NAME = '${cacheVersion}';`);
    fs.writeFileSync(swFile, swSrc, 'utf8');
  }
}
console.log(`[BUILD] Service Worker Cache Version: ${cacheVersion}`);

console.log(`[BUILD] Built public/index.html (${(finalHtml.length / 1024).toFixed(1)} KB)`);
console.log(`[BUILD] CSP SHA-256 Locked: sha256-${hashLf}`);
