/**
 * LIVE VERCEL PRODUCTION PLAYWRIGHT AUDIT
 * Target: https://zestflow-seven.vercel.app/
 */

const pw = require('playwright-core');

const VERCEL_URL = 'https://zestflow-seven.vercel.app/';

const VIEWPORTS = [
  { name: 'Desktop (1440x900)', width: 1440, height: 900 },
  { name: 'Laptop (1280x800)', width: 1280, height: 800 },
  { name: 'Mobile (390x844)', width: 390, height: 844 }
];

const ROUTES = [
  '#/',
  '#/invoices',
  '#/clients',
  '#/payment',
  '#/report',
  '#/email',
  '#/settings',
  '#/audit-logs',
  '#/team',
  '#/platform-console'
];

async function runLiveAudit() {
  console.log('================================================================================');
  console.log('  ⚡ ZESTFLOW OS — LIVE VERCEL PRODUCTION PLAYWRIGHT AUDIT');
  console.log(`  Target: ${VERCEL_URL}`);
  console.log('================================================================================\n');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browser = await pw.chromium.launch({
    executablePath: chromePath,
    headless: true
  });

  const results = {
    viewports: [],
    overflowFailures: [],
    consoleErrors: [],
    pageErrors: [],
    auditLogs: {
      persistedAcrossReload: false,
      logCount: 0,
      hasRawSelector: false,
      hasRawObject: false,
      badItems: []
    }
  };

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  // Seed authenticated founder state before document load
  await context.addInitScript(() => {
    const ownerUserId = 'usr_plat_owner_001';
    const platOwnerSession = {
      access_token: 'live_test_bearer_token',
      refresh_token: 'live_test_refresh_token',
      expires_at: Math.floor(Date.now() / 1000) + 86400,
      user: {
        id: ownerUserId,
        email: 'superduperadmin.zestflowos@gmail.com',
        user_metadata: { full_name: 'Mohammed Ali Quadri' }
      }
    };
    localStorage.setItem('zf_auth_session', JSON.stringify(platOwnerSession));
    localStorage.setItem('zf_auth_user', JSON.stringify({ email: 'superduperadmin.zestflowos@gmail.com', id: ownerUserId, name: 'Mohammed Ali Quadri' }));
    localStorage.setItem('zf_onboarded', 'true');
    localStorage.setItem('zf_session_active', 'true');
    localStorage.setItem(`zf_workspace_setup_done_${ownerUserId}`, 'true');
    localStorage.setItem('zf_workspace_setup_done_authenticated', 'true');
    localStorage.setItem('zf_workspace_setup_done_guest', 'true');
    localStorage.setItem(`zf_migrated_${ownerUserId}`, 'true');

    const initialData = {
      schemaVersion: 3,
      settings: {
        business: {
          name: 'ZestFlow Global Enterprise',
          email: 'superduperadmin.zestflowos@gmail.com',
          upiId: 'superadmin@upi',
          state: 'Telangana',
          taxId: '36AAAAZ0000A1Z5'
        },
        profile: { role: 'Platform Super-Admin' },
        rbac: {
          serverEnforced: true,
          serverRoleTier: 0,
          isPlatformOwner: true,
          orgId: 'org_global_001',
          orgName: 'ZestFlow Global HQ'
        }
      },
      clients: [{ id: 'c1', name: 'Acme Enterprise Corp', email: 'billing@acme.com', state: 'Maharashtra', gstin: '27AABCA1234A1Z5' }],
      invoices: [{
        id: 'inv_001',
        number: 'INV-2026-001',
        client: 'c1',
        items: [{ desc: 'Cloud Engineering & AI Retainer', qty: 1, rate: 4500000, tax: 18 }],
        status: 'paid',
        cur: 'INR',
        issue: '2026-11-20',
        due: '2026-12-05'
      }]
    };
    const jsonStr = JSON.stringify(initialData);
    localStorage.setItem('zestflow.v2', jsonStr);
    localStorage.setItem(`zf_vault_u_${ownerUserId}`, jsonStr);
  });

  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      // Ignore normal third-party network aborts or non-fatal network resource errors
      if (!txt.includes('net::ERR_') && !txt.includes('Failed to load resource')) {
        results.consoleErrors.push({ text: txt, location: msg.location() });
      }
    }
  });

  page.on('pageerror', err => {
    results.pageErrors.push(err.message);
  });

  // Mock Supabase backend endpoints
  await page.route('**/*.supabase.co/**', route => {
    const url = route.request().url();
    if (url.includes('platform_get_my_access_context')) {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          is_platform_owner: true,
          server_role: 'super_admin',
          role_tier: 0,
          org_id: 'org_global_001',
          org_name: 'ZestFlow Global HQ',
          org_status: 'active'
        })
      });
    } else if (url.includes('/auth/v1/')) {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: 'usr_plat_owner_001',
          email: 'superduperadmin.zestflowos@gmail.com',
          user_metadata: { full_name: 'Mohammed Ali Quadri' }
        })
      });
    } else {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) });
    }
  });

  // Navigate to live Vercel deployment
  console.log(`🌐 Connecting to ${VERCEL_URL}...`);
  await page.goto(VERCEL_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(600);

  // Initialize platform context in memory
  await page.evaluate(() => {
    if (typeof _platformContext !== 'undefined' && _platformContext) {
      _platformContext.isPlatformOwner = true;
      _platformContext.roleTier = 0;
      _platformContext.serverRole = 'super_admin';
    }
    if (typeof refreshPlatformNavVisibility === 'function') {
      refreshPlatformNavVisibility();
    }
  });

  // 1. Audit Viewports & Overflow
  console.log('\n--- [PHASE A] CHECKING 3 VIEWPORTS & HORIZONTAL OVERFLOW ---');
  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(150);

    let maxOverflowForVp = 0;
    for (const route of ROUTES) {
      await page.evaluate(r => { window.location.hash = r; }, route);
      await page.waitForTimeout(100);

      // Close any stray dialogs
      await page.evaluate(() => {
        document.querySelectorAll('dialog[open]').forEach(d => {
          try { d.close(); } catch (_) {}
        });
        document.body.classList.remove('zf-no-scroll');
      });

      const metrics = await page.evaluate(() => {
        const sw = document.documentElement.scrollWidth;
        const cw = document.documentElement.clientWidth;
        return { sw, cw, overflow: Math.max(0, sw - cw) };
      });

      if (metrics.overflow > 0) {
        maxOverflowForVp = Math.max(maxOverflowForVp, metrics.overflow);
        results.overflowFailures.push({
          viewport: vp.name,
          route,
          scrollWidth: metrics.sw,
          clientWidth: metrics.cw,
          overflow: metrics.overflow
        });
      }
    }

    results.viewports.push({
      viewport: vp.name,
      width: vp.width,
      height: vp.height,
      maxOverflow: maxOverflowForVp,
      pass: maxOverflowForVp === 0
    });
    console.log(`  ${maxOverflowForVp === 0 ? '✅' : '❌'} ${vp.name}: max overflow = ${maxOverflowForVp}px across ${ROUTES.length} routes`);
  }

  // 2. Audit #/audit-logs Plain-English Narratives & Persistence
  console.log('\n--- [PHASE B] AUDITING #/audit-logs NARRATIVES & RELOAD PERSISTENCE ---');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => { window.location.hash = '#/audit-logs'; });
  await page.waitForTimeout(300);

  // Trigger POS Mode Toggle via button or function
  await page.evaluate(() => {
    if (typeof window.togglePosLiteMode === 'function') {
      window.togglePosLiteMode(); // Toggle ON
      window.togglePosLiteMode(); // Toggle OFF (Executive Luxury Mode)
    }
  });
  await page.waitForTimeout(200);

  // Perform Reload to verify persistence
  console.log('  🔄 Reloading page to verify audit persistence...');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);

  // Evaluate audit logs
  const auditInspection = await page.evaluate(() => {
    let logs = [];
    if (typeof window.getScopedAuditLogs === 'function') {
      logs = window.getScopedAuditLogs();
    }
    if (!logs.length && typeof S !== 'undefined' && Array.isArray(S.auditLogs)) {
      logs = S.auditLogs;
    }
    if (!logs.length) {
      try {
        const ownerKey = 'zf_vault_u_usr_plat_owner_001';
        const raw = localStorage.getItem(ownerKey) || localStorage.getItem('zestflow.v2');
        if (raw) logs = JSON.parse(raw).auditLogs || [];
      } catch (_) {}
    }

    const tableCells = Array.from(document.querySelectorAll('.zf-siem-table td, #siemTblBody td'));
    const tableText = tableCells.map(td => td.textContent).join(' ');

    let hasRawSelector = false;
    let hasRawObject = false;
    const badItems = [];

    // Check for selectors like #invo-pos-lite-toggle, [data-act=...], btn[..., etc.
    const rawSelectorRegex = /(?:#invo-pos-lite-toggle|(?:btn|button|div|input)\[data-act=)/i;

    logs.forEach(l => {
      const tgt = String(l.target || '');
      const dtl = typeof l.details === 'object' ? JSON.stringify(l.details) : String(l.details || '');
      const full = tgt + ' ' + dtl;

      if (full.includes('[object Object]')) {
        hasRawObject = true;
        badItems.push(`[object Object] in log: ${tgt}`);
      }
      if (rawSelectorRegex.test(full)) {
        hasRawSelector = true;
        badItems.push(`Raw selector in log: ${tgt}`);
      }
    });

    if (tableText.includes('[object Object]')) {
      hasRawObject = true;
      badItems.push('[object Object] rendered in SIEM table');
    }
    if (rawSelectorRegex.test(tableText)) {
      hasRawSelector = true;
      badItems.push('Raw selector rendered in SIEM table text');
    }

    return {
      logCount: logs.length,
      hasRawSelector,
      hasRawObject,
      badItems,
      sampleLogs: logs.slice(0, 5).map(l => ({ ns: l.ns || l.action, target: l.target }))
    };
  });

  results.auditLogs.logCount = auditInspection.logCount;
  results.auditLogs.persistedAcrossReload = auditInspection.logCount >= 2;
  results.auditLogs.hasRawSelector = auditInspection.hasRawSelector;
  results.auditLogs.hasRawObject = auditInspection.hasRawObject;
  results.auditLogs.badItems = auditInspection.badItems;

  console.log(`  ${results.auditLogs.persistedAcrossReload ? '✅' : '❌'} Audit event count after reload: ${auditInspection.logCount}`);
  console.log(`  ${!results.auditLogs.hasRawSelector ? '✅' : '❌'} Raw selector check: ${results.auditLogs.hasRawSelector ? 'FAILED' : 'PASSED (0 raw selectors)'}`);
  console.log(`  ${!results.auditLogs.hasRawObject ? '✅' : '❌'} [object Object] check: ${results.auditLogs.hasRawObject ? 'FAILED' : 'PASSED (0 object Object)'}`);
  console.log(`  Sample targets:`, auditInspection.sampleLogs);

  // 3. Overall Summary
  console.log('\n================================================================================');
  console.log('  🎯 LIVE VERCEL PRODUCTION PLAYWRIGHT AUDIT SUMMARY');
  console.log('================================================================================');
  console.log(`  Total Console Errors : ${results.consoleErrors.length}`);
  if (results.consoleErrors.length) console.log('   Errors:', results.consoleErrors);
  console.log(`  Total Page Errors    : ${results.pageErrors.length}`);
  if (results.pageErrors.length) console.log('   Errors:', results.pageErrors);
  console.log(`  Overflow Failures    : ${results.overflowFailures.length}`);
  console.log(`  Audit Persistence    : ${results.auditLogs.persistedAcrossReload ? 'PASS' : 'FAIL'}`);
  console.log(`  Zero Raw Selectors   : ${!results.auditLogs.hasRawSelector ? 'PASS' : 'FAIL'}`);
  console.log(`  Zero [object Object] : ${!results.auditLogs.hasRawObject ? 'PASS' : 'FAIL'}`);
  console.log('================================================================================\n');

  await browser.close();

  const allPass = (
    results.consoleErrors.length === 0 &&
    results.pageErrors.length === 0 &&
    results.overflowFailures.length === 0 &&
    results.auditLogs.persistedAcrossReload &&
    !results.auditLogs.hasRawSelector &&
    !results.auditLogs.hasRawObject
  );

  if (allPass) {
    console.log('🏆 ALL LIVE PRODUCTION VERCEL AUDIT CHECKS PASSED (100% OK)');
    process.exit(0);
  } else {
    console.error('❌ LIVE VERCEL AUDIT DETECTED FAILURES');
    process.exit(1);
  }
}

runLiveAudit().catch(err => {
  console.error('FATAL AUDIT ERROR:', err);
  process.exit(1);
});
