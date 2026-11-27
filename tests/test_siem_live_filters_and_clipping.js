/**
 * PLAYWRIGHT CHROMIUM AUDIT: SIEM FILTERS, ZERO-CLIPPING & INDUSTRIAL REDESIGN
 * Target: http://localhost:3000/#/audit-logs
 */

const http = require('http');
const path = require('path');
const pw = require('playwright-core');

const PORT = 3000;
const ROOT = path.resolve(__dirname, '..');
const TARGET_URL = process.env.AUDIT_TARGET_URL || `http://127.0.0.1:${PORT}/#/audit-logs`;

function checkServerReady(port) {
  return new Promise(resolve => {
    const req = http.get(`http://127.0.0.1:${port}/`, () => resolve(true));
    req.on('error', () => resolve(false));
    req.setTimeout(1000, () => { req.destroy(); resolve(false); });
  });
}

async function ensureServerRunning() {
  if (TARGET_URL.startsWith('https://')) return; // Remote URL, skip local server boot
  if (await checkServerReady(PORT)) return;
  const serverScript = path.join(ROOT, 'server.js');
  require(serverScript);
  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 200));
    if (await checkServerReady(PORT)) return;
  }
  throw new Error(`Failed to bind server on http://127.0.0.1:${PORT}`);
}

