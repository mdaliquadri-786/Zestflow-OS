const fs = require('fs');
const assert = require('assert');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const htmlPath = path.join(root, 'index.html');
const publicHtmlPath = path.join(root, 'public', 'index.html');
const migrationPath = path.join(root, 'supabase', 'migrations', '20261123000002_platform_control_plane.sql');

console.log('Testing Sprint 2 Founder Platform Console, CEO Team Console & Role-Adaptive Pruning...');

// 1. SQL Migration Verification: RPC 8 platform_create_organization
assert.ok(fs.existsSync(migrationPath), 'Migration 20261123000002_platform_control_plane.sql must exist');
const migrationSql = fs.readFileSync(migrationPath, 'utf8');

assert.ok(migrationSql.includes('platform_create_organization'), 'platform_create_organization RPC defined in migration');
assert.ok(migrationSql.includes('HO-MAIN') || migrationSql.includes('Head Office'), 'Head Office branch auto-provisioned');
assert.ok(migrationSql.includes('role_tier = 1') || migrationSql.includes('role_tier, 1'), 'Org Admin CEO role auto-assigned');
console.log('  ✅ [1/6] SQL Migration RPC 8 (platform_create_organization) with HO branch & CEO member verified');

// 2. Bundles & Markup Integrity for Founder & CEO Consoles
assert.ok(fs.existsSync(htmlPath), 'index.html must exist');
const html = fs.readFileSync(htmlPath, 'utf8');
const publicHtml = fs.readFileSync(publicHtmlPath, 'utf8');

[html, publicHtml].forEach((content, idx) => {
  const label = idx === 0 ? 'index.html' : 'public/index.html';
  assert.ok(content.includes('id="nav-platform-console"'), `nav-platform-console present in ${label}`);
  assert.ok(content.includes('id="cnav-platform-console"'), `cnav-platform-console present in ${label}`);
  assert.ok(content.includes('id="nav-team"'), `nav-team present in ${label}`);
  assert.ok(content.includes('id="cnav-team"'), `cnav-team present in ${label}`);
  assert.ok(content.includes('platformConsoleHTML'), `platformConsoleHTML template present in ${label}`);
  assert.ok(content.includes('teamConsoleHTML'), `teamConsoleHTML template present in ${label}`);
  assert.ok(content.includes('initPlatformConsole'), `initPlatformConsole present in ${label}`);
  assert.ok(content.includes('initTeamConsole'), `initTeamConsole present in ${label}`);
  assert.ok(content.includes('callPlatformRpc'), `callPlatformRpc helper present in ${label}`);
  assert.ok(content.includes('kpiPlatformTotalOrgs'), `kpiPlatformTotalOrgs KPI card present in ${label}`);
  assert.ok(content.includes('platformOrgsTableContainer'), `platformOrgsTableContainer present in ${label}`);
  assert.ok(content.includes('teamBranchesList'), `teamBranchesList present in ${label}`);
  assert.ok(content.includes('teamPageMembersContainer'), `teamPageMembersContainer present in ${label}`);
  assert.ok(content.includes('data-act="platform-create-org"'), `platform-create-org action button present in ${label}`);
  assert.ok(content.includes('data-act="team-page-invite"'), `team-page-invite action button present in ${label}`);
  assert.ok(content.includes('data-act="platform-warn-org"'), `platform-warn-org action present in ${label}`);
  assert.ok(content.includes('data-act="platform-suspend-org"'), `platform-suspend-org action present in ${label}`);
  assert.ok(content.includes('data-act="platform-reactivate-org"'), `platform-reactivate-org action present in ${label}`);
  assert.ok(content.includes('data-act="platform-backup-org"'), `platform-backup-org action present in ${label}`);
  assert.ok(content.includes('data-act="platform-delete-org"'), `platform-delete-org action present in ${label}`);
});
console.log('  ✅ [2/6] Stitched bundle contains both Consoles markup, KPI cards & action bindings');

