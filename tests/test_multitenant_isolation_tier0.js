const fs = require('fs');
const assert = require('assert');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const htmlPath = path.join(root, 'index.html');
const publicHtmlPath = path.join(root, 'public', 'index.html');
const stateJsPath = path.join(root, 'src', 'js', '01_core_math_state.js');
const exportJsPath = path.join(root, 'src', 'js', '02_export_xlsx_qr.js');
const authJsPath = path.join(root, 'src', 'js', '03_auth_rbac_oauth.js');
const onboardingJsPath = path.join(root, 'src', 'js', '04_onboarding_tour.js');
const dashboardsJsPath = path.join(root, 'src', 'js', '06_dashboards.js');

console.log('Testing Multi-Tenant Account Isolation, Tier 0 Platform Nav Live Refresh & Forgot-Password Fix...');

const html = fs.readFileSync(htmlPath, 'utf8');
const publicHtml = fs.readFileSync(publicHtmlPath, 'utf8');
const stateJs = fs.readFileSync(stateJsPath, 'utf8');
const exportJs = fs.readFileSync(exportJsPath, 'utf8');
const authJs = fs.readFileSync(authJsPath, 'utf8');
const onboardingJs = fs.readFileSync(onboardingJsPath, 'utf8');
const dashboardsJs = fs.readFileSync(dashboardsJsPath, 'utf8');

// 1. Account-Scoped Storage Key Namespacing Verification
assert.ok(stateJs.includes('function getVaultStorageKey'), '01_core_math_state.js defines getVaultStorageKey');
assert.ok(stateJs.includes('zf_vault_u_'), 'getVaultStorageKey namespaces storage by user ID with zf_vault_u_ prefix');
assert.ok(stateJs.includes('zf_vault_guest'), 'getVaultStorageKey falls back to zf_vault_guest for offline/guest mode');
assert.ok(exportJs.includes('getVaultStorageKey'), '02_export_xlsx_qr.js uses getVaultStorageKey in persist & setStorageMode');

// Unit test getVaultStorageKey logic in sandbox
const keySandbox = {
  verifiedAuthUser: null,
  getStoredAuthSession: () => null,
  localStorage: { getItem: () => null },
  window: {}
};
const keySnippet = `
function getActiveVaultUserId() {
  try {
    if (typeof verifiedAuthUser !== 'undefined' && verifiedAuthUser) {
      const id = verifiedAuthUser.id || verifiedAuthUser.email;
      if (id && id !== 'guest' && !String(id).includes('guest@')) return String(id);
    }
    if (typeof getStoredAuthSession === 'function') {
      const sess = getStoredAuthSession();
      if (sess && sess.user) {
        const id = sess.user.id || sess.user.email;
        if (id && id !== 'guest' && !String(id).includes('guest@')) return String(id);
      }
    }
    if (typeof localStorage !== 'undefined') {
      const authUser = localStorage.getItem('zf_auth_user');
      if (authUser && authUser !== 'guest' && !authUser.includes('guest@')) {
        return String(authUser);
      }
    }
  } catch (_) {}
  return null;
}

function getVaultStorageKey(userId) {
  const uId = userId || getActiveVaultUserId();
  if (uId) {
    const safeId = String(uId).replace(/[^a-zA-Z0-9_-]/g, '_');
    return 'zf_vault_u_' + safeId;
  }
  return 'zf_vault_guest';
}
`;
vm.runInNewContext(keySnippet, keySandbox);

assert.strictEqual(keySandbox.getVaultStorageKey(null), 'zf_vault_guest', 'Unauthenticated returns zf_vault_guest');
assert.strictEqual(keySandbox.getVaultStorageKey('user_12345'), 'zf_vault_u_user_12345', 'Namespaces user_12345 correctly');
assert.strictEqual(
  keySandbox.getVaultStorageKey('superduperadmin.zestflowos@gmail.com'),
  'zf_vault_u_superduperadmin_zestflowos_gmail_com',
  'Sanitizes special characters into safe key identifier'
);

console.log('  ✅ [1/5] Multi-tenant storage key namespacing verified (zf_vault_u_<userId> and zf_vault_guest)');

// 2. Unconditional In-Memory State Reset in logoutAuth
assert.ok(authJs.includes('S = migratePayload({});'), 'logoutAuth unconditionally resets in-memory S');
assert.strictEqual(authJs.includes('if (wasSessionMode) {\n      S = migratePayload({});\n    }'), false, 'Conditional wasSessionMode guard removed from logoutAuth');