async function runSiemAudit() {
  console.log('================================================================================');
  console.log('  ⚡ ZESTFLOW OS — SIEM FILTERS, ZERO-CLIPPING & INDUSTRIAL REDESIGN AUDIT');
  console.log(`  Target: ${TARGET_URL}`);
  console.log('================================================================================\n');

  await ensureServerRunning();

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browser = await pw.chromium.launch({
    executablePath: chromePath,
    headless: true
  });

  const results = {
    filterClicks: [],
    clippingChecks: [],
    consoleErrors: [],
    pageErrors: [],
    features: []
  };

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  // Seed authenticated founder state with realistic multi-category audit logs
  await context.addInitScript(() => {
    const ownerUserId = 'usr_plat_owner_001';
    const platOwnerSession = {
      access_token: 'test_bearer_token',
      refresh_token: 'test_refresh_token',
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

    const now = Date.now();
    const isoNow = new Date(now).toISOString();
    const isoYesterday = new Date(now - 86400000).toISOString();
    const iso10DaysAgo = new Date(now - 10 * 86400000).toISOString();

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
      auditLogs: [
        {
          id: 'evt_auth_01',
          timestamp: isoNow,
          action: 'auth.session.verified',
          target: 'supabase_jwt',
          details: 'Session token verified via Supabase Auth',
          meta: { namespace: 'auth.session.verified', category: 'auth', status_code: 200, tier: 0, target: 'supabase_jwt' },
          hash: 'SHA512:AUTH01ABCDEF7890'
        },
        {
          id: 'evt_nav_01',
          timestamp: isoNow,
          action: 'ui.route.navigated',
          target: 'Navigated to #/audit-logs',
          details: 'Navigated to #/audit-logs',
          meta: { namespace: 'ui.route.navigated', category: 'navigation', status_code: 200, tier: 0, target: 'Navigated to #/audit-logs' },
          hash: 'SHA512:NAV01ABCDEF7890'
        },
        {
          id: 'evt_ui_01',
          timestamp: isoYesterday,
          action: 'ui.pos_mode.toggled',
          target: 'Activated POS Zero-Lag Mode',
          details: 'Activated POS Zero-Lag Mode (<16ms retail speed)',
          meta: { namespace: 'ui.pos_mode.toggled', category: 'ui', status_code: 200, tier: 0, target: 'Activated POS Zero-Lag Mode' },
          hash: 'SHA512:UI01ABCDEF7890'
        },
        {
          id: 'evt_gov_01',
          timestamp: isoYesterday,
          action: 'rbac.permission.denied',
          target: 'Denied deletion of Bangalore HO Branch',
          details: 'Security block: Staff role attempted root branch deletion',
          meta: { namespace: 'rbac.permission.denied', category: 'governance', status_code: 403, tier: 1, target: 'Denied branch deletion' },
          hash: 'SHA512:GOV01ABCDEF7890'
        },
        {
          id: 'evt_fin_01',
          timestamp: iso10DaysAgo,
          action: 'invoice.pos_thermal.printed',
          target: 'Printed 80mm POS Receipt for INV-2026-001',
          details: 'Printed thermal receipt',
          meta: { namespace: 'invoice.pos_thermal.printed', category: 'finance', status_code: 200, tier: 2, target: 'Printed 80mm POS Receipt' },
          hash: 'SHA512:FIN01ABCDEF7890'
        },
        {
          id: 'evt_err_01',
          timestamp: iso10DaysAgo,
          action: 'cloud.sync.failed',
          target: 'Database connection timeout on replica',
          details: '500 Server Error replica timeout',
          meta: { namespace: 'cloud.sync.failed', category: 'governance', status_code: 500, tier: 0, target: 'Database connection timeout' },
          hash: 'SHA512:ERR01ABCDEF7890'
        }
      ]
    };
    const jsonStr = JSON.stringify(initialData);
    localStorage.setItem('zestflow.v2', jsonStr);
    localStorage.setItem(`zf_vault_u_${ownerUserId}`, jsonStr);
  });

  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') {
      results.consoleErrors.push({ text: msg.text(), location: msg.location() });
    }
  });

  page.on('pageerror', err => {
    results.pageErrors.push(err.message);
  });

  // Mock Supabase RPCs
  await page.route('**/*.supabase.co/**', route => {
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
  });

  console.log(`🌐 Navigating to ${TARGET_URL}...`);
  await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);

  // SECTION 1: FILTER CLICK TESTS
  console.log('\n--- [SECTION 1] TESTING ALL LEFT RAIL FILTERS LIVE ---');

  async function getVisibleRowCount() {
    return await page.evaluate(() => {
      const rows = document.querySelectorAll('.zf-siem-table tbody tr.zf-siem-row');
      return rows.length;
    });
  }

  const initialRows = await getVisibleRowCount();
  console.log(`  Initial visible rows: ${initialRows}`);

  // Test Category Filters
  const catTests = [
    { cat: 'auth', expectedMin: 1 },
    { cat: 'navigation', expectedMin: 1 },
    { cat: 'ui', expectedMin: 1 },
    { cat: 'governance', expectedMin: 1 },
    { cat: 'finance', expectedMin: 1 },
    { cat: 'all', expectedMin: 5 }
  ];

  for (const t of catTests) {
    const btn = page.locator(`[data-act="siem-set-cat"][data-val="${t.cat}"]`);
    await btn.click();
    await page.waitForTimeout(100);
    const count = await getVisibleRowCount();
    const isActive = await btn.evaluate(el => el.classList.contains('active'));
    const pass = isActive && count >= t.expectedMin;
    results.filterClicks.push({ name: `Category [${t.cat}]`, pass, count, isActive });
    console.log(`  ${pass ? '✅' : '❌'} Category Filter [${t.cat}]: rows=${count}, active=${isActive}`);
  }

  // Test Outcome Status Filters
  const statusTests = [
    { status: '403', expectedMin: 1 },
    { status: '500', expectedMin: 1 },
    { status: '200', expectedMin: 3 },
    { status: 'all', expectedMin: 5 }
  ];

  for (const t of statusTests) {
    const btn = page.locator(`[data-act="siem-set-status"][data-val="${t.status}"]`);
    await btn.click();
    await page.waitForTimeout(100);
    const count = await getVisibleRowCount();
    const isActive = await btn.evaluate(el => el.classList.contains('active'));
    const pass = isActive && count >= t.expectedMin;
    results.filterClicks.push({ name: `Status [${t.status}]`, pass, count, isActive });
    console.log(`  ${pass ? '✅' : '❌'} Status Filter [${t.status}]: rows=${count}, active=${isActive}`);
  }

  // Test Quick Date Presets
  const datePresets = [
    { preset: 'today', check: c => c >= 1 },
    { preset: '7d', check: c => c >= 2 },
    { preset: '30d', check: c => c >= 4 },
    { preset: 'all', check: c => c >= 5 }
  ];

  for (const t of datePresets) {
    const btn = page.locator(`[data-act="siem-set-date-preset"][data-val="${t.preset}"]`);
    await btn.click();
    await page.waitForTimeout(100);
    const count = await getVisibleRowCount();
    const isActive = await btn.evaluate(el => el.classList.contains('active'));
    const pass = isActive && t.check(count);
    results.filterClicks.push({ name: `Date Preset [${t.preset}]`, pass, count, isActive });
    console.log(`  ${pass ? '✅' : '❌'} Date Preset [${t.preset}]: rows=${count}, active=${isActive}`);
  }

  // Test Custom Date Range Inputs (From & To date .fill() & live filtering)
  console.log('\n  -- Testing Custom Date Range Inputs (#siemFromDate & #siemToDate) --');
  const nowTs = Date.now();
  const yestIsoStr = new Date(nowTs - 86400000).toISOString().slice(0, 10);
  const tenDaysAgoIsoStr = new Date(nowTs - 10 * 86400000).toISOString().slice(0, 10);

  const fromDateInp = page.locator('#siemFromDate');
  const toDateInp = page.locator('#siemToDate');

  await fromDateInp.fill(yestIsoStr);
  await page.waitForTimeout(200);
  const rowsAfterFrom = await getVisibleRowCount();
  const fromPass = rowsAfterFrom >= 2 && rowsAfterFrom < initialRows;
  results.filterClicks.push({ name: `From Date Input [${yestIsoStr}]`, pass: fromPass, count: rowsAfterFrom });
  console.log(`  ${fromPass ? '✅' : '❌'} From Date Filter [${yestIsoStr}]: filtered from ${initialRows} to ${rowsAfterFrom} rows`);

  await toDateInp.fill(yestIsoStr);
  await page.waitForTimeout(200);
  const rowsAfterTo = await getVisibleRowCount();
  const toPass = rowsAfterTo >= 1 && rowsAfterTo <= rowsAfterFrom;
  results.filterClicks.push({ name: `To Date Input [${yestIsoStr}]`, pass: toPass, count: rowsAfterTo });
  console.log(`  ${toPass ? '✅' : '❌'} To Date Filter [${yestIsoStr}]: filtered to ${rowsAfterTo} rows`);

  // Verify Reset Filters clears date inputs as well
  const resetBtnPre = page.locator('[data-act="siem-reset-filters"]');
  await resetBtnPre.click();
  await page.waitForTimeout(200);
  const clearedFrom = await fromDateInp.inputValue();
  const clearedTo = await toDateInp.inputValue();
  const rowsAfterDateReset = await getVisibleRowCount();
  const resetDatesPass = clearedFrom === '' && clearedTo === '' && rowsAfterDateReset === initialRows;
  results.filterClicks.push({ name: 'Reset Filters Clears Dates & Restores All Rows', pass: resetDatesPass, count: rowsAfterDateReset });
  console.log(`  ${resetDatesPass ? '✅' : '❌'} Reset Filters Cleared Dates: from="${clearedFrom}", to="${clearedTo}", rows=${rowsAfterDateReset}`);

  // Test Search Box
  const searchInput = page.locator('#siemSearchInp');
  await searchInput.fill('thermal');
  await page.waitForTimeout(150);
  const searchRows = await getVisibleRowCount();
  const searchPass = searchRows >= 1;
  results.filterClicks.push({ name: 'Search Query ["thermal"]', pass: searchPass, count: searchRows });
  console.log(`  ${searchPass ? '✅' : '❌'} Search Query ["thermal"]: rows=${searchRows}`);

  // Test Reset Filters
  const resetBtn = page.locator('[data-act="siem-reset-filters"]');
  await resetBtn.click();
  await page.waitForTimeout(150);
  const resetRows = await getVisibleRowCount();
  const resetPass = resetRows >= 5;
  results.filterClicks.push({ name: 'Reset Filters Button', pass: resetPass, count: resetRows });
  console.log(`  ${resetPass ? '✅' : '❌'} Reset Filters: restored ${resetRows} rows`);

  // SECTION 2: ZERO-CLIPPING & BOUNDING-BOX AUDIT
  console.log('\n--- [SECTION 2] AUDITING ZERO-CLIPPING & BOUNDING BOXES ACROSS VIEWPORTS ---');
  const viewports = [
    { name: '1440x900', width: 1440, height: 900 },
    { name: '1280x800', width: 1280, height: 800 },
    { name: '390x844', width: 390, height: 844 }
  ];

  for (const vp of viewports) {
    for (const theme of ['dark', 'daylight']) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.evaluate(t => {
        document.documentElement.setAttribute('data-theme', t);
      }, theme);
      await page.waitForTimeout(100);

      const geom = await page.evaluate(() => {
        const stream = document.querySelector('.zf-siem-stream');
        const insp = document.querySelector('.zf-siem-insp');
        const table = document.querySelector('.zf-siem-table');
        const rail = document.querySelector('.zf-siem-rail');
        const fromInp = document.getElementById('siemFromDate');
        const toInp = document.getElementById('siemToDate');

        const streamBox = stream ? stream.getBoundingClientRect() : null;
        const inspBox = insp ? insp.getBoundingClientRect() : null;
        const tableBox = table ? table.getBoundingClientRect() : null;
        const railBox = rail ? rail.getBoundingClientRect() : null;
        const fromBox = fromInp ? fromInp.getBoundingClientRect() : null;
        const toBox = toInp ? toInp.getBoundingClientRect() : null;

        let overlap = false;
        let overlapPixels = 0;

        if (streamBox && inspBox && inspBox.width > 0) {
          // Check horizontal overlap between stream container and inspector
          if (streamBox.right > inspBox.left + 1 && streamBox.bottom > inspBox.top && streamBox.top < inspBox.bottom) {
            overlap = true;
            overlapPixels = streamBox.right - inspBox.left;
          }
        }

        // Check if any child in rail overflows the rail boundary
        let railChildOverflow = 0;
        let maxChildRight = 0;
        if (rail && railBox) {
          const railChildren = Array.from(rail.querySelectorAll('input, button, select, div, span'));
          for (const el of railChildren) {
            const b = el.getBoundingClientRect();
            if (b.width > 0 && b.height > 0) {
              if (b.right > maxChildRight) maxChildRight = b.right;
              if (b.right > railBox.right + 1) {
                railChildOverflow = Math.max(railChildOverflow, b.right - railBox.right);
              }
            }
          }
        }

        const overflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);

        return {
          streamWidth: streamBox ? streamBox.width : 0,
          inspWidth: inspBox ? inspBox.width : 0,
          railRight: railBox ? railBox.right : 0,
          maxChildRight,
          railChildOverflow,
          fromRight: fromBox ? fromBox.right : 0,
          toRight: toBox ? toBox.right : 0,
          overlap,
          overlapPixels,
          overflow
        };
      });

      const pass = !geom.overlap && geom.overflow === 0 && geom.railChildOverflow === 0;
      results.clippingChecks.push({
        viewport: vp.name,
        theme,
        pass,
        overlap: geom.overlap,
        overflow: geom.overflow,
        railChildOverflow: geom.railChildOverflow
      });
      console.log(`  ${pass ? '✅' : '❌'} ${vp.name} (${theme}): streamOverlap=${geom.overlap ? geom.overlapPixels + 'px' : 'NONE'}, railChildOverflow=${geom.railChildOverflow}px (railRight=${geom.railRight.toFixed(1)}px, maxChildRight=${geom.maxChildRight.toFixed(1)}px), pageOverflow=${geom.overflow}px`);
    }
  }

  // SECTION 3: INSPECTOR TOGGLE & INDUSTRIAL CONVENIENCES
  console.log('\n--- [SECTION 3] AUDITING INSPECTOR TOGGLE & CONVENIENCES ---');

  // Test Inspector Toggle (Collapse)
  const toggleBtn = page.locator('[data-act="siem-toggle-inspector"]').first();
  await toggleBtn.click();
  await page.waitForTimeout(150);
  const isCollapsed = await page.evaluate(() => {
    const insp = document.querySelector('.zf-siem-insp');
    const grid = document.querySelector('.zf-siem-grid');
    return !insp && grid && grid.classList.contains('no-insp');
  });
  console.log(`  ${isCollapsed ? '✅' : '❌'} Inspector Toggle (Collapse): ${isCollapsed ? 'COLLAPSED CLEANLY' : 'FAILED'}`);

  // Test Inspector Toggle (Re-expand)
  await toggleBtn.click();
  await page.waitForTimeout(150);
  const isExpanded = await page.evaluate(() => {
    const insp = document.querySelector('.zf-siem-insp');
    return Boolean(insp);
  });
  console.log(`  ${isExpanded ? '✅' : '❌'} Inspector Toggle (Re-expand): ${isExpanded ? 'RE-EXPANDED' : 'FAILED'}`);

  // Test Copy SHA-512 Hash Button
  const copyBtn = page.locator('[data-act="siem-copy-hash"]');
  const hasCopyBtn = await copyBtn.count() > 0;
  console.log(`  ${hasCopyBtn ? '✅' : '❌'} 1-Click Copy SHA-512 Hash button present inside Inspector`);

  // Test Export CSV Button
  const exportCsvBtn = page.locator('[data-act="siem-export-csv"]');
  const hasCsvBtn = await exportCsvBtn.count() > 0;
  console.log(`  ${hasCsvBtn ? '✅' : '❌'} Export CSV button present in header`);

  // Test Plain-English Titles in Table
  const tableTitles = await page.evaluate(() => {
    const titles = Array.from(document.querySelectorAll('.zf-siem-table tbody td:nth-child(3) > div:first-child')).map(d => d.textContent.trim());
    return titles;
  });
  console.log(`  Sample Main Table Activity Titles:`, tableTitles.slice(0, 5));
  const hasNoRawNsInTitle = !tableTitles.some(t => t.startsWith('ui.action.') || t.startsWith('auth.session.') || t === 'supabase_jwt');
  console.log(`  ${hasNoRawNsInTitle ? '✅' : '❌'} Main table shows 100% Plain-English activity titles (Zero raw ui.action.* / supabase_jwt)`);

  console.log('\n================================================================================');
  console.log('  🎯 SUMMARY SCORECARD');
  console.log('================================================================================');
  console.log(`  Left Rail Filters Tested : ${results.filterClicks.length} (${results.filterClicks.filter(f => f.pass).length} passed)`);
  console.log(`  Clipping Checks Tested   : ${results.clippingChecks.length} (${results.clippingChecks.filter(c => c.pass).length} passed)`);
  console.log(`  Console Errors           : ${results.consoleErrors.length}`);
  console.log(`  Page Errors              : ${results.pageErrors.length}`);
  console.log('================================================================================\n');

  await browser.close();

  const allPassed = (
    results.filterClicks.every(f => f.pass) &&
    results.clippingChecks.every(c => c.pass) &&
    results.consoleErrors.length === 0 &&
    results.pageErrors.length === 0 &&
    isCollapsed &&
    isExpanded &&
    hasCopyBtn &&
    hasCsvBtn &&
    hasNoRawNsInTitle
  );

  if (allPassed) {
    console.log('🏆 ALL SIEM REDESIGN, LIVE FILTERS & ZERO-CLIPPING CHECKS PASSED (100% OK)');
    process.exit(0);
  } else {
    console.error('❌ SOME CHECKS FAILED');
    process.exit(1);
  }
}

runSiemAudit().catch(err => {
  console.error('FATAL ERROR:', err);
  process.exit(1);
});
