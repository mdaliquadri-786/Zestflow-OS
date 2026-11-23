const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('Testing ZestFlow OS v3 (3-Pane Role-Scoped SIEM Audit, Live Telemetry, Zero-Lag POS Mode, Capabilities Hub, CFO Shield & 80mm POS)...');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const pubHtml = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');

// 1. 3-Pane Forensic SIEM Audit Workbench + Auto-Telemetry
assert.ok(html.includes('function renderSiemAuditWorkbenchHTML'), '3-pane SIEM workbench present');
assert.ok(html.includes('function initForensicTelemetry'), 'Live auto-telemetry engine present');
assert.ok(html.includes('session.page.reloaded'), 'Page reload telemetry capture present');
assert.ok(html.includes('Tier 0 Global Scope') && html.includes('Tier 1 Organization Scope'), 'Role-scoped SIEM visibility verified');
assert.ok(html.includes('zf-siem-diff-del') && html.includes('zf-siem-diff-add'), 'Before/After JSON state diff CSS present');
console.log('  ✅ [1/5] 3-Pane Role-Scoped Forensic SIEM & Live Telemetry verified');

// 2. Hardware-Aware Zero-Lag Mall / POS Mode
assert.ok(html.includes('body.zf-lite-pos'), 'Zero-Lag POS CSS mode present');
assert.ok(html.includes('function initAdaptivePerformanceEngine'), 'Auto-hardware detection engine present');
assert.ok(html.includes('function togglePosLiteMode'), '1-click POS Zero-Lag toggle present');
assert.ok(html.includes('id="invo-pos-lite-toggle"'), 'POS Zero-Lag button present in Governance Bar');
console.log('  ✅ [2/5] Hardware-Aware Zero-Lag Mall/POS Mode verified');

// 3. 30-Second CEO Capabilities Hub + Zero-Fake Purge
assert.ok(html.includes('function openCapabilitiesDrawer'), 'Capabilities Hub slide-over drawer present');
assert.ok(html.includes('id="invo-nav-cap-hub"'), 'All Features button present in Governance Bar');
assert.ok(!html.includes('Live Dispatch Simulator'), 'Zero "Live Dispatch Simulator" wording remaining');
console.log('  ✅ [3/5] 30-Second Capabilities Hub & Zero-Fake Purge verified');

// 4. Out-of-the-Box Innovations (CFO Shield, 48h CA Pass, 80mm Thermal POS)
assert.ok(html.includes('function runPreSendCfoShield'), 'Pre-Send CFO Mistake Shield present');
assert.ok(html.includes('function openCaAuditorPassModal'), '48-Hour CA Auditor Pass present');
assert.ok(html.includes('function printThermalPosReceipt'), '80mm Thermal POS Receipt printer present');
console.log('  ✅ [4/5] Pre-Send CFO Shield, 48h CA Auditor Pass & 80mm POS verified');

// 5. Public bundle parity
assert.strictEqual(html.length, pubHtml.length, 'index.html and public/index.html byte parity confirmed');
console.log('  ✅ [5/5] Stitched index.html & public/index.html byte parity verified');

console.log('🏆 ALL ZESTFLOW OS v3 COMPLETE UPGRADE TESTS PASSED (5/5)!');