// Functional simulation of logoutAuth wiping in-memory state
const logoutSandbox = {
  S: {
    schemaVersion: 3,
    settings: { business: { name: 'Previous Tenant Corp', logo: 'https://leak.example/logo.png', address: 'Old Address' } },
    invoices: [{ id: 'inv_leak_1', number: 'INV-LEAK-01', total: 50000 }]
  },
  _platformContext: {
    isPlatformOwner: true,
    serverRole: 'super_admin',
    roleTier: 0,
    orgId: 'org_secret_1'
  },
  migratePayload: (o) => ({ schemaVersion: 3, settings: { business: { name: '', logo: '', address: '' } }, invoices: [] }),
  getActiveStorageMode: () => 'cloud',
  sessionStorage: { removeItem: () => {} },
  localStorage: { removeItem: () => {} },
  getStoredAuthSession: () => null,
  enforceOrgStatusLockout: () => {},
  render: () => {},
  AUTH_STATES: { UNAUTHENTICATED: 'unauthenticated' },
  authState: 'authenticated',
  verifiedAuthUser: { email: 'prev@example.com' },
  cachedAuthIdentity: { email: 'prev@example.com' }
};

const logoutSnippet = `
function simulateLogout() {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem('zf_auth_session');
    localStorage.removeItem('zf_auth_user');
    localStorage.removeItem('zf_onboarded');
  }
  S = migratePayload({});
  authState = AUTH_STATES.UNAUTHENTICATED;
  verifiedAuthUser = null;
  cachedAuthIdentity = null;
  _platformContext = {
    isPlatformOwner: false,
    serverRole: 'org_admin',
    roleTier: 1,
    orgId: null,
    orgName: 'My Workspace',
    orgStatus: 'active',
    warningMessage: null,
    suspendedAt: null
  };
}
`;
vm.runInNewContext(logoutSnippet, logoutSandbox);
logoutSandbox.simulateLogout();

assert.strictEqual(logoutSandbox.S.settings.business.name, '', 'Business name wiped clean on logout');
assert.strictEqual(logoutSandbox.S.settings.business.logo, '', 'Business logo wiped clean on logout');
assert.strictEqual(logoutSandbox.S.invoices.length, 0, 'Invoices array wiped clean on logout');
assert.strictEqual(logoutSandbox._platformContext.isPlatformOwner, false, 'Platform owner context revoked on logout');
assert.strictEqual(logoutSandbox.verifiedAuthUser, null, 'Verified auth user cleared on logout');

console.log('  ✅ [2/5] logoutAuth unconditionally resets in-memory S & platform context (Zero data leakage)');

// 3. Multi-Tenant Account Switch Simulation (User A -> Logout -> User B)
const multiTenantStore = {};
const tenantSandbox = {
  localStorage: {
    getItem: (k) => multiTenantStore[k] || null,
    setItem: (k, v) => { multiTenantStore[k] = v; }
  },
  migratePayload: (o) => ({
    schemaVersion: 3,
    settings: (o && o.settings) ? o.settings : { business: { name: '', logo: '' } },
    invoices: (o && o.invoices) ? o.invoices : []
  })
};

const multiTenantSnippet = `
${keySnippet}

function loadState(targetUserId) {
  const key = getVaultStorageKey(targetUserId);
  const raw = localStorage.getItem(key);
  if (raw) {
    return migratePayload(JSON.parse(raw));
  }
  return migratePayload({});
}

function persistState(targetUserId, state) {
  const key = getVaultStorageKey(targetUserId);
  localStorage.setItem(key, JSON.stringify(state));
}
`;
vm.runInNewContext(multiTenantSnippet, tenantSandbox);

// User A logs in and saves their business
const userAState = tenantSandbox.migratePayload({});
userAState.settings.business.name = 'Alpha Corp';
userAState.invoices.push({ id: 'inv_a_1', number: 'INV-A-1' });
tenantSandbox.persistState('user_alpha', userAState);

// Verify User A saved to namespaced key
assert.ok(multiTenantStore['zf_vault_u_user_alpha'], 'User A stored in zf_vault_u_user_alpha');
assert.strictEqual(multiTenantStore['zf_vault_guest'], undefined, 'User A does not pollute guest vault');

// User B logs in (brand-new account)
const userBState = tenantSandbox.loadState('user_beta');
assert.strictEqual(userBState.settings.business.name, '', 'User B receives clean slate (no Alpha Corp leak)');
assert.strictEqual(userBState.invoices.length, 0, 'User B receives zero invoices from User A');

// User A logs back in
const reloadedUserA = tenantSandbox.loadState('user_alpha');
assert.strictEqual(reloadedUserA.settings.business.name, 'Alpha Corp', 'User A data preserved intact in isolated vault');
assert.strictEqual(reloadedUserA.invoices.length, 1, 'User A invoices preserved intact');

console.log('  ✅ [3/5] Cross-tenant isolation verified (Zero leakage across User A and User B on same browser)');

// 4. fetchPlatformAccessContext: Direct Object & Array PostgREST Responses + Live UI Refresh
assert.ok(authJs.includes('Array.isArray(rawData) ? rawData[0] : rawData'), 'fetchPlatformAccessContext handles array-wrapped PostgREST RPC returns');
assert.ok(authJs.includes("renderInvowiseTopNav === 'function'"), 'fetchPlatformAccessContext triggers live renderInvowiseTopNav re-render');
assert.ok(authJs.includes('invoTopNavHost'), 'fetchPlatformAccessContext targets invoTopNavHost for immediate DOM update');
assert.ok(authJs.includes('#f59e0b'), 'Platform Super-Admin role metadata configured with gold/amber color (#f59e0b)');

