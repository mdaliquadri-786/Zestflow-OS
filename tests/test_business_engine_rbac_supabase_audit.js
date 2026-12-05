const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert');

console.log('================================================================================');
console.log('  ZESTFLOW OS — BUSINESS ENGINE, EXPORTS, RBAC & SUPABASE SECURITY AUDIT SUITE');
console.log('================================================================================\n');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scriptMatch = html.match(/<script(?![^>]*type=["']application\/ld\+json["'])[^>]*>([\s\S]*?)<\/script>/i);
assert.ok(scriptMatch, 'Compiled <script> block must exist in index.html');
const rawScript = scriptMatch[1];

function createSandbox() {
  const store = {};
  const sessionStore = {};
  const elements = {};
  const docListeners = {};
  const capturedDownloads = [];

  function makeElem(id, tagName = 'div') {
    const el = {
      id: id || '',
      tagName: tagName.toUpperCase(),
      value: '',
      innerHTML: '',
      textContent: '',
      style: {},
      dataset: {},
      _attrs: {},
      _classes: new Set(),
      children: [],
      classList: {
        add: (...cls) => cls.forEach(c => el._classes.add(c)),
        remove: (...cls) => cls.forEach(c => el._classes.delete(c)),
        contains: c => el._classes.has(c),
        toggle: (c, force) => {
          if (force !== undefined) {
            if (force) el._classes.add(c); else el._classes.delete(c);
            return force;
          }
          if (el._classes.has(c)) { el._classes.delete(c); return false; }
          el._classes.add(c); return true;
        }
      },
      setAttribute(k, v) { this._attrs[k] = String(v); this[k] = String(v); },
      getAttribute(k) { return k in this._attrs ? this._attrs[k] : (this[k] !== undefined ? this[k] : null); },
      removeAttribute(k) { delete this._attrs[k]; delete this[k]; },
      hasAttribute(k) { return k in this._attrs || (this[k] !== undefined && this[k] !== null && this[k] !== false); },
      toggleAttribute(k, force) { if (force === undefined) this[k] = !this[k]; else if (force) this[k] = true; else delete this[k]; },
      querySelector(sel) {
        if (sel === 'dialog[open]') return null;
        return makeElem(sel.replace(/[^a-zA-Z0-9_-]/g, ''));
      },
      querySelectorAll() { return []; },
      closest(sel) {
        if (sel === '[data-act]' && (this.dataset.act || this._attrs['data-act'])) return this;
        return null;
      },
      focus() {},
      click() {
        if (this.tagName === 'A' && this.download) {
          capturedDownloads.push({ filename: this.download, href: this.href });
        }
        if (this.onclick) this.onclick();
      },
      appendChild(c) { this.children.push(c); return c; },
      removeChild(c) { const idx = this.children.indexOf(c); if (idx >= 0) this.children.splice(idx, 1); return c; },
      prepend(c) { this.children.unshift(c); return c; },
      remove() {},
      addEventListener(ev, fn) { this['on_' + ev] = fn; },
      removeEventListener() {},
      showModal() { this.open = true; },
      close() { this.open = false; },
      getContext() {
        return { beginPath() {}, arc() {}, fill() {}, stroke() {}, lineTo() {}, moveTo() {}, clearRect() {}, drawImage() {}, getImageData() { return { data: [] }; }, putImageData() {} };
      },
      toDataURL: () => 'data:image/png;base64,'
    };
    return el;
  }

  const doc = {
    body: makeElem('body', 'body'),
    documentElement: makeElem('html', 'html'),
    getElementById(id) {
      if (!elements[id]) elements[id] = makeElem(id);
      return elements[id];
    },
    querySelector(sel) {
      if (sel === 'dialog[open]') return null;
      return this.getElementById(sel.replace(/^#/, ''));
    },
    querySelectorAll() { return []; },
    createElement(tag) { return makeElem('created_' + tag, tag); },
    addEventListener(ev, fn) {
      docListeners[ev] = docListeners[ev] || [];
      docListeners[ev].push(fn);
    },
    removeEventListener() {},
    title: 'ZestFlow OS'
  };

  const createdBlobs = [];
  class MockBlob {
    constructor(parts, opts) {
      this.parts = parts;
      this.type = (opts && opts.type) || '';
    }
    toBuffer() {
      return Buffer.concat(this.parts.map(p => (p instanceof Uint8Array ? Buffer.from(p) : Buffer.from(String(p), 'utf8'))));
    }
  }
  const mockURL = {
    createObjectURL(blob) {
      const id = 'blob:mock/' + createdBlobs.length;
      createdBlobs.push({ id, blob });
      return id;
    },
    revokeObjectURL() {}
  };

  const win = {
    document: doc,
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => ({ matches: false }),
    location: { hash: '#/', origin: 'http://localhost:3099', pathname: '/' },
    history: { replaceState() {}, pushState() {} },
    localStorage: {
      getItem: k => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; },
      clear: () => { Object.keys(store).forEach(k => delete store[k]); }
    },
    sessionStorage: {
      getItem: k => (k in sessionStore ? sessionStore[k] : null),
      setItem: (k, v) => { sessionStore[k] = String(v); },
      removeItem: k => { delete sessionStore[k]; },
      clear: () => { Object.keys(sessionStore).forEach(k => delete sessionStore[k]); }
    },
    crypto: crypto,
    open: () => null
  };

  return { win, doc, store, sessionStore, docListeners, createdBlobs, capturedDownloads, MockBlob, mockURL };
}

const env = createSandbox();
const instrumented = rawScript.replace(
  /showBanner\(\);\s*render\(\);\s*\}\)\(\)\;/,
  `window.__AUDIT__ = {
    get S() { return S; },
    set S(v) { S = v; },
    get ui() { return ui; },
    get authState() { return authState; },
    set authState(v) { authState = v; },
    AUTH_STATES,
    get _platformContext() { return _platformContext; },
    set _platformContext(v) { _platformContext = v; },
    calc, normInvoice, normPayment, effStatus, isNonRevenueDoc,
    computeTreasuryMetrics, computeGstr1Summary, getClientGroups,
    reportsPageHTML, dashboardHTML, buildNativeXlsx, exportMcaSchedule3Xlsx,
    runPreSendCfoShield, buildThermalPosReceiptHtml, openCaAuditorPassModal,
    checkRouteRbacAccess, resolveIsSuperAdminActor, logAuditEvent,
    recordForensicTelemetry, getActiveRbacTier
  };
  showBanner();
  render();
  })();`
);

new Function(
  'window', 'document', 'navigator', 'location', 'localStorage', 'sessionStorage',
  'Blob', 'URL', 'setTimeout', 'clearTimeout',
  instrumented
)(
  env.win, env.doc, { clipboard: { writeText: () => Promise.resolve() } }, env.win.location,
  env.win.localStorage, env.win.sessionStorage, env.MockBlob, env.mockURL, setTimeout, clearTimeout
);

const zf = env.win.__AUDIT__;
assert.ok(zf, 'Test harness exported __AUDIT__ symbols');

// -----------------------------------------------------------------------------
// 1. EXACT PAISA GST MATH, PARTIAL/FULL PAYMENT & NON-REVENUE RECEIPT ISOLATION
// -----------------------------------------------------------------------------
zf.S.settings.business.taxRegime = 'gst_in';
zf.S.settings.business.state = 'Telangana';
zf.S.settings.defaults.currency = 'INR';

const testInv = zf.normInvoice({
  id: 'inv_apex_1',
  number: 'INV-0001',
  title: 'tax',
  status: 'sent',
  currency: 'INR',
  taxMode: 'exclusive',
  taxRegime: 'gst_in',
  supplierState: 'Telangana',
  placeOfSupply: 'Telangana',
  taxRate: 18,
  discountType: 'percent',
  discount: 10,
  issue: '2026-12-05',
  due: '2026-12-20',
  client: {
    name: 'Apex Quantum Labs Pvt Ltd',
    email: 'billing@apexquantum.in',
    phone: '+91 98480 12345',
    state: 'Telangana',
    taxId: '36AABCA1234F1Z5'
  },
  items: [
    { desc: 'Cloud ERP Implementation', qty: '2', rate: '10000.00' },
    { desc: 'GST Compliance Audit', qty: '1', rate: '5500.50' }
  ]
});

const cIntra = zf.calc(testInv);
assert.strictEqual(cIntra.sub, 2550050, 'Subtotal must be 2550050 paisa (₹25,500.50)');
assert.strictEqual(cIntra.disc, 255005, '10% discount must be 255005 paisa (₹2,550.05)');
assert.strictEqual(cIntra.taxable, 2295045, 'Taxable value must be 2295045 paisa (₹22,950.45)');
assert.strictEqual(cIntra.gstMode, 'intra', 'Telangana -> Telangana must be intra-state');
assert.strictEqual(cIntra.cgst, 206554, 'CGST 9% must be 206554 paisa (₹2,065.54)');
assert.strictEqual(cIntra.sgst, 206554, 'SGST 9% must be 206554 paisa (₹2,065.54)');
assert.strictEqual(cIntra.igst, 0, 'IGST must be 0 on intra-state');
assert.strictEqual(cIntra.tax, 413108, 'Total GST must be 413108 paisa (₹4,131.08)');
assert.strictEqual(cIntra.total, 2708153, 'Grand Total must be 2708153 paisa (₹27,081.53)');

const interInv = Object.assign({}, testInv, { placeOfSupply: 'Maharashtra', client: Object.assign({}, testInv.client, { state: 'Maharashtra' }) });
const cInter = zf.calc(interInv);
assert.strictEqual(cInter.gstMode, 'inter', 'Telangana -> Maharashtra must be inter-state');
assert.strictEqual(cInter.igst, 413108, 'IGST 18% must be 413108 paisa');
assert.strictEqual(cInter.cgst, 0, 'CGST must be 0 on inter-state');

// Partial payment ₹10,000.00
testInv.payments.push(zf.normPayment({ id: 'p1', amountMinor: 1000000, date: '2026-12-05', method: 'bank_transfer', type: 'payment' }));
let cPart = zf.calc(testInv);
assert.strictEqual(cPart.netPaidMinor, 1000000, 'Partial paid must be 1000000 paisa');
assert.strictEqual(cPart.balanceMinor, 1708153, 'Remaining balance must be 1708153 paisa (₹17,081.53)');
assert.strictEqual(zf.effStatus(testInv), 'partial', 'Effective status must be partial');

// Remaining full payment ₹17,081.53
testInv.payments.push(zf.normPayment({ id: 'p2', amountMinor: 1708153, date: '2026-12-05', method: 'upi', type: 'payment' }));
let cFull = zf.calc(testInv);
assert.strictEqual(cFull.netPaidMinor, 2708153, 'Full paid must be 2708153 paisa');
assert.strictEqual(cFull.balanceMinor, 0, 'Remaining balance must be 0');
assert.strictEqual(zf.effStatus(testInv), 'paid', 'Effective status must be paid');

// Issue an Official Receipt for the same invoice and confirm ZERO double-counting
const receiptDoc = zf.normInvoice(Object.assign({}, testInv, { id: 'rcpt_1', title: 'receipt', number: 'RCPT-0001', status: 'paid' }));
zf.S.invoices = [testInv, receiptDoc];

assert.strictEqual(zf.isNonRevenueDoc(testInv), false, 'Tax invoice is revenue doc');
assert.strictEqual(zf.isNonRevenueDoc(receiptDoc), true, 'Official Receipt is non-revenue doc');

const tm = zf.computeTreasuryMetrics('INR');
assert.strictEqual(tm.totalBilled, 2708153, 'Treasury billed must NOT double-count Official Receipt');
assert.strictEqual(tm.totalPaid, 2708153, 'Treasury paid must NOT double-count Official Receipt');
assert.strictEqual(tm.totalPending, 0, 'Treasury pending must be 0');

const gstr1 = zf.computeGstr1Summary();
assert.strictEqual(gstr1.totals.grandTotal, 2708153, 'GSTR-1 total must NOT double-count Official Receipt');
assert.strictEqual(gstr1.totals.grandCgst, 206554, 'GSTR-1 CGST must be exact 206554');
assert.strictEqual(gstr1.totals.grandSgst, 206554, 'GSTR-1 SGST must be exact 206554');

const clients = zf.getClientGroups();
assert.strictEqual(clients.length, 1, 'One client group');
assert.strictEqual(clients[0].billed.INR, 2708153, 'Client billed must NOT double-count Official Receipt');
assert.strictEqual(clients[0].unpaid.INR || 0, 0, 'Client unpaid must be 0');

const rptHtml = zf.reportsPageHTML();
assert.ok(rptHtml.includes('CGST: ₹2,065.54'), 'Reports GST Reserve must show positive CGST: ₹2,065.54');
assert.ok(rptHtml.includes('SGST: ₹2,065.54'), 'Reports GST Reserve must show positive SGST: ₹2,065.54');
assert.ok(!rptHtml.includes('-₹2,065.54'), 'Reports GST Reserve must NEVER show negative -₹2,065.54');

console.log('  ✅ [1/6] Exact paisa GST math, partial/full payment, non-revenue Receipt isolation & positive CGST/SGST verified');

// -----------------------------------------------------------------------------
// 2. AUTHENTIC PK-ZIP BINARY .XLSX, FORMULA INJECTION GUARD & MCA SCHEDULE-III
// -----------------------------------------------------------------------------
const xlsxBytes = zf.buildNativeXlsx('TestSheet', ['ColA', 'ColB'], [['=SUM(A1:A5)', 4131.08], ['+cmd|calc', 100]]);
assert.strictEqual(xlsxBytes[0], 0x50, 'XLSX byte 0 must be P (0x50)');
assert.strictEqual(xlsxBytes[1], 0x4B, 'XLSX byte 1 must be K (0x4B)');
assert.strictEqual(xlsxBytes[2], 0x03, 'XLSX byte 2 must be 0x03');
assert.strictEqual(xlsxBytes[3], 0x04, 'XLSX byte 3 must be 0x04');
const xlsxText = Buffer.from(xlsxBytes).toString('utf8');
assert.ok(xlsxText.includes('[Content_Types].xml'), 'PK-ZIP XLSX contains [Content_Types].xml');
assert.ok(xlsxText.includes('xl/worksheets/sheet1.xml'), 'PK-ZIP XLSX contains xl/worksheets/sheet1.xml');
assert.ok(xlsxText.includes('&apos;=SUM(A1:A5)'), 'XLSX neutralizes leading = formula injection');
assert.ok(xlsxText.includes('&apos;+cmd|calc'), 'XLSX neutralizes leading + formula injection');

const prevBlobCount = env.createdBlobs.length;
zf.exportMcaSchedule3Xlsx();
assert.strictEqual(env.createdBlobs.length, prevBlobCount + 1, 'MCA Schedule-III triggers download blob');
const mcaBuf = env.createdBlobs[env.createdBlobs.length - 1].blob.toBuffer();
assert.strictEqual(mcaBuf[0], 0x50 && mcaBuf[1] === 0x4B ? 0x50 : mcaBuf[0], 'MCA Schedule-III must be PK-ZIP binary');
assert.strictEqual(mcaBuf[0], 0x50, 'MCA Schedule-III byte 0 is P');
assert.strictEqual(mcaBuf[1], 0x4B, 'MCA Schedule-III byte 1 is K');
const mcaStr = mcaBuf.toString('utf8');
assert.ok(!mcaStr.includes('<?mso-application'), 'MCA Schedule-III must NOT emit legacy SpreadsheetML XML');
assert.ok(mcaStr.includes('<v>4131.08</v>'), 'MCA Schedule-III must export exact non-zero GST liability (4131.08)');
assert.ok(mcaStr.includes('<v>27081.53</v>'), 'MCA Schedule-III must export exact turnover (27081.53)');

console.log('  ✅ [2/6] Authentic PK-ZIP binary .xlsx, formula-injection guard & MCA Schedule-III tax math verified');

// -----------------------------------------------------------------------------
// 3. PRE-SEND CFO SHIELD, 80MM THERMAL POS RECEIPT & 48H CA AUDITOR PASS
// -----------------------------------------------------------------------------
const cleanShield = zf.runPreSendCfoShield(testInv);
assert.strictEqual(cleanShield.length, 0, 'Valid Apex Quantum Labs GST invoice passes CFO Shield with 0 warnings');

const badGstinInv = zf.normInvoice(Object.assign({}, testInv, { id: 'inv_bad', number: 'INV-BAD', client: Object.assign({}, testInv.client, { taxId: 'INVALID' }) }));
const badShield = zf.runPreSendCfoShield(badGstinInv);
assert.ok(badShield.some(w => w.includes('GSTIN format')), 'CFO Shield catches malformed GSTIN');

const dupInv = zf.normInvoice(Object.assign({}, testInv, { id: 'inv_dup', number: 'INV-DUP' }));
const dupShield = zf.runPreSendCfoShield(dupInv);
assert.ok(dupShield.some(w => w.includes('duplicate invoice')), 'CFO Shield catches duplicate amount/client invoice');

const posHtml = zf.buildThermalPosReceiptHtml(testInv);
assert.ok(posHtml.includes('INV-0001'), '80mm Thermal POS includes invoice number');
assert.ok(posHtml.includes('₹27,081.53'), '80mm Thermal POS includes exact formatted total ₹27,081.53');
assert.ok(posHtml.includes('₹2,065.54'), '80mm Thermal POS includes CGST/SGST ₹2,065.54');

const caPass = zf.openCaAuditorPassModal();
assert.ok(caPass && caPass.token.startsWith('zf-ca-48h-'), '48h CA Auditor Pass issues valid token');

console.log('  ✅ [3/6] Pre-Send CFO Shield, 80mm Thermal POS Receipt & 48h CA Auditor Pass verified');

// -----------------------------------------------------------------------------
// 4. CLIENT-SIDE RBAC ENFORCEMENT & SIEM ACTOR/403 TELEMETRY
// -----------------------------------------------------------------------------
// A. Offline Guest must NOT be classified as Tier 0 Platform Super-Admin
zf.authState = zf.AUTH_STATES.GUEST;
zf._platformContext = { isPlatformOwner: false, serverRole: 'org_admin', roleTier: 1, orgName: 'Guest Workspace' };
assert.strictEqual(zf.resolveIsSuperAdminActor('offline.guest@local', 'Super-Admin (Mohammed Ali Quadri)'), false, 'Display name alone cannot escalate to Tier 0 Platform Owner');
assert.strictEqual(zf.resolveIsSuperAdminActor('superduperadmin.zestflowos@gmail.com', 'Founder'), true, 'Verified Genesis email resolves Tier 0');

zf.logAuditEvent('TEST_EVENT', 'Target', 'Details');
assert.ok(zf.S.auditLogs[0].actor.startsWith('Offline Guest'), 'Guest audit event stamped as Offline Guest, not Super-Admin');

// B. Tier 3 Staff blocked from #/platform-console, #/team, and privileged click actions
zf.authState = zf.AUTH_STATES.AUTHENTICATED;
zf._platformContext = { isPlatformOwner: false, serverRole: 'staff', roleTier: 3, orgName: 'Client Org' };
zf.S.settings.rbac.serverEnforced = true;
zf.S.settings.rbac.serverRoleTier = 3;
assert.strictEqual(zf.getActiveRbacTier(), 3, 'Active RBAC tier is 3 (Staff)');
assert.strictEqual(zf.checkRouteRbacAccess('platform-console'), false, 'Tier 3 Staff blocked from #/platform-console');
assert.strictEqual(zf.checkRouteRbacAccess('team'), false, 'Tier 3 Staff blocked from #/team');
assert.strictEqual(zf.S.auditLogs[0].meta.status_code, 403, 'Route denial logged in SIEM with HTTP 403');

const clickHandlers = env.docListeners.click || [];
assert.ok(clickHandlers.length > 0, 'Global click dispatcher registered');
const beforeInvCount = zf.S.invoices.length;
const staffForbiddenActs = ['del', 'dash-bulk-del', 'wipe', 'platform-suspend-org', 'rbac-invite-member'];
staffForbiddenActs.forEach(act => {
  const fakeBtn = env.doc.createElement('button');
  fakeBtn.dataset.act = act;
  fakeBtn.dataset.id = testInv.id;
  fakeBtn.setAttribute('data-act', act);
  fakeBtn.setAttribute('data-id', testInv.id);
  const logsBefore = zf.S.auditLogs.length;
  clickHandlers.forEach(fn => fn({ target: fakeBtn, preventDefault() {}, stopPropagation() {} }));
  assert.ok(zf.S.auditLogs.length > logsBefore, `Action ${act} logged security denial in SIEM`);
  assert.strictEqual(zf.S.auditLogs[0].meta.status_code, 403, `Action ${act} produced 403 denial status`);
});
assert.strictEqual(zf.S.invoices.length, beforeInvCount, 'Staff delete/wipe attempts did NOT mutate invoice state');

console.log('  ✅ [4/6] Client-side RBAC route guards, privileged action blocks & 403 SIEM telemetry verified');

// -----------------------------------------------------------------------------
// 5. SUPABASE POSTGRESQL RLS, RPC & SCHEMA SECURITY VERIFICATION
// -----------------------------------------------------------------------------
const mig3 = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20261123000003_realtime_chat_and_email_dispatch.sql'), 'utf8');
const migHardening = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20261205000000_security_rls_and_rbac_hardening.sql'), 'utf8');

assert.ok(mig3.includes('CREATE OR REPLACE FUNCTION public.is_platform_owner()'), '20261123000003 defines public.is_platform_owner() before policy usage');
assert.ok(mig3.includes('CREATE OR REPLACE FUNCTION public.get_my_active_org_ids()'), '20261123000003 defines public.get_my_active_org_ids()');
assert.ok(mig3.includes('REVOKE UPDATE, DELETE, TRUNCATE ON TABLE public.email_dispatch_logs FROM PUBLIC, anon, authenticated;'), 'email_dispatch_logs is append-only');
assert.ok(mig3.includes('org_id IN (SELECT public.get_my_active_org_ids())'), 'email_dispatch_logs/chat policies validate org_id membership');

assert.ok(migHardening.includes('ADD COLUMN IF NOT EXISTS city TEXT'), 'Fixes missing branches.city column');
assert.ok(migHardening.includes("v_org_id::text || '-HO-MAIN'"), 'Prevents multi-tenant branches.id PK collisions');
assert.ok(migHardening.includes("AND status = 'active'") && migHardening.includes('platform_export_org_backup'), 'Closes revoked-admin backup export bypass');
assert.ok(migHardening.includes('BEFORE TRUNCATE ON public.audit_logs'), 'Blocks TRUNCATE tampering on audit_logs');
assert.ok(migHardening.includes('pg_advisory_xact_lock(v_lock_key)'), 'Prevents concurrent seq=1 race in append_audit_log');
assert.ok(migHardening.includes('REVOKE ALL ON FUNCTION public.purge_expired_tombstones(INT) FROM PUBLIC, anon, authenticated;'), 'Restricts purge_expired_tombstones to service_role');
assert.ok(migHardening.includes('(SELECT auth.uid())'), 'Uses initPlan-cached (SELECT auth.uid()) in RLS policies');
const migHardeningCodeLines = migHardening.split(/\r?\n/).filter(l => !l.trim().startsWith('--'));
const secDefCount = migHardeningCodeLines.filter(l => /SECURITY DEFINER/i.test(l)).length;
const emptySearchPathCount = migHardeningCodeLines.filter(l => /^\s*SET\s+search_path\s*=\s*''\s*$/i.test(l)).length;
assert.ok(secDefCount >= 16 && secDefCount === emptySearchPathCount, `Every SECURITY DEFINER function (${secDefCount}) must enforce SET search_path = '' (${emptySearchPathCount})`);

console.log('  ✅ [5/6] Supabase SQL migrations, RLS tenant isolation, search_path & audit immutability verified');

// -----------------------------------------------------------------------------
// 6. EDGE FUNCTION JWT VERIFICATION, HTML ESCAPING & CORS ALLOWLIST
// -----------------------------------------------------------------------------
const edgeFn = fs.readFileSync(path.join(root, 'supabase', 'functions', 'send-reminder-email', 'index.ts'), 'utf8');
assert.ok(edgeFn.includes('/auth/v1/user'), 'Edge function verifies Bearer JWT with Supabase /auth/v1/user');
assert.ok(edgeFn.includes('function escapeHtml('), 'Edge function defines HTML entity escaper');
assert.ok(edgeFn.includes('${safeBusinessName}') && edgeFn.includes('${safeMessageHtml}'), 'Edge function interpolates only HTML-escaped fields');
assert.ok(!edgeFn.includes('"Access-Control-Allow-Origin": "*"'), 'Wildcard CORS removed in favor of origin allowlist');

console.log('  ✅ [6/6] Supabase Edge Function JWT validation, XSS escaping & CORS allowlist verified');
console.log('\n🏆 ALL BUSINESS ENGINE, EXPORTS, RBAC & SUPABASE SECURITY AUDIT TESTS PASSED (6/6)!');
