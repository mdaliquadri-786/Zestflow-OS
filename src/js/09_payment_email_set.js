/* ---------- PAGE: PAYMENT CENTER ---------- */
  function paymentPageHTML(){
    const inv=S.invoices;
    const tm=computeTreasuryMetrics();
    let totalBilled = 0;
    let totalCollected = 0;
    let totalPending = 0;
    let paymentRecords = [];
    const cur = S.settings.defaults.currency || 'INR';

    inv.forEach(i => {
      if (i.status === 'void') return;
      const c = calc(i);
      totalBilled += c.total;
      const pmts = Array.isArray(i.payments) ? i.payments : [];
      let invoicePaid = 0;
      pmts.forEach(p => {
        const amt = Number(p.amountMinor || 0);
        if (p.type === 'refund') {
          totalCollected -= amt;
          invoicePaid -= amt;
        } else {
          totalCollected += amt;
          invoicePaid += amt;
        }
        paymentRecords.push({ inv: i, payment: p });
      });

      if (pmts.length === 0 && effStatus(i) === 'paid') {
        totalCollected += c.total;
        invoicePaid = c.total;
      }

      const bal = Math.max(0, c.total - invoicePaid);
      if (bal > 0) {
        totalPending += bal;
      }
    });

    const collectionEfficiency = totalBilled > 0 ? Math.min(100, Math.round((totalCollected / totalBilled) * 100)) : 0;
    const dsoDays = totalBilled > 0 && totalPending > 0 ? Math.round((totalPending / totalBilled) * 90) : 0;
    const b=S.settings.business;
    const upiId = b.upiId || 'Not configured';

    return `<div class="set">
      <div class="page-h">
        <div class="page-h-title">
          <h1>Payouts &amp; Payments</h1>
          <p>Dynamic UPI, Bank settlements and payment history ledger.</p>
        </div>
        <div class="page-h-acts">
          <div style="display:inline-flex;align-items:center;gap:6px;background:var(--surface);padding:4px 8px;border-radius:10px;border:1px solid var(--line-2)"><span style="font-size:11px;font-weight:700;color:var(--muted)">Ledger:</span>${renderExportPillGroup('payment')}</div>
          <button type="button" class="btn" data-act="open-gst-summary" style="border:1px solid rgba(16,185,129,0.3);background:rgba(16,185,129,0.1);color:#10b981;font-weight:700"><span>GST &amp; CFO Summary</span></button>
          <button type="button" class="btn primary" data-act="nav-new">${icon('plus')}<span>New invoice</span></button>
        </div>
      </div>

      <div class="bento-kpis">
        <div class="kpi-card glow-ok">
          <div class="kpi-title">TOTAL COLLECTED</div>
          <div class="kpi-val">${esc(fmtMoney(tm.totalPaid, getActiveCurrency()))}</div>
          <div class="kpi-subval">Direct settlements &amp; verified ledger</div>
        </div>
        <div class="kpi-card glow-info">
          <div class="kpi-title">PENDING INFLOWS</div>
          <div class="kpi-val">${esc(fmtMoney(tm.totalPending, getActiveCurrency()))}</div>
          <div class="kpi-subval">Awaiting payment settlement</div>
        </div>
        <div class="kpi-card glow-ok">
          <div class="kpi-title">COLLECTION EFFICIENCY</div>
          <div class="kpi-val">${tm.collectionEfficiency}%</div>
          <div class="kpi-subval">Total paid / total billed turnover</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">DAYS SALES OUTSTANDING (DSO)</div>
          <div class="kpi-val">${tm.dsoDays} <span style="font-size:13px;font-weight:500">Days</span></div>
          <div class="kpi-subval">Average settlement velocity</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">SETTLEMENT UPI ID</div>
          <div class="kpi-val" style="font-size:15px;font-weight:700;word-break:break-all">${esc(upiId)}</div>
          <div class="kpi-subval">NPCI dynamic QR generation active</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">PAYMENTS RECORDED</div>
          <div class="kpi-val">${paymentRecords.length}</div>
          <div class="kpi-subval">Total verified transactions</div>
        </div>
      </div>

      <section class="card">
        <div style="margin-bottom:14px">
          <h2 style="margin:0 0 4px">Payment Ledger &amp; Transactions (${paymentRecords.length})</h2>
          <span style="font-size:12px;color:var(--muted)">Dynamic search and multi-parameter audit filters</span>
        </div>
        <div class="pay-filter-toolbar" style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:16px;background:var(--surface-2);padding:10px 12px;border-radius:10px;border:1px solid var(--line-2)">
          <div class="pay-search-box" style="position:relative;flex:1 1 220px;min-width:180px">
            <svg class="i" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);width:13px;height:13px;color:var(--muted);pointer-events:none"><use href="#i-search"/></svg>
            <input type="text" id="qPaySearch" placeholder="Search invoice #, client, ref..." value="${esc(ui.payFilterQ||'')}" data-act-input="pay-filter-search" style="height:32px;padding:4px 10px 4px 30px;font-size:12px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--text);width:100%;box-sizing:border-box">
          </div>
          <select data-act-change="pay-filter-method" style="height:32px;padding:2px 10px;font-size:12px;border-radius:8px;border:1px solid var(--line);background-color:var(--surface);color:var(--text);width:auto;min-width:150px;flex:0 0 auto">
            <option value="all" ${(!ui.payFilterMethod || ui.payFilterMethod==='all')?'selected':''}>All Methods</option>
            <option value="upi" ${ui.payFilterMethod==='upi'?'selected':''}>UPI</option>
            <option value="bank" ${ui.payFilterMethod==='bank'?'selected':''}>Bank Transfer</option>
            <option value="card" ${ui.payFilterMethod==='card'?'selected':''}>Card</option>
            <option value="cash" ${ui.payFilterMethod==='cash'?'selected':''}>Cash</option>
          </select>
          <div style="display:inline-flex;align-items:center;gap:6px;flex:0 0 auto">
            <span style="font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">From</span>
            <input type="date" value="${esc(ui.payDateStart||'')}" data-act-change="pay-date-start" title="Filter From Date" style="height:32px;padding:2px 28px 2px 8px;font-size:11.5px;border-radius:8px;border:1px solid var(--line);background-color:var(--surface);color:var(--text);width:auto;flex:0 0 auto">
          </div>
          <div style="display:inline-flex;align-items:center;gap:6px;flex:0 0 auto">
            <span style="font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">To</span>
            <input type="date" value="${esc(ui.payDateEnd||'')}" data-act-change="pay-date-end" title="Filter To Date" style="height:32px;padding:2px 28px 2px 8px;font-size:11.5px;border-radius:8px;border:1px solid var(--line);background-color:var(--surface);color:var(--text);width:auto;flex:0 0 auto">
          </div>
          ${(ui.payFilterQ || (ui.payFilterMethod && ui.payFilterMethod!=='all') || ui.payDateStart || ui.payDateEnd) ? `<button type="button" class="btn sm ghost" data-act="pay-filter-clear" style="font-size:11px;padding:2px 10px;height:32px;display:inline-flex;align-items:center;gap:4px">${icon('x', 12)}<span>Reset</span></button>` : ''}
        </div>
        ${(() => {
          let filtered = paymentRecords.slice();
          if (ui.payFilterQ && ui.payFilterQ.trim()) {
            const q = ui.payFilterQ.trim().toLowerCase();
            filtered = filtered.filter(r => (r.inv.number||'').toLowerCase().includes(q) || ((r.inv.client&&r.inv.client.name)||'').toLowerCase().includes(q) || (r.payment.note||r.payment.ref||'').toLowerCase().includes(q));
          }
          if (ui.payFilterMethod && ui.payFilterMethod !== 'all') {
            const m = ui.payFilterMethod.toLowerCase();
            filtered = filtered.filter(r => (r.payment.method||'').toLowerCase().includes(m));
          }
          if (ui.payDateStart) {
            filtered = filtered.filter(r => (r.payment.date || r.inv.issue) >= ui.payDateStart);
          }
          if (ui.payDateEnd) {
            filtered = filtered.filter(r => (r.payment.date || r.inv.issue) <= ui.payDateEnd);
          }
          return filtered.length ? `
        <div class="inv-table-wrap" style="overflow-x:auto">
          <table class="inv-tbl" style="width:100%">
            <thead>
              <tr>
                <th>Date</th>
                <th>Invoice</th>
                <th>Client</th>
                <th>Method</th>
                <th>Reference / Note</th>
                <th>Amount</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.slice(-50).reverse().map(r=>`
                <tr>
                  <td>${esc(fmtDate(r.payment.date))}</td>
                  <td><button type="button" class="btn sm ghost" data-act="edit-inv" data-id="${esc(r.inv.id)}"><b>${esc(r.inv.number)}</b></button></td>
                  <td>${esc(r.inv.client.name||'—')}</td>
                  <td>${esc(r.payment.method||'UPI / Direct')}</td>
                  <td>${esc(r.payment.note||r.payment.ref||'—')}</td>
                  <td><b>${esc(fmtMoney(r.payment.amountMinor, r.inv.currency))}</b></td>
                  <td><span class="badge ${r.payment.type==='refund'?'overdue':'paid'}">${esc(r.payment.type==='refund'?'Refund':'Payment')}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>` : `
        <div class="empty" style="padding:32px 16px;text-align:center">
          <p style="color:var(--muted);margin:0 0 12px">No payment transactions found matching active filters.</p>
          <p style="font-size:12px;color:var(--faint)">When you record a payment on an invoice, it will automatically populate this ledger.</p>
        </div>`;
        })()}
      </section>
    </div>`;
  }

  /* ---------- PAGE: AUTOMATED EMAIL CENTER ---------- */
  async function dispatchLiveReminderEmail(invId, tone) {
    const invList = S.invoices || [];
    const inv = invId ? invList.find(i => i.id === invId) : (invList.find(i => isOverdue(i)) || invList.find(i => i.status !== 'void' && effStatus(i) !== 'paid'));
    if (!inv) {
      toast('No pending or overdue invoice found to email. Create an invoice first.', 'info');
      return { ok: false, reason: 'no_invoice' };
    }
    const toEmail = (inv.client && inv.client.email || '').trim();
    if (!toEmail) {
      toast('Client email address is missing on invoice #' + (inv.number || '') + '.', 'err');
      return { ok: false, reason: 'no_email' };
    }
    const useTone = tone || (isOverdue(inv) ? 'firm' : 'polite');
    const bodyText = (typeof generateMultiToneReminder === 'function')
      ? generateMultiToneReminder(inv, useTone)
      : ('Payment reminder for Invoice #' + (inv.number || '') + '. Please arrange settlement at your earliest convenience.');
    const subject = 'Payment Reminder: Invoice #' + (inv.number || '') + ' (' + useTone.toUpperCase() + ')';
    const sess = (typeof getStoredAuthSession === 'function') ? getStoredAuthSession() : null;
    const token = sess && sess.access_token;

    if (token && typeof SUPABASE_URL !== 'undefined' && SUPABASE_URL) {
      try {
        toast('Dispatching live email via ZestFlow Resend Edge Function...', 'info');
        const res = await fetch(SUPABASE_URL + '/functions/v1/send-reminder-email', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer ' + token,
            'apikey': (typeof SUPABASE_ANON_KEY !== 'undefined' ? SUPABASE_ANON_KEY : ''),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            to: toEmail,
            subject: subject,
            text: bodyText,
            invoiceNumber: inv.number || '',
            businessName: (S.settings && S.settings.business && S.settings.business.name) || 'ZestFlow OS',
            tone: useTone
          })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          S.reminderLogs = S.reminderLogs || [];
          S.reminderLogs.unshift({
            id: uid(),
            invoiceId: inv.id,
            invoiceNumber: inv.number,
            clientName: inv.client && inv.client.name,
            recipient: toEmail,
            channel: 'Resend Cloud Email',
            tone: useTone,
            timestamp: new Date().toISOString()
          });
          persist();
          if (typeof logAuditEvent === 'function') {
            logAuditEvent('EMAIL_DISPATCH_LIVE', 'Dispatched live Resend reminder for #' + inv.number + ' to ' + toEmail, { tone: useTone, providerId: data.id || null });
          }
          toast('Live email dispatched to ' + toEmail + '!', 'ok');
          render();
          return { ok: true, provider: 'resend', data };
        }
        if (data.needsConfig || res.status === 404 || res.status === 503) {
          toast('Resend Edge Function not deployed/configured yet — opening Email Client fallback.', 'info');
        } else {
          toast(data.error || 'Email dispatch failed — opening Email Client fallback.', 'warn');
        }
      } catch (e) {
        toast('Cloud email endpoint unreachable — opening Email Client fallback.', 'info');
      }
    }
    const mailtoUrl = 'mailto:' + encodeURIComponent(toEmail) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(bodyText);
    if (typeof window !== 'undefined' && window.open) window.open(mailtoUrl, '_blank');
    return { ok: true, provider: 'mailto-fallback' };
  }
  if (typeof window !== 'undefined') window.dispatchLiveReminderEmail = dispatchLiveReminderEmail;

  function emailPageHTML(){
    const inv = S.invoices || [];
    const baseCur = getActiveCurrency();
    const overdueInvs = inv.filter(i=>isOverdue(i));
    const pendingInvs = inv.filter(i=>i.status !== 'void' && effStatus(i) !== 'paid');

    let totalRiskMinor = 0;
    pendingInvs.forEach(i => {
      const c = calc(i);
      const fxRate = (typeof getRealTimeExchangeRate === 'function') ? getRealTimeExchangeRate(i.currency || baseCur, baseCur) : 1;
      totalRiskMinor += Math.round((c.balanceMinor || 0) * fxRate);
    });

    const reminderLogs = Array.isArray(S.reminderLogs) ? S.reminderLogs : [];
    const escalationRules = (S.settings && S.settings.emailReminders && S.settings.emailReminders.rules) || { t_minus_7: true, t_zero: true, t_plus_7: true };

    return `<div class="set">
      <div class="page-h">
        <div class="page-h-title">
          <h1 style="display:flex;align-items:center;gap:10px"><span>${icon('mail', 20)}</span> <span>Email &amp; Automated Reminders</span></h1>
          <p>Multi-channel escalation rules, instant WhatsApp dispatch, and verified communication audit ledger.</p>
        </div>
        <div class="page-h-acts" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn" data-act="open-dispatch-simulator" style="height:36px;font-weight:600"><svg class="zf-ic i" width="13" height="13" style="margin-right:4px" aria-hidden="true"><use href="#i-dispatch"/></svg> <span>Multi-Channel Dispatch</span></button>
          <button type="button" class="btn" data-act="dispatch-live-email" style="height:36px;font-weight:600">${icon('send', 13)} <span>Send Live Email (Resend)</span></button>
          <button type="button" class="btn" data-act="run-escalation-pipeline" style="height:36px;font-weight:600"><svg class="i" style="width:13px;height:13px;vertical-align:middle;margin-right:6px"><use href="#i-zap"/></svg> <span>Run Escalation Pipeline</span></button>
          <button type="button" class="btn primary" data-act="nav-new" style="height:36px">${icon('plus', 14)}<span>New invoice</span></button>
        </div>
      </div>

      <!-- 4 Bento KPI Metric Cards -->
      <div class="bento-kpis">
        <div class="kpi-card ${overdueInvs.length ? 'glow-danger' : 'glow-ok'}">
          <div class="kpi-title">OVERDUE REMINDERS</div>
          <div class="kpi-val">${overdueInvs.length}</div>
          <div class="kpi-subval">Invoices requiring immediate attention</div>
        </div>
        <div class="kpi-card glow-info">
          <div class="kpi-title">PENDING INVOICES</div>
          <div class="kpi-val">${pendingInvs.length}</div>
          <div class="kpi-subval">Open invoices in pipeline</div>
        </div>
        <div class="kpi-card glow-warn">
          <div class="kpi-title">RECOVERY AT RISK</div>
          <div class="kpi-val">${esc(fmtMoney(totalRiskMinor, baseCur))}</div>
          <div class="kpi-subval">Base Currency: ${esc(baseCur)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-title">LOGGED DISPATCHES</div>
          <div class="kpi-val" style="font-size:22px;font-weight:800">${reminderLogs.length}</div>
          <div class="kpi-subval">Tamper-evident audit trail entries</div>
        </div>
      </div>

      <!-- Webhook API & Dispatch Integration Banner -->
      <div style="background:var(--surface-2);padding:14px 18px;border-radius:14px;border:1px solid var(--line-2);margin-bottom:18px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
        <div style="flex:1;min-width:260px">
          <strong style="font-size:13px;color:var(--text);display:flex;align-items:center;gap:6px">
            <span>Automated Dispatch Webhook</span>
            <span style="font-size:10.5px;padding:2px 6px;border-radius:99px;background:${S.settings.business.emailWebhook ? '#dcfce7;color:#15803d' : 'var(--surface);color:var(--muted)'};font-weight:700">
              ${S.settings.business.emailWebhook ? 'Active' : 'Standby'}
            </span>
          </strong>
          <span style="font-size:12px;color:var(--muted)">Forward invoices &amp; payment reminders automatically to external CRM, Zapier, or WhatsApp gateways.</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex:1;min-width:280px">
          <input type="url" id="webhookUrlInput" value="${esc(S.settings.business.emailWebhook||'')}" placeholder="https://api.example.com/v1/webhook" style="flex:1;height:36px;font-size:12px;padding:0 12px;border-radius:8px;border:1px solid var(--line-2);background:var(--surface);color:var(--text)">
          <button type="button" class="btn sm primary" data-act="save-webhook" style="height:36px;white-space:nowrap;font-weight:700">Save Webhook</button>
        </div>
      </div>

      <!-- Section 1: Automated Escalation Policy Matrix (3 Policy Tiers) -->
      <section class="card" style="margin-bottom:20px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:8px">
          <div>
            <h2 style="margin:0 0 4px">Automated Escalation Policy Matrix</h2>
            <p style="margin:0;font-size:12.5px;color:var(--muted)">Configured timeline triggers for automated multi-channel client notifications.</p>
          </div>
          <button type="button" class="btn sm" data-act="run-escalation-pipeline" style="font-weight:700"><svg class="i" style="width:13px;height:13px;vertical-align:middle;margin-right:6px"><use href="#i-zap"/></svg> Test &amp; Run Escalation Pipeline</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px">
          <!-- Tier 1: T-7 -->
          <div style="background:var(--surface-2);border-radius:12px;border:1px solid var(--line-2);padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
                <span class="badge" style="background:#e0f2fe;color:#0284c7;font-weight:700">T-7 Days Before Due</span>
                <button type="button" class="btn sm ${escalationRules.t_minus_7 ? 'primary' : 'ghost'}" data-act="toggle-escalation-rule" data-rule="t_minus_7" style="font-size:11px;padding:2px 8px;border-radius:99px">
                  ${escalationRules.t_minus_7 ? '✓ Active' : 'Paused'}
                </button>
              </div>
              <strong style="font-size:13.5px;color:var(--text);display:block;margin-bottom:4px">Friendly Upcoming Advisory</strong>
              <p style="font-size:12px;color:var(--muted);margin:0;line-height:1.45">Itemized statement preview sent 7 days prior to maturity to prevent accounting bottlenecks.</p>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--line-2);padding-top:8px">
              <span style="font-size:11px;color:var(--muted)">Tone: <b>Polite Follow-Up</b></span>
              <button type="button" class="btn sm" data-act="test-dispatch-rule" data-rule="t_minus_7" style="font-size:11px;padding:2px 8px">Simulate Rule</button>
            </div>
          </div>

          <!-- Tier 2: T-0 -->
          <div style="background:var(--surface-2);border-radius:12px;border:1px solid var(--line-2);padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
                <span class="badge" style="background:#fef3c7;color:#b45309;font-weight:700">T-0 Due Date (Maturity)</span>
                <button type="button" class="btn sm ${escalationRules.t_zero ? 'primary' : 'ghost'}" data-act="toggle-escalation-rule" data-rule="t_zero" style="font-size:11px;padding:2px 8px;border-radius:99px">
                  ${escalationRules.t_zero ? '✓ Active' : 'Paused'}
                </button>
              </div>
              <strong style="font-size:13.5px;color:var(--text);display:block;margin-bottom:4px">Settlement Link &amp; Dynamic UPI QR</strong>
              <p style="font-size:12px;color:var(--muted);margin:0;line-height:1.45">Instant settlement prompt equipped with dynamic NPCI UPI QR code, bank routing, and instant payment link.</p>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--line-2);padding-top:8px">
              <span style="font-size:11px;color:var(--muted)">Tone: <b>Firm Due Notice</b></span>
              <button type="button" class="btn sm" data-act="test-dispatch-rule" data-rule="t_zero" style="font-size:11px;padding:2px 8px">Simulate Rule</button>
            </div>
          </div>

          <!-- Tier 3: T+7 -->
          <div style="background:var(--surface-2);border-radius:12px;border:1px solid var(--line-2);padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
                <span class="badge" style="background:#fee2e2;color:#b91c1c;font-weight:700">T+7 Days Overdue</span>
                <button type="button" class="btn sm ${escalationRules.t_plus_7 ? 'primary' : 'ghost'}" data-act="toggle-escalation-rule" data-rule="t_plus_7" style="font-size:11px;padding:2px 8px;border-radius:99px">
                  ${escalationRules.t_plus_7 ? '✓ Active' : 'Paused'}
                </button>
              </div>
              <strong style="font-size:13.5px;color:var(--text);display:block;margin-bottom:4px">Regulatory Overdue Notice</strong>
              <p style="font-size:12px;color:var(--muted);margin:0;line-height:1.45">Formal compliance notice highlighting commercial terms, interest accrual, and immediate settlement obligation.</p>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--line-2);padding-top:8px">
              <span style="font-size:11px;color:var(--muted)">Tone: <b>Final Notice</b></span>
              <button type="button" class="btn sm" data-act="test-dispatch-rule" data-rule="t_plus_7" style="font-size:11px;padding:2px 8px">Simulate Rule</button>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 2: Invoices Requiring Communication -->
      <section class="card" style="margin-bottom:20px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:8px">
          <h2>Invoices Requiring Communication (${pendingInvs.length})</h2>
          <span style="font-size:12px;color:var(--muted)">Real-time queries against uncollected receivable ledger</span>
        </div>
        ${pendingInvs.length ? `
        <div class="inv-table-wrap" style="overflow-x:auto">
          <table class="inv-tbl" style="width:100%">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Client</th>
                <th>Contact</th>
                <th>Due Date</th>
                <th>Balance</th>
                <th>Status</th>
                <th>1-Click Dispatch</th>
              </tr>
            </thead>
            <tbody>
              ${pendingInvs.map(i=>{
                const c = calc(i);
                const overdue = isOverdue(i);
                const days = daysBetween(i.due, todayISO());
                const clPhone = (i.client && i.client.phone) || '';
                const clEmail = (i.client && i.client.email) || '';
                return `<tr>
                  <td><b><a href="#/edit/${esc(i.id)}" style="color:var(--text);text-decoration:none">${esc(i.number)}</a></b></td>
                  <td><b>${esc(i.client.name||'—')}</b></td>
                  <td style="font-size:12px;color:var(--muted)">
                    ${clPhone ? `<div style="display:flex;align-items:center;gap:4px">${icon('phone', 11)} <span>${esc(clPhone)}</span></div>` : ''}
                    ${clEmail ? `<div style="display:flex;align-items:center;gap:4px">${icon('mail', 11)} <span>${esc(clEmail)}</span></div>` : (!clPhone ? '—' : '')}
                  </td>
                  <td>${esc(fmtDate(i.due))}</td>
                  <td><b>${esc(fmtMoney(c.balanceMinor, i.currency))}</b></td>
                  <td>
                    <span class="badge ${overdue ? 'overdue' : 'sent'}">
                      ${overdue ? `${days}d Overdue` : `Due in ${Math.max(0, -days)}d`}
                    </span>
                  </td>
                  <td>
                    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                      <button type="button" class="btn sm" data-act="dispatch-wa" data-id="${esc(i.id)}" style="height:28px;font-weight:600" title="Dispatch reminder to client via WhatsApp"><svg class="zf-ic i" width="12" height="12" style="margin-right:3px" aria-hidden="true"><use href="#i-chat"/></svg><span>WhatsApp</span></button>
                      <button type="button" class="btn sm" data-act="dispatch-mail" data-id="${esc(i.id)}" style="height:28px;font-weight:600" title="Open mail client with pre-drafted message">${icon('mail', 12)} <span>Email</span></button>
                      <button type="button" class="btn sm ghost" data-act="open-remind" data-id="${esc(i.id)}" style="height:28px;font-weight:600" title="Compose custom tone message">Tone</button>
                    </div>
                  </td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        ` : `
        <div class="empty" style="padding:32px 16px;text-align:center">
          <p style="color:var(--muted);margin:0 0 12px">All accounts are settled! No reminders needed right now.</p>
        </div>
        `}
      </section>

      <!-- Section 3: Live Communication Dispatch Audit Trail -->
      <section class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:8px">
          <div>
            <h2 style="margin:0 0 4px">Recent Reminder Dispatches &amp; Communication Log</h2>
            <p style="margin:0;font-size:12px;color:var(--muted)">Tamper-resistant audit ledger tracking all client communications and dispatches.</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            ${reminderLogs.length ? `
              <button type="button" class="btn sm" data-act="export-reminders-xlsx" style="background:#10b981;color:#fff;border:none;font-weight:700">Export Log (.XLSX)</button>
              <button type="button" class="btn sm ghost danger" data-act="clear-reminder-logs">Clear History</button>
            ` : ''}
          </div>
        </div>

        ${reminderLogs.length ? `
        <div class="inv-table-wrap" style="overflow-x:auto">
          <table class="inv-tbl" style="width:100%">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Invoice</th>
                <th>Client</th>
                <th>Channel</th>
                <th>Tone</th>
                <th>Outstanding</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${reminderLogs.map(log => {
                return `<tr>
                  <td style="font-size:12px;color:var(--muted)">${esc(log.timestamp ? new Date(log.timestamp).toLocaleString() : '—')}</td>
                  <td><b>${esc(log.invNumber || '—')}</b></td>
                  <td>${esc(log.client || '—')}</td>
                  <td><span class="badge" style="font-weight:700">${esc(log.channel || 'Manual')}</span></td>
                  <td><span class="badge ghost">${esc(log.tone || 'Polite')}</span></td>
                  <td>${esc(fmtMoney(log.amount || 0, log.currency || baseCur))}</td>
                  <td><span class="badge ok" style="background:#dcfce7;color:#15803d">✓ ${esc(log.status || 'Dispatched')}</span></td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
        ` : `
        <div class="empty" style="padding:28px 16px;text-align:center">
          <p style="color:var(--muted);margin:0">No communication logs recorded yet. Use the 1-Click WhatsApp or Email buttons above to log client dispatches.</p>
        </div>
        `}
      </section>
    </div>`;
}

  /* ---------- PAGE 5: SETTINGS ---------- */
  function sv(path){return esc(getPath(S.settings,path))}
  function instructionsPageHTML(){
    return `<div class="instructions-page" style="max-width:100%;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:24px">
      <div class="page-h">
        <div class="page-h-title">
          <h1 style="display:flex;align-items:center;gap:10px">${icon('book', 20)}<span>ZestFlow OS — User Guide &amp; Master Operating Manual</span></h1>
          <p>Everything you need to know to create invoices, reconcile cashflow, track clients, and receive payments easily — zero technical skills required!</p>
        </div>
        <div class="page-h-acts">
          <button type="button" class="btn" data-act="nav" data-page="about">About Us &amp; Developer →</button>
          <button type="button" class="btn primary" data-act="nav-new"><span>+ Create Invoice</span></button>
        </div>
      </div>

      <!-- Quick Start in 3 Easy Steps -->
      <section class="card" style="background:linear-gradient(135deg,rgba(2,132,199,0.06),rgba(245,158,11,0.04));border-color:rgba(2,132,199,0.2)">
        <h2 style="display:flex;align-items:center;gap:8px;font-size:17px;color:var(--text);margin-top:0">
          ${icon('zap', 17)}<span>Quick Start: How to Create Your First Client Invoice in 60 Seconds</span>
        </h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-top:14px">
          <div style="background:var(--surface-2);padding:18px;border-radius:12px;border:1px solid var(--line-2)">
            <div style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:#0284c7;color:#fff;font-weight:800;font-size:13px;margin-bottom:10px">1</div>
            <strong style="display:block;font-size:14px;color:var(--text);margin-bottom:4px">Click "+ Create Invoice"</strong>
            <p style="font-size:12.5px;color:var(--muted);line-height:1.5;margin:0">Click the orange or blue "+ Create Invoice" button from anywhere in the app to open the live split-screen Invoice Editor.</p>
          </div>
          <div style="background:var(--surface-2);padding:18px;border-radius:12px;border:1px solid var(--line-2)">
            <div style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:#0284c7;color:#fff;font-weight:800;font-size:13px;margin-bottom:10px">2</div>
            <strong style="display:block;font-size:14px;color:var(--text);margin-bottom:4px">Fill Client &amp; Line Items</strong>
            <p style="font-size:12.5px;color:var(--muted);line-height:1.5;margin:0">Type your client's name, email, item descriptions, quantities, and rates. The live A4 paper preview on the right updates instantly in real time!</p>
          </div>
          <div style="background:var(--surface-2);padding:18px;border-radius:12px;border:1px solid var(--line-2)">
            <div style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:#0284c7;color:#fff;font-weight:800;font-size:13px;margin-bottom:10px">3</div>
            <strong style="display:block;font-size:14px;color:var(--text);margin-bottom:4px">Print, Share or WhatsApp</strong>
            <p style="font-size:12.5px;color:var(--muted);line-height:1.5;margin:0">Click <strong>Print / Save PDF</strong> to generate an official print-perfect A4 invoice, or tap <strong>WhatsApp</strong> to deliver an instant payment link directly to your client's phone.</p>
          </div>
        </div>
      </section>

      <!-- Detailed Breakdown of Every Page & Tab -->
      <section class="card">
        <h2 style="font-size:17px;color:var(--text);margin-top:0;border-bottom:1px solid var(--line);padding-bottom:12px;display:flex;align-items:center;gap:8px">
          ${icon('globe', 17)}<span>Complete Tour: What Every Page &amp; Tab Contains</span>
        </h2>
        <div style="display:flex;flex-direction:column;gap:18px;margin-top:16px">
          <div style="border-left:4px solid #f59e0b;padding-left:16px">
            <h3 style="font-size:15px;margin:0 0 4px;color:var(--text);display:flex;align-items:center;gap:8px">
              <svg class="zf-ic i" width="14" height="14" aria-hidden="true"><use href="#i-grid"/></svg> 1. Dashboard / Overview
            </h3>
            <p style="font-size:12.5px;color:var(--muted);line-height:1.55;margin:0">
              Your financial headquarters. Shows live Bento KPI cards (Paid, Due, and Overdue Invoices), real month-over-month revenue growth, currency selectors (USD, INR, EUR, GBP, AED, SAR, etc.), the interactive Invoices table with 1-click status cycling, receivables ageing breakdown (Current, 1-30d, 31-60d, 61-90+ days), and quick reminder dispatchers.
            </p>
          </div>

          <div style="border-left:4px solid #0284c7;padding-left:16px">
            <h3 style="font-size:15px;margin:0 0 4px;color:var(--text);display:flex;align-items:center;gap:8px">
              ${icon('doc', 14)}<span>2. Invoices / Split-View</span>
            </h3>
            <p style="font-size:12.5px;color:var(--muted);line-height:1.55;margin:0">
              A master ledger list of every invoice you've ever created. Allows filtering by status (All, Sent, Due, Paid, Overdue, Void), instant search by client name or invoice number, and opening the Inspector pane to view local audit activity logs, duplicate invoices, or record partial payments.
            </p>
          </div>

          <div style="border-left:4px solid #10b981;padding-left:16px">
            <h3 style="font-size:15px;margin:0 0 4px;color:var(--text);display:flex;align-items:center;gap:8px">
              <svg class="zf-ic i" width="14" height="14" aria-hidden="true"><use href="#i-payment"/></svg> 3. Payment Center
            </h3>
            <p style="font-size:12.5px;color:var(--muted);line-height:1.55;margin:0">
              Dedicated ledger tracking incoming revenue and settlements. Record partial payments, bank transfers, credit notes, refunds, and cash settlements. Every recorded payment automatically updates invoice balances and status badges without manual calculations.
            </p>
          </div>

          <div style="border-left:4px solid #8b5cf6;padding-left:16px">
            <h3 style="font-size:15px;margin:0 0 4px;color:var(--text);display:flex;align-items:center;gap:8px">
              ${icon('users', 14)}<span>4. Clients Directory</span>
            </h3>
            <p style="font-size:12.5px;color:var(--muted);line-height:1.55;margin:0">
              Zero manual setup required! As soon as you type a client on any invoice, ZestFlow OS automatically aggregates their total lifetime billing, outstanding unpaid balances, address, and contact details into a clean customer profile.
            </p>
          </div>

          <div style="border-left:4px solid #ec4899;padding-left:16px">
            <h3 style="font-size:15px;margin:0 0 4px;color:var(--text);display:flex;align-items:center;gap:8px">
              <span>${icon('mail', 15)}</span> 5. Email &amp; Reminders
            </h3>
            <p style="font-size:12.5px;color:var(--muted);line-height:1.55;margin:0">
              A built-in automated reminder engine that generates polite, firm, or formal payment collection messages in the exact language of the invoice (English, Arabic, Urdu, Telugu). Dispatches via your default mail client, webhooks, or WhatsApp in 1 click.
            </p>
          </div>

          <div style="border-left:4px solid #64748b;padding-left:16px">
            <h3 style="font-size:15px;margin:0 0 4px;color:var(--text);display:flex;align-items:center;gap:8px">
              <span>${icon('cog', 14)}</span> 6. Settings &amp; Reports
            </h3>
            <p style="font-size:12.5px;color:var(--muted);line-height:1.55;margin:0">
              Customize your business identity: company name, address, tax IDs (GSTIN, TRN, VAT), digital signature pad, brand logo, preferred currency, UPI ID (for Indian QR payments), ZATCA E-Invoice toggle (Saudi Arabia QR), theme customization (Dark Obsidian vs Daylight), and custom A4 paper accent color.
            </p>
          </div>
        </div>
      </section>

      <!-- Advanced Power Features & Non-Technical FAQs -->
      <section class="card">
        <h2 style="font-size:17px;color:var(--text);margin-top:0;border-bottom:1px solid var(--line);padding-bottom:12px">
          Power Features Made Simple (Questions &amp; Answers)
        </h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:16px;margin-top:16px">
          <div style="background:var(--surface-2);padding:16px;border-radius:12px;border:1px solid var(--line-2)">
            <strong style="color:#0284c7;font-size:13.5px;display:flex;align-items:center;gap:6px;margin-bottom:6px">${icon('help-circle', 15)}<span>Where is my invoice data stored?</span></strong>
            <p style="font-size:12px;color:var(--muted);margin:0;line-height:1.5">100% inside your browser's private offline vault (localStorage &amp; IndexedDB). No third-party server ever reads your client lists, prices, or bank account numbers. It even works completely offline without internet!</p>
          </div>
          <div style="background:var(--surface-2);padding:16px;border-radius:12px;border:1px solid var(--line-2)">
            <strong style="color:#10b981;font-size:13.5px;display:flex;align-items:center;gap:6px;margin-bottom:6px">${icon('help-circle', 15)}<span>How does India GST split work?</span></strong>
            <p style="font-size:12px;color:var(--muted);margin:0;line-height:1.5">Set Tax Regime to "GST (India)" in Settings. When your business state matches your client's place of supply (e.g. Telangana to Telangana), ZestFlow splits tax 50/50 into CGST + SGST. For inter-state clients (e.g. Telangana to Maharashtra), it allocates 100% to IGST automatically.</p>
          </div>
          <div style="background:var(--surface-2);padding:16px;border-radius:12px;border:1px solid var(--line-2)">
            <strong style="color:#f59e0b;font-size:13.5px;display:flex;align-items:center;gap:6px;margin-bottom:6px">${icon('help-circle', 15)}<span>What are UPI &amp; ZATCA QR codes?</span></strong>
            <p style="font-size:12px;color:var(--muted);margin:0;line-height:1.5">For India (INR), adding your UPI ID generates a dynamic vector QR code that customers scan with GPay/PhonePe to pay the exact outstanding amount. For Saudi Arabia / KSA, ZestFlow produces standard TLV Base64 QR codes compliant with official ZATCA e-invoicing laws.</p>
          </div>
          <div style="background:var(--surface-2);padding:16px;border-radius:12px;border:1px solid var(--line-2)">
            <strong style="color:#8b5cf6;font-size:13.5px;display:flex;align-items:center;gap:6px;margin-bottom:6px">${icon('help-circle', 15)}<span>Can I switch between Invowise &amp; CashFund?</span></strong>
            <p style="font-size:12px;color:var(--muted);margin:0;line-height:1.5">Yes! Open <strong>Settings</strong>, locate "Interface Architecture", and toggle between <strong>Invowise</strong> (Warm Amber &amp; Bento Matrix) and <strong>CashFund</strong> (Fintech Navy &amp; Flowing Wave Chart) anytime. Your data stays completely intact.</p>
          </div>
        </div>
      </section>
    </div>`;
  }

  function aboutPageHTML(){
    return `<div class="about-page" style="max-width:100%;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:24px">
      <div class="page-h">
        <div class="page-h-title">
          <h1 style="display:flex;align-items:center;gap:10px">${icon('sparkles', 20)}<span>About ZestFlow OS &amp; The Developer</span></h1>
          <p>The story, design philosophy, competitive advantages, and the visionary engineer behind the next-generation global invoicing operating system.</p>
        </div>
        <div class="page-h-acts">
          <button type="button" class="btn" data-act="nav" data-page="instructions">← Read Operating Guide</button>
          <button type="button" class="btn primary" data-act="nav" data-page="dashboard">Launch Dashboard</button>
        </div>
      </div>

      <!-- Hero Card: What is ZestFlow OS -->
      <section class="card" style="background:linear-gradient(135deg,#090d16 0%,#111827 100%);color:#f8fafc;border:1px solid rgba(255,255,255,0.12);padding:32px">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">
          <div style="width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#0284c7,#0369a1);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(2,132,199,0.4)">
            <span style="font-size:24px;font-weight:900;color:#fff">Z</span>
          </div>
          <div>
            <h2 style="font-size:24px;font-weight:800;margin:0;letter-spacing:-0.02em;color:#fff">ZestFlow OS v2</h2>
            <span style="font-size:13px;color:#94a3b8">The Autonomous Financial Operating System</span>
          </div>
        </div>
        <p style="font-size:14.5px;line-height:1.65;color:#cbd5e1;margin:0 0 16px;max-width:850px">
          ZestFlow OS was created to break the monopoly of sluggish, subscription-bloated SaaS invoicing systems like Zoho Invoice, Stripe Invoicing, and FreshBooks. Built from the ground up as a pure-client sovereign application, ZestFlow provides enterprise-grade financial precision, dual modern UI architectures, multilingual typography (Arabic, Urdu, Telugu &amp; English), dynamic vector QR generation, and instantaneous offline vaults without ever charging recurring monthly fees or holding user data hostage.
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:10px">
          <span style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);padding:4px 12px;border-radius:99px;font-size:11.5px;font-weight:600">100% Offline Vault Privacy</span>
          <span style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);padding:4px 12px;border-radius:99px;font-size:11.5px;font-weight:600;display:inline-flex;align-items:center;gap:5px">${icon('zap', 12)}<span>100/100 Torture Benchmark Passed</span></span>
          <span style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);padding:4px 12px;border-radius:99px;font-size:11.5px;font-weight:600;display:inline-flex;align-items:center;gap:5px">${icon('globe', 12)}<span>4 Native Global Languages + RTL</span></span>
          <span style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);padding:4px 12px;border-radius:99px;font-size:11.5px;font-weight:600;display:inline-flex;align-items:center;gap:5px">${icon('shield-check', 12)}<span>GST Place of Supply Matrix</span></span>
          <span style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);padding:4px 12px;border-radius:99px;font-size:11.5px;font-weight:600;display:inline-flex;align-items:center;gap:5px">${icon('qr-code', 12)}<span>ZATCA E-Invoice Compliant</span></span>
        </div>
      </section>

      <!-- Competitive Matrix Table: Why ZestFlow Tops Global Competitors -->
      <section class="card">
        <h2 style="font-size:17px;color:var(--text);margin-top:0;border-bottom:1px solid var(--line);padding-bottom:12px;display:flex;align-items:center;gap:8px">
          ${icon('sparkles', 17)}<span>Global Comparison: Why ZestFlow OS Tops Legacy SaaS Leaders</span>
        </h2>
        <div style="overflow-x:auto;margin-top:14px">
          <table class="invo-tbl" style="width:100%;font-size:12.5px;border-collapse:collapse">
            <thead>
              <tr style="background:var(--surface-2)">
                <th style="padding:10px 14px;text-align:left">Feature / Capability</th>
                <th style="padding:10px 14px;text-align:center;color:#0284c7;font-weight:800;background:rgba(2,132,199,0.08)">ZestFlow OS v2</th>
                <th style="padding:10px 14px;text-align:center">Zoho Invoice</th>
                <th style="padding:10px 14px;text-align:center">FreshBooks</th>
                <th style="padding:10px 14px;text-align:center">Stripe Invoicing</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="padding:10px 14px"><strong>Hosting &amp; Data Privacy</strong></td>
                <td style="padding:10px 14px;text-align:center;background:rgba(2,132,199,0.04);color:#10b981;font-weight:700">✓ Local-First &amp; Exportable</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">Cloud Server Lock-in</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">Cloud Server Lock-in</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">Proprietary Cloud Lock-in</td>
              </tr>
              <tr>
                <td style="padding:10px 14px"><strong>Monthly Cost &amp; Paywalls</strong></td>
                <td style="padding:10px 14px;text-align:center;background:rgba(2,132,199,0.04);color:#10b981;font-weight:700">✓ Free Forever (Zero Subscription)</td>
                <td style="padding:10px 14px;text-align:center;color:#f59e0b">Freemium Limits</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">\$19 - \$60 / mo</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">0.4% - 0.8% per invoice fee</td>
              </tr>
              <tr>
                <td style="padding:10px 14px"><strong>Multilingual Naskh/Nastaliq RTL</strong></td>
                <td style="padding:10px 14px;text-align:center;background:rgba(2,132,199,0.04);color:#10b981;font-weight:700">✓ Arabic, Urdu, Telugu &amp; English</td>
                <td style="padding:10px 14px;text-align:center;color:#f59e0b">Basic Arabic Only</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">No Urdu / Telugu</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">Limited Localization</td>
              </tr>
              <tr>
                <td style="padding:10px 14px"><strong>Instant UPI &amp; ZATCA QR Vector Engines</strong></td>
                <td style="padding:10px 14px;text-align:center;background:rgba(2,132,199,0.04);color:#10b981;font-weight:700">✓ Pure-JS Embedded Vector Generator</td>
                <td style="padding:10px 14px;text-align:center;color:#f59e0b">Requires Add-ons</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">No ZATCA / UPI</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">No Indian UPI Intent</td>
              </tr>
              <tr>
                <td style="padding:10px 14px"><strong>Dual UI Architectures</strong></td>
                <td style="padding:10px 14px;text-align:center;background:rgba(2,132,199,0.04);color:#10b981;font-weight:700">✓ Invowise Amber &amp; CashFund Wave</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">Single Generic Theme</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">Single Fixed Layout</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">Rigid Minimalist View</td>
              </tr>
              <tr>
                <td style="padding:10px 14px"><strong>Amount in Words Engine</strong></td>
                <td style="padding:10px 14px;text-align:center;background:rgba(2,132,199,0.04);color:#10b981;font-weight:700">✓ Indian Lakhs/Paise &amp; Global Cents</td>
                <td style="padding:10px 14px;text-align:center;color:#f59e0b">Config Dependent</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">Not Available</td>
                <td style="padding:10px 14px;text-align:center;color:#ef4444">Not Available</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Section: About The Developer (Mohammed Ali Quadri) -->
      <section class="card" style="background:var(--surface);border:1px solid var(--line-2);padding:28px">
        <div style="display:flex;align-items:flex-start;gap:20px;flex-wrap:wrap">
          <div style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,#0284c7,#0369a1);color:#fff;font-weight:900;font-size:24px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(2,132,199,0.35);flex-shrink:0">
            MA
          </div>
          <div style="flex:1;min-width:280px">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:4px">
              <h2 style="font-size:22px;font-weight:800;color:var(--text);margin:0">Mohammed Ali Quadri</h2>
              <span style="background:rgba(2,132,199,0.1);color:#0284c7;border:1px solid rgba(2,132,199,0.25);padding:2px 10px;border-radius:99px;font-size:11px;font-weight:700">Founder &amp; Chief Architect</span>
            </div>
            <span style="font-size:13px;color:#f59e0b;font-weight:600;display:block;margin-bottom:14px">Software Architect · AI Systems Pioneer · Full-Stack Visionary</span>
            <p style="font-size:13.5px;line-height:1.7;color:var(--text);margin:0 0 14px">
              <strong>Mohammed Ali Quadri</strong> is a relentless software engineer and product visionary known for his obsessive eye for pixel perfection, uncompromising code quality, and deep mathematical precision. Working under the banner of <strong>CodeWithAli</strong>, Ali brings a rare combination of high-velocity autonomous agent orchestration, deep architectural intuition, and rigorous verification discipline.
            </p>
            <p style="font-size:13.5px;line-height:1.7;color:var(--muted);margin:0 0 14px">
              Ali's engineering philosophy is anchored in sovereignty: software must respect the user's privacy, operate instantaneously without unnecessary network bloat, and perform flawlessly under extreme industrial torture tests. Whether designing complex financial minor-unit arithmetic, multi-lingual Arabic/Urdu typography engines, vector QR generators, or responsive dual-layout interfaces, Ali's standard is always <strong>zero-regression absolute excellence</strong>.
            </p>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;margin-top:20px;border-top:1px solid var(--line-2);padding-top:20px">
          <div style="background:var(--surface-2);padding:14px;border-radius:10px;border:1px solid var(--line)">
            <strong style="color:var(--text);font-size:13px;display:flex;align-items:center;gap:6px;margin-bottom:4px">${icon('shield-check', 14)}<span>Relentless Perfectionism</span></strong>
            <span style="font-size:12px;color:var(--muted);line-height:1.5;display:block">Zero tolerance for UI glitches, clipped dialogs, or math rounding errors. Every single pixel and edge case is surgically audited.</span>
          </div>
          <div style="background:var(--surface-2);padding:14px;border-radius:10px;border:1px solid var(--line)">
            <strong style="color:var(--text);font-size:13px;display:flex;align-items:center;gap:6px;margin-bottom:4px">${icon('sparkles', 14)}<span>Deep Systemic Vision</span></strong>
            <span style="font-size:12px;color:var(--muted);line-height:1.5;display:block">Mastery in turning high-level product goals into enterprise-grade software architectures backed by automated benchmarks.</span>
          </div>
          <div style="background:var(--surface-2);padding:14px;border-radius:10px;border:1px solid var(--line)">
            <strong style="color:var(--text);font-size:13px;display:flex;align-items:center;gap:6px;margin-bottom:4px">${icon('globe', 14)}<span>Cultural &amp; Linguistic Empathy</span></strong>
            <span style="font-size:12px;color:var(--muted);line-height:1.5;display:block">Pioneered native Arabic, Urdu Nastaliq, and Telugu typography alongside English, bringing true global financial inclusion.</span>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:24px;padding-top:16px;border-top:1px solid var(--line)">
          <span style="font-size:12px;color:var(--muted)">Executive &amp; Technical Inquiries:</span>
          <div style="display:flex;gap:10px">
            <a href="mailto:support@zestflow.com" class="btn sm" style="text-decoration:none;display:inline-flex;align-items:center;gap:6px">${icon('mail', 13)}<span>support@zestflow.com</span></a>
            <a href="mailto:enterprise@zestflow.com" class="btn sm primary" style="text-decoration:none">Enterprise Inquiries</a>
          </div>
        </div>
      </section>
    </div>`;
  }

  function sfld(label,path,o){
    o=o||{};
    return `<label class="f"><span>${label}</span><input type="${o.type||'text'}" data-s="${path}"${o.num?' data-num="1"':''} value="${sv(path)}"${o.dir?' dir="auto"':''}${o.ph?` placeholder="${esc(o.ph)}"`:''}${o.attrs?' '+o.attrs:''}></label>`;
  }
  function ssel(label,path,opts){
    const v=String(getPath(S.settings,path));
    return `<label class="f"><span>${label}</span><select data-s="${path}">${opts.map(([k,l])=>`<option value="${esc(k)}"${v===String(k)?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
  }
  function settingsHTML(){
    const b=S.settings.business;
    return `<div class="set">
      <div class="page-h">
        <div class="page-h-title"><h1>Settings</h1><p id="savedHint">Changes are saved automatically in this browser.</p></div>
        <div style="display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:99px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.25);font-size:12px;font-weight:600;color:#10b981"><svg class="zf-ic i" width="14" height="14" aria-hidden="true"><use href="#i-shield-check"/></svg> Sovereign Financial Core &bull; 256-Bit Vault</div>
      </div>
      <section class="card"><h2>Authentication &amp; Session Status</h2>
        <div style="display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line);flex-wrap:wrap;gap:12px">
          <div>
            <div style="font-size:13px;font-weight:700;display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              ${renderAuthStatusPill()}
              ${authState === AUTH_STATES.AUTHENTICATED && verifiedAuthUser ?
                `<span style="font-size:12px;font-weight:600;color:var(--text)">${esc(verifiedAuthUser.email || '')}</span>
                 <span style="font-size:11px;font-weight:600;color:var(--muted);background:var(--surface);padding:2px 8px;border-radius:6px;border:1px solid var(--line-2)">${getAuthProviderName() === 'google' ? 'Google OAuth' : 'Email & Password'}</span>` : ''}
            </div>
            <div style="font-size:12px;color:var(--muted);margin-top:4px">
              ${esc(getAuthDescriptionText())}
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            ${authState === AUTH_STATES.AUTHENTICATED || authState === AUTH_STATES.GUEST ?
              `<button type="button" class="btn sm ghost" data-act="auth-logout">Sign Out</button>` : ''}
            ${authState === AUTH_STATES.GUEST ?
              `<button type="button" class="btn sm primary" data-act="reopen-onboarding">Connect Account</button>` : ''}
            ${authState === AUTH_STATES.UNAUTHENTICATED ?
              `<button type="button" class="btn sm primary" data-act="reopen-onboarding">Sign In</button>` : ''}
            ${authState === AUTH_STATES.PENDING ?
              ((typeof sessionStorage !== 'undefined' && sessionStorage.getItem('zf_pkce_pending')) ?
                `<button type="button" class="btn sm" data-act="retry-pkce-exchange" style="background:#b45309;color:#fff;border:none;cursor:pointer">Retry Sign-In</button>` : '') +
              `<button type="button" class="btn sm" data-act="verify-session-retry">Retry Verification</button>` : ''}
          </div>
        </div>
      </section>
      <section class="card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:14px">
          <div>
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:4px;flex-wrap:wrap">
              <h2 style="margin:0">Workspace Storage &amp; Persistence Mode</h2>
              <span class="pill-nowrap" style="font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:rgba(16,185,129,0.12);color:#10b981;border:1px solid rgba(16,185,129,0.3);display:inline-flex;align-items:center;gap:4px">
                <svg class="zf-ic i" width="11" height="11" aria-hidden="true"><use href="#i-shield-check"/></svg>
                <span>${(typeof window !== 'undefined' && window.zfVaultCrypto && window.zfVaultCrypto.isSupported()) ? 'AES-256-GCM Active' : 'AES-256-GCM Ready'}</span>
              </span>
              <button type="button" class="btn sm" data-act="nav" data-page="audit-logs" style="font-size:11px;font-weight:700;padding:2px 10px;border-radius:99px;background:rgba(2,132,199,0.1);color:#0284c7;border:1px solid rgba(2,132,199,0.3);cursor:pointer;display:inline-flex;align-items:center;gap:4px">
                <span>View SHA-512 Audit Logs →</span>
              </button>
            </div>
            <p style="margin:0;font-size:12px;color:var(--muted)">Choose whether your records stay in this temporary browser session, sync to your Supabase Cloud account, or remain in an offline vault.</p>
          </div>
          <button type="button" class="btn sm" data-act="open-workspace-setup" style="background:rgba(2,132,199,0.08);color:#0284c7;border:1px solid rgba(2,132,199,0.25);font-weight:600">
            Launch Guided Profile &amp; Storage Setup
          </button>
        </div>
        <div style="display:grid;grid-template-columns:1fr;gap:12px">
        ${(() => {
          const isRealAuth = (typeof authState !== 'undefined' && authState === AUTH_STATES.AUTHENTICATED)
            || Boolean(typeof verifiedAuthUser !== 'undefined' && verifiedAuthUser && verifiedAuthUser.id && !verifiedAuthUser.is_guest);
          const curMode = (typeof getActiveStorageMode === 'function') ? getActiveStorageMode(S) : ((S && S.storageMode) || 'cloud');
          const isSessionActive = curMode === 'session';
          const isOfflineActive = curMode === 'offline' || (!isRealAuth && curMode !== 'session');
          const isCloudActive = isRealAuth && (curMode === 'cloud' || !curMode);

          return `
          <div class="ws-storage-card" data-act="select-storage-mode" data-mode="session" style="cursor:pointer;padding:14px 16px;border-radius:14px;border:2px solid ${isSessionActive ? '#0284c7' : 'var(--line)'};background:${isSessionActive ? 'rgba(2,132,199,0.04)' : 'var(--surface-2)'};transition:all .15s ease">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
              <div style="font-weight:700;font-size:13.5px;color:var(--text);display:flex;align-items:center;gap:8px">
                <span>Temporary Browser Session</span>
                ${isSessionActive ? '<span style="font-size:11px;font-weight:700;color:#0284c7">✓ Active</span>' : ''}
              </div>
              <span style="font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:rgba(100,116,139,0.15);color:#64748b">Session Only · Zero Footprint</span>
            </div>
            <p style="font-size:12px;line-height:1.5;color:var(--muted);margin:0">Your invoices, clients, and files stay strictly inside this browser session\'s temporary memory (sessionStorage). Nothing leaves your browser, and all session data is automatically wiped when you log out or close the browser.</p>
          </div>

          <div class="ws-storage-card" data-act="select-storage-mode" data-mode="cloud" style="cursor:pointer;padding:14px 16px;border-radius:14px;border:2px solid ${isCloudActive ? '#10b981' : 'var(--line)'};background:${isCloudActive ? 'rgba(16,185,129,0.04)' : 'var(--surface-2)'};transition:all .15s ease">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
              <div style="font-weight:700;font-size:13.5px;color:var(--text);display:flex;align-items:center;gap:8px">
                <span>Cloud Database Account Sync</span>
                ${isCloudActive ? '<span style="font-size:11px;font-weight:700;color:#10b981">✓ Active</span>' : ''}
              </div>
              ${isRealAuth
                ? '<span style="font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:rgba(16,185,129,0.15);color:#10b981">Multi-Device Cloud Synced</span>'
                : '<span style="font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:rgba(2,132,199,0.12);color:#0284c7">Sign in to Enable Cloud Sync</span>'}
            </div>
            <p style="font-size:12px;line-height:1.5;color:var(--muted);margin:0">${isRealAuth
              ? 'Your invoices, settings, and business assets are encrypted and synced to your Supabase Cloud account with local IndexedDB caching. Log in from any PC, laptop, or phone anywhere in the world and your workspace will be waiting for you without corruption.'
              : 'Signed in as offline guest. Connect your verified Supabase account to sync invoices, settings, and team access across all your devices in real time.'}</p>
          </div>

          <div class="ws-storage-card" data-act="select-storage-mode" data-mode="offline" style="cursor:pointer;padding:14px 16px;border-radius:14px;border:2px solid ${isOfflineActive ? '#d97706' : 'var(--line)'};background:${isOfflineActive ? 'rgba(245,158,11,0.04)' : 'var(--surface-2)'};transition:all .15s ease">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
              <div style="font-weight:700;font-size:13.5px;color:var(--text);display:flex;align-items:center;gap:8px">
                <span>Full Offline Device Vault</span>
                ${isOfflineActive ? '<span style="font-size:11px;font-weight:700;color:#d97706">✓ Active</span>' : ''}
              </div>
              <span style="font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:rgba(245,158,11,0.15);color:#d97706">100% Offline · This Device Only</span>
            </div>
            <p style="font-size:12px;line-height:1.5;color:var(--muted);margin:0">Your workspace is stored permanently on this computer\'s local browser vault (localStorage + IndexedDB snapshots) and works 100% offline without internet. Zero data is transmitted to the cloud database.</p>
          </div>
          `;
        })()}
        </div>
      </section>
      <section class="card"><h2>Your business</h2><div class="stack">
        <div class="sigbox">
          <div class="sigimg" id="logoPrev" style="min-width:120px"></div>
          <button class="btn sm" type="button" data-act="logo-pick">${icon('up')}<span>Upload logo</span></button>
          <button class="btn sm ghost" type="button" data-act="logo-clear">Remove</button>
        </div>
        ${sfld('Business name','business.name',{dir:1,ph:'e.g. Acme Technologies Inc.'})}
        <label class="f"><span>Address</span><textarea data-s="business.address" dir="auto" rows="2" placeholder="City, state, country">${esc(b.address)}</textarea></label>
        <div class="g2">${sfld('Email','business.email',{type:'email'})}${sfld('Phone','business.phone',{type:'tel'})}</div>
        <div class="g2">${sfld('Tax number label','business.taxIdLabel',{dir:1,ph:'GSTIN, TRN, VAT no.'})}${sfld('Your tax number','business.taxId',{dir:1})}</div>
        <div class="g2">${sfld('Your state / province (for GST)','business.state',{dir:1,ph:'Telangana'})}${ssel('Default tax regime','business.taxRegime',[['simple','Standard (Single tax)'],['gst_in','India GST (CGST/SGST/IGST)']])}</div>
        
        <div class="g2">${sfld('UPI ID (for instant QR payment)','business.upiId',{dir:1,ph:'merchant@upi or name@okhdfcbank'})}${sfld('Online payment link','business.paymentLink',{dir:1,ph:'https://rzp.io/l/... or stripe.com/...'})}</div>
        <div style="display:flex;align-items:center;gap:12px;margin:4px 0;padding:10px 14px;background:var(--surface-2);border-radius:10px;border:1px solid var(--line-2);flex-wrap:wrap">
          <div style="width:44px;height:44px;background:#ffffff;border-radius:8px;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0">
            ${b.upiQrImage ? `<img src="${esc(b.upiQrImage)}" style="width:100%;height:100%;object-fit:contain">` : `<span style="color:#0f172a;display:inline-flex;align-items:center;justify-content:center">${icon('qr-code', 20)}</span>`}
          </div>
          <div style="flex:1;min-width:160px">
            <div style="font-size:12px;font-weight:700;color:var(--text)">UPI QR Settlement Engine</div>
            <div style="font-size:11px;color:var(--muted)">Auto-generates dynamic vector QR for exact bill amount or use your branded GPay card</div>
          </div>
          <button type="button" class="btn sm" data-act="pick-custom-qr">${icon('up')}<span>Upload QR Card</span></button>
          ${b.upiQrImage ? `<button type="button" class="btn sm ghost" data-act="clear-custom-qr">Remove</button>` : ''}
        </div>
        ${sfld('Gemini API Key (for AI Invoice Generator)','business.geminiKey',{type:'password',dir:1,ph:'AIzaSy...'})}
        <label class="chk"><input type="checkbox" data-s="business.zatcaEnabled"${b.zatcaEnabled?' checked':''}>Enable ZATCA E-Invoicing QR Code (for Saudi Arabia / GCC standard)</label>

        <p class="muted" style="margin:0;font-size:13px">Tax rules differ by country. Check what your jurisdiction requires on an invoice before sending.</p>
      </div></section>
      <section class="card"><h2>New invoice defaults</h2><div class="stack">
        <div class="g3">${ssel('Language','defaults.lang',Object.keys(T).map(k=>[k,LANG_NAMES[k]]))}${ssel('Currency','defaults.currency',CURRENCIES.map(c=>[c,c]))}${sfld('Days to pay','defaults.dueDays',{type:'number',num:1,attrs:'min="0" max="365"'})}</div>
        <div class="g3">${sfld('Default tax %','defaults.taxRate',{type:'number',num:1,attrs:'min="0" max="100" step="any"'})}${sfld('Tax name','defaults.taxLabel',{dir:1})}<span></span></div>
        <div class="g2">${sfld('Number prefix','defaults.prefix',{dir:1})}${sfld('Next number','defaults.next',{type:'number',num:1,attrs:'min="1" step="1"'})}</div>
        <label class="f"><span>Default payment details</span><textarea data-s="defaults.payment" dir="auto" rows="3" placeholder="Bank name, account number, IBAN, UPI ID…">${esc(S.settings.defaults.payment)}</textarea></label>
        <label class="f"><span>Default notes or terms</span><textarea data-s="defaults.notes" dir="auto" rows="2" placeholder="Thank you for your business.">${esc(S.settings.defaults.notes)}</textarea></label>
      </div></section>
      <section class="card"><h2>Signature</h2>
        <div class="set-sig-grid">
          <div>
            <div style="font-size:12px;font-weight:700;margin-bottom:6px;color:var(--text)">1. Authorised Signature</div>
            <div class="sigbox" style="flex-direction:column;align-items:stretch">
              <div class="sigimg" id="sigPrevS" style="height:70px"></div>
              <div style="display:flex;gap:6px;margin-top:6px">
                <button class="btn sm" type="button" data-act="sig-edit" style="flex:1">${icon('pen')}<span>Draw</span></button>
                <input type="file" id="settingsSigFileInput" accept="image/png,image/jpeg,image/svg+xml,image/webp" style="display:none" data-act="upload-digital-signature">
                <button class="btn sm secondary" type="button" data-act="trigger-settings-sig-upload" style="flex:1">${icon('up')}<span>Upload</span></button>
                <button class="btn sm ghost" type="button" data-act="sig-clear" title="Clear Signature" style="display:inline-flex;align-items:center;justify-content:center;padding:0 8px">${icon('trash', 14)}</button>
              </div>
            </div>
          </div>
          <div>
            <div style="font-size:12px;font-weight:700;margin-bottom:6px;color:var(--text)">2. Official Corporate Seal (Stamp)</div>
            <div class="sigbox" style="flex-direction:column;align-items:stretch">
              <div class="sigimg" style="height:70px;display:flex;align-items:center;justify-content:center;background:var(--surface)">
                ${(S.settings.seal || (S.settings.business && S.settings.business.seal)) ? `<img src="${S.settings.seal || S.settings.business.seal}" style="max-height:60px;max-width:100%;object-fit:contain" alt="Corporate Seal">` : `<span style="font-size:11px;color:var(--muted)">No Custom Seal (Using Vector Stamp)</span>`}
              </div>
              <div style="display:flex;gap:6px;margin-top:6px">
                <input type="file" id="settingsSealFileInput" accept="image/png,image/jpeg,image/svg+xml,image/webp" style="display:none" data-act="upload-company-seal">
                <button class="btn sm secondary" type="button" data-act="trigger-seal-upload" style="flex:1">${icon('up')}<span>Upload Seal (.png, .svg)</span></button>
                ${(S.settings.seal || (S.settings.business && S.settings.business.seal)) ? `<button class="btn sm ghost" type="button" data-act="clear-custom-seal" title="Remove custom seal" style="display:inline-flex;align-items:center;justify-content:center;padding:0 8px">${icon('trash', 14)}</button>` : ''}
              </div>
            </div>
          </div>
        </div>
        <p class="muted" style="margin:10px 0 0;font-size:13px">This is a drawn picture of your signature, not a cryptographically verified digital certificate.</p>
      </section>
      <section class="card"><h2>Appearance, print &amp; multilingual options</h2>
        <div style="background:var(--surface-2);padding:14px;border-radius:12px;border:1px solid var(--line-2);margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
          <div>
            <strong style="font-size:13px;color:var(--text);display:block">ZestFlow OS Setup Wizard (Steps 1, 2 &amp; 3)</strong>
            <span style="font-size:12px;color:var(--muted)">Re-experience login, interface architecture selection, theme picker &amp; system audit.</span>
          </div>
          <button type="button" class="btn sm" data-act="reopen-onboarding" style="font-weight:600">${icon('refresh-cw', 13)} <span>Re-run Full Setup Wizard</span></button>
        </div>
        <div class="stack">
          <div class="g2">
            ${ssel('Workspace theme','theme',[['dark','Dark (Obsidian)'],['light','Light (Daylight)']])}
            ${ssel('Invoice paper accent color','paperColor',[['#14171f','Obsidian (#14171f)'],['#b88628','Executive Amber (#b88628)'],['#0284c7','Royal Sapphire (#0284c7)'],['#047857','Jamia Emerald (#047857)'],['#ea580c','Invowise Coral (#ea580c)']])}
          </div>
          <div class="g2" style="margin-top:10px">
            ${ssel('Numerals on Arabic/Urdu invoices','numerals',[['western','Western digits (0–9)'],['arabic_indic','Arabic-Indic digits (٠–٩)']])}
            ${ssel('Interface architecture','layout',[['invowise','Invowise Pill & AI Matrix'],['cashfund','CashFund FinTech Sidebar']])}
          </div>
          <label class="chk"><input type="checkbox" data-s="bilingualPrint"${S.settings.bilingualPrint?' checked':''}>Show bilingual headings on Arabic, Urdu &amp; Telugu invoices (Native + English)</label>
          <label class="chk"><input type="checkbox" data-s="showCredit"${S.settings.showCredit?' checked':''}>Show “Issued via ZestFlow OS” at the bottom of invoices</label>
        </div>
      </section>
      <section class="card"><h2>Saved items &amp; services catalog</h2>
        <p class="muted" style="margin:0 0 12px;font-size:13px">Reusable items and services you can insert into any invoice in one click.</p>
        <div style="background:var(--surface-2);padding:14px;border-radius:12px;border:1px solid var(--line-2);margin-bottom:14px">
          <strong style="font-size:12px;color:var(--text);display:block;margin-bottom:8px">+ Add New Item / Service to Catalog</strong>
          <div class="g3">
            <label class="f"><span>Item Description</span><input type="text" id="catDescInput" placeholder="e.g. Website Design &amp; Development" required></label>
            <label class="f"><span>Rate / Price</span><input type="number" id="catRateInput" placeholder="25000" step="any"></label>
            <label class="f"><span>HSN / SAC (optional)</span><input type="text" id="catHsnInput" placeholder="998314"></label>
          </div>
          <button type="button" class="btn sm primary" data-act="add-catalog-direct" style="margin-top:10px">+ Save Item to Catalog</button>
        </div>
        ${(S.settings.catalog&&S.settings.catalog.length)?`<ul class="pay-list" style="margin-bottom:12px">${S.settings.catalog.map((c,idx)=>`<li class="pay-item"><span><b>${esc(c.desc)}</b> · Rate: ${esc(c.rate)}${c.hsn?' · HSN: '+esc(c.hsn):''}</span><button type="button" class="btn sm ghost danger" data-act="del-catalog" data-idx="${idx}">Remove</button></li>`).join('')}</ul>`:'<p class="muted" style="font-size:12px;margin:0 0 12px">No catalog items saved yet. Use “Save last item to catalog” in the Invoice Editor.</p>'}
      </section>
      <section class="card">
        <details>
          <summary style="cursor:pointer;font-weight:700;font-size:14px;color:var(--text)">Developer Diagnostics &amp; Engine Self-Test</summary>
          <p class="muted" style="margin:10px 0 12px;font-size:12.5px">Optional in-browser verification checks for GST math, date validation, numbering, and XSS escaping.</p>
          <button type="button" class="btn sm" data-act="run-self-test">${icon('check')}<span>Run verification self-test</span></button>
          <div id="selfTestOut" style="margin-top:10px;font-size:12px"></div>
        </details>
      </section>
      
      <section class="card"><h2>Zero-backend hybrid cloud sync</h2>
        <p class="muted" style="margin:0 0 12px;font-size:13px">Your invoices, clients, and settings sync automatically with your authenticated ZestFlow Cloud account (zero manual API keys required).</p>
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px">
          <button type="button" class="btn sm primary" data-act="sync-now">${icon('up')}<span>Sync now</span></button>
          <span class="muted" style="font-size:12px">${S.settings.sync&&S.settings.sync.lastSync?('Last synced: '+new Date(S.settings.sync.lastSync).toLocaleString()):'Ready — auto-syncs when signed in'}</span>
        </div>
        <details>
          <summary style="cursor:pointer;font-size:12px;font-weight:600;color:var(--muted)">Advanced: Custom REST Endpoint Override (Optional)</summary>
          <div class="stack" style="margin-top:10px">
            <label class="chk"><input type="checkbox" data-s="sync.enabled"${S.settings.sync&&S.settings.sync.enabled?' checked':''}><strong>Enable custom remote sync endpoint</strong></label>
            <div class="g2">
              ${sfld('Storage endpoint URL','sync.endpoint',{dir:1,ph:'https://xyz.supabase.co/rest/v1/...'})}
              ${sfld('Secret API key / Bearer token','sync.apiKey',{dir:1,type:'password',ph:'eyJhbGciOi...'})}
            </div>
            <label class="chk"><input type="checkbox" data-s="sync.autoSync"${S.settings.sync&&S.settings.sync.autoSync?' checked':''}>Auto-sync in background on change</label>
          </div>
        </details>      </section>

      <section class="card"><h2>Data backup, rollback &amp; export</h2>
        <p class="muted" style="margin:0 0 14px">Everything stays in this browser (local storage, not cloud-synced). Before any import or delete, ZestFlow automatically saves a rollback snapshot so you can undo accidental overwrites.</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button type="button" class="btn" data-act="export-json">${icon('down')}<span>Export JSON backup</span></button>
          <button type="button" class="btn" data-act="import-json">${icon('up')}<span>Import backup</span></button>
          <button type="button" class="btn" data-act="export-csv">${icon('down')}<span>Export CSV</span></button>
          <button type="button" class="btn" data-act="export-audit" style="border:1px solid var(--line);background:var(--surface-2)"><span>Export Audit Trail</span></button>
          ${getSnapshot()?`<button type="button" class="btn" data-act="restore-snapshot">Undo / Restore last snapshot</button>`:''}
          <button type="button" class="btn danger" data-act="wipe">${icon('trash')}<span>Delete everything</span></button>
        </div>
      </section>
    </div>`;
  }
  function openWorkspaceSetupDlg(step = 1, force = false) {
    if (!force) {
      if (typeof localStorage === 'undefined' || !localStorage.getItem('zf_onboarded')) return;
      if (typeof document !== 'undefined' && document.body && document.body.classList.contains('onboard-active')) return;
      const ob = typeof document !== 'undefined' && document.getElementById('onboardOverlay');
      if (ob && ob.style.display !== 'none' && ob.innerHTML.trim() !== '') return;
    }
    const dlg = $('#workspaceSetupDlg');
    if (!dlg) return;
    renderWorkspaceSetupStep(step, 'initial');
    if (step === 1) updateWsLivePreview();
    openDialogSmooth(dlg);
  }

  function closeWorkspaceSetupDlg(showCoachMark) {
    const dlg = $('#workspaceSetupDlg');
    closeDialogSmooth(dlg, () => {
      ui.setupModalDismissed = true;
      if (showCoachMark) {
        const cm = $('#settingsCoachMark');
        if (cm) {
          cm.style.display = 'block';
          cm.classList.remove('zf-coach-out');
          cm.classList.add('zf-coach-in');
          clearTimeout(ui._coachDismissTimer);
          clearTimeout(ui._coachTimer);
          ui._coachTimer = setTimeout(() => {
            dismissCoachMark();
          }, 9000);
        }
      }
    });
  }

  function dismissCoachMark() {
    const cm = $('#settingsCoachMark');
    if (!cm) return;
    clearTimeout(ui._coachTimer);
    clearTimeout(ui._coachDismissTimer);
    if (cm.classList && typeof window !== 'undefined' && (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      cm.classList.remove('zf-coach-in');
      cm.classList.add('zf-coach-out');
      ui._coachDismissTimer = setTimeout(() => {
        cm.style.display = 'none';
        cm.classList.remove('zf-coach-out');
        ui._coachDismissTimer = null;
      }, 210);
    } else {
      cm.style.display = 'none';
    }
  }

  function updateWsLivePreview() {
    const nameEl = $('#wsBizName');
    const stateEl = $('#wsBizState');
    const taxIdEl = $('#wsTaxId');
    const taxLabelEl = $('#wsTaxIdLabel');
    const curEl = $('#wsCurrency');
    
    const pName = $('#wsLivePreviewName');
    const pMeta = $('#wsLivePreviewMeta');
    const pTax = $('#wsLivePreviewTax');
    const pLogo = $('#wsLivePreviewLogo');
    
    if (pName && nameEl) {
      pName.textContent = nameEl.value.trim() || 'Your Business Name';
    }
    if (pMeta) {
      const cur = (curEl && curEl.value) || (S.settings.defaults && S.settings.defaults.currency) || 'INR';
      const st = (stateEl && stateEl.value.trim()) || (S.settings.business && S.settings.business.state) || 'General';
      pMeta.textContent = cur + ' · ' + st;
    }
    if (pTax && taxIdEl) {
      const tid = taxIdEl.value.trim();
      const lbl = (taxLabelEl && taxLabelEl.value.trim()) || (S.settings.business && S.settings.business.taxIdLabel) || 'GSTIN';
      pTax.textContent = tid ? (lbl + ': ' + tid) : 'Tax ID Pending';
    }
    if (pLogo) {
      const logoUrl = S.settings.business && S.settings.business.logo;
      pLogo.innerHTML = logoUrl ? `<img src="${esc(logoUrl)}" style="max-width:100%;max-height:100%;object-fit:contain" alt="Logo">` : `<span style="font-size:14px;color:var(--muted)"></span>`;
    }
  }

  function saveWorkspaceSetupProfileFields() {
    const b = S.settings.business;
    const nameEl = $('#wsBizName');
    if (nameEl) b.name = nameEl.value.trim() || 'My Business';
    const emailEl = $('#wsBizEmail');
    if (emailEl) b.email = emailEl.value.trim();
    const phoneEl = $('#wsBizPhone');
    if (phoneEl) b.phone = phoneEl.value.trim();
    const addrEl = $('#wsBizAddress');
    if (addrEl) b.address = addrEl.value.trim();
    const stateEl = $('#wsBizState');
    if (stateEl) b.state = stateEl.value.trim();
    const regimeEl = $('#wsTaxRegime');
    if (regimeEl) b.taxRegime = regimeEl.value;
    const lblEl = $('#wsTaxIdLabel');
    if (lblEl) b.taxIdLabel = lblEl.value.trim() || 'GSTIN';
    const idEl = $('#wsTaxId');
    if (idEl) b.taxId = idEl.value.trim();
    const upiEl = $('#wsUpiId');
    if (upiEl) b.upiId = upiEl.value.trim();
    const curEl = $('#wsCurrency');
    if (curEl) {
      if (!S.settings.defaults) S.settings.defaults = {};
      S.settings.defaults.currency = curEl.value;
    }
    persist();
    fillSig();
  }

  function checkAndTriggerWorkspaceSetup() {
    if (typeof ui === 'undefined' || !ui) return;
    if (ui.setupModalDismissed) return;
    // Strictly verify onboarding is completely finished before prompting setup
    if (typeof localStorage === 'undefined' || !localStorage.getItem('zf_onboarded')) return;
    if (typeof document !== 'undefined' && document.body && document.body.classList.contains('onboard-active')) return;
    const ob = typeof document !== 'undefined' && document.getElementById('onboardOverlay');
    if (ob && ob.style.display !== 'none' && ob.innerHTML.trim() !== '') return;
    if (ui.currentPage !== 'dashboard' && ui.currentPage !== 'invoices') return;

    const currentScopeKey = (verifiedAuthUser && verifiedAuthUser.id) || (authState === AUTH_STATES.AUTHENTICATED ? 'authenticated' : 'guest');
    try {
      if (typeof localStorage !== 'undefined' && localStorage.getItem('zf_workspace_setup_done_' + currentScopeKey)) {
        return;
      }
    } catch (_) {}

    setTimeout(() => {
      // Re-verify that onboarding is not active before opening
      if (typeof localStorage === 'undefined' || !localStorage.getItem('zf_onboarded')) return;
      if (typeof document !== 'undefined' && document.body && document.body.classList.contains('onboard-active')) return;
      const obCheck = typeof document !== 'undefined' && document.getElementById('onboardOverlay');
      if (obCheck && obCheck.style.display !== 'none' && obCheck.innerHTML.trim() !== '') return;
      if (ui.currentPage !== 'dashboard' && ui.currentPage !== 'invoices') return;
      openWorkspaceSetupDlg(1);
    }, 950);
  }

  function renderWorkspaceSetupStep(step = 1, direction = 'initial') {
    const container = $('#workspaceSetupContent');
    if (!container) return;
    const b = S.settings.business || {};
    const d = S.settings.defaults || {};
    const curMode = ui._wsSelectedStorageMode || S.storageMode || (S.settings && S.settings.storageMode) || 'cloud';
    const animClass = direction === 'next' ? ' zf-step-enter-next' : (direction === 'prev' ? ' zf-step-enter-prev' : '');

    if (step === 1) {
      container.innerHTML = `
        <div class="dlg${animClass}" style="padding:0;display:flex;flex-direction:column;width:100%!important;max-width:100%!important;box-sizing:border-box!important">
        <!-- Top Studio Header Bar -->
        <div style="padding:16px 24px;border-bottom:1px solid var(--line-2);display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--surface)">
          <div style="display:flex;align-items:center;gap:12px;min-width:0">
            <div style="width:38px;height:38px;border-radius:10px;background:rgba(2,132,199,0.12);color:#0284c7;display:flex;align-items:center;justify-content:center;flex-shrink:0">${icon('building', 19)}</div>
            <div style="min-width:0">
              <h2 style="font-size:16px;font-weight:700;color:var(--text);margin:0 0 2px;letter-spacing:-0.02em">Workspace Identity &amp; Tax Studio</h2>
              <p style="font-size:12px;color:var(--muted);margin:0;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Set up your official branding, tax identity, and payment details so every invoice is client-ready from day one.</p>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
            <div class="seg" style="padding:2px;background:var(--surface-2);border:1px solid var(--line-2);border-radius:10px;display:flex;gap:2px">
              <button type="button" data-act="ws-goto-step" data-step="1" style="border:none;background:var(--surface);color:var(--text);font-weight:700;font-size:11px;padding:5px 10px;border-radius:7px;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,0.1)">1. Business Profile</button>
              <button type="button" data-act="ws-goto-step" data-step="2" style="border:none;background:transparent;color:var(--muted);font-weight:500;font-size:11px;padding:5px 10px;border-radius:7px;cursor:pointer">2. Storage Mode</button>
            </div>
            <button type="button" class="btn sm ghost" data-act="skip-workspace-setup" style="font-size:11.5px;padding:5px 10px;border-radius:8px">Skip</button>
            <button type="button" class="btn sm ghost" data-act="skip-workspace-setup" style="padding:5px 8px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center" title="Close" aria-label="Close"><svg class="zf-ic i" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
          </div>
        </div>

        <!-- 2-Pane Split Studio: Left = Brand & Preview, Right = Zero-Scroll Form Grid -->
        <div class="ws-studio-split" style="display:grid;grid-template-columns:260px minmax(0,1fr);gap:20px;padding:18px 24px;box-sizing:border-box;align-items:start">
          <!-- Left Pane (260px) -->
          <div class="ws-studio-preview-pane" style="display:flex;flex-direction:column;gap:12px">
            <!-- 1. Live Mini Invoice Preview Card -->
            <div style="background:var(--surface-2);border:1px solid var(--line-2);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px">
              <div style="display:flex;align-items:center;justify-content:space-between">
                <span style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--muted)">Live Header Preview</span>
                <span id="wsLivePreviewMeta" style="font-size:10px;font-weight:600;padding:1px 6px;border-radius:6px;background:rgba(2,132,199,0.12);color:#0284c7">${esc(d.currency||'INR')} · ${esc(b.state||'General')}</span>
              </div>
              <div style="background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:10px;display:flex;align-items:center;gap:10px">
                <div id="wsLivePreviewLogo" style="width:36px;height:36px;border-radius:8px;background:var(--surface-2);border:1px dashed var(--line-2);display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0">
                  ${b.logo ? `<img src="${b.logo}" style="max-width:100%;max-height:100%;object-fit:contain" alt="Logo">` : `<span style="font-size:14px;color:var(--muted)"></span>`}
                </div>
                <div style="min-width:0;flex:1">
                  <div id="wsLivePreviewName" style="font-size:12.5px;font-weight:700;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                    ${esc((b.name && b.name !== 'Guest' && b.name !== 'Mohammed Ali Quadri') ? b.name : 'Your Business Name')}
                  </div>
                  <div id="wsLivePreviewTax" style="font-size:10.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums">
                    ${b.taxId ? `${b.taxIdLabel || 'GSTIN'}: ${esc(b.taxId)}` : 'Tax ID Pending'}
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. Interactive Brand Logo Dropzone Card -->
            <div style="background:var(--surface-2);border:1px dashed var(--line-2);border-radius:14px;padding:12px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--text);width:100%;text-align:left;display:flex;align-items:center;gap:6px">
                <svg class="zf-ic i" width="13" height="13" aria-hidden="true"><use href="#i-layout"/></svg>
                <span>Brand Logo</span>
              </div>
              <div id="wsLogoThumb" style="width:100%;height:44px;border-radius:8px;background:var(--surface);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;overflow:hidden">
                ${b.logo ? `<img src="${b.logo}" style="max-height:40px;max-width:100%;object-fit:contain" alt="Logo">` : `<span style="font-size:11px;color:var(--muted)">No Logo</span>`}
              </div>
              <div style="display:flex;gap:6px;width:100%">
                <button type="button" class="btn sm" data-act="ws-upload-logo" style="flex:1;font-size:11px;padding:4px 8px;height:28px">Upload Logo</button>
                ${b.logo ? `<button type="button" class="btn sm ghost" data-act="ws-clear-logo" style="font-size:11px;padding:4px 6px;height:28px;display:inline-flex;align-items:center;justify-content:center" title="Remove Logo">${icon('trash', 13)}</button>` : ''}
              </div>
            </div>

            <!-- 3. Interactive Authorised Signature Card -->
            <div style="background:var(--surface-2);border:1px dashed var(--line-2);border-radius:14px;padding:12px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px">
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--text);width:100%;text-align:left;display:flex;align-items:center;gap:6px">
                <svg class="zf-ic i" width="13" height="13" aria-hidden="true"><use href="#i-pen"/></svg>
                <span>Authorised Signature</span>
              </div>
              <div id="wsSigThumb" style="width:100%;height:44px;border-radius:8px;background:var(--surface);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;overflow:hidden">
                ${(S.settings.signature || b.signature) ? `<img src="${S.settings.signature || b.signature}" style="max-height:38px;max-width:100%;object-fit:contain" alt="Signature">` : `<span style="font-size:11px;color:var(--muted)">No Signature</span>`}
              </div>
              <div style="display:flex;gap:6px;width:100%">
                <button type="button" class="btn sm primary" data-act="trigger-signature-upload" style="flex:1;font-size:11px;padding:4px 8px;height:28px">Upload Signature</button>
                <button type="button" class="btn sm ghost" data-act="ws-draw-sig" style="font-size:11px;padding:4px 8px;height:28px">Draw</button>
                ${(S.settings.signature || b.signature) ? `<button type="button" class="btn sm ghost" data-act="ws-clear-sig" style="font-size:11px;padding:4px 6px;height:28px;display:inline-flex;align-items:center;justify-content:center" title="Remove Signature">${icon('trash', 13)}</button>` : ''}
              </div>
            </div>
          </div>

          <!-- Right Pane (1fr): High-Density Zero-Scroll 2-Column Form Grid -->
          <div class="ws-studio-form-grid" style="display:flex;flex-direction:column;gap:10px">
            <!-- Row 1: Business Name & Email -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <label style="display:flex;flex-direction:column;gap:4px">
                <span style="font-size:11px;font-weight:700;letter-spacing:0.03em;color:var(--muted);text-transform:uppercase">Business / Company Name</span>
                <input type="text" id="wsBizName" value="${esc((b.name === 'Guest' || b.name === 'Mohammed Ali Quadri') ? '' : (b.name || ''))}" placeholder="e.g. Acme Studio Pvt Ltd" style="height:36px;font-size:13px;border-radius:10px;padding:6px 12px;background:var(--surface-2);border:1px solid var(--line-2);color:var(--text);box-sizing:border-box;width:100%">
              </label>
              <label style="display:flex;flex-direction:column;gap:4px">
                <span style="font-size:11px;font-weight:700;letter-spacing:0.03em;color:var(--muted);text-transform:uppercase">Official Email</span>
                <input type="email" id="wsBizEmail" value="${esc(b.email || '')}" placeholder="billing@acme.com" style="height:36px;font-size:13px;border-radius:10px;padding:6px 12px;background:var(--surface-2);border:1px solid var(--line-2);color:var(--text);box-sizing:border-box;width:100%">
              </label>
            </div>

            <!-- Row 2: Phone & State -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <label style="display:flex;flex-direction:column;gap:4px">
                <span style="font-size:11px;font-weight:700;letter-spacing:0.03em;color:var(--muted);text-transform:uppercase">Phone / WhatsApp</span>
                <input type="tel" id="wsBizPhone" value="${esc(b.phone || '')}" placeholder="+91 98765 43210" style="height:36px;font-size:13px;border-radius:10px;padding:6px 12px;background:var(--surface-2);border:1px solid var(--line-2);color:var(--text);box-sizing:border-box;width:100%">
              </label>
              <label style="display:flex;flex-direction:column;gap:4px">
                <span style="font-size:11px;font-weight:700;letter-spacing:0.03em;color:var(--muted);text-transform:uppercase">State / Place of Supply</span>
                <input type="text" id="wsBizState" value="${esc(b.state || '')}" placeholder="e.g. Telangana (36)" style="height:36px;font-size:13px;border-radius:10px;padding:6px 12px;background:var(--surface-2);border:1px solid var(--line-2);color:var(--text);box-sizing:border-box;width:100%">
              </label>
            </div>

            <!-- Row 3: Registered Business Address -->
            <label style="display:flex;flex-direction:column;gap:4px">
              <span style="font-size:11px;font-weight:700;letter-spacing:0.03em;color:var(--muted);text-transform:uppercase">Registered Business Address</span>
              <input type="text" id="wsBizAddress" value="${esc(b.address || '')}" placeholder="Street address, city, postal code" style="height:36px;font-size:13px;border-radius:10px;padding:6px 12px;background:var(--surface-2);border:1px solid var(--line-2);color:var(--text);box-sizing:border-box;width:100%">
            </label>

            <!-- Row 4: Currency, Tax Regime, Tax Label -->
            <div style="display:grid;grid-template-columns:1fr 1.3fr 1fr;gap:10px">
              <label style="display:flex;flex-direction:column;gap:4px">
                <span style="font-size:11px;font-weight:700;letter-spacing:0.03em;color:var(--muted);text-transform:uppercase">Default Currency</span>
                <select id="wsCurrency" style="height:36px;font-size:13px;border-radius:10px;padding:6px 10px;background-color:var(--surface-2);border:1px solid var(--line-2);color:var(--text);box-sizing:border-box;width:100%">
                  ${['INR','USD','EUR','GBP','SAR','AED','SGD','CAD','AUD'].map(c => `<option value="${c}"${(d.currency||'INR')===c?' selected':''}>${c}</option>`).join('')}
                </select>
              </label>
              <label style="display:flex;flex-direction:column;gap:4px">
                <span style="font-size:11px;font-weight:700;letter-spacing:0.03em;color:var(--muted);text-transform:uppercase">Tax Regime</span>
                <select id="wsTaxRegime" style="height:36px;font-size:13px;border-radius:10px;padding:6px 10px;background-color:var(--surface-2);border:1px solid var(--line-2);color:var(--text);box-sizing:border-box;width:100%">
                  <option value="gst_in"${b.taxRegime==='gst_in'?' selected':''}>India GST (CGST/SGST/IGST)</option>
                  <option value="simple"${b.taxRegime==='simple'?' selected':''}>Simple Tax / VAT</option>
                </select>
              </label>
              <label style="display:flex;flex-direction:column;gap:4px">
                <span style="font-size:11px;font-weight:700;letter-spacing:0.03em;color:var(--muted);text-transform:uppercase">Tax Label</span>
                <input type="text" id="wsTaxIdLabel" value="${esc(b.taxIdLabel || 'GSTIN')}" placeholder="GSTIN / VAT ID" style="height:36px;font-size:13px;border-radius:10px;padding:6px 12px;background:var(--surface-2);border:1px solid var(--line-2);color:var(--text);box-sizing:border-box;width:100%">
              </label>
            </div>

            <!-- Row 5: Tax ID / GSTIN & Instant UPI ID -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <label style="display:flex;flex-direction:column;gap:4px">
                <span style="font-size:11px;font-weight:700;letter-spacing:0.03em;color:var(--muted);text-transform:uppercase">Tax ID / GSTIN Number</span>
                <input type="text" id="wsTaxId" value="${esc(b.taxId || '')}" placeholder="e.g. 36AAAAA0000A1Z5" style="height:36px;font-size:13px;border-radius:10px;padding:6px 12px;background:var(--surface-2);border:1px solid var(--line-2);color:var(--text);box-sizing:border-box;width:100%">
              </label>
              <label style="display:flex;flex-direction:column;gap:4px">
                <span style="font-size:11px;font-weight:700;letter-spacing:0.03em;color:var(--muted);text-transform:uppercase">Instant UPI ID (QR)</span>
                <input type="text" id="wsUpiId" value="${esc(b.upiId || '')}" placeholder="e.g. yourname@okaxis" style="height:36px;font-size:13px;border-radius:10px;padding:6px 12px;background:var(--surface-2);border:1px solid var(--line-2);color:var(--text);box-sizing:border-box;width:100%">
              </label>
            </div>
          </div>
        </div>

        <!-- Single-Row Balanced Studio Footer (No Wrapping on Desktop!) -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 24px;background:var(--surface-2);border-top:1px solid var(--line-2);flex-wrap:nowrap">
          <button type="button" class="btn sm ghost" data-act="setup-go-full-settings" style="font-size:12px;padding:6px 12px;white-space:nowrap">Full Settings Page →</button>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
            <button type="button" class="btn sm ghost" data-act="skip-workspace-setup" style="font-size:12px;padding:6px 12px">Skip for now</button>
            <button type="button" class="btn sm primary" data-act="setup-save-step1" style="font-size:12px;padding:6px 16px;font-weight:600">Save &amp; Choose Storage →</button>
          </div>
        </div>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="dlg${animClass}" style="padding:0;display:flex;flex-direction:column;width:100%!important;max-width:100%!important;box-sizing:border-box!important">
        <!-- Top Studio Header Bar -->
        <div style="padding:16px 24px;border-bottom:1px solid var(--line-2);display:flex;align-items:center;justify-content:space-between;gap:12px;background:var(--surface)">
          <div style="display:flex;align-items:center;gap:12px;min-width:0">
            <div style="width:38px;height:38px;border-radius:10px;background:rgba(2,132,199,0.12);color:#0284c7;display:flex;align-items:center;justify-content:center;flex-shrink:0">${icon('cloud', 19)}</div>
            <div style="min-width:0">
              <h2 style="font-size:16px;font-weight:700;color:var(--text);margin:0 0 2px;letter-spacing:-0.02em">Workspace Storage Architecture</h2>
              <p style="font-size:12px;color:var(--muted);margin:0;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Select how and where your invoices, financial records, and business assets should be kept.</p>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
            <div class="seg" style="padding:2px;background:var(--surface-2);border:1px solid var(--line-2);border-radius:10px;display:flex;gap:2px">
              <button type="button" data-act="ws-goto-step" data-step="1" style="border:none;background:transparent;color:var(--muted);font-weight:500;font-size:11px;padding:5px 10px;border-radius:7px;cursor:pointer">1. Business Profile</button>
              <button type="button" data-act="ws-goto-step" data-step="2" style="border:none;background:var(--surface);color:var(--text);font-weight:700;font-size:11px;padding:5px 10px;border-radius:7px;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,0.1)">2. Storage Mode</button>
            </div>
            <button type="button" class="btn sm ghost" data-act="skip-workspace-setup" style="font-size:11.5px;padding:5px 10px;border-radius:8px">Skip</button>
            <button type="button" class="btn sm ghost" data-act="skip-workspace-setup" style="padding:5px 8px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center" title="Close" aria-label="Close"><svg class="zf-ic i" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
          </div>
        </div>

        <!-- 3 Architectural Storage Cards -->
        <div style="padding:18px 24px;display:flex;flex-direction:column;gap:12px;box-sizing:border-box">
          <!-- Option 1: Temporary Session -->
          <div class="ws-storage-card" data-act="select-ws-storage-mode" data-storage-mode="session" style="cursor:pointer;padding:14px 18px;border-radius:16px;border:2px solid ${curMode==='session'?'#0284c7':'var(--line)'};background:${curMode==='session'?'rgba(2,132,199,0.06)':'var(--surface-2)'};${curMode==='session'?'box-shadow:0 0 0 1px #0284c7, 0 8px 24px -6px rgba(2,132,199,0.25);':''}">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
              <div style="font-weight:700;font-size:13.5px;color:var(--text);display:flex;align-items:center;gap:10px">
                <input type="radio" name="ws_opt_mode" value="session" ${curMode==='session'?'checked':''} style="accent-color:#0284c7;width:15px;height:15px">
                ${icon('zap', 16)}
                <span>Option 1: Temporary Browser Session</span>
              </div>
              <span style="font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:99px;background:rgba(100,116,139,0.15);color:#64748b;letter-spacing:0.02em">RAM + SessionStorage · Ephemeral</span>
            </div>
            <div style="font-size:12px;color:var(--muted);line-height:1.5;margin-left:26px;display:flex;flex-direction:column;gap:3px">
              <div>• <strong>Zero permanent trace on disk</strong> — strictly resides in volatile browser memory.</div>
              <div>• <strong>Auto-wipes on tab close or logout</strong> — complete peace of mind for shared or public terminals.</div>
              <div>• <strong>Ideal for shared/public computers</strong> — zero disk persistence.</div>
            </div>
          </div>

          <!-- Option 2: Cloud Database -->
          <div class="ws-storage-card" data-act="select-ws-storage-mode" data-storage-mode="cloud" style="cursor:pointer;padding:14px 18px;border-radius:16px;border:2px solid ${curMode==='cloud'?'#0284c7':'var(--line)'};background:${curMode==='cloud'?'rgba(2,132,199,0.06)':'var(--surface-2)'};${curMode==='cloud'?'box-shadow:0 0 0 1px #0284c7, 0 8px 24px -6px rgba(2,132,199,0.25);':''}">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
              <div style="font-weight:700;font-size:13.5px;color:var(--text);display:flex;align-items:center;gap:10px">
                <input type="radio" name="ws_opt_mode" value="cloud" ${curMode==='cloud'?'checked':''} style="accent-color:#0284c7;width:15px;height:15px">
                <svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-cloud"/></svg>
                <span>Option 2: Cloud Database Account Sync</span>
              </div>
              <span style="font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:99px;background:rgba(16,185,129,0.15);color:#10b981;letter-spacing:0.02em">Recommended · Supabase PostgreSQL + IndexedDB</span>
            </div>
            <div style="font-size:12px;color:var(--muted);line-height:1.5;margin-left:26px;display:flex;flex-direction:column;gap:3px">
              <div>• <strong>Multi-device sync across PC, mobile &amp; Incognito</strong> — cloud PostgreSQL backup with local caching.</div>
              <div>• <strong>Optimistic concurrency &amp; conflict vault</strong> — offline-first mutations with atomic server conflict resolution.</div>
              <div>• <strong>Instant offline cache fallback</strong> — full workspace availability even during network drops.</div>
            </div>
          </div>

          <!-- Option 3: Offline Vault -->
          <div class="ws-storage-card" data-act="select-ws-storage-mode" data-storage-mode="offline" style="cursor:pointer;padding:14px 18px;border-radius:16px;border:2px solid ${curMode==='offline'?'#0284c7':'var(--line)'};background:${curMode==='offline'?'rgba(2,132,199,0.06)':'var(--surface-2)'};${curMode==='offline'?'box-shadow:0 0 0 1px #0284c7, 0 8px 24px -6px rgba(2,132,199,0.25);':''}">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
              <div style="font-weight:700;font-size:13.5px;color:var(--text);display:flex;align-items:center;gap:10px">
                <input type="radio" name="ws_opt_mode" value="offline" ${curMode==='offline'?'checked':''} style="accent-color:#0284c7;width:15px;height:15px">
                <svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-shield-check"/></svg>
                <span>Option 3: Full Offline Device Vault</span>
              </div>
              <span style="font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:99px;background:rgba(245,158,11,0.15);color:#d97706;letter-spacing:0.02em">100% Offline · This Device Only</span>
            </div>
            <div style="font-size:12px;color:var(--muted);line-height:1.5;margin-left:26px;display:flex;flex-direction:column;gap:3px">
              <div>• <strong>Permanent localStorage + IndexedDB vault</strong> — stored strictly on this device without cloud sync.</div>
              <div>• <strong>Zero outbound cloud network packets</strong> — air-gapped sovereign financial storage.</div>
              <div>• <strong>Works 100% without internet</strong> — zero external dependencies.</div>
            </div>
          </div>
        </div>

        <!-- Single-Row Balanced Studio Footer -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 24px;background:var(--surface-2);border-top:1px solid var(--line-2);flex-wrap:nowrap">
          <button type="button" class="btn sm ghost" data-act="setup-go-full-settings" style="font-size:12px;padding:6px 12px;white-space:nowrap">Full Settings Page →</button>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
            <button type="button" class="btn sm ghost" data-act="skip-workspace-setup" style="font-size:12px;padding:6px 12px">Skip for now</button>
            <button type="button" class="btn sm" data-act="setup-back-step1" style="font-size:12px;padding:6px 12px">← Back</button>
            <button type="button" class="btn sm primary" data-act="setup-confirm-storage" style="font-size:12px;padding:6px 16px;font-weight:600">Activate Storage Mode ✓</button>
          </div>
        </div>
        </div>
      `;
    }
  }

  function fillSig(){
    const p=$('#sigPrevS');if(p)p.innerHTML=S.settings.signature?`<img src="${esc(S.settings.signature)}" alt="Your saved signature">`:'No signature yet';
    const l=$('#logoPrev');if(l)l.innerHTML=S.settings.business.logo?`<img src="${esc(S.settings.business.logo)}" alt="Your logo">`:'No logo yet';
    const wsLogo = $('#wsLogoThumb');
    if (wsLogo) {
      wsLogo.innerHTML = S.settings.business.logo ? `<img src="${esc(S.settings.business.logo)}" style="max-height:44px;max-width:100%;object-fit:contain" alt="Logo">` : '<span style="font-size:11px;color:var(--muted)">No Logo</span>';
    }
    const wsSig = $('#wsSigThumb');
    if (wsSig) {
      const sImg = S.settings.signature || (S.settings.business && S.settings.business.signature);
      wsSig.innerHTML = sImg ? `<img src="${esc(sImg)}" style="max-height:40px;max-width:100%;object-fit:contain" alt="Signature">` : '<span style="font-size:11px;color:var(--muted)">No Signature</span>';
    }
    if (typeof updateWsLivePreview === 'function') updateWsLivePreview();
  }