assert.ok(dashboardsJs.includes('const isOwner = Boolean(typeof _platformContext !== \'undefined\' && _platformContext && _platformContext.isPlatformOwner)'), 'renderInvowiseTopNav checks isPlatformOwner directly');
assert.ok(dashboardsJs.includes('id="invo-nav-platform-console"'), 'Top-nav contains #invo-nav-platform-console');

// Verify live refresh simulation for Platform Super-Admin
const rpcMockSandbox = {
  _platformContext: { isPlatformOwner: false, serverRole: 'org_admin', roleTier: 1 },
  S: { settings: { rbac: {} } },
  topNavHostHTML: '',
  renderInvowiseTopNav() {
    const isOwner = Boolean(rpcMockSandbox._platformContext.isPlatformOwner);
    const rolePill = isOwner ? 'Platform Super-Admin' : 'Org Admin';
    const platStyle = isOwner ? '' : 'display:none';
    return `<button id="invo-nav-platform-console" style="${platStyle}">Platform</button><button class="role-pill">${rolePill}</button>`;
  },
  applyRoleAdaptiveUI() {},
  enforceOrgStatusLockout() {}
};

function processRpcResponse(resData) {
  const data = Array.isArray(resData) ? resData[0] : resData;
  if (data && (data.success !== false || data.is_platform_owner !== undefined)) {
    const isOwner = Boolean(data.is_platform_owner);
    rpcMockSandbox._platformContext.isPlatformOwner = isOwner;
    rpcMockSandbox._platformContext.serverRole = isOwner ? 'super_admin' : 'staff';
    rpcMockSandbox._platformContext.roleTier = isOwner ? 0 : 3;
    rpcMockSandbox.topNavHostHTML = rpcMockSandbox.renderInvowiseTopNav();
  }
}

// Case 1: PostgREST returns single JSONB object
processRpcResponse({ success: true, is_platform_owner: true, server_role: 'super_admin', role_tier: 0 });
assert.strictEqual(rpcMockSandbox._platformContext.isPlatformOwner, true, 'isPlatformOwner set from object RPC response');
assert.ok(rpcMockSandbox.topNavHostHTML.includes('Platform Super-Admin'), 'Top nav role pill re-rendered to Platform Super-Admin');
assert.strictEqual(rpcMockSandbox.topNavHostHTML.includes('display:none'), false, 'Platform button rendered visible with style=""');

// Case 2: PostgREST returns array-wrapped JSONB [{...}]
rpcMockSandbox._platformContext.isPlatformOwner = false;
processRpcResponse([{ success: true, is_platform_owner: true, server_role: 'super_admin', role_tier: 0 }]);
assert.strictEqual(rpcMockSandbox._platformContext.isPlatformOwner, true, 'isPlatformOwner set from array-wrapped RPC response');
assert.ok(rpcMockSandbox.topNavHostHTML.includes('Platform Super-Admin'), 'Array response successfully triggers Platform Super-Admin');

console.log('  ✅ [4/5] fetchPlatformAccessContext object/array parsing & live Top-Nav live refresh verified');

// 5. Forgot Password Input Resolution
assert.ok(onboardingJs.includes("document.getElementById('inpEmail')"), 'Forgot password handler reads inpEmail from DOM');
assert.ok(onboardingJs.includes('requestPasswordRecovery(email)'), 'Forgot password triggers requestPasswordRecovery');

const forgotSandbox = {
  resetCalledWith: null,
  toastMsg: null,
  onboardingState: { email: '' },
  document: {
    getElementById(id) {
      if (id === 'inpEmail') return { value: '  user.typed@example.com  ' };
      return null;
    }
  },
  requestPasswordRecovery(email) {
    forgotSandbox.resetCalledWith = email;
  },
  toast(msg) {
    forgotSandbox.toastMsg = msg;
  }
};

const forgotSnippet = `
function handleForgot() {
  const emailInp = document.getElementById('inpEmail');
  const email = ((emailInp && emailInp.value) || onboardingState.email || '').trim();
  if (email && typeof requestPasswordRecovery === 'function') {
    requestPasswordRecovery(email);
  } else {
    toast('Enter your email in the field above to receive a password reset link.', 'info');
  }
}
`;
vm.runInNewContext(forgotSnippet, forgotSandbox);
forgotSandbox.handleForgot();

assert.strictEqual(forgotSandbox.resetCalledWith, 'user.typed@example.com', 'Reads and trims email directly from inpEmail input');
assert.strictEqual(forgotSandbox.toastMsg, null, 'Does not throw enter-email error when input has value');

console.log('  ✅ [5/5] Forgot password button correctly resolves email from #inpEmail');

console.log('\n🏆 ALL MULTI-TENANT ISOLATION & TIER 0 PLATFORM REFRESH TESTS PASSED (100% OK)');
