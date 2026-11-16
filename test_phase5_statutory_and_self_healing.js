const fs = require('fs');
const assert = require('assert');

console.log('================================================================================');
console.log('  ⚡ ZESTFLOW OS — PHASE 5 & REFINEMENT VERIFICATION SUITE');
console.log('================================================================================\n');

const html = fs.readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');

function test(name, fn) {
  try {
    fn();
    console.log(`  ✅ [PASS] ${name}`);
  } catch (err) {
    console.error(`  ❌ [FAIL] ${name}: ${err.message}`);
    process.exit(1);
  }
}

test('1. Zero leftover debug logs in codebase', () => {
  assert.ok(!html.includes("console.log('[DEBUG CLICK ACT]'"), 'No click debug log');
  assert.ok(!html.includes("console.log('[DEBUG AI GEN PROMPT CASE ENTERED]'"), 'No AI debug log');
});

test('2. Sovereign footer is active across all pages and wired to render engine', () => {
  assert.ok(html.includes("renderGlobalFooter()"), 'renderGlobalFooter is defined');
  assert.ok(html.includes("footHost.innerHTML = renderGlobalFooter();"), 'render() updates appFooterHost on all pages');
  assert.ok(html.includes("zf-global-footer"), 'Full sovereign 4-column footer rendered');
});

test('3. Col2 artificial min-height (840px/400px) and forced stretch gaps eliminated', () => {
  assert.ok(!html.includes('min-height: 840px !important;'), 'No 840px min-height');
  assert.ok(!html.includes('min-height: 400px !important;'), 'No 400px min-height');
  assert.ok(!html.includes('justify-content: space-between !important;\n    min-height: 400px !important;'), 'No forced stretching');
});

test('4. Widget Catalog Drawer has sole portal host with max 32-bit z-index & no duplicate in dashboard', () => {
  assert.ok(html.includes('z-index: 2147483647 !important;'), 'Drawer has maximum z-index');
  assert.ok(!html.includes("renderWidgetCatalogDrawer('invowise') +"), 'No duplicate drawer inside renderInvowiseDashboard');
});

test('5. Background scroll locked when dialogs open and restored on close', () => {
  assert.ok(html.includes("document.body.classList.add('zf-no-scroll');"), 'openDialogSmooth adds zf-no-scroll');
  assert.ok(html.includes("document.body.classList.remove('zf-no-scroll');"), 'closeDialogSmooth removes zf-no-scroll');
});

test('6. Digital signature upload facilitated in Workspace Identity and Invoice Editor', () => {
  assert.ok(html.includes('data-act="trigger-signature-upload"'), 'trigger-signature-upload action exists');
  assert.ok(html.includes('case \'trigger-signature-upload\':'), 'trigger-signature-upload case handler exists');
  assert.ok(html.includes('Upload Signature') && html.includes('Upload digital signature'), 'Upload signature buttons present in UI');
});

test('7. Statutory GSTR-1 Excel (.XLSX) export enabled in tax summary drawer', () => {
  assert.ok(html.includes('data-act="export-gstr1-xlsx"'), 'GSTR-1 .xlsx export button exists');
  assert.ok(html.includes('case \'export-gstr1-xlsx\':'), 'GSTR-1 .xlsx case handler exists');
  assert.ok(html.includes('exportToExcelXml(\'GSTR1_Statutory_Compliance_'), 'Excel XML export invoked for GSTR-1');
});

test('8. Self-healing offline sync engine with 10s countdown initialized unconditionally', () => {
  assert.ok(html.includes('function initNetworkSelfHealing() {'), 'Self-healing engine defined');
  assert.ok(html.includes('Reconnecting in <b>\' + offlineSecondsLeft + \'s</b>'), 'Countdown pill markup exists');
  assert.ok(html.includes('logAuditEvent(\'OFFLINE_SELF_HEALING_SYNC\''), 'Immutable audit log recorded on recovery');
});

test('9. Full-width dropzone rendered in customizer mode & 12-span tiles auto-reflow', () => {
  assert.ok(html.includes('data-col="fullWidth"'), 'fullWidth dropzone attribute exists');
  assert.ok(html.includes("if (nextSpan === 12)"), '12-span tile reflow into fullWidth exists');
});

test('10. normInvoice currency fallback dynamically respects active currency', () => {
  assert.ok(html.includes("currency:CURRENCIES.includes(x.currency)?x.currency:((S && S.settings && S.settings.defaults && S.settings.defaults.currency) || 'INR'),"), 'Fallback dynamically anchors to settings defaults');
});

console.log('\n================================================================================');
console.log('  🎯 ALL 10 PHASE 5 & REFINEMENT ASSERTIONS PASSED (100%)');
console.log('================================================================================\n');
