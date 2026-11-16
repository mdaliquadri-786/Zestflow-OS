const fs = require('fs');
const crypto = require('crypto');

let html = fs.readFileSync('index.html', 'utf8');

const scriptStartTag = '<script>';
const scriptEndTag = '</script>';

const startIdx = html.indexOf(scriptStartTag);
if (startIdx === -1) {
  throw new Error('Could not find <script> tag');
}
const codeStart = startIdx + scriptStartTag.length;
const codeEnd = html.indexOf(scriptEndTag, codeStart);
const rawScript = html.substring(codeStart, codeEnd);

// Compute hash for exact rawScript as read
const currentHash = crypto.createHash('sha256').update(rawScript, 'utf8').digest('base64');

// Compute hash for rawScript with LF
const scriptLF = rawScript.replace(/\r\n/g, '\n');
const hashLF = crypto.createHash('sha256').update(scriptLF, 'utf8').digest('base64');

// Compute hash for rawScript with CRLF
const scriptCRLF = rawScript.replace(/\r?\n/g, '\r\n');
const hashCRLF = crypto.createHash('sha256').update(scriptCRLF, 'utf8').digest('base64');

const otherHash = currentHash === hashLF ? hashCRLF : hashLF;

console.log('Current script length:', rawScript.length, 'Hash:', `'sha256-${currentHash}'`);
console.log('Script length (LF):', scriptLF.length, 'Hash:', `'sha256-${hashLF}'`);
console.log('Script length (CRLF):', scriptCRLF.length, 'Hash:', `'sha256-${hashCRLF}'`);

// Find CSP meta tag
const cspRegex = /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/;
const cspMatch = html.match(cspRegex);
if (!cspMatch) {
  throw new Error('Could not find CSP meta tag');
}

let cspContent = cspMatch[1];
const newScriptSrc = `script-src 'sha256-${currentHash}' 'sha256-${otherHash}' 'self'`;
cspContent = cspContent.replace(/script-src\s+[^;]+/, newScriptSrc);

console.log('\nUpdated CSP Content:\n', cspContent);

html = html.replace(cspMatch[0], `<meta http-equiv="Content-Security-Policy" content="${cspContent}">`);

fs.writeFileSync('index.html', html, 'utf8');
console.log('\nSaved updated CSP to index.html!');

if (fs.existsSync('public/index.html')) {
  fs.writeFileSync('public/index.html', html, 'utf8');
  console.log('Mirrored to public/index.html!');
}
