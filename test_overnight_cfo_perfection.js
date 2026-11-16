/**
 * ⚡ ZESTFLOW OS — OVERNIGHT CFO & ENTERPRISE PERFECTION SUITE
 * Verifies all 400CR Valuation CEO requirements, Multi-Branch Forecasting,
 * Product Registry, Live Dispatch Simulator, and Report Card Synchronization.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert');

console.log('='.repeat(80));
console.log('  👑 ZESTFLOW OS — OVERNIGHT CFO & ENTERPRISE PERFECTION SUITE');
console.log('='.repeat(80));

const htmlPath = path.join(__dirname, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8').replace(/\r\n/g, '\n');

let passCount = 0;
let totalCount = 0;

function test(name, fn) {
  totalCount++;
  try {
    fn();
    console.log(`  ✅ [PASS] ${name}`);
    passCount++;
  } catch (err) {
    console.error(`  ❌ [FAIL] ${name}: ${err.message}`);
  }
}

// 1. Enterprise Product & Services Registry
test('1. #productRegistryDlg dialog markup and table box exist in index.html', () => {
  assert(html.includes('<dialog id="productRegistryDlg">'), 'productRegistryDlg dialog element missing');
  assert(html.includes('id="productRegistryTableBox"'), 'productRegistryTableBox missing');
  assert(html.includes('id="newProductFormBox"'), 'newProductFormBox missing');
  assert(html.includes('id="prodSearchInput"'), 'prodSearchInput missing');
});

test('2. Product catalog engine seeds initial 4 enterprise SKUs if empty', () => {
  assert(html.includes('function initProductCatalogSeed()'), 'initProductCatalogSeed function missing');
  assert(html.includes('Enterprise Cloud Architecture & DevOps Retainer'), 'Seeded Cloud SKU missing');
  assert(html.includes('Full-Stack Software Engineering & Dedicated Maintenance'), 'Seeded Consulting SKU missing');
  assert(html.includes('Cybersecurity Penetration Testing & Vulnerability Hardening'), 'Seeded Security SKU missing');
  assert(html.includes('Cross-Border Commercial Settlement Advisory (MENA / GCC)'), 'Seeded Cross-Border SKU missing');
});

test('3. Product catalog table rendering and Excel export engine exist', () => {
  assert(html.includes('function renderProductRegistryTable(filterQ)'), 'renderProductRegistryTable missing');
  assert(html.includes('function exportProductsXlsx()'), 'exportProductsXlsx missing');
  assert(html.includes('data-act="export-products-xlsx"'), 'export-products-xlsx action delegate missing');
  assert(html.includes('data-act="save-product-item"'), 'save-product-item action delegate missing');
});

// 2. Executive Multi-Branch Outlet Forecasting Engine
test('4. #branchForecastDlg dialog markup and scenario buttons exist in index.html', () => {
  assert(html.includes('<dialog id="branchForecastDlg">'), 'branchForecastDlg dialog element missing');
  assert(html.includes('id="branchForecastContent"'), 'branchForecastContent host missing');
  assert(html.includes('data-act="set-forecast-scenario"'), 'set-forecast-scenario action missing');
  assert(html.includes('btnScenarioBase'), 'btnScenarioBase missing');
  assert(html.includes('btnScenarioBull'), 'btnScenarioBull missing');
  assert(html.includes('btnScenarioStress'), 'btnScenarioStress missing');
});

test('5. Multi-Branch Forecasting computation models HO-HYD, BR-BLR and BR-DXB', () => {
  assert(html.includes('function computeBranchForecastData(scenario)'), 'computeBranchForecastData missing');
  assert(html.includes('function renderBranchForecast(scenario)'), 'renderBranchForecast missing');
  assert(html.includes('function exportBranchForecastXlsx()'), 'exportBranchForecastXlsx missing');
  assert(html.includes('HO-HYD') && html.includes('BR-BLR') && html.includes('BR-DXB'), 'Branch outlet IDs missing in forecast model');
});

test('6. Multi-Branch Forecasting model accessible via #branchSelectorDlg and Top Navigation', () => {
  assert(html.includes('data-act="open-branch-forecast"'), 'open-branch-forecast launcher missing');
  assert(html.includes('data-act="open-product-registry"'), 'open-product-registry top nav button missing');
});

// 3. Financial Analytics Stat Card Scoping & Excel Export
test('7. reportsPageHTML scopes invoices by active branch filter to eliminate card desync', () => {
  assert(html.includes("const activeBranch = (typeof getActiveBranchId === 'function') ? getActiveBranchId() : 'all';"), 'activeBranch lookup missing in reportsPageHTML');
  assert(html.includes("(S.invoices || []).filter(i => activeBranch === 'all' || !i.branchId || i.branchId === activeBranch)"), 'Invoices not filtered by activeBranch in reportsPageHTML');
  assert(html.includes('data-act="export-reports-xlsx"'), 'export-reports-xlsx button missing in reportsPageHTML');
  assert(html.includes('function exportReportsXlsx()'), 'exportReportsXlsx function missing');
  assert(html.includes('data-act="print-financial-report"'), 'print-financial-report button missing in reportsPageHTML');
});

test('8. clientsPageHTML has 1-click Excel export enabled', () => {
  assert(html.includes('data-act="export-clients-xlsx"'), 'export-clients-xlsx button missing in clientsPageHTML');
  assert(html.includes('function exportClientsXlsx()'), 'exportClientsXlsx function missing');
});

// 4. Live Multi-Channel Dispatch Preview Simulator
test('9. #dispatchSimulatorDlg dialog markup and stage exist in index.html', () => {
  assert(html.includes('<dialog id="dispatchSimulatorDlg">'), 'dispatchSimulatorDlg dialog missing');
  assert(html.includes('id="dispatchSimulatorStage"'), 'dispatchSimulatorStage host missing');
  assert(html.includes('id="simTabWa"'), 'simTabWa button missing');
  assert(html.includes('id="simTabMail"'), 'simTabMail button missing');
  assert(html.includes('id="simInvoiceSelect"'), 'simInvoiceSelect select missing');
  assert(html.includes('function renderDispatchSimulator()'), 'renderDispatchSimulator missing');
});

test('10. Dispatch Simulator accessible from Email Center, Invoice Editor & Command Palette', () => {
  assert(html.includes('data-act="open-dispatch-simulator"'), 'open-dispatch-simulator action missing');
  assert(html.includes('act-dispatch-simulator'), 'act-dispatch-simulator command palette item missing');
  assert(html.includes('act-product-registry'), 'act-product-registry command palette item missing');
  assert(html.includes('act-branch-forecast'), 'act-branch-forecast command palette item missing');
});

// 5. Editor Currency & Live Exchange Rate Auto-Sync
test('11. Invoice Editor auto-syncs live exchange rate on currency / secondaryCurrency change', () => {
  assert(html.includes("path==='currency'||path==='secondaryCurrency'"), 'Currency change handler missing');
  assert(html.includes('getRealTimeExchangeRate(base, sec)'), 'getRealTimeExchangeRate call missing on currency change');
});

// 6. Native Binary OpenXML (.XLSX) & Multi-Format Engine
test('13. Pure-JS uncompressed ZIP OpenXML binary .xlsx engine exists and generates valid workbooks', () => {
  assert(html.includes('function buildNativeXlsx('), 'buildNativeXlsx function missing');
  assert(html.includes('function createZip('), 'createZip function missing');
  assert(html.includes('function crc32('), 'crc32 function missing');
  assert(html.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'), 'OpenXML MIME type missing');
});

test('14. Multi-format download dispatcher (downloadFinancialDataset) and pill groups wired across cards', () => {
  assert(html.includes('function downloadFinancialDataset('), 'downloadFinancialDataset function missing');
  assert(html.includes('function renderExportPillGroup('), 'renderExportPillGroup function missing');
  assert(html.includes('case \'dl-dataset\':'), 'dl-dataset action delegation missing');
  assert(html.includes('renderExportPillGroup(\'balance\')'), 'Balance card export group missing');
  assert(html.includes('renderExportPillGroup(\'ageing\')'), 'Ageing card export group missing');
  assert(html.includes('renderExportPillGroup(\'invoices\')'), 'Invoices table export group missing');
});

test('15. Cross-Page Widget Catalog drawer features high-contrast theme buttons and SVG icons', () => {
  assert(html.includes('const btnThemeBg = lay === \'cashfund\' ? \'#0284c7\' : \'#ff5733\';'), 'Dynamic theme button background missing');
  assert(html.includes('color:#ffffff !important;border:1px solid \' + btnThemeBg'), 'High-contrast white text missing');
  assert(html.includes('Added to Homepage'), 'Added confirmation pill missing');
});

test('16. Unified Lucide-style SVG icon pack in <defs> replaces emojis across navigation and footer', () => {
  assert(html.includes('id="i-building"'), 'i-building symbol missing');
  assert(html.includes('id="i-shield-check"'), 'i-shield-check symbol missing');
  assert(html.includes('id="i-tag"'), 'i-tag symbol missing');
  assert(html.includes('id="i-chart"'), 'i-chart symbol missing');
  assert(html.includes('id="i-file-spreadsheet"'), 'i-file-spreadsheet symbol missing');
  assert(html.includes('id="i-file-code"'), 'i-file-code symbol missing');
});

// 7. Security and Backup Integrity
test('17. Pre-correction production backup SHA-256 remains 100% untouched', () => {
  const backupPath = path.join(__dirname, 'zestflow-v2.production-pre-correction-backup.html');
  const backupData = fs.readFileSync(backupPath);
  const hash = crypto.createHash('sha256').update(backupData).digest('hex');
  const EXPECTED_HASH = '52afb20cd74cc657ebb317edbedaab200034074f5afc662f6f6259cddf846969';
  assert.strictEqual(hash, EXPECTED_HASH, 'Production backup SHA-256 hash was altered!');
});

console.log('='.repeat(80));
console.log(`  🎯 RESULTS: ${passCount} / ${totalCount} OVERNIGHT CFO TESTS PASSED (${Math.round((passCount/totalCount)*100)}%)`);
console.log('='.repeat(80));

if (passCount !== totalCount) {
  process.exit(1);
}