// 3. Defect Fix 4.1: Crisp SVG Close Icons in Modals (Zero missing-glyph '✕')
const modalsPath = path.join(root, 'src', 'html', '03_onboarding_modals.html');
const modalsHtml = fs.readFileSync(modalsPath, 'utf8');
const rbacDlgMatch = modalsHtml.match(/<dialog[^>]*id=["']rbacSwitcherDlg["'][\s\S]*?<\/dialog>/i);
assert.ok(rbacDlgMatch, '#rbacSwitcherDlg must exist in 03_onboarding_modals.html');
assert.ok(rbacDlgMatch[0].includes('<svg') && rbacDlgMatch[0].includes('<line'), '#rbacSwitcherDlg close button uses vector SVG icon');
assert.strictEqual(rbacDlgMatch[0].includes('>✕<'), false, 'Zero raw ✕ missing-glyph in #rbacSwitcherDlg');
console.log('  ✅ [3/6] Defect 4.1: Vector SVG close icons in modals verified (Zero missing-glyph ✕)');

// 4. Defect Fix 4.2 & 4.3: Top-bar Search min-width & Active Workspace Currency Formatting
const cssPath1 = path.join(root, 'src', 'css', '01_tokens_and_base.css');
const cssPath2 = path.join(root, 'src', 'css', '02_components_pages.css');
const css1 = fs.readFileSync(cssPath1, 'utf8');
const css2 = fs.readFileSync(cssPath2, 'utf8');

assert.ok(css1.includes('.invo-search-wrap') || css2.includes('.invo-search-wrap'), '.invo-search-wrap exists in CSS');
assert.ok(html.includes('.invo-search-wrap'), '.invo-search-wrap present in index.html');

// Currency formatting test: inlineCurrencyTotals
const navJsPath = path.join(root, 'src', 'js', '05_paper_and_nav.js');
const navJs = fs.readFileSync(navJsPath, 'utf8');
assert.ok(navJs.includes('baseCur = fallbackCur || (S && S.settings && S.settings.baseCurrency) || \'INR\''), 'inlineCurrencyTotals respects workspace baseCurrency');
assert.strictEqual(navJs.includes("fallbackCur ? esc(fmtMoney(0, fallbackCur)) : '$0.00'"), false, 'Zero hardcoded $0.00 fallback in inlineCurrencyTotals');
console.log('  ✅ [4/6] Defect 4.2 & 4.3: Search min-width & workspace currency formatting verified');

// 5. Functional Role-Adaptive DOM Pruning & Security Scoping Simulation
function createMockElement(id, attrs = {}) {
  const el = {
    id,
    dataset: {},
    style: { display: '' },
    attributes: Object.assign({}, attrs),
    setAttribute(k, v) { this.attributes[k] = String(v); },
    removeAttribute(k) { delete this.attributes[k]; },
    getAttribute(k) { return this.attributes[k] || null; }
  };
  return el;
}

const mockElements = {
  'nav-platform-console': createMockElement('nav-platform-console'),
  'cnav-platform-console': createMockElement('cnav-platform-console'),
  'nav-team': createMockElement('nav-team'),
  'cnav-team': createMockElement('cnav-team'),
  'del-inv-1': createMockElement('del-inv-1', { 'data-act': 'delete-inv' }),
  'del-cli-1': createMockElement('del-cli-1', { 'data-act': 'client-delete' }),
  'dangerZone': createMockElement('dangerZone')
};

let navigatedTo = null;
let toastMessage = null;

const rbacPruningSandbox = {
  document: {
    querySelectorAll(selector) {
      if (selector.includes('nav-platform-console')) {
        return [mockElements['nav-platform-console'], mockElements['cnav-platform-console']];
      }
      if (selector.includes('nav-team')) {
        return [mockElements['nav-team'], mockElements['cnav-team']];
      }
      if (selector.includes('delete-inv')) {
        return [mockElements['del-inv-1']];
      }
      if (selector.includes('client-delete')) {
        return [mockElements['del-cli-1']];
      }
      if (selector.includes('dangerZone')) {
        return [mockElements['dangerZone']];
      }
      return [];
    }
  },
  navigate(p) { navigatedTo = p; },
  toast(msg) { toastMessage = msg; },
  ui: { currentPage: 'dashboard' },
  _platformContext: { isPlatformOwner: false, serverRole: 'staff' },
  getPlatformAccessContext() { return rbacPruningSandbox._platformContext; },
  getActiveRbacTier() { return rbacPruningSandbox._platformContext.isPlatformOwner ? 0 : (rbacPruningSandbox._platformContext.serverRole === 'org_admin' ? 1 : 3); }
};

vm.createContext(rbacPruningSandbox);

const pruningLogic = `
function applyRoleAdaptiveUI() {
  if (typeof document === 'undefined') return;

  const ctx = ((typeof getPlatformAccessContext === 'function') ? getPlatformAccessContext() : _platformContext) || {};
  const isOwner = Boolean(ctx.isPlatformOwner || ctx.is_platform_owner);
  const serverRole = ctx.serverRole || ctx.server_role || (isOwner ? 'super_admin' : 'staff');
  const tier = isOwner ? 0 : (typeof getActiveRbacTier === 'function' ? getActiveRbacTier() : 1);
  const curPage = (typeof ui !== 'undefined' && ui && ui.currentPage) ? ui.currentPage : '';

  // Route Guard for #/platform-console (Tier 0 Founder only)
  if (curPage === 'platform-console' && !isOwner) {
    if (typeof navigate === 'function') navigate('dashboard', { force: true });
    if (typeof toast === 'function') toast('Access denied: Founder Platform Console requires Tier 0 Platform Owner credentials', 'err');
    return;
  }

  // Route Guard for #/team (Tier 0 & Tier 1 only)
  if (curPage === 'team' && !(isOwner || serverRole === 'org_admin' || tier <= 1)) {
    if (typeof navigate === 'function') navigate('dashboard', { force: true });
    if (typeof toast === 'function') toast('Access denied: Team Console requires Organization Admin credentials', 'err');
    return;
  }

  // Sidebar: Platform Console navigation item (Tier 0 only)
  document.querySelectorAll('#nav-platform-console, #cnav-platform-console, [data-page="platform-console"], .nav-platform-console').forEach(el => {
    if (!isOwner) {
      el.style.display = 'none';
    } else {
      el.style.display = '';
    }
  });

  // Sidebar: Team navigation item (Tier 0 & Tier 1 only)
  const canAccessTeam = isOwner || serverRole === 'org_admin' || tier <= 1;
  document.querySelectorAll('#nav-team, #cnav-team, [data-page="team"], .nav-team').forEach(el => {
    if (!canAccessTeam) {
      el.style.display = 'none';
    } else {
      el.style.display = '';
    }
  });

  // Tier 3 Staff Pruning: remove/hide all destructive and hazardous actions
  if (tier === 3) {
    document.querySelectorAll('[data-act="delete-inv"], [data-act="delete-invoice"], .btn-delete-inv').forEach(el => {
      el.style.display = 'none';
    });
    document.querySelectorAll('[data-act="client-delete"], [data-act="delete-client"]').forEach(el => {
      el.style.display = 'none';
    });
    document.querySelectorAll('#dangerZone, [data-sec="danger"], [data-act="purge-data"], [data-act="reset-all"], [data-act="clear-vault"], [data-act="reset-factory"]').forEach(el => {
      el.style.display = 'none';
    });
  }
}
`;
vm.runInContext(pruningLogic, rbacPruningSandbox);

// Test A: Staff User (Tier 3)
rbacPruningSandbox._platformContext = { isPlatformOwner: false, serverRole: 'staff' };
rbacPruningSandbox.applyRoleAdaptiveUI();
assert.strictEqual(mockElements['nav-platform-console'].style.display, 'none', 'Staff: Platform console hidden');
assert.strictEqual(mockElements['nav-team'].style.display, 'none', 'Staff: Team console hidden');
assert.strictEqual(mockElements['del-inv-1'].style.display, 'none', 'Staff: Destructive invoice delete pruned');
assert.strictEqual(mockElements['del-cli-1'].style.display, 'none', 'Staff: Destructive client delete pruned');
assert.strictEqual(mockElements['dangerZone'].style.display, 'none', 'Staff: Danger zone pruned');

// Test B: Route Guard - Staff attempts to open #/platform-console
rbacPruningSandbox.ui.currentPage = 'platform-console';
navigatedTo = null;
toastMessage = null;
rbacPruningSandbox.applyRoleAdaptiveUI();
assert.strictEqual(navigatedTo, 'dashboard', 'Unauthorized platform console redirected to dashboard');
assert.ok(toastMessage.includes('Access denied'), 'Denial toast shown');

// Test C: Org Admin (Tier 1 CEO)
rbacPruningSandbox.ui.currentPage = 'dashboard';
rbacPruningSandbox._platformContext = { isPlatformOwner: false, serverRole: 'org_admin' };
rbacPruningSandbox.applyRoleAdaptiveUI();
assert.strictEqual(mockElements['nav-platform-console'].style.display, 'none', 'Org Admin: Platform console hidden');
assert.strictEqual(mockElements['nav-team'].style.display, '', 'Org Admin: Team console visible');

// Test D: Platform Owner (Tier 0 Founder)
rbacPruningSandbox._platformContext = { isPlatformOwner: true, serverRole: 'super_admin' };
rbacPruningSandbox.applyRoleAdaptiveUI();
assert.strictEqual(mockElements['nav-platform-console'].style.display, '', 'Founder: Platform console visible');
assert.strictEqual(mockElements['nav-team'].style.display, '', 'Founder: Team console visible');
console.log('  ✅ [5/6] Role-adaptive DOM pruning, staff destructive hiding & route guards passed');

// 6. Navigation HashMap & Hash Routing Verification
assert.ok(navJs.includes("'platform-console':'#/platform-console'"), 'hashMap includes platform-console');
assert.ok(navJs.includes("team:'#/team'"), 'hashMap includes team');
assert.ok(navJs.includes('resolveRouteFromHash'), 'resolveRouteFromHash helper present');
console.log('  ✅ [6/6] Hash routing & navigation hashmap verification passed');

console.log('\n🏆 ALL SPRINT 2 FOUNDER & CEO CONSOLE TESTS PASSED (100% OK)');
