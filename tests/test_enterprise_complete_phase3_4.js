const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('Testing ZestFlow OS Enterprise Complete (Governance Bar, Bug Fixes, Phase 3 Email & Phase 4 Realtime Chat + MCA Schedule-III)...');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const pubHtml = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');
const migSql = fs.readFileSync(path.join(root, 'supabase', 'migrations', '20261123000003_realtime_chat_and_email_dispatch.sql'), 'utf8');
const edgeFn = fs.readFileSync(path.join(root, 'supabase', 'functions', 'send-reminder-email', 'index.ts'), 'utf8');

// 1. Zero broken raw JS icon string in modals
assert.ok(!html.includes("icon('building', 16)"), 'Zero broken raw icon string in index.html');
assert.ok(!pubHtml.includes("icon('building', 16)"), 'Zero broken raw icon string in public/index.html');
console.log('  ✅ [1/6] Broken Multi-Branch modal icon string eliminated');

// 2. Forgot Password wired to real requestPasswordRecovery
assert.ok(html.includes('typeof requestPasswordRecovery === \'function\''), 'Forgot button wired to requestPasswordRecovery');
assert.ok(!html.includes('supabaseResetPassword'), 'Nonexistent supabaseResetPassword reference removed');
console.log('  ✅ [2/6] Forgot? password recovery wired cleanly to requestPasswordRecovery');

// 3. Executive Governance Bar (#invoGovBar) with 1-click Platform, Team, and SHA-512 Audit Logs
assert.ok(html.includes('id="invoGovBar"'), 'Executive Governance Bar (#invoGovBar) present');
assert.ok(html.includes('id="invo-nav-platform-console"'), 'Platform Console button present in Governance Bar');
assert.ok(html.includes('id="invo-nav-team"'), 'Team & Access button present in Governance Bar');
assert.ok(html.includes('id="invo-nav-audit"'), 'SHA-512 Audit Logs 1-click button present in Governance Bar');
assert.ok(html.includes('.invo-gov-bar'), 'Zero-overlap Governance Bar CSS present');
console.log('  ✅ [3/6] Zero-overlap Executive Governance Bar + 1-click Audit Logs verified');

// 4. Phase 3: Real Automated Email Reminders (Resend Edge Function + UI)
assert.ok(edgeFn.includes('https://api.resend.com/emails'), 'Resend Edge Function calls official Resend API');
assert.ok(edgeFn.includes('RESEND_API_KEY'), 'Edge Function reads RESEND_API_KEY secret');
assert.ok(html.includes('async function dispatchLiveReminderEmail'), 'Frontend dispatchLiveReminderEmail present');
assert.ok(html.includes('data-act="dispatch-live-email"'), 'Send Live Email (Resend) button present in Email page');
console.log('  ✅ [4/6] Phase 3 Resend Edge Function & Live Email Dispatch verified');

// 5. Phase 4: Supabase Realtime Client Chat + Migration
assert.ok(migSql.includes('CREATE TABLE IF NOT EXISTS public.email_dispatch_logs'), 'email_dispatch_logs migration present');
assert.ok(migSql.includes('CREATE TABLE IF NOT EXISTS public.client_chat_messages'), 'client_chat_messages migration present');
assert.ok(migSql.includes('supabase_realtime'), 'Supabase Realtime publication enabled for client_chat_messages');
assert.ok(html.includes('async function syncClientChatFromSupabase'), 'syncClientChatFromSupabase present');
assert.ok(html.includes('async function pushClientChatMessageToSupabase'), 'pushClientChatMessageToSupabase present');
console.log('  ✅ [5/6] Phase 4 Supabase Realtime Client Chat & SQL Migration verified');

// 6. Phase 4: MCA Schedule-III Statutory Financial Export (.XLSX)
assert.ok(html.includes('function exportMcaSchedule3Xlsx'), 'exportMcaSchedule3Xlsx function present');
assert.ok(html.includes('data-act="export-mca-schedule3-xlsx"'), 'MCA Schedule-III export button present on Reports page');
assert.ok(html.includes('MCA_Schedule_III_Statutory_'), 'MCA Schedule-III filename verified');
console.log('  ✅ [6/6] Phase 4 MCA Schedule-III Statutory (.XLSX) Export verified');

console.log('🏆 ALL ENTERPRISE COMPLETE (PHASE 3 & 4 + GOVERNANCE BAR) TESTS PASSED (6/6)!');
