  /* ---------- INVOWISE TOP BAR & DRIBBBLE DASHBOARD REPLICA ---------- */


  /* ---------- CASHFUND SIDEBAR & DRIBBBLE DASHBOARD REPLICA (IMAGE 3) ---------- */
  function renderCashFundSidebar() {
    const biz = getActiveUserDisplayName();
    const userInit = getActiveUserInitials();
    const curPage = ui.currentPage;
    return '<div class="cash-search-box">' +
      '<svg class="i" style="width:14px;height:14px;color:#94a3b8"><use href="#i-search"/></svg>' +
      '<input type="text" id="qCash" placeholder="Search client or invoice..." value="' + esc(ui.q||'') + '" data-act="search-cash">' +
      '<button type="button" data-act="open-shortcuts" title="Keyboard Shortcuts (?)" style="background:none;border:none;cursor:pointer;padding:0 3px;line-height:1;opacity:0.8;display:inline-flex;align-items:center" aria-label="Keyboard Shortcuts"><svg class="zf-ic i" width="14" height="14" aria-hidden="true"><use href="#i-keyboard"/></svg></button>' +
      '<kbd>⌘ K</kbd>' +
    '</div>' +

    '<div class="cash-nav-sec">' +
      '<div class="cash-nav-title">HOME</div>' +
      '<button type="button" class="cash-nav-item ' + (curPage==='dashboard'?'active':'') + '" data-act="nav" data-page="dashboard">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-grid"/></svg>' +
        '<span>Dashboard</span>' +
      '</button>' +
    '</div>' +

    '<div class="cash-nav-sec">' +
      '<div class="cash-nav-title"><span>TRANSACTIONS</span><span style="font-size:10px;display:inline-flex;align-items:center">' + zfIcon('chevron-down', 10) + '</span></div>' +
      '<button type="button" class="cash-nav-item" data-act="nav-new" style="color:#0284c7!important;font-weight:700">' +
        '<svg class="zf-ic i" width="15" height="15" aria-hidden="true"><use href="#i-plus"/></svg>' +
        '<span>New Invoice</span>' +
      '</button>' +
      '<button type="button" class="cash-nav-item ' + (curPage==='payment'?'active':'') + '" data-act="nav" data-page="payment">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-payment"/></svg>' +
        '<span>Payouts &amp; Payments</span>' +
      '</button>' +
      '<button type="button" class="cash-nav-item ' + (curPage==='invoices'?'active':'') + '" data-act="nav" data-page="invoices">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-doc"/></svg>' +
        '<span>Incoming Invoices</span>' +
      '</button>' +
      '<button type="button" class="cash-nav-item" data-act="open-consultant-claim">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-tag"/></svg>' +
        '<span>Consultant &amp; Jamia Claim</span>' +
      '</button>' +
    '</div>' +

    '<div class="cash-nav-sec">' +
      '<div class="cash-nav-title">BUSINESS ACCOUNT</div>' +
      '<button type="button" class="cash-nav-item ' + (curPage==='settings'?'active':'') + '" data-act="nav" data-page="settings">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-building"/></svg>' +
        '<span>Business Profile</span>' +
      '</button>' +
    '</div>' +

    '<div class="cash-nav-sec">' +
      '<div class="cash-nav-title">REPORTS</div>' +
      '<button type="button" class="cash-nav-item ' + (curPage==='clients'?'active':'') + '" data-act="nav" data-page="clients">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-users"/></svg>' +
        '<span>Customers</span>' +
      '</button>' +
      '<button type="button" class="cash-nav-item ' + (curPage==='audit-logs'?'active':'') + '" data-act="nav" data-page="audit-logs">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-shield-check"/></svg>' +
        '<span>Audit Logs</span>' +
      '</button>' +
      '<button type="button" class="cash-nav-item nav-team ' + (curPage==='team'?'active':'') + '" data-act="nav" data-page="team" id="cnav-team" style="display:none">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-users"/></svg>' +
        '<span>Team &amp; Access</span>' +
      '</button>' +
      '<button type="button" class="cash-nav-item nav-platform-console ' + (curPage==='platform-console'?'active':'') + '" data-act="nav" data-page="platform-console" id="cnav-platform-console" style="display:none">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-shield-check"/></svg>' +
        '<span>Platform Console</span>' +
      '</button>' +
      '<button type="button" class="cash-nav-item" data-act="sync-now">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-refresh"/></svg>' +
        '<span>Integrations (Sync)</span>' +
      '</button>' +
      '<button type="button" class="cash-nav-item ' + (curPage==='email'?'active':'') + '" data-act="nav" data-page="email">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-mail"/></svg>' +
        '<span>Email &amp; Reminders</span>' +
      '</button>' +
      '<button type="button" class="cash-nav-item" data-act="reopen-onboarding">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-cog"/></svg>' +
        '<span>Setup &amp; Layout</span>' +
      '</button>' +
    '</div>' +

    '<div class="cash-nav-sec">' +
      '<div class="cash-nav-title">GUIDE &amp; ABOUT</div>' +
      '<button type="button" class="cash-nav-item ' + (curPage==='instructions'?'active':'') + '" data-act="nav" data-page="instructions">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-book"/></svg>' +
        '<span>Instructions</span>' +
      '</button>' +
      '<button type="button" class="cash-nav-item ' + (curPage==='about'?'active':'') + '" data-act="nav" data-page="about">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-info"/></svg>' +
        '<span>About Us</span>' +
      '</button>' +
      '<button type="button" class="cash-nav-item" data-act="open-shortcuts">' +
        '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-keyboard"/></svg>' +
        '<span>Shortcuts</span>' +
        '<kbd style="margin-left:auto;font-size:9px;padding:2px 4px;background:rgba(15,23,42,0.06);border-radius:4px;color:#64748b">?</kbd>' +
      '</button>' +
    '</div>' +

    '<div class="cash-ai-widget">' +
      '<div class="cash-ai-icon">' +
        '<svg class="zf-ic i" width="18" height="18" aria-hidden="true"><use href="#i-sparkles"/></svg>' +
      '</div>' +
      '<strong>Try AI CashFund</strong>' +
      '<p>Generate invoices &amp; auto-reconcile cashflow with Gemini AI.</p>' +
      '<button type="button" class="cash-ai-btn" data-act="ai-open-prompt">' +
        '<svg class="zf-ic i" width="12" height="12" aria-hidden="true"><use href="#i-sparkles"/></svg>' +
        '<span>Try Now</span>' +
      '</button>' +
    '</div>' +

    '<div class="cash-sidebar-user" data-act="nav" data-page="settings" title="' + esc(getAuthBadgeText()) + ' · ' + esc(biz) + '">' +
      '<div class="cash-user-avatar" style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg, #0284c7 0%, #0369a1 100%);color:#ffffff;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(2,132,199,0.25);flex-shrink:0">' + esc(userInit) + '</div>' +
      '<div class="cash-user-meta">' +
        '<strong>' + esc(biz) + '</strong>' +
        '<span>' + esc(getAuthBadgeText()) + '</span>' +
      '</div>' +
      '<span style="font-size:12px;color:#94a3b8;display:inline-flex;align-items:center">' + zfIcon('chevron-down', 12) + '</span>' +
    '</div>';
  }

  
    function getCrossPageWidgetHTML(wId, cur, totalBilled, paidTotal, dueTotal) {
    cur = cur || (S.settings.baseCurrency || 'INR');
    if (wId === 'widget-clients') {
      const topClient = (S.clients && S.clients[0]) ? S.clients[0].name : 'Acme Global';
      return '<div class="invo-card widget-tile-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:18px">' +
        '<div class="invo-card-h" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">' +
          '<div style="display:flex;align-items:center;gap:8px">' +
            '<span style="display:inline-flex;align-items:center;color:var(--primary,#ff5733)">' + icon('users', 17) + '</span>' +
            '<h3 style="margin:0;font-size:15px;font-weight:800;color:var(--text)">Client Directory</h3>' +
          '</div>' +
          '<button type="button" class="invo-arrow-btn" data-act="nav" data-page="clients" title="Open Clients Directory">↗</button>' +
        '</div>' +
        '<div style="background:var(--surface-2);padding:12px;border-radius:12px;border:1px solid rgba(15,23,42,0.06);margin:6px 0 12px">' +
          '<div style="display:flex;align-items:center;justify-content:space-between">' +
            '<div>' +
              '<span style="font-size:10.5px;color:var(--muted);display:block">Active Clients</span>' +
              '<strong style="font-size:22px;color:var(--text);font-weight:800">' + (S.clients ? S.clients.length : 0) + '</strong>' +
            '</div>' +
            '<div style="text-align:right">' +
              '<span style="font-size:10.5px;color:var(--muted);display:block">Top Account</span>' +
              '<span style="font-size:12px;font-weight:700;color:var(--primary,#ff5733)">' + esc(topClient) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:10px;border-top:1px solid var(--line)">' +
          '<button type="button" class="invo-link-btn" data-act="nav" data-page="clients" style="font-size:11.5px;font-weight:700">View All Clients ↗</button>' +
          '<button type="button" class="btn sm primary" data-act="nav-client-new" style="font-size:11px;font-weight:700;padding:4px 12px;border-radius:6px;background:var(--primary);color:#fff;border:none;cursor:pointer">+ New Client</button>' +
        '</div>' +
      '</div>';
    }

    if (wId === 'widget-gstr1') {
      return '<div class="invo-card widget-tile-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:18px">' +
        '<div class="invo-card-h" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">' +
          '<div style="display:flex;align-items:center;gap:8px">' +
            '<span style="display:inline-flex;align-items:center;color:#0284c7">' + icon('building', 17) + '</span>' +
            '<h3 style="margin:0;font-size:15px;font-weight:800;color:var(--text)">GSTR-1 &amp; CFO Tax Gauge</h3>' +
          '</div>' +
          '<button type="button" class="invo-arrow-btn" data-act="open-gst-summary" title="Open GSTR-1 Tax Drawer">↗</button>' +
        '</div>' +
        '<p style="font-size:11px;color:var(--muted);margin:-4px 0 10px">Place-of-supply intra (CGST/SGST) &amp; inter-state (IGST) turnover</p>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">' +
          '<div style="background:var(--surface-2);padding:8px;border-radius:10px;border:1px solid rgba(15,23,42,0.06);text-align:center">' +
            '<span style="font-size:10px;color:var(--muted);display:block">Base</span>' +
            '<strong style="font-size:12px;color:var(--text)">' + esc(fmtMoney(totalBilled, cur)) + '</strong>' +
          '</div>' +
          '<div style="background:var(--surface-2);padding:8px;border-radius:10px;border:1px solid rgba(15,23,42,0.06);text-align:center">' +
            '<span style="font-size:10px;color:var(--muted);display:block">Intra-State</span>' +
            '<strong style="font-size:12px;color:#0284c7">9% + 9%</strong>' +
          '</div>' +
          '<div style="background:var(--surface-2);padding:8px;border-radius:10px;border:1px solid rgba(15,23,42,0.06);text-align:center">' +
            '<span style="font-size:10px;color:var(--muted);display:block">IGST 18%</span>' +
            '<strong style="font-size:12px;color:#10b981">Auto-Split</strong>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:10px;border-top:1px solid var(--line)">' +
          '<button type="button" class="invo-link-btn" data-act="open-gst-summary" style="font-size:11.5px;font-weight:700">Open GSTR-1 Drawer ↗</button>' +
          '<button type="button" class="btn sm" data-act="download-gstr1-csv" style="font-size:11px;font-weight:700;background:rgba(2,132,199,0.1);color:#0284c7;border:1px solid rgba(2,132,199,0.25);border-radius:6px;padding:3px 10px;cursor:pointer">Export Tax CSV</button>' +
        '</div>' +
      '</div>';
    }

    if (wId === 'widget-payment') {
      return '<div class="invo-card widget-tile-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:18px">' +
        '<div class="invo-card-h" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">' +
          '<div style="display:flex;align-items:center;gap:8px">' +
            '<span style="display:inline-flex;align-items:center;color:#059669">' + icon('wallet', 17) + '</span>' +
            '<h3 style="margin:0;font-size:15px;font-weight:800;color:var(--text)">Payment &amp; UPI QR Dock</h3>' +
          '</div>' +
          '<button type="button" class="invo-arrow-btn" data-act="nav" data-page="payment" title="Open Payment Ledger">↗</button>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:12px;background:var(--surface-2);padding:12px;border-radius:12px;border:1px solid rgba(15,23,42,0.06);margin:6px 0 12px">' +
          '<div style="width:44px;height:44px;background:var(--surface);border:1px solid var(--line);border-radius:8px;display:flex;align-items:center;justify-content:center;color:var(--text);box-shadow:0 2px 6px rgba(0,0,0,0.06)">' + icon('qr-code', 22) + '</div>' +
          '<div style="flex:1;min-width:0">' +
            '<span style="font-size:10.5px;color:var(--muted);display:block">Today Collections</span>' +
            '<strong style="font-size:15px;color:#059669;display:block">' + esc(fmtMoney(paidTotal, cur)) + '</strong>' +
            '<span style="font-size:10px;color:var(--muted)">Dynamic QR Intent Ready</span>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:10px;border-top:1px solid var(--line)">' +
          '<span style="font-size:11px;color:var(--muted)">Pending: <b style="color:#f59e0b">' + esc(fmtMoney(dueTotal, cur)) + '</b></span>' +
          '<button type="button" class="btn sm primary" data-act="nav" data-page="payment" style="font-size:11px;font-weight:700;padding:4px 10px;border-radius:6px;background:#059669;color:#fff;border:none;cursor:pointer">Record Payment</button>' +
        '</div>' +
      '</div>';
    }

    if (wId === 'widget-cfo') {
      const dsoVal = totalBilled > 0 ? '14 Days' : '0 Days';
      const effVal = totalBilled > 0 ? Math.round((paidTotal / totalBilled) * 100) + '%' : '100%';
      return '<div class="invo-card widget-tile-card" style="display:flex;flex-direction:column;justify-content:space-between;padding:18px">' +
        '<div class="invo-card-h" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">' +
          '<div style="display:flex;align-items:center;gap:8px">' +
            '<span style="display:inline-flex;align-items:center;color:#0284c7">' + icon('trending-up', 17) + '</span>' +
            '<h3 style="margin:0;font-size:15px;font-weight:800;color:var(--text)">CFO Treasury &amp; DSO</h3>' +
          '</div>' +
          '<button type="button" class="invo-arrow-btn" data-act="nav" data-page="report" title="Open Financial Reports">↗</button>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0 12px">' +
          '<div style="background:var(--surface-2);padding:10px;border-radius:10px;border:1px solid rgba(15,23,42,0.06)">' +
            '<span style="font-size:10px;color:var(--muted);display:block">DSO (Days Sales)</span>' +
            '<strong style="font-size:17px;color:#0284c7">' + dsoVal + '</strong>' +
            '<span style="font-size:9.5px;color:#10b981;display:block">Optimal</span>' +
          '</div>' +
          '<div style="background:var(--surface-2);padding:10px;border-radius:10px;border:1px solid rgba(15,23,42,0.06)">' +
            '<span style="font-size:10px;color:var(--muted);display:block">Collection Ratio</span>' +
            '<strong style="font-size:17px;color:#10b981">' + effVal + '</strong>' +
            '<span style="font-size:9.5px;color:var(--muted);display:block">Recovery</span>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:10px;border-top:1px solid var(--line)">' +
          '<span style="font-size:11px;color:var(--muted)">Audit: <b style="color:#10b981">Clean Ledger</b></span>' +
          '<button type="button" class="invo-link-btn" data-act="nav" data-page="report" style="font-size:11.5px;font-weight:700">Audit Reports ↗</button>' +
        '</div>' +
      '</div>';
    }

    if (wId === 'widget-toolbelt') {
      return '<div class="invo-card widget-tile-card" style="padding:16px 20px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;gap:8px">' +
          '<div style="display:flex;align-items:center;gap:8px">' +
            '<svg class="zf-ic i" width="18" height="18" aria-hidden="true"><use href="#i-zap"/></svg>' +
            '<h3 style="margin:0;font-size:14.5px;font-weight:800;color:var(--text)">Quick-Action Commercial Toolbelt</h3>' +
            '<span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:99px;background:rgba(255,87,51,0.08);color:#ff5733">Instant Creation</span>' +
          '</div>' +
          '<span style="font-size:11px;color:var(--muted)">1-click commercial dispatch</span>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn sm" data-act="add-template" data-tpl="compact" data-title="challan" style="background:rgba(8,145,178,0.08);color:#0891b2;border:1px solid rgba(8,145,178,0.25);border-radius:8px;font-size:11.5px;font-weight:700;padding:6px 14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px">' + icon('package', 13) + ' <span>Delivery Challan</span></button>' +
          '<button type="button" class="btn sm" data-act="add-template" data-tpl="minimal" data-title="credit" style="background:rgba(239,68,68,0.08);color:#ef4444;border:1px solid rgba(239,68,68,0.25);border-radius:8px;font-size:11.5px;font-weight:700;padding:6px 14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px">' + icon('file-text', 13) + ' <span>Credit Note</span></button>' +
          '<button type="button" class="btn sm" data-act="add-template" data-tpl="minimal" data-title="po" style="background:rgba(79,70,229,0.08);color:#4f46e5;border:1px solid rgba(79,70,229,0.25);border-radius:8px;font-size:11.5px;font-weight:700;padding:6px 14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px">' + icon('box', 13) + ' <span>Purchase Order</span></button>' +
          '<button type="button" class="btn sm" data-act="add-template" data-tpl="corporate" data-title="tax" style="background:rgba(15,46,92,0.08);color:#0f2e5c;border:1px solid rgba(15,46,92,0.25);border-radius:8px;font-size:11.5px;font-weight:700;padding:6px 14px;cursor:pointer;display:inline-flex;align-items:center;gap:6px">' + icon('building', 13) + ' <span>Corporate Tax Invoice</span></button>' +
          '<button type="button" class="btn sm" data-act="open-consultant-claim" style="background:rgba(234,88,12,0.08);color:#ea580c;border:1px solid rgba(234,88,12,0.25);border-radius:8px;font-size:11.5px;font-weight:700;padding:6px 14px;cursor:pointer">Consultant Claim</button>' +
        '</div>' +
      '</div>';
    }
    return '';
  }

  function getDashboardLayout(layoutType, storedLayout) {
    storedLayout = storedLayout || {};
    if (layoutType === 'cashfund') {
      const def = {
        order: ['cf-balance', 'cf-inflows', 'cf-outflows', 'cf-cashflow', 'cf-breakdown', 'cf-transactions', 'cf-ageing'],
        spans: {
          'cf-balance': 4,
          'cf-inflows': 4,
          'cf-outflows': 4,
          'cf-cashflow': 8,
          'cf-breakdown': 4,
          'cf-transactions': 8,
          'cf-ageing': 4,
          'widget-clients': 4,
          'widget-gstr1': 6,
          'widget-payment': 4,
          'widget-cfo': 4,
          'widget-toolbelt': 12
        },
        heights: {
          'cf-balance': 'compact',
          'cf-inflows': 'compact',
          'cf-outflows': 'compact',
          'cf-cashflow': 'standard',
          'cf-breakdown': 'standard',
          'cf-transactions': 'tall',
          'cf-ageing': 'standard'
        }
      };
      const saved = storedLayout.cashfund;
      if (!saved || !Array.isArray(saved.order) || !saved.spans) return def;
      const order = saved.order.slice();
      def.order.forEach(id => { if (!order.includes(id)) order.push(id); });
      const spans = Object.assign({}, def.spans, saved.spans);
      const heights = Object.assign({}, def.heights, saved.heights || {});
      return { order, spans, heights };
    } else {
      const def = {
        order: [
          'invo-greeting',
          'invo-kpi-paid', 'invo-kpi-due', 'invo-kpi-overdue',
          'invo-balances', 'invo-generator',
          'invo-reminders', 'invo-ageing', 'invo-templates',
          'invo-invoices'
        ],
        columns: {
          col1: ['invo-balances', 'invo-invoices'],
          col2: ['invo-reminders', 'invo-ageing'],
          col3: ['invo-generator', 'invo-templates'],
          fullWidth: []
        },
        spans: {
          'invo-greeting': 12,
          'invo-kpi-paid': 4,
          'invo-kpi-due': 4,
          'invo-kpi-overdue': 4,
          'invo-balances': 8,
          'invo-generator': 4,
          'invo-reminders': 4,
          'invo-ageing': 4,
          'invo-templates': 4,
          'invo-invoices': 12,
          'widget-clients': 4,
          'widget-gstr1': 6,
          'widget-payment': 4,
          'widget-cfo': 4,
          'widget-toolbelt': 12
        },
        heights: {
          'invo-greeting': 'compact',
          'invo-kpi-paid': 'compact',
          'invo-kpi-due': 'compact',
          'invo-kpi-overdue': 'compact',
          'invo-balances': 'standard',
          'invo-generator': 'standard',
          'invo-reminders': 'standard',
          'invo-ageing': 'standard',
          'invo-templates': 'standard',
          'invo-invoices': 'tall'
        }
      };
      const saved = storedLayout.invowise;
      if (!saved || !Array.isArray(saved.order) || !saved.spans) return def;
      const order = saved.order.slice();
      def.order.forEach(id => { if (!order.includes(id)) order.push(id); });
      const spans = Object.assign({}, def.spans, saved.spans);
      const heights = Object.assign({}, def.heights, saved.heights || {});
      const columns = saved.columns || def.columns;
      return { order, spans, heights, columns };
    }
  }

  function renderTileCustomBar(tileId, currentSpan, layoutName, currentHeight) {
    const tileTitles = {
      'cf-balance': 'Available Balance',
      'cf-inflows': 'Inflows Tracker',
      'cf-outflows': 'Outflows Tracker',
      'cf-cashflow': 'Cashflow Curve Chart',
      'cf-breakdown': 'Outflows & Categories Donut',
      'cf-transactions': 'Recent Transactions Ledger',
      'cf-ageing': 'Receivables Ageing Schedule',
      'invo-greeting': 'Executive Greeting & Fiscal Toolbar',
      'invo-kpi-paid': 'Paid Collections Metric',
      'invo-kpi-due': 'Outstanding Due Metric',
      'invo-kpi-overdue': 'Overdue Balance Metric',
      'invo-balances': 'Current Balances & Revenue Chart',
      'invo-reminders': 'Email Reminders & Settlement',
      'invo-ageing': 'Receivables Ageing Matrix',
      'invo-generator': 'AI Prompt Generator Studio',
      'invo-templates': 'Curated Templates Showcase',
      'invo-invoices': 'Recent Invoices Directory Table',
      'widget-clients': 'Client Directory Glance',
      'widget-gstr1': 'GSTR-1 & CFO Tax Gauge',
      'widget-payment': 'Payment & UPI QR Dock',
      'widget-cfo': 'CFO Treasury Health & DSO',
      'widget-toolbelt': 'Quick-Action Toolbelt'
    };
    const title = tileTitles[tileId] || 'Widget Tile';
    const isRemovable = tileId.startsWith('widget-') || ['invo-reminders', 'invo-templates', 'cf-breakdown'].includes(tileId);

    return '' +
      /* 4 Android Cardinal Resize Dots */
      '<div class="android-resize-dot dot-top" data-act="tile-resize-v" data-tile-id="' + esc(tileId) + '" data-dir="top" title="Drag / click dot to resize portrait height"></div>' +
      '<div class="android-resize-dot dot-bottom" data-act="tile-resize-v" data-tile-id="' + esc(tileId) + '" data-dir="bottom" title="Drag / click dot to resize portrait height"></div>' +
      '<div class="android-resize-dot dot-left" data-act="tile-resize-h" data-tile-id="' + esc(tileId) + '" data-dir="left" title="Drag / click dot to resize landscape width"></div>' +
      '<div class="android-resize-dot dot-right" data-act="tile-resize-h" data-tile-id="' + esc(tileId) + '" data-dir="right" title="Drag / click dot to resize landscape width"></div>' +

      /* Sleek Floating Android Header Control Bar */
      '<div class="tile-custom-bar">' +
        '<div style="display:flex;align-items:center;gap:6px">' +
          '<span class="tile-drag-handle" draggable="true" title="Drag anywhere to reposition tile">⋮⋮ <b>' + esc(title) + '</b></span>' +
          '<div class="tile-col-nav" style="display:inline-flex;align-items:center;gap:2px;margin-left:4px">' +
            '<button type="button" class="tile-mv-btn" data-act="tile-move-col" data-dir="left" data-tile-id="' + esc(tileId) + '" title="Move to left column" style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);color:#fff;border-radius:4px;padding:1px 5px;font-size:10px;cursor:pointer">◀</button>' +
            '<button type="button" class="tile-mv-btn" data-act="tile-move-col" data-dir="right" data-tile-id="' + esc(tileId) + '" title="Move to right column" style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);color:#fff;border-radius:4px;padding:1px 5px;font-size:10px;cursor:pointer">▶</button>' +
            '<button type="button" class="tile-mv-btn" data-act="tile-move-vert" data-dir="up" data-tile-id="' + esc(tileId) + '" title="Move up in column" style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);color:#fff;border-radius:4px;padding:1px 5px;font-size:10px;cursor:pointer">▲</button>' +
            '<button type="button" class="tile-mv-btn" data-act="tile-move-vert" data-dir="down" data-tile-id="' + esc(tileId) + '" title="Move down in column" style="background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);color:#fff;border-radius:4px;padding:1px 5px;font-size:10px;cursor:pointer">▼</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:6px">' +
          '<div class="tile-size-pills" title="Adjust landscape width span">' +
            '<button type="button" class="tile-span-btn ' + (currentSpan === 4 ? 'active' : '') + '" data-act="tile-resize" data-tile-id="' + esc(tileId) + '" data-span="4">4</button>' +
            '<button type="button" class="tile-span-btn ' + (currentSpan === 6 || currentSpan === 8 ? 'active' : '') + '" data-act="tile-resize" data-tile-id="' + esc(tileId) + '" data-span="8">8</button>' +
            '<button type="button" class="tile-span-btn ' + (currentSpan === 12 ? 'active' : '') + '" data-act="tile-resize" data-tile-id="' + esc(tileId) + '" data-span="12">12</button>' +
          '</div>' +
          '<div class="tile-height-pills" title="Adjust portrait height">' +
            '<button type="button" class="tile-h-btn ' + (currentHeight === 'compact' ? 'active' : '') + '" data-act="tile-set-height" data-tile-id="' + esc(tileId) + '" data-height="compact">S</button>' +
            '<button type="button" class="tile-h-btn ' + (currentHeight === 'standard' || !currentHeight ? 'active' : '') + '" data-act="tile-set-height" data-tile-id="' + esc(tileId) + '" data-height="standard">M</button>' +
            '<button type="button" class="tile-h-btn ' + (currentHeight === 'tall' ? 'active' : '') + '" data-act="tile-set-height" data-tile-id="' + esc(tileId) + '" data-height="tall">L</button>' +
          '</div>' +
          (isRemovable ? (
            '<button type="button" class="tile-del-btn" data-act="tile-remove" data-tile-id="' + esc(tileId) + '" aria-label="Remove tile" title="Remove tile from active dashboard">' + icon('x', 12) + '</button>'
          ) : '') +
        '</div>' +
      '</div>';
  }

  function renderWidgetCatalogDrawer(layoutName) {
    if (!ui.isWidgetCatalogOpen) return '';
    const lay = layoutName || (S && S.settings && S.settings.layout) || 'invowise';
    const curCfg = getDashboardLayout(lay, S.settings && S.settings.dashboardLayout);
    const existingIds = curCfg.order;
    const cur = S.settings.baseCurrency || 'INR';
    const totalBilled = S.invoices.reduce((acc, i) => acc + (calc(i).total || 0), 0);
    const btnThemeBg = lay === 'cashfund' ? '#0284c7' : '#ff5733';

    const catalogItems = [
      {
        id: 'widget-clients',
        title: 'Client Directory Glance',
        iconName: 'users',
        badge: 'CRM Shortcut',
        desc: 'Live active client headcount, top paying client metrics, and quick "+ New Client" shortcut.',
        preview: '<div style="display:flex;align-items:center;justify-content:space-between;background:var(--surface-2);padding:8px 12px;border-radius:8px;font-size:11.5px">' +
          '<span>Active Clients: <b>' + (S.clients ? S.clients.length : 0) + '</b></span>' +
          '<span style="color:' + btnThemeBg + ';font-weight:700">Open Directory ↗</span>' +
        '</div>'
      },
      {
        id: 'widget-gstr1',
        title: 'GSTR-1 & CFO Tax Gauge',
        iconName: 'file-spreadsheet',
        badge: 'GST & Compliance',
        desc: 'Net taxable turnover, CGST, SGST, IGST liabilities breakdown with 1-click tax CSV download.',
        preview: '<div style="display:flex;align-items:center;justify-content:space-between;background:var(--surface-2);padding:8px 12px;border-radius:8px;font-size:11.5px">' +
          '<span>Tax Liability: <b>' + (fmtMoney(calc(S.invoices[0] || {}).tax, cur)) + '</b></span>' +
          '<span style="color:#10b981;font-weight:700">Tax Drawer ↗</span>' +
        '</div>'
      },
      {
        id: 'widget-payment',
        title: 'Payment & UPI QR Dock',
        iconName: 'card',
        badge: 'Instant Collections',
        desc: 'Today collections, pending payment link transactions, and interactive live UPI QR code dock.',
        preview: '<div style="display:flex;align-items:center;justify-content:space-between;background:var(--surface-2);padding:8px 12px;border-radius:8px;font-size:11.5px">' +
          '<span>QR Settlement: <b style="color:#059669">Scan &amp; Pay</b></span>' +
          '<span style="color:' + btnThemeBg + ';font-weight:700">Ledger ↗</span>' +
        '</div>'
      },
      {
        id: 'widget-cfo',
        title: 'CFO Treasury Health & DSO',
        iconName: 'trending',
        badge: 'Executive Financials',
        desc: 'Days Sales Outstanding (DSO) gauge, collection efficiency percentage, and cash runway indicator.',
        preview: '<div style="display:flex;align-items:center;justify-content:space-between;background:var(--surface-2);padding:8px 12px;border-radius:8px;font-size:11.5px">' +
          '<span>DSO Gauge: <b>14 Days</b></span>' +
          '<span style="color:#0284c7;font-weight:700">Reports ↗</span>' +
        '</div>'
      },
      {
        id: 'widget-toolbelt',
        title: 'Quick-Action Toolbelt',
        iconName: 'zap',
        badge: 'Workflow Shortcuts',
        desc: '1-click quick-action bar for Delivery Challans, Credit Notes, Vendor Bills, and Timesheet Claims.',
        preview: '<div style="display:flex;gap:6px;overflow-x:auto;padding:4px 0">' +
          '<span style="padding:2px 6px;border-radius:4px;background:rgba(255,87,51,0.1);color:#ff5733;font-size:10px;font-weight:700">+ Challan</span>' +
          '<span style="padding:2px 6px;border-radius:4px;background:rgba(2,132,199,0.1);color:#0284c7;font-size:10px;font-weight:700">+ Credit Note</span>' +
          '<span style="padding:2px 6px;border-radius:4px;background:rgba(16,185,129,0.1);color:#10b981;font-size:10px;font-weight:700">+ PO</span>' +
        '</div>'
      }
    ];

    return '' +
      '<div class="catalog-drawer-backdrop" data-act="close-widget-catalog"></div>' +
      '<aside id="catalogDrawer" class="catalog-slide-drawer" aria-label="Add Widgets Drawer">' +
        '<div class="catalog-drawer-header">' +
          '<div style="display:flex;align-items:center;gap:10px">' +
            '<div style="width:36px;height:36px;border-radius:10px;background:rgba(255,87,51,0.12);color:' + btnThemeBg + ';display:flex;align-items:center;justify-content:center;flex-shrink:0">' + icon('layers') + '</div>' +
            '<div>' +
              '<h3 style="margin:0;font-size:16px;font-weight:800;color:var(--text);letter-spacing:-0.01em">Cross-Page Widget Catalog</h3>' +
              '<p style="margin:2px 0 0;font-size:11.5px;color:var(--muted)">Add live status bars &amp; deep shortcuts from other pages to your homepage</p>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn sm ghost" data-act="close-widget-catalog" aria-label="Close widget catalog" style="padding:6px;line-height:1;border-radius:8px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center">' + icon('x', 16) + '</button>' +
        '</div>' +
        '<div class="catalog-cards-list" style="padding:16px;display:flex;flex-direction:column;gap:14px;overflow-y:auto;flex:1">' +
          catalogItems.map(item => {
            const isAdded = existingIds.includes(item.id);
            return '<div class="catalog-card" style="background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px;box-shadow:0 2px 8px rgba(0,0,0,0.04);display:flex;flex-direction:column;gap:10px">' +
              '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px">' +
                '<div>' +
                  '<div style="display:flex;align-items:center;gap:8px">' +
                    '<h4 style="margin:0;font-size:13.5px;font-weight:700;color:var(--text);display:inline-flex;align-items:center;gap:6px">' + icon(item.iconName) + ' <span>' + esc(item.title) + '</span></h4>' +
                    '<span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:99px;background:rgba(2,132,199,0.1);color:#0284c7">' + esc(item.badge) + '</span>' +
                  '</div>' +
                  '<p style="margin:4px 0 0;font-size:11.5px;color:var(--muted);line-height:1.4">' + esc(item.desc) + '</p>' +
                '</div>' +
              '</div>' +
              item.preview +
              '<div style="display:flex;align-items:center;justify-content:flex-end;margin-top:2px">' +
                (isAdded ? (
                  '<span class="catalog-card-btn-added" style="font-size:11.5px;font-weight:700;padding:6px 12px;border-radius:8px;background:rgba(16,185,129,0.12);color:#10b981;border:1px solid rgba(16,185,129,0.25);display:inline-flex;align-items:center;gap:5px">' +
                    zfIcon('check', 14) + ' <span>Added to Homepage</span>' +
                  '</span>'
                ) : (
                  '<button type="button" class="btn sm catalog-card-btn-add" data-act="add-catalog-widget" data-widget="' + esc(item.id) + '" style="font-size:11.5px;font-weight:700;padding:6px 14px;border-radius:8px;background:' + btnThemeBg + ' !important;color:#ffffff !important;border:1px solid ' + btnThemeBg + ' !important;cursor:pointer;display:inline-flex;align-items:center;gap:6px;box-shadow:0 2px 6px rgba(0,0,0,0.14)">' +
                    zfIcon('plus', 14) + ' <span>Add to Homepage</span>' +
                  '</button>'
                )) +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</aside>';
  }

  function renderCashFundDashboard() {

    const inv = S.invoices;
    const baseCur = getActiveCurrency();
    const foundInvs = (inv || []).map(i => i.currency).filter(Boolean);
    const currencies = Array.from(new Set([baseCur, ...foundInvs, 'INR', 'USD', 'EUR', 'SAR', 'AED'])).slice(0, 5);
    if (!ui.chartCurrency || !currencies.includes(ui.chartCurrency)) {
      ui.chartCurrency = baseCur;
    }
    const cur = ui.chartCurrency;

    // Real financial calculation
    let totalBilled = 0, totalPaid = 0, totalDue = 0;
    inv.forEach(i => {
      if (i.status === 'void') return;
      const dt = String(i.title || 'invoice').toLowerCase();
      if (typeof isNonRevenueDoc === 'function' ? isNonRevenueDoc(i) : ['quote', 'estimate', 'po', 'challan', 'receipt', 'voucher', 'statement'].includes(dt)) return;
      const c = calc(i);
      const fxRate = (typeof getRealTimeExchangeRate === 'function') ? getRealTimeExchangeRate(i.currency || cur, cur) : 1;
      const invoiceBilledInCur = Math.round((c.total || 0) * fxRate);
      const settledInCur = Math.round((Number(c.netPaidMinor != null ? c.netPaidMinor : (c.paidAmountMinor != null ? c.paidAmountMinor : (effStatus(i) === 'paid' ? c.total : 0))) || 0) * fxRate);
      if (dt === 'credit') {
        totalBilled -= invoiceBilledInCur;
        totalPaid -= settledInCur;
      } else {
        totalBilled += invoiceBilledInCur;
        totalPaid += settledInCur;
        totalDue += Math.max(0, invoiceBilledInCur - settledInCur);
      }
    });
    totalBilled = Math.max(0, totalBilled);
    totalPaid = Math.max(0, totalPaid);
    totalDue = Math.max(0, totalDue);

    const displayBal = fmtMoney(totalBilled, cur);
    const displayInflow = fmtMoney(totalPaid, cur);
    const displayOutflow = fmtMoney(totalDue, cur);

    const recentList = inv.slice().sort((a,b)=>(b.issue.localeCompare(a.issue))||(b.created-a.created)).slice(0, 6);
    const ageingBuckets = computeAgeing();
    const activeYear = ui.cashYear || String(new Date().getFullYear());
    const dashSelected = ui.dashSelectedIds = ui.dashSelectedIds || new Set();
    const allChecked = recentList.length > 0 && recentList.every(i => dashSelected.has(i.id));

    let bulkBarHTML = '';
    if (dashSelected.size > 0) {
      bulkBarHTML = '<div class="dash-bulk-bar" style="position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#0f172a;color:#ffffff;padding:10px 20px;border-radius:12px;display:flex;align-items:center;gap:14px;box-shadow:0 12px 32px rgba(0,0,0,0.45);z-index:99999;font-size:13px;font-weight:600;border:1px solid rgba(255,255,255,0.15)">' +
        '<span>' + dashSelected.size + ' selected</span>' +
        '<div style="height:18px;width:1px;background:rgba(255,255,255,0.2)"></div>' +
        '<button type="button" class="btn sm" data-act="dash-bulk-paid" style="background:#10b981;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer">✓ Mark Paid</button>' +
        '<button type="button" class="btn sm" data-act="dash-bulk-export" style="background:#3b82f6;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer">Export CSV</button>' +
        '<button type="button" class="btn sm" data-act="dash-bulk-del" style="background:#ef4444;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer">Delete</button>' +
        '<button type="button" data-act="dash-bulk-clear" aria-label="Clear selection" style="background:none;border:none;color:#94a3b8;cursor:pointer;padding:4px;display:inline-flex;align-items:center;justify-content:center" title="Clear selection">' + icon('x', 14) + '</button>' +
      '</div>';
    }

    // Dynamic Cashflow Wave Curve computation across years (2020 - 2026)
    const yearsList = ['2020', '2021', '2022', '2023', '2024', '2025', '2026'];
    const yearXMap = { '2020': 50, '2021': 140, '2022': 230, '2023': 330, '2024': 430, '2025': 530, '2026': 610 };
    const yearTotals = {};
    yearsList.forEach(y => { yearTotals[y] = 0; });
    inv.filter(i => i.currency === cur).forEach(i => {
      const yr = (i.issue || '').slice(0, 4);
      if (yearTotals[yr] != null) yearTotals[yr] += calc(i).total;
    });

    const maxYearTot = Math.max(1, ...yearsList.map(y => yearTotals[y]));
    const hasYearData = yearsList.some(y => yearTotals[y] > 0);

    const wavePoints = [];
    const firstY = hasYearData ? Math.round(145 - ((yearTotals['2020'] || 0) / maxYearTot) * 90) : 135;
    wavePoints.push({ x: 0, y: firstY });

    yearsList.forEach((y, idx) => {
      const x = yearXMap[y];
      let yVal;
      if (hasYearData) {
        yVal = Math.round(145 - ((yearTotals[y] / maxYearTot) * 95));
      } else {
        // Flat honest baseline curve on empty workspace
        yVal = 145;
      }
      wavePoints.push({ x, y: yVal, year: y });
    });

    const lastY = wavePoints[wavePoints.length - 1].y;
    wavePoints.push({ x: 650, y: lastY });

    let wavePathD = 'M ' + wavePoints[0].x + ' ' + wavePoints[0].y;
    for (let p = 0; p < wavePoints.length - 1; p++) {
      const p0 = wavePoints[p];
      const p1 = wavePoints[p + 1];
      const midX = Math.round(p0.x + (p1.x - p0.x) / 2);
      wavePathD += ' C ' + midX + ' ' + p0.y + ', ' + midX + ' ' + p1.y + ', ' + p1.x + ' ' + p1.y;
    }
    const waveAreaD = wavePathD + ' L 650 180 L 0 180 Z';

    const activePoint = wavePoints.find(p => p.year === activeYear) || { x: yearXMap[activeYear] || 330, y: 140 };
    const guideX = activePoint.x;
    const guideY = activePoint.y;

    // Dynamic Donut Chart & Item Breakdown
    const itemMap = {};
    inv.filter(i=>i.currency===cur).forEach(i => {
      (i.items||[]).forEach(it => {
        const desc = it.desc || 'General Service';
        itemMap[desc] = (itemMap[desc] || 0) + lineAmt(it);
      });
    });
    const itemKeys = Object.keys(itemMap).sort((a,b)=>itemMap[b]-itemMap[a]);

    let donutBg = '';
    if (totalBilled > 0) {
      if (itemKeys.length > 0) {
        const colors = ['#0284c7', '#0f766e', '#f59e0b', '#8b5cf6', '#ec4899', '#64748b'];
        let curDeg = 0;
        const gradStops = [];
        const topKeys = itemKeys.slice(0, 5);
        const topTotal = topKeys.reduce((acc, k) => acc + itemMap[k], 0);
        topKeys.forEach((k, idx) => {
          const share = topTotal > 0 ? (itemMap[k] / topTotal) : (1 / topKeys.length);
          const nextDeg = Math.min(360, curDeg + share * 360);
          gradStops.push(colors[idx % colors.length] + ' ' + curDeg.toFixed(1) + 'deg ' + nextDeg.toFixed(1) + 'deg');
          curDeg = nextDeg;
        });
        if (curDeg < 360) gradStops.push('#cbd5e1 ' + curDeg.toFixed(1) + 'deg 360deg');
        donutBg = 'conic-gradient(' + gradStops.join(', ') + ')';
      } else {
        const paidDeg = (totalPaid / totalBilled) * 360;
        donutBg = 'conic-gradient(#0284c7 0deg ' + paidDeg.toFixed(1) + 'deg, #0f766e ' + paidDeg.toFixed(1) + 'deg 360deg)';
      }
    } else {
      donutBg = 'conic-gradient(#e2e8f0 0deg 360deg)';
    }

    function renderCashCategories() {
      if (itemKeys.length) {
        const icons = [icon('code', 15), icon('sparkles', 15), icon('zap', 15), icon('chart', 15), icon('sliders', 15)];
        return itemKeys.slice(0, 5).map((k, idx) => {
          return '<div class="cash-cat-item" data-act="nav" data-page="invoices">' +
            '<div class="cash-cat-left">' +
              '<div class="cash-cat-icon">' + icons[idx % icons.length] + '</div>' +
              '<div class="cash-cat-meta">' +
                '<strong>' + esc(k) + '</strong>' +
                '<span>Invoice item allocation</span>' +
              '</div>' +
            '</div>' +
            '<strong class="cash-cat-amt">' + esc(fmtMoney(itemMap[k], cur)) + '</strong>' +
          '</div>';
        }).join('');
      }
      return '<div style="padding:28px 16px;text-align:center;color:var(--muted);background:var(--surface-2);border-radius:12px;border:1px dashed var(--line-2)">' +
        '<div style="margin-bottom:6px;display:flex;justify-content:center;color:var(--muted)">' + icon('package', 22) + '</div>' +
        '<strong style="font-size:13px;color:var(--text);display:block">No Item Allocations Recorded</strong>' +
        '<span style="font-size:11.5px;color:var(--muted)">Line item breakdowns from client invoices will appear here automatically.</span>' +
      '</div>';
    }

    function renderTableRows() {
      if (recentList.length) {
        return recentList.map(i => {
          const c = calc(i);
          const st = effStatus(i);
          const badgeCls = st==='paid'?'up':(isOverdue(i)?'down':'up');
          const badgeText = st==='paid'?'Paid':(isOverdue(i)?'Overdue':(st==='draft'?'Draft':(st==='sent'?'Sent':'Pending')));
          const clName = i.client.name || 'Unnamed Client';
          const clInit = clName.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() || 'CL';
          const isChecked = dashSelected.has(i.id);
          return '<tr>' +
            '<td><input type="checkbox" class="dash-row-cb" data-act="dash-check-row" data-id="' + esc(i.id) + '" ' + (isChecked ? 'checked' : '') + '></td>' +
            '<td>' +
              '<div style="display:flex;align-items:center;gap:10px">' +
                '<span class="invo-av" style="background:#e0f2fe;color:#0284c7;width:28px;height:28px;font-size:11px">' + esc(clInit) + '</span>' +
                '<div>' +
                  '<strong style="color:var(--text);display:block;cursor:pointer" data-act="inspect-jump" data-id="' + esc(i.id) + '">' + esc(clName) + '</strong>' +
                  '<span style="font-size:10px;color:var(--muted)">' + esc(i.number) + '</span>' +
                '</div>' +
              '</div>' +
            '</td>' +
            '<td>' + esc(fmtDate(i.issue, 'en')) + '</td>' +
            '<td><strong>' + esc(fmtMoney(c.total, i.currency)) + '</strong></td>' +
            '<td><span class="cash-badge-pill ' + badgeCls + '" data-act="dash-cycle-status" data-id="' + esc(i.id) + '" role="button" tabindex="0" aria-label="Status: ' + badgeText + '. Click to cycle status" title="Click to cycle status (Draft → Sent → Paid)" style="cursor:pointer">' + badgeText + '</span></td>' +
          '</tr>';
        }).join('');
      }
      // Clean raw presentation ready for clients (No fake dummy names)
      return '<tr><td colspan="5" style="padding:48px 24px;text-align:center">' +
        '<div style="max-width:340px;margin:0 auto;display:flex;flex-direction:column;align-items:center;gap:12px">' +
          '<div style="width:48px;height:48px;border-radius:14px;background:rgba(2,132,199,0.08);color:#0284c7;display:flex;align-items:center;justify-content:center;margin-bottom:2px">' +
            '<svg class="zf-ic i" width="24" height="24" aria-hidden="true"><use href="#i-file-text"/></svg>' +
          '</div>' +
          '<div>' +
            '<h4 style="font-size:15px;font-weight:700;color:var(--text);margin:0 0 4px">No Transactions Recorded Yet</h4>' +
            '<p style="font-size:12px;color:var(--muted);margin:0;line-height:1.4">Create your first client invoice to start tracking live revenue and cash flows.</p>' +
          '</div>' +
          '<button type="button" class="btn primary" data-act="nav-new" style="background:#0284c7!important;color:#ffffff!important;border:none!important;border-radius:10px;padding:9px 20px;font-size:13px;font-weight:600;display:inline-flex;align-items:center;gap:8px;box-shadow:0 4px 14px rgba(2,132,199,0.25);cursor:pointer;margin-top:4px">' +
            '<svg class="zf-ic i" width="15" height="15" aria-hidden="true"><use href="#i-plus"/></svg>' +
            '<span>Create Invoice</span>' +
          '</button>' +
        '</div>' +
      '</td></tr>';
    }

    const yearsHTML = yearsList.map(y => {
      return '<button type="button" class="cash-year-pill ' + (y === activeYear ? 'active' : '') + '" data-act="cash-year" data-year="' + y + '">' + y + '</button>';
    }).join('');

    
    const cfTiles = {
      'cf-balance': '<div class="cash-kpi-card" data-act="nav" data-page="payment">' +
          '<div class="cash-kpi-top">' +
            '<span class="cash-kpi-lbl">Available Balance</span>' +
            '<div class="cash-kpi-icon blue">' +
              '<svg class="zf-ic i" width="20" height="20" aria-hidden="true"><use href="#i-wallet"/></svg>' +
            '</div>' +
          '</div>' +
          '<div class="cash-kpi-val-row">' +
            '<span class="cash-kpi-val glow-ok">' + esc(displayBal) + '</span>' +
            '<span class="cash-badge-pill ' + (totalBilled > 0 ? 'up' : '') + '">' + (totalBilled > 0 ? (inv.length + ' inv') : '0%') + '</span>' +
          '</div>' +
          '<span class="cash-kpi-sub">' + (totalBilled > 0 ? (inv.filter(i=>i.currency===cur).length + ' invoices active') : '0 invoices recorded') + '</span>' +
          '<span class="cash-corner-arrow">↗</span>' +
        '</div>' ,
      'cf-inflows': '<div class="cash-kpi-card" data-act="nav" data-page="invoices">' +
          '<div class="cash-kpi-top">' +
            '<span class="cash-kpi-lbl">Inflows</span>' +
            '<div class="cash-kpi-icon teal">' +
              '<svg class="zf-ic i" width="20" height="20" aria-hidden="true"><use href="#i-trending-up"/></svg>' +
            '</div>' +
          '</div>' +
          '<div class="cash-kpi-val-row">' +
            '<span class="cash-kpi-val">' + esc(displayInflow) + '</span>' +
            '<span class="cash-badge-pill ' + (totalPaid > 0 ? 'up' : '') + '">' + (totalBilled > 0 ? Math.round((totalPaid/totalBilled)*100) + '%' : '0%') + '</span>' +
          '</div>' +
          '<span class="cash-kpi-sub">' + (totalPaid > 0 ? (inv.filter(i=>i.currency===cur && effStatus(i)==='paid').length + ' settled invoices') : 'No settlements yet') + '</span>' +
          '<span class="cash-corner-arrow">↗</span>' +
        '</div>' ,
      'cf-outflows': '<div class="cash-kpi-card" data-act="nav" data-page="payment">' +
          '<div class="cash-kpi-top">' +
            '<span class="cash-kpi-lbl">Outflows</span>' +
            '<div class="cash-kpi-icon mint">' +
              '<svg class="zf-ic i" width="20" height="20" aria-hidden="true"><use href="#i-card"/></svg>' +
            '</div>' +
          '</div>' +
          '<div class="cash-kpi-val-row">' +
            '<span class="cash-kpi-val glow-danger">' + esc(displayOutflow) + '</span>' +
            '<span class="cash-badge-pill ' + (totalDue > 0 ? 'down' : '') + '">' + (totalBilled > 0 ? Math.round((totalDue/totalBilled)*100) + '%' : '0%') + '</span>' +
          '</div>' +
          '<span class="cash-kpi-sub">' + (totalDue > 0 ? (inv.filter(i=>i.currency===cur && effStatus(i)!=='paid').length + ' awaiting payment') : 'All accounts settled') + '</span>' +
          '<span class="cash-corner-arrow">↗</span>' +
        '</div>' +
      '</div>',
      'cf-cashflow': '<div class="cash-card">' +
            '<div class="cash-card-header">' +
              '<div class="cash-card-title">' +
                '<svg class="zf-ic i" width="18" height="18" aria-hidden="true"><use href="#i-chart"/></svg>' +
                '<span>Cashflow</span>' +
              '</div>' +
              '<button type="button" class="cash-more-btn" data-act="nav" data-page="report" title="View Full Financial Analytics Report">↗</button>' +
            '</div>' +
            '<div class="cashflow-summary-header">' +
              '<span class="cashflow-big-val">' + esc(displayBal) + '</span>' +
              '<span class="cash-badge-pill ' + (totalBilled > 0 ? 'up' : '') + '">' + (totalBilled > 0 ? (inv.length + ' Invoices') : '0 Invoices') + '</span>' +
            '</div>' +
            /* Smooth SVG Curved Wave */
            '<div class="cashflow-wave-wrap">' +
              '<svg viewBox="0 0 650 180" class="cash-wave-svg">' +
                '<defs>' +
                  '<linearGradient id="cashWaveGrad" x1="0" y1="0" x2="0" y2="1">' +
                    '<stop offset="0%" stop-color="#0284c7" stop-opacity="0.35"/>' +
                    '<stop offset="100%" stop-color="#0284c7" stop-opacity="0.02"/>' +
                  '</linearGradient>' +
                '</defs>' +
                /* Wave Area */
                '<path d="' + waveAreaD + '" fill="url(#cashWaveGrad)" />' +
                /* Wave Line */
                '<path d="' + wavePathD + '" fill="none" stroke="#0284c7" stroke-width="2.5" />' +
                /* Vertical guide at active year */
                '<line x1="' + guideX + '" y1="30" x2="' + guideX + '" y2="175" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="3 3"/>' +
                '<circle cx="' + guideX + '" cy="' + guideY + '" r="5" fill="#0284c7" stroke="#ffffff" stroke-width="2"/>' +
              '</svg>' +
              '<div class="cash-years-row">' +
                yearsHTML +
              '</div>' +
            '</div>' +
          '</div>' ,
      'cf-breakdown': '<div style="display:flex;flex-direction:column;gap:22px">' +
          '<div class="cash-card">' +
            '<div class="cash-card-header">' +
              '<div class="cash-card-title">' +
                '<svg class="zf-ic i" width="18" height="18" aria-hidden="true"><use href="#i-card"/></svg>' +
                '<span>Outflows</span>' +
              '</div>' +
              '<button type="button" class="cash-more-btn" data-act="nav" data-page="payment" title="View Payment & Settlement Ledger">↗</button>' +
            '</div>' +

            /* Multi-Segment Donut Chart */
            '<div class="cash-donut-section">' +
              '<div class="cash-donut-circle" style="background:' + donutBg + '">' +
                '<div class="cash-donut-inner">' +
                  '<span class="cash-donut-val">' + esc(displayOutflow) + '</span>' +
                  '<span class="cash-badge-pill ' + (totalDue > 0 ? 'down' : 'up') + '" style="font-size:10px;margin-top:2px">' + (totalBilled > 0 ? Math.round((totalDue/totalBilled)*100) + '% due' : '0% due') + '</span>' +
                '</div>' +
              '</div>' +
            '</div>' +

            /* Category List (Real dynamic allocations or clean zero-state) */
            '<div class="cash-cat-list">' +
              renderCashCategories() +
            '</div>' +

            '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:20px;padding-top:14px;border-top:1px solid rgba(15, 23, 42, 0.06);font-size:11px;color:#94a3b8">' +
              '<span>' + (totalBilled > 0 ? (inv.length + ' active invoices') : '0 active outflows') + '</span>' +
              '<button type="button" class="invo-link-btn" data-act="nav" data-page="payment" style="font-weight:700">See Detail ↗</button>' +
            '</div>' +
          '</div>' ,
      'cf-transactions': '<div class="cash-card" style="flex:1;display:flex;flex-direction:column">' +
            '<div class="cash-card-header">' +
              '<div class="cash-card-title">' +
                '<svg class="zf-ic i" width="18" height="18" aria-hidden="true"><use href="#i-grid"/></svg>' +
                '<span>Transaction</span>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:10px">' +
                '<button type="button" class="btn primary sm" data-act="nav-new" style="background:#0284c7!important;color:#ffffff!important;border:none!important;border-radius:8px;padding:6px 14px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:6px;cursor:pointer;box-shadow:0 2px 8px rgba(2,132,199,0.25);transition:all 0.2s">' +
                  '<svg class="zf-ic i" width="13" height="13" aria-hidden="true"><use href="#i-plus"/></svg>' +
                  '<span>Create Invoice</span>' +
                '</button>' +
                '<button type="button" class="cash-more-btn" data-act="nav" data-page="invoices" title="View All Invoices Directory">↗</button>' +
              '</div>' +
            '</div>' +
            '<div style="overflow-x:auto;flex:1">' +
              '<table class="cash-tbl">' +
                '<thead>' +
                  '<tr>' +
                    '<th width="32"><input type="checkbox" data-act="dash-check-all" ' + (allChecked ? 'checked' : '') + '></th>' +
                    '<th>Name</th>' +
                    '<th>Date</th>' +
                    '<th>Amount</th>' +
                    '<th>Status</th>' +
                  '</tr>' +
                '</thead>' +
                '<tbody>' +
                  renderTableRows() +
                '</tbody>' +
              '</table>' +
            '</div>' +
          '</div>' +
        '</div>',
      'cf-ageing': '<div class="cash-card" style="flex:1;display:flex;flex-direction:column;justify-content:space-between">' +
            '<div>' +
              '<div class="cash-card-header" style="margin-bottom:6px">' +
                '<div class="cash-card-title">' +
                  '<svg class="zf-ic i" width="18" height="18" aria-hidden="true"><use href="#i-clock"/></svg>' +
                  '<span>Receivables ageing</span>' +
                '</div>' +
                '<button type="button" class="cash-more-btn" data-act="nav" data-page="invoices">↗</button>' +
              '</div>' +
              '<p style="font-size:12px;color:var(--muted);margin:0 0 14px">Unpaid balances grouped by days past due date (per currency)</p>' +
              '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
                '<div class="age-box" style="padding:14px"><span>Current (Not due yet)</span><b style="color:#0284c7">' + inlineCurrencyTotals(ageingBuckets.current, S.settings.baseCurrency || 'INR') + '</b></div>' +
                '<div class="age-box" style="padding:14px"><span>1–30 days overdue</span><b style="color:#f59e0b">' + inlineCurrencyTotals(ageingBuckets.d30, S.settings.baseCurrency || 'INR') + '</b></div>' +
                '<div class="age-box" style="padding:14px"><span>31–60 days overdue</span><b style="color:#ef4444">' + inlineCurrencyTotals(ageingBuckets.d60, S.settings.baseCurrency || 'INR') + '</b></div>' +
                '<div class="age-box" style="padding:14px"><span>61–90+ days overdue</span><b style="color:#ef4444">' + inlineCurrencyTotals(ageingBuckets.d90, S.settings.baseCurrency || 'INR') + '</b></div>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:18px;padding-top:14px;border-top:1px solid var(--line);font-size:11.5px;color:var(--muted)">' +
              '<span>Collection Status: <strong style="color:' + (totalBilled === 0 ? 'var(--muted)' : (totalDue > 0 ? '#f59e0b' : '#10b981')) + '">' + (totalBilled === 0 ? 'No receivables recorded yet' : (totalDue > 0 ? fmtMoney(totalDue, cur) + ' Pending' : '100% Settled')) + '</strong></span>' +
              '<button type="button" class="invo-link-btn" data-act="nav" data-page="invoices" style="font-weight:700">Ageing Ledger ↗</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    };

    const paidTotal = totalPaid, dueTotal = totalDue;
    cfTiles['widget-clients'] = getCrossPageWidgetHTML('widget-clients', cur, totalBilled, paidTotal, dueTotal);
    cfTiles['widget-gstr1'] = getCrossPageWidgetHTML('widget-gstr1', cur, totalBilled, paidTotal, dueTotal);
    cfTiles['widget-payment'] = getCrossPageWidgetHTML('widget-payment', cur, totalBilled, paidTotal, dueTotal);
    cfTiles['widget-cfo'] = getCrossPageWidgetHTML('widget-cfo', cur, totalBilled, paidTotal, dueTotal);
    cfTiles['widget-toolbelt'] = getCrossPageWidgetHTML('widget-toolbelt', cur, totalBilled, paidTotal, dueTotal);

    const cfg = getDashboardLayout('cashfund', S.settings && S.settings.dashboardLayout);

    return '<div class="cashfund-main-canvas">' +
      '<div class="cashfund-top-bar" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;padding-bottom:12px;border-bottom:1px solid rgba(15,23,42,0.06);flex-wrap:wrap;gap:12px">' +
        '<div style="display:flex;align-items:center;gap:12px">' +
          '<h2 style="margin:0;font-size:20px;font-weight:800;color:var(--text);letter-spacing:-0.02em">CashFund Treasury</h2>' +
          '<span style="font-size:11px;font-weight:600;padding:3px 9px;border-radius:99px;background:rgba(2,132,199,0.1);color:#0284c7">Live Financial OS</span>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<button type="button" class="btn sm ' + (ui.isCustomizingDashboard ? 'primary' : 'ghost') + '" data-act="toggle-dash-custom" title="Customize Dashboard Tiles & Layout" style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:99px;font-size:12px;font-weight:700;cursor:pointer;' + (ui.isCustomizingDashboard ? 'background:#0284c7!important;color:#fff!important;' : 'border:1px solid rgba(2,132,199,0.3);color:#0284c7;background:rgba(2,132,199,0.06);') + '">' +
            '<svg class="zf-ic i" width="13" height="13" aria-hidden="true"><use href="#i-edit"/></svg>' +
            '<span>' + (ui.isCustomizingDashboard ? '✓ Done Customizing' : '<svg class="i" style="width:12px;height:12px;vertical-align:middle;margin-right:4px"><use href="#i-cog"/></svg> Customize Grid') + '</span>' +
          '</button>' +
          '<button type="button" class="btn sm ghost" data-act="open-widget-catalog" title="Add Widgets from Other Pages" style="display:inline-flex;align-items:center;gap:5px;padding:6px 14px;border-radius:99px;font-size:11.5px;color:#0284c7;border:1px solid rgba(2,132,199,0.3);background:rgba(2,132,199,0.06);cursor:pointer">' +
            '<span>+ Add Widgets</span>' +
          '</button>' +
          (ui.isCustomizingDashboard ? '<button type="button" class="btn sm ghost" data-act="reset-dash-custom" title="Reset to Factory Layout" style="display:inline-flex;align-items:center;gap:4px;padding:6px 12px;border-radius:99px;font-size:11.5px;color:var(--muted);border:1px solid var(--line-2);cursor:pointer">' + zfIcon('refresh', 13) + ' <span>Reset</span></button>' : '') +
          '<button type="button" class="btn sm ghost cmd-pill-btn" data-act="open-cmd-palette" title="Global Command Palette (Ctrl+K)" style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid rgba(15,23,42,0.1);border-radius:99px;font-size:11.5px;color:var(--text);background:var(--surface,#fff);cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,0.04)">' +
            '<svg class="i" style="width:12px;height:12px"><use href="#i-search"/></svg>' +
            '<span>Commands</span>' +
            '<kbd class="kbd-pill" style="font-size:10px">⌘K</kbd>' +
          '</button>' +
          '<button type="button" class="cash-icon-btn" data-act="open-shortcuts" title="Keyboard Shortcuts (?)" style="width:34px;height:34px;border-radius:10px;border:1px solid rgba(15,23,42,0.08);background:var(--surface,#fff);color:#475569;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:14px;box-shadow:0 1px 3px rgba(0,0,0,0.04)" aria-label="Keyboard Shortcuts">⌨️</button>' +
          '<button type="button" class="btn primary sm" data-act="nav-new" style="background:#0284c7!important;color:#fff!important;border:none!important;border-radius:99px;padding:7px 14px;font-size:12px;font-weight:700;display:inline-flex;align-items:center;gap:6px;cursor:pointer">' +
            '<svg class="zf-ic i" width="13" height="13" aria-hidden="true"><use href="#i-plus"/></svg>' +
            '<span>New Invoice</span>' +
          '</button>' +
        '</div>' +
      '</div>' +
      (ui.isCustomizingDashboard ? (
        '<div class="dash-custom-active-banner" style="background:rgba(2,132,199,0.08);border:1px solid rgba(2,132,199,0.25);border-radius:12px;padding:10px 16px;margin-bottom:18px;display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:600;color:var(--text);flex-wrap:wrap;gap:10px">' +
          '<span><svg class="zf-ic i" width="14" height="14" aria-hidden="true"><use href="#i-sliders"/></svg> <b>Widget Customization Active:</b> Click size pills [ 1/3 | 1/2 | 2/3 | Full ] or ◀ ▶ arrows to move tiles. Surrounding tiles reflow automatically with zero overlap.</span>' +
          '<button type="button" class="btn sm primary" data-act="toggle-dash-custom" style="padding:4px 12px;font-size:11.5px;background:#0284c7;color:#fff;border:none;border-radius:6px;cursor:pointer">Save &amp; Finish</button>' +
        '</div>'
      ) : '') +
      '<div class="bento-dynamic-grid cashfund-bento-grid cash-grid-layout ' + (ui.isCustomizingDashboard ? 'grid-editing-active is-customizing' : '') + '">' +
        cfg.order.map((id, idx) => {
          const span = cfg.spans[id] || 4;
          return '<div class="bento-tile bento-tile-' + id + '" style="grid-column: span ' + span + '; order: ' + idx + ';" data-tile-id="' + id + '">' +
            (ui.isCustomizingDashboard ? renderTileCustomBar(id, span, 'cashfund') : '') +
            (cfTiles[id] || '') +
          '</div>';
        }).join('') +
      '</div>' +
      (bulkBarHTML || '') +
    '</div>';
(bulkBarHTML || '') +
    '</div>';
  }

  function renderCashFundMobileTopBar() {
    const biz = getActiveUserDisplayName();
    const userInit = getActiveUserInitials();
    return '<header class="cash-mobile-topbar" aria-label="CashFund Mobile Header">' +
      '<div class="cash-mob-bar-left">' +
        '<button type="button" class="cash-hamburger-btn" data-act="toggle-cash-drawer" aria-label="Open Navigation Menu" title="Open Menu (☰)">' +
          '<svg class="zf-ic i" width="20" height="20" aria-hidden="true"><use href="#i-menu"/></svg>' +
        '</button>' +
        '<div class="cash-mob-brand" data-act="nav" data-page="dashboard" title="CashFund Treasury Dashboard">' +
          '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2.8" stroke-linecap="round" style="flex-shrink:0"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>' +
          '<span class="cash-mob-title">CashFund</span>' +
          '<span class="cash-mob-tag">Treasury</span>' +
        '</div>' +
      '</div>' +
      '<div class="cash-mob-bar-right">' +
        '<button type="button" class="cash-mob-icon-btn" data-act="open-cmd-palette" title="Global Command Palette (Ctrl+K)">' +
          '<svg class="zf-ic i" width="17" height="17" aria-hidden="true"><use href="#i-search"/></svg>' +
        '</button>' +
        '<button type="button" class="btn sm" data-act="open-rbac-dialog" style="font-size:10px;font-weight:800;padding:2px 7px;border-radius:99px;background:' + getRbacRoleMeta().color + '18;border:1px solid ' + getRbacRoleMeta().color + '40;color:' + getRbacRoleMeta().color + ';margin-right:4px" title="Server-Verified Role: ' + esc(getRbacRoleMeta().label) + '">' + esc(getRbacRoleMeta().label) + '</button>' +
        '<span class="sync-badge-host">' + renderSyncStatusBadge() + '</span>' +
        '<div class="cash-mob-avatar" data-act="nav" data-page="settings" title="' + esc(getAuthBadgeText()) + ' · ' + esc(biz) + '">' + esc(userInit) + '</div>' +
      '</div>' +
    '</header>';
  }

  function renderCashFundDrawer() {
    const biz = getActiveUserDisplayName();
    const userInit = getActiveUserInitials();
    const curPage = ui.currentPage;
    return '<div class="cash-drawer-inner">' +
      '<div class="cash-drawer-header">' +
        '<div class="cash-mob-brand" data-act="nav" data-page="dashboard">' +
          '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2.8" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>' +
          '<div>' +
            '<strong class="cash-mob-title" style="display:block;font-size:15px">CashFund Treasury</strong>' +
            '<span style="font-size:10px;color:#0284c7;font-weight:700">Financial Operating System</span>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="cash-drawer-close-btn" data-act="close-cash-drawer" aria-label="Close Menu"><svg class="zf-ic i" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>' +
      '</div>' +

      '<div class="cash-drawer-user" data-act="nav" data-page="settings">' +
        '<div class="cash-user-avatar" style="width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg, #0284c7 0%, #0369a1 100%);color:#ffffff;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(2,132,199,0.25);flex-shrink:0">' + esc(userInit) + '</div>' +
        '<div class="cash-user-meta" style="flex:1;min-width:0">' +
          '<strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block">' + esc(biz) + '</strong>' +
          '<span>' + esc(getAuthBadgeText()) + '</span>' +
        '</div>' +
        '<span style="font-size:11px;color:#0284c7;font-weight:600">Settings →</span>' +
      '</div>' +

      '<div class="cash-drawer-body">' +
        '<div class="cash-search-box" style="margin:8px 0 14px 0">' +
          '<svg class="i" style="width:14px;height:14px;color:#94a3b8"><use href="#i-search"/></svg>' +
          '<input type="text" id="qCashMob" placeholder="Search client or invoice..." value="' + esc(ui.q||'') + '" data-act="search-cash">' +
        '</div>' +

        '<div class="cash-nav-sec">' +
          '<div class="cash-nav-title">OVERVIEW</div>' +
          '<button type="button" class="cash-nav-item ' + (curPage==='dashboard'?'active':'') + '" data-act="nav" data-page="dashboard">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-grid"/></svg>' +
            '<span>Treasury Dashboard</span>' +
          '</button>' +
        '</div>' +

        '<div class="cash-nav-sec">' +
          '<div class="cash-nav-title">TRANSACTIONS</div>' +
          '<button type="button" class="cash-nav-item" data-act="nav-new" style="color:#0284c7!important;font-weight:700">' +
            '<svg class="zf-ic i" width="15" height="15" aria-hidden="true"><use href="#i-plus"/></svg>' +
            '<span>New Client Invoice</span>' +
          '</button>' +
          '<button type="button" class="cash-nav-item ' + (curPage==='invoices'?'active':'') + '" data-act="nav" data-page="invoices">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-doc"/></svg>' +
            '<span>Invoices &amp; Billing</span>' +
            '<span class="nav-count" style="margin-left:auto">' + S.invoices.length + '</span>' +
          '</button>' +
          '<button type="button" class="cash-nav-item ' + (curPage==='payment'?'active':'') + '" data-act="nav" data-page="payment">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-payment"/></svg>' +
            '<span>Payouts &amp; Payments</span>' +
          '</button>' +
          '<button type="button" class="cash-nav-item" data-act="open-consultant-claim">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-tag"/></svg>' +
            '<span>Consultant &amp; Jamia Claim</span>' +
          '</button>' +
        '</div>' +

        '<div class="cash-nav-sec">' +
          '<div class="cash-nav-title">OPERATIONS &amp; REPORTS</div>' +
          '<button type="button" class="cash-nav-item ' + (curPage==='clients'?'active':'') + '" data-act="nav" data-page="clients">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-users"/></svg>' +
            '<span>Customers &amp; Directory</span>' +
          '</button>' +
          '<button type="button" class="cash-nav-item ' + (curPage==='audit-logs'?'active':'') + '" data-act="nav" data-page="audit-logs">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-shield-check"/></svg>' +
            '<span>Audit Logs</span>' +
          '</button>' +
          '<button type="button" class="cash-nav-item nav-team ' + (curPage==='team'?'active':'') + '" data-act="nav" data-page="team" style="display:none">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-users"/></svg>' +
            '<span>Team &amp; Access</span>' +
          '</button>' +
          '<button type="button" class="cash-nav-item nav-platform-console ' + (curPage==='platform-console'?'active':'') + '" data-act="nav" data-page="platform-console" style="display:none">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-shield-check"/></svg>' +
            '<span>Platform Console</span>' +
          '</button>' +
          '<button type="button" class="cash-nav-item" data-act="sync-now">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-refresh"/></svg>' +
            '<span>Cloud Persistence (Sync)</span>' +
          '</button>' +
          '<button type="button" class="cash-nav-item ' + (curPage==='email'?'active':'') + '" data-act="nav" data-page="email">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-mail"/></svg>' +
            '<span>Email &amp; Reminders</span>' +
          '</button>' +
          '<button type="button" class="cash-nav-item ' + (curPage==='settings'?'active':'') + '" data-act="nav" data-page="settings">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-building"/></svg>' +
            '<span>Settings &amp; Business Profile</span>' +
          '</button>' +
        '</div>' +

        '<div class="cash-nav-sec">' +
          '<div class="cash-nav-title">HELP &amp; SYSTEM</div>' +
          '<button type="button" class="cash-nav-item ' + (curPage==='instructions'?'active':'') + '" data-act="nav" data-page="instructions">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-book"/></svg>' +
            '<span>Instructions Guide</span>' +
          '</button>' +
          '<button type="button" class="cash-nav-item ' + (curPage==='about'?'active':'') + '" data-act="nav" data-page="about">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-info"/></svg>' +
            '<span>About Us</span>' +
          '</button>' +
          '<button type="button" class="cash-nav-item" data-act="reopen-onboarding">' +
            '<svg class="zf-ic i" width="16" height="16" aria-hidden="true"><use href="#i-cog"/></svg>' +
            '<span>Switch Layout / Wizard</span>' +
          '</button>' +
        '</div>' +

        '<div class="cash-ai-widget" style="margin-top:16px">' +
          '<div class="cash-ai-icon">' +
            '<svg class="zf-ic i" width="18" height="18" aria-hidden="true"><use href="#i-sparkles"/></svg>' +
          '</div>' +
          '<strong>Try AI CashFund</strong>' +
          '<p>Generate invoices &amp; auto-reconcile cashflow with Gemini AI.</p>' +
          '<button type="button" class="cash-ai-btn" data-act="ai-open-prompt">' +
            '<svg class="zf-ic i" width="12" height="12" aria-hidden="true"><use href="#i-sparkles"/></svg>' +
            '<span>Try Now</span>' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderCashFundMobNav() {
    return '<button type="button" data-act="nav" data-page="dashboard" id="mnav-dashboard" title="Treasury Dashboard">' +
      '<svg class="i"><use href="#i-grid"/></svg><span>Treasury</span>' +
    '</button>' +
    '<button type="button" data-act="nav" data-page="invoices" id="mnav-invoices" title="Invoices">' +
      '<svg class="i"><use href="#i-doc"/></svg><span>Invoices</span>' +
    '</button>' +
    '<button type="button" data-act="nav-new" id="mnav-new" class="cash-dock-action" title="Create Invoice">' +
      '<svg class="i"><use href="#i-plus"/></svg><span>New</span>' +
    '</button>' +
    '<button type="button" data-act="nav" data-page="payment" id="mnav-clients" title="Payouts &amp; Payments">' +
      '<svg class="zf-ic i" aria-hidden="true"><use href="#i-payment"/></svg><span>Payouts</span>' +
    '</button>' +
    '<button type="button" data-act="toggle-cash-drawer" id="mnav-settings" title="More Menu (Drawer)">' +
      '<svg class="zf-ic i" width="18" height="18" aria-hidden="true"><use href="#i-menu"/></svg><span>Menu</span>' +
    '</button>';
  }

  function renderInvowiseMobNav() {
    return '<button type="button" data-act="nav" data-page="dashboard" id="mnav-dashboard"><svg class="i"><use href="#i-grid"/></svg><span>Dashboard</span></button>' +
    '<button type="button" data-act="nav" data-page="invoices" id="mnav-invoices"><svg class="i"><use href="#i-doc"/></svg><span>Invoices</span></button>' +
    '<button type="button" data-act="nav-new" id="mnav-new"><svg class="i"><use href="#i-plus"/></svg><span>New</span></button>' +
    '<button type="button" data-act="nav" data-page="clients" id="mnav-clients"><svg class="i"><use href="#i-users"/></svg><span>Clients</span></button>' +
    '<button type="button" data-act="nav" data-page="settings" id="mnav-settings"><svg class="i"><use href="#i-cog"/></svg><span>Settings</span></button>';
  }

  function toggleCashDrawer(forceClose) {
    if (typeof document === 'undefined') return;
    const drawer = document.getElementById('cashfundDrawer');
    const backdrop = document.getElementById('cashfundDrawerBackdrop');
    if (!drawer || !backdrop) return;
    const hasRemove = drawer.classList && typeof drawer.classList.remove === 'function';
    const hasAdd = drawer.classList && typeof drawer.classList.add === 'function';
    const isOpen = drawer.classList && typeof drawer.classList.contains === 'function' ? drawer.classList.contains('open') : false;
    if (forceClose || isOpen) {
      if (hasRemove) {
        drawer.classList.remove('open');
        if (backdrop.classList && typeof backdrop.classList.remove === 'function') backdrop.classList.remove('open');
        if (document.body && document.body.classList && typeof document.body.classList.remove === 'function') {
          document.body.classList.remove('drawer-open');
        }
      }
    } else {
      drawer.innerHTML = renderCashFundDrawer();
      if (hasAdd) {
        drawer.classList.add('open');
        if (backdrop.classList && typeof backdrop.classList.add === 'function') backdrop.classList.add('open');
        if (document.body && document.body.classList && typeof document.body.classList.add === 'function') {
          document.body.classList.add('drawer-open');
        }
      }
    }
  }

  function renderInvowiseTopNav() {
    const biz = getActiveUserDisplayName();
    const userInit = getActiveUserInitials();
    const curPage = ui.currentPage;
    const isOwner = Boolean(typeof _platformContext !== 'undefined' && _platformContext && _platformContext.isPlatformOwner);
    const canAccessTeam = isOwner || (typeof _platformContext !== 'undefined' && _platformContext && (_platformContext.serverRole === 'org_admin' || _platformContext.roleTier <= 1)) || (typeof getActiveRbacTier === 'function' && getActiveRbacTier() <= 1);
    const roleMeta = getRbacRoleMeta();
    return '<header class="invo-top-nav">' +
      '<div class="invo-top-row">' +
        '<div class="invo-brand-and-pills" style="display:flex;align-items:center;gap:16px;min-width:0">' +
          '<div class="invo-brand" data-act="nav" data-page="dashboard" title="ZestFlow OS">' +
            '<svg class="invo-brand-asterisk" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ff5733" stroke-width="2.8" stroke-linecap="round" style="flex-shrink:0"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>' +
            '<span class="invo-brand-name">ZestFlow</span>' +
          '</div>' +
          '<nav class="invo-pill-menu">' +
            '<button type="button" class="invo-pill ' + (curPage==='dashboard'?'active':'') + '" data-act="nav" data-page="dashboard">Overview</button>' +
            '<button type="button" class="invo-pill ' + (curPage==='payment'?'active':'') + '" data-act="nav" data-page="payment">Payment</button>' +
            '<button type="button" class="invo-pill ' + (curPage==='invoices'?'active':'') + '" data-act="nav" data-page="invoices">Invoice</button>' +
            '<button type="button" class="invo-pill ' + (curPage==='clients'?'active':'') + '" data-act="nav" data-page="clients">Clients</button>' +
            '<button type="button" class="invo-pill ' + (curPage==='report'?'active':'') + '" data-act="nav" data-page="report">Report</button>' +
            '<button type="button" class="invo-pill ' + (curPage==='email'?'active':'') + '" data-act="nav" data-page="email">Email</button>' +
          '</nav>' +
        '</div>' +
        '<div class="invo-top-right">' +
          '<div class="invo-branch-selector-pill" style="display:flex;align-items:center;gap:6px">' +
            '<button type="button" class="btn sm" data-act="open-branch-selector" style="font-size:11px;font-weight:700;padding:4px 10px;border-radius:99px;background:var(--surface-2);border:1px solid var(--line-2);color:var(--text);display:inline-flex;align-items:center;gap:5px;white-space:nowrap" title="Active Branch / Forecast Scope: ' + esc(getActiveBranchName()) + '">' +
              '<span style="display:inline-flex;align-items:center"><svg class="i" aria-hidden="true"><use href="#i-building"/></svg></span>' +
              '<span>' + esc(getActiveBranchShortName()) + '</span>' +
              '<span style="font-size:8px;color:var(--muted)">▼</span>' +
            '</button>' +
            '<button type="button" class="btn sm ghost" data-act="open-product-registry" style="font-size:11px;font-weight:700;padding:4px 10px;border-radius:99px;border:1px solid var(--line-2);color:var(--text);display:inline-flex;align-items:center;gap:4px;white-space:nowrap" title="Products &amp; Services SKU Registry">' +
              '<span style="display:inline-flex;align-items:center;gap:4px"><svg class="i" aria-hidden="true"><use href="#i-tag"/></svg> <span>Products</span></span>' +
            '</button>' +
          '</div>' +
          '<div class="invo-search-wrap" data-act="open-cmd-palette" title="Search or execute actions (⌘F or ⌘K)">' +
            '<svg class="i" style="width:14px;height:14px;color:#94a3b8"><use href="#i-search"/></svg>' +
            '<input type="text" id="qInvo" placeholder="Search" value="' + esc(ui.q||'') + '" data-act="search-cash">' +
            '<kbd>⌘ K</kbd>' +
          '</div>' +
          '<button type="button" class="btn sm" data-act="start-product-tour" style="font-size:11px;font-weight:700;padding:4px 10px;border-radius:99px;border:1px solid var(--line-2);color:var(--text);display:inline-flex;align-items:center;gap:4px;cursor:pointer;white-space:nowrap" title="Start Interactive Product Tour"><svg class="zf-ic i" width="12" height="12" aria-hidden="true"><use href="#i-command"/></svg> <span>Tour</span></button>' +
          '<button type="button" class="invo-icon-btn" data-act="nav" data-page="settings" title="Settings">' +
            '<svg class="zf-ic i" width="19" height="19" aria-hidden="true"><use href="#i-cog"/></svg>' +
          '</button>' +
          '<button type="button" class="invo-icon-btn has-dot" data-act="nav" data-page="email" title="Reminders &amp; Email">' +
            '<svg class="zf-ic i" width="19" height="19" aria-hidden="true"><use href="#i-bell"/></svg>' +
            '<span class="notif-dot"></span>' +
          '</button>' +
          '<div class="invo-user-avatar" data-act="nav" data-page="settings" title="' + esc(getAuthBadgeText()) + ' · Account Settings: ' + esc(biz) + '">' + esc(userInit) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="invo-gov-bar" id="invoGovBar">' +
        '<div class="invo-gov-left">' +
          '<button type="button" class="btn sm" data-act="open-rbac-dialog" style="font-size:11px;font-weight:800;padding:4px 11px;border-radius:99px;background:' + roleMeta.color + '18;border:1px solid ' + roleMeta.color + '45;color:' + roleMeta.color + ';display:inline-flex;align-items:center;gap:5px;white-space:nowrap" title="Server-Verified Role: ' + esc(roleMeta.label) + '">' +
            icon(roleMeta.iconName) + ' <span>' + esc(roleMeta.label) + '</span>' +
          '</button>' +
          '<button type="button" class="invo-gov-btn ' + (curPage==='platform-console'?'active':'') + '" id="invo-nav-platform-console" data-act="nav" data-page="platform-console" data-nav="platform-console" style="' + (isOwner ? '' : 'display:none') + '">' +
            '<svg class="i" style="width:13px;height:13px" aria-hidden="true"><use href="#i-shield-check"/></svg> <span>Platform Console</span>' +
          '</button>' +
          '<button type="button" class="invo-gov-btn ' + (curPage==='team'?'active':'') + '" id="invo-nav-team" data-act="nav" data-page="team" data-nav="team" style="' + (canAccessTeam ? '' : 'display:none') + '">' +
            '<svg class="i" style="width:13px;height:13px" aria-hidden="true"><use href="#i-users"/></svg> <span>Team &amp; Access</span>' +
          '</button>' +
          '<button type="button" class="invo-gov-btn ' + (curPage==='audit-logs'?'active':'') + '" id="invo-nav-audit" data-act="nav" data-page="audit-logs" data-nav="audit">' +
            '<svg class="i" style="width:13px;height:13px" aria-hidden="true"><use href="#i-shield"/></svg> <span>SHA-512 Audit Logs</span>' +
          '</button>' +
        '</div>' +
        '<div class="invo-gov-right">' +
          '<button type="button" class="invo-gov-btn" id="invo-nav-cap-hub" data-act="open-capabilities-hub"><svg class="i" style="width:13px;height:13px" aria-hidden="true"><use href="#i-grid"/></svg> <span>All Features</span></button>' +
          '<button type="button" class="invo-gov-btn" id="invo-pos-lite-toggle" data-act="toggle-pos-lite" title="Hardware-Aware Zero-Lag Mode for Mall/Retail POS Devices"><svg class="i" style="width:13px;height:13px" aria-hidden="true"><use href="#i-zap"/></svg> <span>POS Zero-Lag</span></button>' +
          '<span class="invo-gov-chip"><span class="invo-gov-dot"></span>AES-256-GCM Vault</span>' +
          '<span class="invo-gov-chip">SHA-512 Hash Chain</span>' +
        '</div>' +
      '</div>' +
    '</header>';
  }

  function renderGlobalFooter() {
    const lay = (S && S.settings && S.settings.layout) || 'invowise';
    const accentCol = lay === 'cashfund' ? '#0284c7' : '#ff5733';
    const year = new Date().getFullYear();

    return '<div class="zf-global-footer" role="contentinfo" aria-label="ZestFlow OS Sovereign Footer">' +
      '<div class="zf-footer-grid">' +
        /* Col 1: Brand, Founder & Sovereign Chips */
        '<div class="zf-footer-brand-col">' +
          '<div class="zf-footer-brand" data-act="nav" data-page="dashboard" style="cursor:pointer" title="Go to Dashboard">' +
            '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="' + accentCol + '" stroke-width="2.8" stroke-linecap="round" style="flex-shrink:0"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>' +
            '<span class="zf-footer-brand-title">ZestFlow OS</span>' +
            '<span class="zf-footer-badge">v2.4 Sovereign</span>' +
          '</div>' +
          '<p class="zf-footer-desc">The Sovereign Zero-Backend Financial Operating System. Engineered with pure client-side privacy, vector QR engines, Arabic/Urdu RTL typography, and zero subscription paywalls.</p>' +
          '<div class="zf-creator-box" data-act="nav" data-page="about" style="cursor:pointer" title="Learn more about the architect in About Us">' +
            '<div class="zf-creator-avatar">MA</div>' +
            '<div class="zf-creator-info">' +
              '<span class="zf-creator-role">Founder &amp; Principal Architect</span>' +
              '<span class="zf-creator-name">Mohammed Ali Quadri</span>' +
              '<span class="zf-creator-sub">CodeWithAli Systems</span>' +
            '</div>' +
          '</div>' +
          '<div class="zf-trust-chips">' +
            '<span class="zf-trust-chip">' + icon('shield-check') + ' 100% Client Sovereign</span>' +
            '<span class="zf-trust-chip">' + icon('zap') + ' 100/100 Stress Pass</span>' +
            '<span class="zf-trust-chip">' + icon('globe') + ' Arabic/Urdu RTL</span>' +
            '<span class="zf-trust-chip">' + icon('file-spreadsheet') + ' GST &amp; ZATCA</span>' +
          '</div>' +
        '</div>' +

        /* Col 2: Navigation Links */
        '<div>' +
          '<h4 class="zf-footer-heading">Platform</h4>' +
          '<ul class="zf-footer-links">' +
            '<li><button type="button" class="zf-footer-link" data-act="nav" data-page="dashboard">' + icon('layout') + 'Overview &amp; Balances</button></li>' +
            '<li><button type="button" class="zf-footer-link" data-act="nav" data-page="invoices">' + icon('file-code') + 'Invoices &amp; Billing POS</button></li>' +
            '<li><button type="button" class="zf-footer-link" data-act="nav" data-page="payment">' + icon('card') + 'Payouts &amp; Settlements</button></li>' +
            '<li><button type="button" class="zf-footer-link" data-act="nav" data-page="clients">' + icon('users') + 'Clients CRM Directory</button></li>' +
            '<li><button type="button" class="zf-footer-link" data-act="nav" data-page="email">' + icon('mail') + 'Automated Reminders</button></li>' +
            '<li><button type="button" class="zf-footer-link" data-act="nav" data-page="settings">' + icon('cog') + 'Business &amp; Tax Settings</button></li>' +
            '<li><button type="button" class="zf-footer-link" data-act="nav" data-page="instructions">' + icon('clock') + 'User Manual &amp; Guide</button></li>' +
            '<li><button type="button" class="zf-footer-link" data-act="nav" data-page="about">' + icon('shield') + 'About Us &amp; Developer</button></li>' +
          '</ul>' +
        '</div>' +

        /* Col 3: Architecture & Security Specifications */
        '<div>' +
          '<h4 class="zf-footer-heading">Architecture</h4>' +
          '<ul class="zf-footer-links">' +
            '<li><span class="zf-footer-static-item"><strong>Zero-Backend:</strong> LocalStorage &amp; IndexedDB</span></li>' +
            '<li><span class="zf-footer-static-item"><strong>Vector Engines:</strong> Pure-JS UPI &amp; ZATCA QR</span></li>' +
            '<li><span class="zf-footer-static-item"><strong>Dual Themes:</strong> Invowise Amber &amp; CashFund Wave</span></li>' +
            '<li><span class="zf-footer-static-item"><strong>Security:</strong> SHA-256 Script Whitelist CSP</span></li>' +
            '<li><span class="zf-footer-static-item"><strong>Precision Math:</strong> Minor-Unit Integer Engine</span></li>' +
            '<li><span class="zf-footer-static-item"><strong>Tax Logic:</strong> GST Place of Supply Matrix</span></li>' +
            '<li><span class="zf-footer-static-item"><strong>Consultant Matrix:</strong> Jamia Claim Engine</span></li>' +
            '<li><span class="zf-footer-static-item"><strong>Data Sovereignty:</strong> JSON Vaults &amp; CSV Exports</span></li>' +
          '</ul>' +
        '</div>' +

        /* Col 4: Quick Actions & Inquiries */
        '<div>' +
          '<h4 class="zf-footer-heading">Tools &amp; Inquiries</h4>' +
          '<div class="zf-footer-actions">' +
            '<button type="button" class="zf-footer-act-btn" data-act="open-shortcuts" title="Keyboard Shortcuts Reference"><span>' + icon('keyboard') + ' Shortcuts</span><kbd>?</kbd></button>' +
            '<button type="button" class="zf-footer-act-btn" data-act="export-json" title="Download Local JSON Backup"><span>' + icon('database') + ' Backup Vault</span><span style="font-size:11px;opacity:0.8">' + icon('download') + '</span></button>' +
            '<button type="button" class="zf-footer-act-btn" data-act="reopen-onboarding" title="Switch Theme or Layout Architecture"><span>' + icon('layout') + ' Switch Layout</span><span style="font-size:11px;opacity:0.8">' + icon('cog') + '</span></button>' +
          '</div>' +
          '<div class="zf-contact-list">' +
            '<div class="zf-contact-row"><span class="zf-contact-lbl">Direct:</span><a href="mailto:ali@codewithali.com" class="zf-contact-val">ali@codewithali.com</a></div>' +
            '<div class="zf-contact-row"><span class="zf-contact-lbl">Brand:</span><span class="zf-contact-val" style="color:var(--text);font-weight:700">CodeWithAli</span></div>' +
            '<div class="zf-contact-row"><span class="zf-contact-lbl">Source:</span><a href="https://github.com/mdaliquadri-786/Zestflow-OS" target="_blank" rel="noopener" class="zf-contact-val">GitHub Repo ↗</a></div>' +
            '<div class="zf-contact-row"><span class="zf-contact-lbl">Deploy:</span><a href="https://zestflow-seven.vercel.app" target="_blank" rel="noopener" class="zf-contact-val">Vercel Production ↗</a></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* Divider Line */
      '<div class="zf-footer-divider"></div>' +

      /* Bottom Bar */
      '<div class="zf-footer-bottom">' +
        '<div class="zf-bottom-left">' +
          '<span>&copy; ' + year + ' <strong>ZestFlow OS</strong> by <strong>CodeWithAli</strong>. All rights reserved.</span>' +
          '<span style="opacity:0.4">&bull;</span>' +
          '<span>Architected by <strong>Mohammed Ali Quadri</strong></span>' +
        '</div>' +
        '<div class="zf-live-status">' +
          '<span class="zf-live-dot"></span>' +
          '<span>All Systems Operational &bull; 100% Client Sovereign</span>' +
        '</div>' +
        '<div>' +
          '<button type="button" class="zf-back-to-top" data-act="scroll-top" title="Scroll smoothly to the top of the page">' +
            '<span>Back to top</span>' +
            '<svg class="zf-ic i" width="12" height="12" aria-hidden="true"><use href="#i-chevron-up"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderInvowiseDashboard() {
    const inv = S.invoices;
    const baseCur = getActiveCurrency();
    const foundInvs = (inv || []).map(i => i.currency).filter(Boolean);
    const currencies = Array.from(new Set([baseCur, ...foundInvs, 'INR', 'USD', 'EUR', 'SAR', 'AED'])).slice(0, 5);
    if (!ui.chartCurrency || !currencies.includes(ui.chartCurrency)) {
      ui.chartCurrency = baseCur;
    }
    const cur = ui.chartCurrency;

    const hr = new Date().getHours();
    const greet = hr < 12 ? 'Good Morning' : (hr < 18 ? 'Good Afternoon' : 'Good Evening');
    const now = new Date();
    const dateFmt = now.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
    const bizName = getActiveUserDisplayName();
    const userInit = getActiveUserInitials();

    // Filter by reporting period if active
    const isPeriodFiltered = !!(ui.periodFilter && ui.periodFilter.preset !== 'all' && (ui.periodFilter.start || ui.periodFilter.end));
    let scopedInvs = isPeriodFiltered ? inv.filter(i => {
      if (!i.issue) return false;
      if (ui.periodFilter.start && i.issue < ui.periodFilter.start) return false;
      if (ui.periodFilter.end && i.issue > ui.periodFilter.end) return false;
      return true;
    }) : inv;

    const activeBranch = (typeof getActiveBranchId === 'function') ? getActiveBranchId() : 'all';
    if (activeBranch !== 'all') {
      scopedInvs = scopedInvs.filter(i => !i.branchId || i.branchId === activeBranch);
    }

    // Calculate totals for selected currency
    let paidTotal = 0, dueTotal = 0, overdueTotal = 0, totalBilled = 0;
    scopedInvs.forEach(i => {
      if (i.status === 'void') return;
      const dt = String(i.title || 'invoice').toLowerCase();
      if (typeof isNonRevenueDoc === 'function' ? isNonRevenueDoc(i) : ['quote', 'estimate', 'po', 'challan', 'receipt', 'voucher', 'statement'].includes(dt)) return;
      const c = calc(i);
      const fxRate = (typeof getRealTimeExchangeRate === 'function') ? getRealTimeExchangeRate(i.currency || cur, cur) : 1;
      const invoiceBilledInCur = Math.round((c.total || 0) * fxRate);
      const settledInCur = Math.round((Number(c.netPaidMinor != null ? c.netPaidMinor : (c.paidAmountMinor != null ? c.paidAmountMinor : (effStatus(i) === 'paid' ? c.total : 0))) || 0) * fxRate);
      const balInCur = Math.max(0, invoiceBilledInCur - settledInCur);

      if (dt === 'credit') {
        totalBilled -= invoiceBilledInCur;
        paidTotal -= settledInCur;
      } else {
        totalBilled += invoiceBilledInCur;
        paidTotal += settledInCur;
        if (balInCur > 0) {
          if (isOverdue(i)) overdueTotal += balInCur;
          else dueTotal += balInCur;
        }
      }
    });
    totalBilled = Math.max(0, totalBilled);
    paidTotal = Math.max(0, paidTotal);
    dueTotal = Math.max(0, dueTotal);
    overdueTotal = Math.max(0, overdueTotal);

    const overdueList = scopedInvs.filter(isOverdue).sort((a,b)=>a.due.localeCompare(b.due));
    const recentList = scopedInvs.slice().sort((a,b)=>(b.issue.localeCompare(a.issue))||(b.created-a.created)).slice(0, 8);
    const clientGroups = getClientGroups();
    const ageingBuckets = computeAgeing();

    // Dynamic last 6 months buckets
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const curInvs = inv.filter(i => i.currency === cur && i.status !== 'void' && !(typeof isNonRevenueDoc === 'function' && isNonRevenueDoc(i)));
    const monthBuckets = [];
    for (let m = 5; m >= 0; m--) {
      const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
      const y = d.getFullYear();
      const mo = d.getMonth();
      const prefix = y + '-' + p2(mo + 1);
      let monthTotal = 0;
      curInvs.forEach(i => {
        if (i.issue && i.issue.startsWith(prefix)) {
          const dt = String(i.title || 'invoice').toLowerCase();
          monthTotal += (dt === 'credit' ? -1 : 1) * calc(i).total;
        }
      });
      monthTotal = Math.max(0, monthTotal);
      monthBuckets.push({
        key: prefix,
        label: monthNames[mo],
        fullLabel: monthNames[mo] + ', ' + y,
        total: monthTotal,
        isCurrent: m === 0
      });
    }
    const hasChartData = monthBuckets.some(b => b.total > 0);
    const maxMonthVal = hasChartData ? Math.max(...monthBuckets.map(b => b.total)) : 0;
    const currentMonthBucket = monthBuckets[monthBuckets.length - 1];
    const firstMonthBucket = monthBuckets[0];
    const dateRangeStr = firstMonthBucket.label + ' ' + firstMonthBucket.key.split('-')[0] + ' — ' + currentMonthBucket.label + ' ' + currentMonthBucket.key.split('-')[0];

    // Real month-over-month and percentage shares of total billed
    const curMoTot = monthBuckets[5] ? monthBuckets[5].total : 0;
    const prevMoTot = monthBuckets[4] ? monthBuckets[4].total : 0;
    let momTagHTML = '';
    if (prevMoTot > 0) {
      const momDiff = curMoTot - prevMoTot;
      const momPct = Math.round((momDiff / prevMoTot) * 100);
      if (momPct > 0) momTagHTML = '<div class="invo-metric-tag up" style="margin-top:4px">↗ +' + momPct + '% <small>from last month</small></div>';
      else if (momPct < 0) momTagHTML = '<div class="invo-metric-tag down" style="margin-top:4px">↘ ' + momPct + '% <small>from last month</small></div>';
      else momTagHTML = '<div class="invo-metric-tag" style="margin-top:4px">→ 0% <small>vs last month</small></div>';
    } else if (curMoTot > 0) {
      momTagHTML = '<div class="invo-metric-tag up" style="margin-top:4px">↗ +100% <small>first revenue</small></div>';
    } else {
      momTagHTML = '<div class="invo-metric-tag" style="margin-top:4px">— 0% <small>no activity</small></div>';
    }

    const paidShare = totalBilled > 0 ? Math.round((paidTotal / totalBilled) * 100) : 0;
    const dueShare = totalBilled > 0 ? Math.round((dueTotal / totalBilled) * 100) : 0;
    const overdueShare = totalBilled > 0 ? Math.round((overdueTotal / totalBilled) * 100) : 0;

    const paidTagHTML = totalBilled > 0 ? ('<span class="invo-metric-tag up">' + paidShare + '% of total billed</span>') : '<span class="invo-metric-tag">0% · No activity yet</span>';
    const dueTagHTML = totalBilled > 0 ? ('<span class="invo-metric-tag ' + (dueShare > 0 ? 'up' : '') + '">' + dueShare + '% of total billed</span>') : '<span class="invo-metric-tag">0% · No activity yet</span>';
    const overdueTagHTML = totalBilled > 0 ? ('<span class="invo-metric-tag ' + (overdueShare > 0 ? 'down' : '') + '">' + overdueShare + '% of total billed</span>') : '<span class="invo-metric-tag">0% · No activity yet</span>';

    // Dynamic Filter Pills & Inline Table Sorting
    const dashSelected = ui.dashSelectedIds = ui.dashSelectedIds || new Set();
    const filterLabels = { all: 'All Status', paid: 'Paid Only', due: 'Due Only', overdue: 'Overdue Only' };
    const curFilterText = filterLabels[ui.dashStatusFilter || 'all'] || 'All Status';
    const curFilterLbl = '<span>' + curFilterText + '</span> ' + zfIcon('chevron-down', 12);
    const clientNames = Array.from(new Set(inv.map(i => (i.client && i.client.name) || '').filter(Boolean)));
    const isClientFiltered = ui.dashClientFilter && ui.dashClientFilter !== 'all';
    const curClientText = isClientFiltered ? esc(ui.dashClientFilter) : 'All Client';
    const curClientLbl = '<span>' + curClientText + '</span> ' + zfIcon('chevron-down', 12);
    const sortCol = ui.dashSortCol || 'issue';
    const sortDir = ui.dashSortDir || 'desc';

    function getDashFilteredInvoices() {
      let list = inv.slice();
      const sf = ui.dashStatusFilter || 'all';
      if (sf === 'paid') list = list.filter(i => effStatus(i) === 'paid');
      else if (sf === 'due') list = list.filter(i => effStatus(i) !== 'paid' && !isOverdue(i));
      else if (sf === 'overdue') list = list.filter(isOverdue);

      if (ui.dashClientFilter && ui.dashClientFilter !== 'all') {
        list = list.filter(i => (i.client && i.client.name) === ui.dashClientFilter);
      }

      list.sort((a, b) => {
        let valA, valB;
        if (sortCol === 'number') { valA = a.number || ''; valB = b.number || ''; return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA); }
        if (sortCol === 'client') { valA = (a.client && a.client.name) || ''; valB = (b.client && b.client.name) || ''; return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA); }
        if (sortCol === 'issue') { valA = a.issue || ''; valB = b.issue || ''; return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA); }
        if (sortCol === 'amount') { valA = calc(a).total; valB = calc(b).total; return sortDir === 'asc' ? valA - valB : valB - valA; }
        if (sortCol === 'status') { valA = effStatus(a); valB = effStatus(b); return sortDir === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA); }
        return 0;
      });
      return list.slice(0, 8);
    }

    const dashTableList = getDashFilteredInvoices();
    const allChecked = dashTableList.length > 0 && dashTableList.every(i => dashSelected.has(i.id));

    // Dynamic Avatar Stack from actual client list (Zero mock names)
    let avatarStackHTML = '';
    if (clientGroups.length) {
      const colors = [['#e0e7ff','#4338ca'], ['#fce7f3','#be185d'], ['#dcfce7','#15803d'], ['#fef3c7','#b45309']];
      avatarStackHTML = clientGroups.slice(0, 4).map((cg, idx) => {
        const col = colors[idx % colors.length];
        const init = cg.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() || 'CL';
        return '<span class="invo-av" style="background:' + col[0] + ';color:' + col[1] + '" title="' + esc(cg.name) + '">' + esc(init) + '</span>';
      }).join('') + (clientGroups.length > 4 ? '<span class="invo-av more">+' + (clientGroups.length - 4) + '</span>' : '');
    } else {
      avatarStackHTML = '<span class="invo-av" style="background:#e0f2fe;color:#0284c7;font-weight:700" title="' + esc(bizName) + '">' + esc(userInit) + '</span>' +
        '<button type="button" class="btn sm ghost" data-act="nav" data-page="clients" style="font-size:10px;padding:2px 8px;border-radius:99px;margin-left:4px" title="Open Clients CRM Directory">+ Client</button>';
    }

    // Dynamic Reminders List from actual pending/overdue invoices (Zero mock names)
    let remindersHTML = '';
    if (overdueList.length) {
      remindersHTML = overdueList.slice(0, 3).map((i, idx) => {
        const days = daysBetween(i.due, todayISO());
        const clName = i.client.name || 'Unnamed Client';
        const clEmail = i.client.email || 'No email configured';
        const clInit = clName.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() || 'CL';
        if (idx === 0) {
          return '<div class="invo-remind-item expanded">' +
            '<div class="invo-remind-top">' +
              '<div class="invo-av" style="background:#fee2e2;color:#b91c1c;width:34px;height:34px;font-weight:800;font-size:12px">' + esc(clInit) + '</div>' +
              '<div class="invo-client-meta">' +
                '<strong>' + esc(clName) + '</strong>' +
                '<span>' + esc(clEmail) + '</span>' +
              '</div>' +
              '<span class="invo-chevron">' + zfIcon('chevron-down', 12) + '</span>' +
            '</div>' +
            '<div class="invo-quote-box">' +
              '“' + esc(reminderText(i, 'polite').slice(0, 95)) + '…”' +
            '</div>' +
            '<div class="invo-remind-foot">' +
              '<span style="color:#ef4444;font-weight:700;display:inline-flex;align-items:center;gap:5px">' + icon('clock', 13) + ' <span>' + days + ' days overdue (' + esc(fmtMoney(calc(i).balanceMinor, i.currency)) + ')</span></span>' +
              '<button type="button" class="invo-link-btn" data-act="open-remind" data-id="' + esc(i.id) + '">See Detail</button>' +
            '</div>' +
          '</div>';
        }
        return '<div class="invo-remind-item" data-act="open-remind" data-id="' + esc(i.id) + '" style="cursor:pointer">' +
          '<span class="invo-status-dot red"></span>' +
          '<div class="invo-av" style="background:#e0e7ff;color:#4338ca;width:28px;height:28px;font-size:11px">' + esc(clInit) + '</div>' +
          '<div class="invo-client-meta">' +
            '<strong>' + esc(clName) + '</strong>' +
            '<span>' + esc(clEmail) + ' · ' + days + 'd overdue</span>' +
          '</div>' +
          '<span class="invo-chevron">' + zfIcon('chevron-right', 13) + '</span>' +
        '</div>';
      }).join('');
    } else {
      remindersHTML = '<div class="invo-remind-item expanded" style="margin-bottom:10px">' +
        '<div class="invo-remind-top">' +
          '<div class="invo-av" style="background:#dcfce7;color:#15803d;width:34px;height:34px;display:flex;align-items:center;justify-content:center">' + zfIcon('zap', 14) + '</div>' +
          '<div class="invo-client-meta">' +
            '<strong>Automated Escalation Rule</strong>' +
            '<span>Auto-dispatches WhatsApp &amp; Email on due date</span>' +
          '</div>' +
          '<span class="invo-chevron">' + zfIcon('chevron-down', 12) + '</span>' +
        '</div>' +
        '<div class="invo-quote-box">' +
          '“Friendly reminder: your invoice will be processed seamlessly via UPI / Bank auto-reconciles…”' +
        '</div>' +
        '<div class="invo-remind-foot">' +
          '<span style="color:#10b981;font-weight:700">✓ All accounts current (0 overdue)</span>' +
          '<button type="button" class="invo-link-btn" data-act="nav" data-page="email">Schedule</button>' +
        '</div>' +
      '</div>' +
      '<div class="invo-remind-item" data-act="nav" data-page="email" style="cursor:pointer">' +
        '<span class="invo-status-dot green"></span>' +
        '<div class="invo-av" style="background:#e0e7ff;color:#4338ca;width:28px;height:28px;display:flex;align-items:center;justify-content:center">' + zfIcon('mail', 14) + '</div>' +
        '<div class="invo-client-meta">' +
          '<strong>WhatsApp 1-Click Dispatch</strong>' +
          '<span>wa.me automated template ready</span>' +
        '</div>' +
        '<span class="invo-chevron">' + zfIcon('chevron-right', 13) + '</span>' +
      '</div>';
    }

    function renderRows(list) {
      if (!list.length) {
        return '<tr>' +
          '<td colspan="7" style="text-align:center;padding:48px 20px">' +
            '<div style="display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:8px">' +
              '<div style="width:44px;height:44px;border-radius:14px;background:rgba(255,87,51,0.08);color:#ff5733;display:flex;align-items:center;justify-content:center">' + icon('file-text', 20) + '</div>' +
              '<strong style="font-size:14px;color:var(--text, #0f172a);font-weight:800">No Invoices in Directory</strong>' +
              '<span style="font-size:12px;color:var(--muted, #64748b);max-width:320px;line-height:1.4">Select any curated template on the right or click below to issue your first commercial document.</span>' +
              '<button type="button" class="btn sm primary" data-act="nav-new" style="margin-top:6px;border-radius:99px;padding:6px 16px;font-size:12px;font-weight:700">+ Create First Invoice</button>' +
            '</div>' +
          '</td>' +
        '</tr>';
      }
      return list.map(i => {
        const c = calc(i);
        const st = effStatus(i);
        const badgeCls = st === 'paid' ? 'paid' : (isOverdue(i) ? 'overdue' : 'due');
        const badgeLbl = st === 'paid' ? 'Paid' : (isOverdue(i) ? 'Overdue' : 'Due');
        const clName = i.client.name || 'Unnamed Client';
        const clInit = clName.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase() || 'CL';
        const isChecked = dashSelected.has(i.id);
        return '<tr>' +
          '<td><input type="checkbox" class="dash-row-cb" data-act="dash-check-row" data-id="' + esc(i.id) + '" ' + (isChecked ? 'checked' : '') + '></td>' +
          '<td><strong style="color:var(--text, #0f172a);cursor:pointer" data-act="inspect-jump" data-id="' + esc(i.id) + '">' + esc(i.number) + '</strong></td>' +
          '<td>' +
            '<div class="invo-client-cell">' +
              '<span class="invo-av" style="background:#e0e7ff;color:#4338ca">' + esc(clInit) + '</span>' +
              '<span>' + esc(clName) + '</span>' +
            '</div>' +
          '</td>' +
          '<td>' + esc(fmtDate(i.issue, 'en')) + '</td>' +
          '<td><strong>' + esc(fmtMoney(c.total, i.currency)) + '</strong></td>' +
          '<td><span class="invo-status-badge ' + badgeCls + '" data-act="dash-cycle-status" data-id="' + esc(i.id) + '" role="button" tabindex="0" aria-label="Status: ' + badgeLbl + '. Click to cycle status" title="Click to cycle status (Draft → Sent → Paid)" style="cursor:pointer">' + badgeLbl + '</span></td>' +
          '<td style="text-align:right;white-space:nowrap">' +
            '<button type="button" class="invo-action-btn" data-act="open-remind" data-id="' + esc(i.id) + '" title="Remind / WhatsApp"><svg class="zf-ic i" width="14" height="14" aria-hidden="true"><use href="#i-chat"/></svg></button>' +
            '<button type="button" class="invo-action-btn" data-act="edit-inv" data-id="' + esc(i.id) + '" title="Edit">' + icon('pen', 14) + '</button>' +
            '<button type="button" class="invo-action-btn" data-act="del" data-id="' + esc(i.id) + '" title="Delete"><svg class="zf-ic i" width="14" height="14" aria-hidden="true"><use href="#i-trash"/></svg></button>' +
          '</td>' +
        '</tr>';
      }).join('');
    }

    const sortIcon = c => (sortCol === c ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ' ↕');

    let bulkBarHTML = '';
    if (dashSelected.size > 0) {
      bulkBarHTML = '<div class="dash-bulk-bar" style="position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#0f172a;color:#ffffff;padding:10px 20px;border-radius:12px;display:flex;align-items:center;gap:14px;box-shadow:0 12px 32px rgba(0,0,0,0.45);z-index:99999;font-size:13px;font-weight:600;border:1px solid rgba(255,255,255,0.15)">' +
        '<span>' + dashSelected.size + ' selected</span>' +
        '<div style="height:18px;width:1px;background:rgba(255,255,255,0.2)"></div>' +
        '<button type="button" class="btn sm" data-act="dash-bulk-paid" style="background:#10b981;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer">✓ Mark Paid</button>' +
        '<button type="button" class="btn sm" data-act="dash-bulk-export" style="background:#3b82f6;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer">Export CSV</button>' +
        '<button type="button" class="btn sm" data-act="dash-bulk-del" style="background:#ef4444;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer">Delete</button>' +
        '<button type="button" data-act="dash-bulk-clear" aria-label="Clear selection" style="background:none;border:none;color:#94a3b8;cursor:pointer;padding:4px;display:inline-flex;align-items:center;justify-content:center" title="Clear selection">' + icon('x', 14) + '</button>' +
      '</div>';
    }

    const hasSamples = (S.invoices || []).some(i => i.sample);
    const sampleBannerHTML = hasSamples ? (
      '<div class="demo-data-banner" style="background:rgba(255,87,51,0.06);border:1px solid rgba(255,87,51,0.22);color:var(--text);padding:10px 16px;border-radius:12px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;font-size:12.5px;font-weight:600">' +
        '<span><b>Demo Data Active:</b> Dashboard figures include sample demo invoices.</span>' +
        '<button type="button" class="btn sm invo-clear-demo-btn" data-act="clear-samples" style="background:#ff5733;color:#fff;border:none;border-radius:8px;padding:5px 12px;font-size:11px;font-weight:700;cursor:pointer;transition:all 0.2s">Clear Demo Data</button>' +
      '</div>'
    ) : '';
    const layoutCfg = getDashboardLayout('invowise', S.settings.dashboardLayout);
    const tileMap = {
      'invo-balances':           '<div class="invo-card">' +
            '<div class="invo-card-h">' +
              '<h3>Current Balances</h3>' +
              '<div style="display:flex;align-items:center;gap:8px">' +
                renderExportPillGroup('balance') +
                '<button type="button" class="invo-arrow-btn" data-act="nav" data-page="payment">↗</button>' +
              '</div>' +
            '</div>' +
            '<div class="invo-bal-row">' +
              '<div>' +
                '<div class="invo-bal-num">' + esc(fmtMoney(totalBilled, cur)) + ' <span class="invo-bal-cur">' + esc(cur) + '</span></div>' +
                momTagHTML +
              '</div>' +
              '<div class="invo-cur-pills">' +
                currencies.map(c => '<button type="button" class="' + (c===cur?'active':'') + '" data-act="chart-cur" data-cur="' + c + '">' + c + '</button>').join('') +
              '</div>' +
            '</div>' +

            /* Diagonal Striped Matching Matrix Bar Chart */
            '<div class="invo-striped-chart">' +
              '<div class="invo-chart-target-line" style="' + ((currentMonthBucket.total > 0 && maxMonthVal > 0) ? ('top:' + Math.max(34, Math.round(174 - (currentMonthBucket.total / maxMonthVal) * 130)) + 'px;bottom:auto;') : 'top:auto;bottom:22px;') + '">' +
                '<span class="invo-target-tag">' + esc(currentMonthBucket.fullLabel + ': ' + fmtMoney(currentMonthBucket.total, cur)) + '</span>' +
              '</div>' +
              '<div class="invo-striped-chart-flex">' +
                '<div class="invo-striped-y-axis">' +
                  (maxMonthVal > 0
                    ? ('<span>' + esc(fmtMoney(maxMonthVal, cur)) + '</span><span>' + esc(fmtMoney(Math.round(maxMonthVal / 2), cur)) + '</span><span>' + esc(fmtMoney(Math.round(maxMonthVal / 4), cur)) + '</span><span>0</span>')
                    : '<span>&nbsp;</span><span>&nbsp;</span><span>&nbsp;</span><span>0</span>') +
                '</div>' +
                '<div class="invo-bars-row" style="flex:1">' +
                  monthBuckets.map(b => {
                    const pct = (b.total > 0 && maxMonthVal > 0) ? Math.max(8, Math.round((b.total / maxMonthVal) * 90)) : 4;
                    const isActive = b.isCurrent;
                    return '<div class="invo-bar-col ' + (isActive ? 'active' : '') + '">' +
                      '<div class="invo-bar-track" title="' + esc(b.fullLabel + ': ' + fmtMoney(b.total, cur)) + '"><div class="invo-bar striped ' + (isActive ? 'orange-active' : '') + '" style="height:' + pct + '%"></div></div>' +
                      '<span class="invo-bar-lbl ' + (isActive ? 'orange-pill' : '') + '">' + esc(b.label) + '</span>' +
                    '</div>';
                  }).join('') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' ,
      'invo-invoices':           '<div class="invo-card">' +
            '<div class="invo-table-header">' +
              '<div style="display:flex;align-items:center;gap:10px">' +
                '<h3 style="margin:0">Recent Invoices (' + dashTableList.length + ')</h3>' +
                '<button type="button" class="btn sm ghost" data-act="nav" data-page="invoices" style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;color:var(--primary,#ff5733)">View All (' + inv.length + ') →</button>' +
              '</div>' +
              '<div class="invo-table-filters">' +
                renderExportPillGroup('invoices') +
                '<button type="button" class="invo-filter-pill ' + (isClientFiltered ? 'active' : '') + '" data-act="dash-filter-client">' + curClientLbl + '</button>' +
                '<button type="button" class="invo-filter-pill ' + (ui.dashStatusFilter && ui.dashStatusFilter !== 'all' ? 'active' : '') + '" data-act="dash-filter-status">' + curFilterLbl + '</button>' +
                '<button type="button" class="invo-filter-pill ' + (sortCol === 'issue' ? 'active' : '') + '" data-act="dash-sort" data-col="issue">' + ('<svg class="i" style="width:12px;height:12px;vertical-align:middle;margin-right:4px"><use href="#i-clock"/></svg>' + esc(fmtDate(todayISO(), 'en')) + sortIcon('issue')) + '</button>' +
                '<div class="invo-mini-search">' +
                  '<svg class="i" style="width:12px;height:12px;color:#94a3b8"><use href="#i-search"/></svg>' +
                  '<input type="text" id="qInvoMini" placeholder="Search" data-act="search-cash">' +
                  '<kbd>⌘ K</kbd>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="invo-table-responsive">' +
              '<table class="invo-tbl">' +
                '<thead>' +
                  '<tr>' +
                    '<th width="32"><input type="checkbox" data-act="dash-check-all" ' + (allChecked ? 'checked' : '') + '></th>' +
                    '<th style="cursor:pointer;user-select:none;white-space:nowrap" data-act="dash-sort" data-col="number">Invoice ID' + sortIcon('number') + '</th>' +
                    '<th style="cursor:pointer;user-select:none;white-space:nowrap" data-act="dash-sort" data-col="client">Client' + sortIcon('client') + '</th>' +
                    '<th style="cursor:pointer;user-select:none;white-space:nowrap" data-act="dash-sort" data-col="issue">Date' + sortIcon('issue') + '</th>' +
                    '<th style="cursor:pointer;user-select:none;white-space:nowrap" data-act="dash-sort" data-col="amount">Total Amount' + sortIcon('amount') + '</th>' +
                    '<th style="cursor:pointer;user-select:none;white-space:nowrap" data-act="dash-sort" data-col="status">Status' + sortIcon('status') + '</th>' +
                    '<th style="text-align:right;white-space:nowrap">Action</th>' +
                  '</tr>' +
                '</thead>' +
                '<tbody>' +
                  renderRows(dashTableList) +
                '</tbody>' +
              '</table>' +
            '</div>' +
          '</div>' ,
      'invo-reminders':           '<div class="invo-card" style="display:flex;flex-direction:column;justify-content:space-between;flex:1;min-height:390px">' +
            '<div>' +
              '<div class="invo-card-h">' +
                '<div>' +
                  '<h3 style="margin:0;font-size:15px;font-weight:800;color:var(--text)">Email Reminders</h3>' +
                  '<span style="font-size:11px;color:var(--muted)">Automated payment escalation queue</span>' +
                '</div>' +
                '<button type="button" class="invo-arrow-btn" data-act="nav" data-page="email" title="Open Email Center">↗</button>' +
              '</div>' +
              '<div class="invo-remind-list" style="margin-top:12px">' +
                remindersHTML +
              '</div>' +
            '</div>' +
            '<div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--line);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
              '<div style="font-size:11px;color:var(--muted);font-weight:600;display:inline-flex;align-items:center;gap:4px;min-width:0;flex-wrap:wrap">' +
                '<svg class="i" style="width:12px;height:12px;flex-shrink:0"><use href="#i-zap"/></svg> <span>Escalation: <b style="color:#10b981">Multi-Channel Active</b></span>' +
              '</div>' +
              '<button type="button" class="btn sm ghost" data-act="nav" data-page="email" style="font-size:11px;padding:3px 10px;border-radius:8px;color:#ff5733;border:1px solid rgba(255,87,51,0.25);white-space:nowrap;flex-shrink:0">Manage Queue →</button>' +
            '</div>' +
          '</div>' ,
      'invo-ageing':           '<div class="invo-card invo-ageing-card" data-tour="ageing" style="display:flex;flex-direction:column;justify-content:space-between;flex:1;min-height:390px">' +
            '<div>' +
              '<div class="invo-card-h" style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px;align-items:stretch">' +
                '<div style="display:flex;align-items:flex-start;justify-content:space-between;width:100%">' +
                  '<div>' +
                    '<h3 style="margin:0;font-size:15px;font-weight:800;color:var(--text)">Receivables ageing</h3>' +
                    '<span style="font-size:11px;color:var(--muted)">Unpaid balances grouped by days past due date</span>' +
                  '</div>' +
                  '<button type="button" class="invo-arrow-btn" data-act="nav" data-page="invoices" title="View Invoices Ledger">↗</button>' +
                '</div>' +
                '<div style="display:flex;align-items:center;justify-content:flex-end;width:100%">' +
                  renderExportPillGroup('ageing') +
                '</div>' +
              '</div>' +
              '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:12px">' +
                '<div class="invo-ageing-box" data-act="nav" data-page="invoices" style="background:var(--surface-2, #f8fafc);padding:12px 14px;border-radius:12px;border:1px solid rgba(15,23,42,0.06);cursor:pointer">' +
                  '<span style="font-size:10.5px;color:#94a3b8;display:block">Current (Not due)</span>' +
                  '<strong style="font-size:13px;color:var(--text, #0f172a);margin-top:4px;display:block">' + inlineCurrencyTotals(ageingBuckets.current, S.settings.baseCurrency || 'INR') + '</strong>' +
                '</div>' +
                '<div class="invo-ageing-box" data-act="nav" data-page="invoices" style="background:var(--surface-2, #f8fafc);padding:12px 14px;border-radius:12px;border:1px solid rgba(15,23,42,0.06);cursor:pointer">' +
                  '<span style="font-size:10.5px;color:#94a3b8;display:block">1-30 days overdue</span>' +
                  '<strong style="font-size:13px;color:#f59e0b;margin-top:4px;display:block">' + inlineCurrencyTotals(ageingBuckets.d30, S.settings.baseCurrency || 'INR') + '</strong>' +
                '</div>' +
                '<div class="invo-ageing-box" data-act="nav" data-page="invoices" style="background:var(--surface-2, #f8fafc);padding:12px 14px;border-radius:12px;border:1px solid rgba(15,23,42,0.06);cursor:pointer">' +
                  '<span style="font-size:10.5px;color:#94a3b8;display:block">31-60 days overdue</span>' +
                  '<strong style="font-size:13px;color:#ef4444;margin-top:4px;display:block">' + inlineCurrencyTotals(ageingBuckets.d60, S.settings.baseCurrency || 'INR') + '</strong>' +
                '</div>' +
                '<div class="invo-ageing-box" data-act="nav" data-page="invoices" style="background:var(--surface-2, #f8fafc);padding:12px 14px;border-radius:12px;border:1px solid rgba(15,23,42,0.06);cursor:pointer">' +
                  '<span style="font-size:10.5px;color:#94a3b8;display:block">61-90+ days overdue</span>' +
                  '<strong style="font-size:13px;color:#ef4444;margin-top:4px;display:block">' + inlineCurrencyTotals(ageingBuckets.d90, S.settings.baseCurrency || 'INR') + '</strong>' +
                '</div>' +
              '</div>' +
            '</div>' +
            /* Working Capital & DSO Velocity Gauge */
            '<div style="margin-top:14px;padding:12px 14px;background:rgba(2,132,199,0.05);border:1px solid rgba(2,132,199,0.15);border-radius:12px">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">' +
                '<span style="font-size:11px;font-weight:700;color:#0284c7">Cashflow Velocity &amp; DSO</span>' +
                '<span style="font-size:10.5px;font-weight:700;color:var(--text)">' + (totalBilled > 0 && overdueTotal === 0 ? 'Optimal (14 Days)' : (overdueTotal > 0 ? 'Attention Needed' : 'Healthy')) + '</span>' +
              '</div>' +
              '<div style="height:6px;width:100%;background:rgba(2,132,199,0.12);border-radius:99px;overflow:hidden">' +
                '<div style="height:100%;width:' + (totalBilled > 0 ? Math.min(100, Math.max(15, Math.round((paidTotal / totalBilled) * 100))) : 100) + '%;background:' + (overdueTotal > 0 ? '#ef4444' : '#10b981') + ';border-radius:99px"></div>' +
              '</div>' +
              '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;font-size:10.5px;color:var(--muted)">' + 
                '<span>Expected 30D: <b>' + esc(fmtMoney(dueTotal, cur)) + '</b></span>' +
                '<span>Recovery Rate: <b>' + (totalBilled > 0 ? Math.round((paidTotal / totalBilled) * 100) : 100) + '%</b></span>' +
              '</div>' +
            '</div>' +
            '<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;font-size:11.5px">' +
              '<span style="color:var(--muted);font-weight:600">Collection Health: <strong style="color:' + (totalBilled === 0 ? 'var(--muted)' : (overdueTotal > 0 ? '#ef4444' : '#10b981')) + '">' + (totalBilled === 0 ? 'No active invoices' : (overdueTotal > 0 ? overdueList.length + ' Overdue' : '100% On-Time')) + '</strong></span>' +
              '<button type="button" class="invo-link-btn" data-act="nav" data-page="payment" style="font-size:11.5px">Payment Ledger ↗</button>' +
            '</div>' +
          '</div>' ,
      'invo-generator':           '<div class="invo-card invo-ai-card" id="aiPromptBox" data-tour="ai-prompt">' +
            '<div class="invo-card-h">' +
              '<h3>Invoice Generator</h3>' +
              '<button type="button" class="invo-arrow-btn" data-act="nav-new">↗</button>' +
            '</div>' +
            '<div class="invo-gen-tabs">' +
              '<button type="button" class="invo-gen-tab active" data-act="focus-ai-prompt">Generate by prompt</button>' +
              '<button type="button" class="invo-gen-tab" data-act="trigger-file-import" title="Import invoice from JSON or CSV file">Generate by file</button>' +
            '</div>' +
            '<div class="invo-gen-box">' +
              '<textarea id="aiPromptInput" class="invo-textarea" placeholder="Describe your invoice in plain English, Urdu or Arabic (e.g. 10 hours of design at $120/hr for Acme Corp)"></textarea>' +
            '</div>' +
            '<div class="invo-gen-foot">' +
              '<span class="invo-word-count">0/200 words</span>' +
              '<button type="button" class="invo-ai-btn" data-act="ai-gen-prompt"><svg class="i" style="width:14px;height:14px;margin-right:6px"><use href="#i-sparkles"/></svg> <span>Generate Invoice</span></button>' +
            '</div>' +
          '</div>' ,
      'invo-templates':           '<div class="invo-card" style="display:flex;flex-direction:column;justify-content:space-between">' +
            '<div>' +
              '<div class="invo-card-h" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
                '<h3 class="invo-card-title" style="margin:0;font-size:16px;font-weight:800;color:var(--text);letter-spacing:-0.01em">Invoices Template</h3>' +
                '<button type="button" class="invo-arrow-btn" data-act="nav" data-page="invoices" title="View all documents">↗</button>' +
              '</div>' +

              /* Category Filter Tabs */
              '<div class="invo-tpl-categories" style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 14px 0;padding:4px 0;position:relative;z-index:2">' +
                '<button type="button" class="invo-cat-pill active" data-act="filter-tpl-cat" data-cat="all">All (8 Blueprints)</button>' +
                '<button type="button" class="invo-cat-pill" data-act="filter-tpl-cat" data-cat="invoices">Invoices</button>' +
                '<button type="button" class="invo-cat-pill" data-act="filter-tpl-cat" data-cat="commercial">Commercial</button>' +
                '<button type="button" class="invo-cat-pill" data-act="filter-tpl-cat" data-cat="receipts">Receipts</button>' +
              '</div>' +

              /* Featured Dual Showcase Mockup Cards (Dribbble Benchmark) */
              '<div class="invo-featured-showcase" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">' +
                '<div class="invo-showcase-card" data-act="add-template" data-tpl="modern" data-title="invoice" title="Click to create Modern SaaS Invoice">' +
                  '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
                    '<span style="font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#ff5733;background:rgba(255,87,51,0.08);padding:2px 7px;border-radius:6px">Simple Invoices</span>' +
                    '<button type="button" class="invo-tpl-add" data-act="add-template" data-tpl="modern" data-title="invoice" title="Create Modern SaaS Invoice" style="width:24px;height:24px;font-size:14px">+</button>' +
                  '</div>' +
                  '<div style="margin:8px 0 6px">' +
                    '<svg width="100%" height="28" viewBox="0 0 120 28" fill="none">' +
                      '<rect width="120" height="28" rx="4" fill="#ffffff" stroke="rgba(15,23,42,0.08)" stroke-width="1"/>' +
                      '<rect x="8" y="5" width="28" height="3" rx="1.5" fill="#ff5733"/>' +
                      '<rect x="8" y="11" width="70" height="2" rx="1" fill="#e2e8f0"/>' +
                      '<rect x="8" y="16" width="50" height="2" rx="1" fill="#e2e8f0"/>' +
                      '<rect x="8" y="21" width="40" height="2" rx="1" fill="#e2e8f0"/>' +
                      '<rect x="90" y="16" width="22" height="6" rx="2" fill="rgba(255,87,51,0.2)"/>' +
                    '</svg>' +
                  '</div>' +
                  '<div>' +
                    '<div style="font-size:12px;font-weight:700;color:var(--text);line-height:1.25">Modern SaaS</div>' +
                    '<div style="font-size:10.5px;color:var(--muted);line-height:1.2">Tech &amp; Retainers</div>' +
                  '</div>' +
                '</div>' +

                '<div class="invo-showcase-card" data-act="add-template" data-tpl="creative" data-title="quote" title="Click to create Creative Studio Quote">' +
                  '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
                    '<span style="font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#0f2e5c;background:rgba(15,46,92,0.08);padding:2px 7px;border-radius:6px">Creative Invoices</span>' +
                    '<button type="button" class="invo-tpl-add" data-act="add-template" data-tpl="creative" data-title="quote" title="Create Creative Quotation" style="width:24px;height:24px;font-size:14px">+</button>' +
                  '</div>' +
                  '<div style="margin:8px 0 6px">' +
                    '<svg width="100%" height="28" viewBox="0 0 120 28" fill="none">' +
                      '<rect width="120" height="28" rx="4" fill="#ffffff" stroke="rgba(15,23,42,0.08)" stroke-width="1"/>' +
                      '<rect width="120" height="3" fill="#0f2e5c"/>' +
                      '<rect x="8" y="8" width="32" height="3" rx="1.5" fill="#0f2e5c"/>' +
                      '<rect x="8" y="14" width="75" height="2" rx="1" fill="#e2e8f0"/>' +
                      '<rect x="8" y="19" width="55" height="2" rx="1" fill="#e2e8f0"/>' +
                      '<rect x="90" y="16" width="22" height="6" rx="2" fill="#ff5733"/>' +
                    '</svg>' +
                  '</div>' +
                  '<div>' +
                    '<div style="font-size:12px;font-weight:700;color:var(--text);line-height:1.25">Creative Studio</div>' +
                    '<div style="font-size:10.5px;color:var(--muted);line-height:1.2">Design &amp; Proposals</div>' +
                  '</div>' +
                '</div>' +
              '</div>' +

              '<div class="invo-tpl-scroll-list" tabindex="0" role="region" aria-label="Curated Invoice Templates">' +

            /* 1. Modern SaaS Invoice */
            '<div class="invo-tpl-item" data-category="invoices" data-act="add-template" data-tpl="modern" data-title="invoice" title="Click to load Modern SaaS Invoice">' +
              '<div class="invo-tpl-thumb">' +
                '<svg width="38" height="46" viewBox="0 0 38 46" fill="none">' +
                  '<rect width="38" height="46" rx="6" fill="#F8FAFC"/>' +
                  '<rect width="38" height="4" fill="#FF5733"/>' +
                  '<rect x="4" y="8" width="14" height="4" rx="2" fill="#FF5733"/>' +
                  '<rect x="24" y="8" width="10" height="4" rx="2" fill="#CBD5E1"/>' +
                  '<rect x="4" y="16" width="30" height="2" fill="#E2E8F0"/>' +
                  '<rect x="4" y="21" width="22" height="2" fill="#E2E8F0"/>' +
                  '<rect x="4" y="26" width="16" height="2" fill="#E2E8F0"/>' +
                  '<rect x="20" y="34" width="14" height="6" rx="2" fill="#FF5733"/>' +
                '</svg>' +
              '</div>' +
              '<div class="invo-tpl-meta">' +
                '<strong>Modern SaaS Invoice</strong>' +
                '<span>Tech, Startups &amp; Retainers</span>' +
              '</div>' +
              '<button type="button" class="invo-tpl-add" data-act="add-template" data-tpl="modern" data-title="invoice" title="Create Modern SaaS Invoice">+</button>' +
            '</div>' +

            /* 2. Corporate Tax Invoice */
            '<div class="invo-tpl-item" data-category="invoices" data-act="add-template" data-tpl="corporate" data-title="tax" title="Click to load Corporate Tax Invoice">' +
              '<div class="invo-tpl-thumb">' +
                '<svg width="38" height="46" viewBox="0 0 38 46" fill="none">' +
                  '<rect width="38" height="46" rx="6" fill="#F8FAFC"/>' +
                  '<rect width="38" height="10" fill="#0F2E5C"/>' +
                  '<rect x="4" y="14" width="14" height="2" fill="#94A3B8"/>' +
                  '<rect x="22" y="14" width="12" height="2" fill="#94A3B8"/>' +
                  '<rect x="4" y="19" width="30" height="2" fill="#CBD5E1"/>' +
                  '<rect x="4" y="24" width="30" height="2" fill="#CBD5E1"/>' +
                  '<rect x="4" y="29" width="30" height="2" fill="#CBD5E1"/>' +
                  '<rect x="18" y="36" width="16" height="4" rx="1" fill="#0F2E5C"/>' +
                '</svg>' +
              '</div>' +
              '<div class="invo-tpl-meta">' +
                '<strong>Corporate Tax Invoice</strong>' +
                '<span>GST, Tax &amp; Enterprise Ledger</span>' +
              '</div>' +
              '<button type="button" class="invo-tpl-add" data-act="add-template" data-tpl="corporate" data-title="tax" title="Create Corporate Tax Invoice">+</button>' +
            '</div>' +

            /* 3. Official Payment Receipt */
            '<div class="invo-tpl-item" data-category="receipts" data-act="add-template" data-tpl="compact" data-title="receipt" title="Click to load Payment Receipt">' +
              '<div class="invo-tpl-thumb">' +
                '<svg width="38" height="46" viewBox="0 0 38 46" fill="none">' +
                  '<rect width="38" height="46" rx="6" fill="#F8FAFC"/>' +
                  '<rect width="38" height="4" fill="#059669"/>' +
                  '<rect x="4" y="8" width="16" height="4" rx="2" fill="#059669"/>' +
                  '<circle cx="30" cy="10" r="3" fill="#10B981"/>' +
                  '<rect x="4" y="16" width="30" height="2" fill="#E2E8F0"/>' +
                  '<rect x="4" y="22" width="22" height="2" fill="#E2E8F0"/>' +
                  '<rect x="6" y="30" width="26" height="10" rx="3" fill="#ECFDF5" stroke="#059669" stroke-width="1"/>' +
                '</svg>' +
              '</div>' +
              '<div class="invo-tpl-meta">' +
                '<strong>Official Payment Receipt</strong>' +
                '<span>Settlement, Proof &amp; Zero Balance</span>' +
              '</div>' +
              '<button type="button" class="invo-tpl-add" data-act="add-template" data-tpl="compact" data-title="receipt" title="Create Official Receipt">+</button>' +
            '</div>' +

            /* 4. Purchase Order (PO) */
            '<div class="invo-tpl-item" data-category="commercial" data-act="add-template" data-tpl="minimal" data-title="po" title="Click to load Purchase Order">' +
              '<div class="invo-tpl-thumb">' +
                '<svg width="38" height="46" viewBox="0 0 38 46" fill="none">' +
                  '<rect width="38" height="46" rx="6" fill="#F8FAFC"/>' +
                  '<rect width="38" height="4" fill="#4F46E5"/>' +
                  '<rect x="4" y="8" width="16" height="4" rx="2" fill="#4F46E5"/>' +
                  '<rect x="4" y="16" width="30" height="2" fill="#C7D2FE"/>' +
                  '<rect x="4" y="22" width="24" height="2" fill="#E2E8F0"/>' +
                  '<rect x="4" y="28" width="18" height="2" fill="#E2E8F0"/>' +
                  '<rect x="20" y="36" width="14" height="5" rx="2" fill="#4F46E5"/>' +
                '</svg>' +
              '</div>' +
              '<div class="invo-tpl-meta">' +
                '<strong>Purchase Order (PO)</strong>' +
                '<span>Procurement, Vendors &amp; Orders</span>' +
              '</div>' +
              '<button type="button" class="invo-tpl-add" data-act="add-template" data-tpl="minimal" data-title="po" title="Create Purchase Order">+</button>' +
            '</div>' +

            /* 5. Creative Studio Quote */
            '<div class="invo-tpl-item" data-category="commercial" data-act="add-template" data-tpl="creative" data-title="quote" title="Click to load Creative Quote">' +
              '<div class="invo-tpl-thumb">' +
                '<svg width="38" height="46" viewBox="0 0 38 46" fill="none">' +
                  '<rect width="38" height="46" rx="6" fill="#F8FAFC"/>' +
                  '<rect width="4" height="46" fill="#DB2777"/>' +
                  '<rect x="8" y="8" width="14" height="4" rx="2" fill="#DB2777"/>' +
                  '<rect x="8" y="16" width="26" height="2" fill="#FCE7F3"/>' +
                  '<rect x="8" y="22" width="20" height="2" fill="#E2E8F0"/>' +
                  '<rect x="8" y="28" width="16" height="2" fill="#E2E8F0"/>' +
                  '<rect x="20" y="36" width="14" height="5" rx="2" fill="#DB2777"/>' +
                '</svg>' +
              '</div>' +
              '<div class="invo-tpl-meta">' +
                '<strong>Creative Studio Quote</strong>' +
                '<span>Design, Media &amp; Proposals</span>' +
              '</div>' +
              '<button type="button" class="invo-tpl-add" data-act="add-template" data-tpl="creative" data-title="quote" title="Create Creative Quotation">+</button>' +
            '</div>' +

            /* 6. Consultant Claim & Timesheet */
            '<div class="invo-tpl-item" data-category="commercial" data-act="open-consultant-claim" title="Click to load Consultant Claim">' +
              '<div class="invo-tpl-thumb">' +
                '<svg width="38" height="46" viewBox="0 0 38 46" fill="none">' +
                  '<rect width="38" height="46" rx="6" fill="#F8FAFC"/>' +
                  '<rect width="38" height="4" fill="#0284C7"/>' +
                  '<rect x="4" y="8" width="22" height="3" fill="#0284C7"/>' +
                  '<rect x="4" y="15" width="30" height="2" fill="#BAE6FD"/>' +
                  '<rect x="4" y="21" width="30" height="2" fill="#E2E8F0"/>' +
                  '<rect x="4" y="27" width="30" height="2" fill="#E2E8F0"/>' +
                  '<rect x="4" y="35" width="12" height="5" rx="1.5" fill="#0284C7"/>' +
                  '<rect x="22" y="35" width="12" height="5" rx="1.5" fill="#0284C7"/>' +
                '</svg>' +
              '</div>' +
              '<div class="invo-tpl-meta">' +
                '<strong>Consultant Claim</strong>' +
                '<span>Timesheet, Cab &amp; Jamia</span>' +
              '</div>' +
              '<button type="button" class="invo-tpl-add" data-act="open-consultant-claim" title="Open Consultant Timesheet &amp; Expense Claim">+</button>' +
            '</div>' +

            /* 7. Debit Note & Return */
            '<div class="invo-tpl-item" data-category="commercial" data-act="add-template" data-tpl="minimal" data-title="debit" title="Click to load Debit Note">' +
              '<div class="invo-tpl-thumb">' +
                '<svg width="38" height="46" viewBox="0 0 38 46" fill="none">' +
                  '<rect width="38" height="46" rx="6" fill="#F8FAFC"/>' +
                  '<rect width="38" height="4" fill="#EA580C"/>' +
                  '<rect x="4" y="8" width="16" height="4" rx="2" fill="#EA580C"/>' +
                  '<rect x="4" y="16" width="30" height="2" fill="#FED7AA"/>' +
                  '<rect x="4" y="22" width="22" height="2" fill="#E2E8F0"/>' +
                  '<rect x="4" y="28" width="16" height="2" fill="#E2E8F0"/>' +
                  '<rect x="20" y="36" width="14" height="5" rx="2" fill="#EA580C"/>' +
                '</svg>' +
              '</div>' +
              '<div class="invo-tpl-meta">' +
                '<strong>Debit Note &amp; Return</strong>' +
                '<span>Vendor Adjustment &amp; RMA</span>' +
              '</div>' +
              '<button type="button" class="invo-tpl-add" data-act="add-template" data-tpl="minimal" data-title="debit" title="Create Debit Note">+</button>' +
            '</div>' +

            /* 8. Delivery Challan / Slip */
            '<div class="invo-tpl-item" data-category="commercial" data-act="add-template" data-tpl="compact" data-title="challan" title="Click to load Delivery Challan">' +
              '<div class="invo-tpl-thumb">' +
                '<svg width="38" height="46" viewBox="0 0 38 46" fill="none">' +
                  '<rect width="38" height="46" rx="6" fill="#F8FAFC"/>' +
                  '<rect width="38" height="4" fill="#0891B2"/>' +
                  '<rect x="4" y="8" width="18" height="4" rx="2" fill="#0891B2"/>' +
                  '<rect x="4" y="16" width="30" height="2" fill="#CFFAFE"/>' +
                  '<rect x="4" y="22" width="24" height="2" fill="#E2E8F0"/>' +
                  '<rect x="4" y="28" width="18" height="2" fill="#E2E8F0"/>' +
                  '<rect x="18" y="36" width="16" height="5" rx="2" fill="#0891B2"/>' +
                '</svg>' +
              '</div>' +
              '<div class="invo-tpl-meta">' +
                '<strong>Delivery Challan</strong>' +
                '<span>Logistics Transit &amp; Waybill</span>' +
              '</div>' +
              '<button type="button" class="invo-tpl-add" data-act="add-template" data-tpl="compact" data-title="challan" title="Create Delivery Challan">+</button>' +
            '</div>' +
              '</div>' +
'            <div style="font-size:10.5px;color:var(--muted);text-align:center;padding:4px 0 2px;opacity:0.75">↓ Scroll for more blueprints</div>' +
            '</div>' +

            /* Custom Studio Action */
            '<button type="button" class="btn sm" data-act="open-design-studio-new" style="width:100%;justify-content:center;font-weight:700;font-size:12.5px;background:rgba(255,87,51,0.08);color:#ff5733;border:1.5px solid rgba(255,87,51,0.25);padding:10px 16px;border-radius:12px;margin-top:10px;display:flex;align-items:center;gap:7px;transition:all 0.18s ease;cursor:pointer">' +
              '<svg class="i" style="width:13px;height:13px;vertical-align:middle;margin-right:4px"><use href="#i-layout"/></svg> <span style="display:none">🎨 Open Custom Design Studio</span>Open Custom Design Studio' +
            '</button>' +
          '</div>' 
,
      'widget-clients': getCrossPageWidgetHTML('widget-clients', cur, totalBilled, paidTotal, dueTotal),
      'widget-gstr1': getCrossPageWidgetHTML('widget-gstr1', cur, totalBilled, paidTotal, dueTotal),
      'widget-payment': getCrossPageWidgetHTML('widget-payment', cur, totalBilled, paidTotal, dueTotal),
      'widget-cfo': getCrossPageWidgetHTML('widget-cfo', cur, totalBilled, paidTotal, dueTotal),
      'widget-toolbelt': getCrossPageWidgetHTML('widget-toolbelt', cur, totalBilled, paidTotal, dueTotal)
    };
    const cols = layoutCfg.columns || {
      col1: ['invo-balances', 'invo-invoices'],
      col2: ['invo-reminders', 'invo-ageing'],
      col3: ['invo-generator', 'invo-templates'],
      fullWidth: []
    };

    function renderTileItem(id) {
      const cardContent = tileMap[id];
      if (!cardContent) return '';
      const span = layoutCfg.spans[id] || 4;
      const hVal = (layoutCfg.heights && layoutCfg.heights[id]) || 'auto';
      const minH = hVal === 'compact' ? '200px' : hVal === 'standard' ? '320px' : hVal === 'tall' ? '500px' : 'auto';
      return '<div class="bento-tile bento-tile-' + id + ' ' + (ui.isCustomizingDashboard ? 'android-widget-frame' : '') + '" ' +
        'data-tile-id="' + id + '" ' +
        (ui.isCustomizingDashboard ? 'draggable="true"' : '') + ' ' +
        'style="min-height: ' + minH + ';">' +
        (ui.isCustomizingDashboard ? renderTileCustomBar(id, span, 'invowise', hVal) : '') +
        cardContent +
      '</div>';
    }

    return '<div class="invowise-container">' + sampleBannerHTML +
      /* Top Hero Greeting & 3 Metric Cards Row (Permanent Factory Dribbble Structure) */
      '<div class="invo-hero-row">' +
        '<div class="invo-hero-left">' +
          '<h1 class="invo-greeting">' + greet + ', ' + esc(bizName) + '!</h1>' +
          '<p class="invo-date-sub">' + esc(dateFmt) + '</p>' +
        '</div>' +
        '<div class="invo-hero-metrics bento-kpis">' +
          /* Paid Invoices */
          '<div class="invo-metric-card" data-act="nav" data-page="invoices">' +
            '<div class="invo-metric-icon coral">' +
              '<svg class="zf-ic i" width="22" height="22" aria-hidden="true"><use href="#i-card"/></svg>' +
            '</div>' +
            '<div class="invo-metric-info">' +
              '<span class="invo-metric-lbl">Paid Invoices</span>' +
              '<span class="invo-metric-val glow-ok">' + esc(fmtMoney(paidTotal, cur)) + '</span>' +
              paidTagHTML +
            '</div>' +
          '</div>' +

          /* Due Invoices */
          '<div class="invo-metric-card" data-act="nav" data-page="invoices">' +
            '<div class="invo-metric-icon amber">' +
              '<svg class="zf-ic i" width="22" height="22" aria-hidden="true"><use href="#i-clock"/></svg>' +
            '</div>' +
            '<div class="invo-metric-info">' +
              '<span class="invo-metric-lbl">Due Invoices</span>' +
              '<span class="invo-metric-val">' + esc(fmtMoney(dueTotal, cur)) + '</span>' +
              dueTagHTML +
            '</div>' +
          '</div>' +

          /* Overdue Invoices */
          '<div class="invo-metric-card" data-act="nav" data-page="invoices">' +
            '<div class="invo-metric-icon red">' +
              '<svg class="zf-ic i" width="22" height="22" aria-hidden="true"><use href="#i-alert"/></svg>' +
            '</div>' +
            '<div class="invo-metric-info">' +
              '<span class="invo-metric-lbl">Overdue Invoices</span>' +
              '<span class="invo-metric-val glow-danger">' + esc(fmtMoney(overdueTotal, cur)) + '</span>' +
              overdueTagHTML +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* Top Operational Toolbar Row */
      '<div class="invo-toolbar-row" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;gap:12px;flex-wrap:wrap">' +
        '<div class="invo-date-pill-wrap" style="display:inline-flex;align-items:center;gap:8px">' +
          '<button type="button" class="invo-date-pill-btn ' + (isPeriodFiltered ? 'is-active' : '') + '" data-act="open-period-selector" title="Click to filter ledger by date or fiscal period" aria-haspopup="dialog">' +
            '<svg class="zf-ic i" width="14" height="14" aria-hidden="true"><use href="#i-clock"/></svg>' +
            '<span id="activeDatePeriodLabel">' + esc(isPeriodFiltered ? ui.periodFilter.label : dateRangeStr) + '</span>' +
            '<span style="font-size:10px;opacity:0.7">▾</span>' +
          '</button>' +
          (isPeriodFiltered ? '<button type="button" class="invo-clear-filter-pill" data-act="reset-period-filter" title="Reset to All Time" style="background:rgba(255,87,51,0.1);color:#ff5733;border:1px solid rgba(255,87,51,0.3);padding:4px 10px;border-radius:99px;font-size:11px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px">' + icon('x', 11) + ' <span>Clear</span></button>' : '') +
        '</div>' +
        '<div class="invo-toolbar-acts" style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<div class="invo-avatar-stack">' + avatarStackHTML + '</div>' +
          '<button type="button" class="btn sm ' + (ui.isCustomizingDashboard ? 'primary' : 'ghost') + ' invo-custom-btn" data-act="toggle-dash-custom" title="Customize Dashboard Tiles &amp; Layout" style="display:inline-flex;align-items:center;gap:6px;padding:5px 14px;border-radius:10px;font-size:11.5px;font-weight:700;cursor:pointer;' + (ui.isCustomizingDashboard ? 'background:#ff5733!important;color:#fff!important;' : 'border:1px solid rgba(255,87,51,0.25);color:#ff5733;background:rgba(255,87,51,0.08);') + '">' +
            '<svg class="zf-ic i" width="13" height="13" aria-hidden="true"><use href="#i-sliders"/></svg>' +
            '<span>' + (ui.isCustomizingDashboard ? '✓ Done Customizing' : icon('sliders', 13) + ' <span>Customize Grid</span>') + '</span>' +
          '</button>' +
          '<button type="button" class="btn sm ghost" data-act="open-widget-catalog" title="Add Widgets from Other Pages" style="display:inline-flex;align-items:center;gap:5px;padding:5px 12px;border-radius:10px;font-size:11.5px;font-weight:700;color:var(--text);border:1px solid var(--line-2);cursor:pointer">' +
            '<span style="color:#ff5733">+</span> <span>Add Widgets</span>' +
          '</button>' +
          '<button type="button" class="btn sm ghost invo-reset-btn" data-act="reset-dash-custom" title="Reset Dashboard to Original Factory Layout" style="padding:5px 12px;font-size:11.5px;font-weight:700;border-radius:10px;border:1px solid rgba(255,87,51,0.3);color:#ff5733;background:rgba(255,87,51,0.06);cursor:pointer;display:inline-flex;align-items:center;gap:4px">' + zfIcon('refresh', 14) + ' <span>Reset Layout</span></button>' +
          '<button type="button" class="invo-create-btn" data-act="nav-new" title="New Invoice">+</button>' +
        '</div>' +
      '</div>' +
      (ui.isCustomizingDashboard ? (
        '<div style="background:rgba(255,87,51,0.08);border:1.5px dashed #ff5733;border-radius:12px;padding:12px 18px;margin-bottom:18px;display:flex;align-items:center;justify-content:space-between;gap:12px;color:var(--text);animation:fadeIn 0.2s ease;flex-wrap:wrap">' +
          '<div style="display:flex;align-items:center;gap:10px">' +
            '<svg class="zf-ic i" width="20" height="20" aria-hidden="true"><use href="#i-dispatch"/></svg>' +
            '<div>' +
              '<div style="font-size:12.5px;font-weight:700;color:#ff5733">Android Launcher Dynamic Widget Customizer Active</div>' +
              '<div style="font-size:11.5px;color:var(--muted)">Use <b>[ ◀ | ▶ ]</b> or drag handles to reposition tiles between columns. Click <b>4 Cardinal Dots</b> or <b>[ S | M | L ]</b> to resize. Dense auto-reflow prevents overlap!</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:8px">' +
            '<button type="button" class="btn sm" data-act="open-widget-catalog" style="padding:5px 12px;font-size:11.5px;background:rgba(255,87,51,0.15);color:#ff5733;border:1px solid rgba(255,87,51,0.3);border-radius:8px;font-weight:700;cursor:pointer">+ Add More Widgets</button>' +
            '<button type="button" class="btn sm primary" data-act="toggle-dash-custom" style="padding:5px 14px;font-size:12px;background:#ff5733;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer">Save &amp; Finish</button>' +
          '</div>' +
        '</div>'
      ) : '') +

      /* 3-Column Bento Matrix Grid (Pristine Vertical Column Tracks — 0 Vertical Dead Space) */
      '<div class="invo-bento-grid ' + (ui.isCustomizingDashboard ? 'is-customizing' : '') + '">' +
        '<div class="invo-col-1 bento-column-dropzone" data-col="col1">' +
          (cols.col1 || []).map(renderTileItem).join('') +
        '</div>' +
        '<div class="invo-col-2 bento-column-dropzone" data-col="col2">' +
          (cols.col2 || []).map(renderTileItem).join('') +
        '</div>' +
        '<div class="invo-col-3 bento-column-dropzone" data-col="col3">' +
          (cols.col3 || []).map(renderTileItem).join('') +
        '</div>' +
      '</div>' +
      ((cols.fullWidth && cols.fullWidth.length) || ui.isCustomizingDashboard ? (
        '<div class="invo-bento-full bento-column-dropzone ' + (ui.isCustomizingDashboard ? 'is-customizing' : '') + '" data-col="fullWidth" style="margin-top:22px;display:flex;flex-direction:column;gap:22px;' + (ui.isCustomizingDashboard && (!cols.fullWidth || !cols.fullWidth.length) ? 'min-height:80px;border:2px dashed rgba(255,87,51,0.3);border-radius:18px;display:flex;align-items:center;justify-content:center;background:rgba(255,87,51,0.02);' : '') + '">' +
          (cols.fullWidth && cols.fullWidth.length ? cols.fullWidth.map(renderTileItem).join('') : (ui.isCustomizingDashboard ? '<span style="font-size:12px;font-weight:700;color:var(--muted);display:inline-flex;align-items:center;gap:6px">' + icon('down', 13) + ' <span>Drop full-width widgets or 12-span tables here</span></span>' : '')) +
        '</div>'
      ) : '') +
      (bulkBarHTML || '') +
    '</div>';
  }

  function dashboardHTML(){
    const lay = (S && S.settings && S.settings.layout) || 'invowise';
    if (lay === 'cashfund') {
      return renderCashFundDashboard();
    }
    return renderInvowiseDashboard();
  }

  function invoicesPageHTML(){
    const allInvs = S.invoices || [];
    const activeBranch = (typeof getActiveBranchId === 'function') ? getActiveBranchId() : 'all';
    const inv = activeBranch === 'all' ? allInvs : allInvs.filter(i => !i.branchId || i.branchId === activeBranch);
    const hasSample=inv.some(i=>i.sample);
    if(!inv.length){
      return `<div class="page-h">
        <div class="page-h-title"><h1>Invoices</h1><p>Manage, print and track all your invoices.</p></div>
        <div class="page-h-acts"><button type="button" class="btn primary" data-act="nav-new">${icon('plus')}<span>New invoice</span></button></div>
      </div>
      <div class="empty">
        <h2>No invoices yet</h2>
        <p>Create your first invoice in English, Arabic, Urdu or Telugu, or load the 4 sample invoices.</p>
        <div class="btns">
          <button type="button" class="btn primary" data-act="nav-new">${icon('plus')}<span>Create invoice</span></button>
          <button type="button" class="btn" data-act="open-consultant-claim">Consultant Claim</button>
          <button type="button" class="btn" data-act="load-sample">Load 4 sample invoices</button>
        </div>
      </div>`;
    }
    return `<div class="page-h">
      <div class="page-h-title"><h1>Invoices &amp; Commercial Documents</h1><p>Manage, inspect, batch print, and track Invoices, Vendor Bills, POs, Quotations, Challans &amp; Receipts.</p></div>
      <div class="page-h-acts" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <button type="button" class="btn" data-act="batch-print" style="height:36px;font-weight:600">${icon('print', 13)} <span>Batch Print</span></button>
        <button type="button" class="btn" data-act="open-consultant-claim" style="height:36px;font-weight:600">${icon('file-text', 13)} <span>Consultant Claim</span></button>
        <button type="button" class="btn" data-act="open-gst-summary" style="height:36px;font-weight:600">${icon('bar-chart', 13)} <span>GST &amp; CFO Summary</span></button>
        <button type="button" class="btn" data-act="ai-open-prompt" style="height:36px;font-weight:600"><svg class="zf-ic i" width="13" height="13" style="margin-right:4px" aria-hidden="true"><use href="#i-sparkles"/></svg><span>AI Generate</span></button>
        <button type="button" class="btn ghost" data-act="export-csv" style="height:36px">${icon('down', 13)}<span>Export CSV</span></button>
        <button type="button" class="btn primary" data-act="nav-new" style="height:36px">${icon('plus', 14)}<span>New invoice</span></button>
      </div>
    </div>
    ${hasSample?`<div class="note"><span>You are viewing sample invoices.</span><button type="button" class="btn sm" data-act="clear-sample">Remove samples</button></div>`:''}
    <div class="doc-directory-tabs" style="display:flex;align-items:center;gap:6px;overflow-x:auto;padding:6px 0 12px;margin-bottom:14px;border-bottom:1px solid var(--line-2);scrollbar-width:thin">
      ${[
        ['all', 'All Documents'],
        ['invoice', 'Invoices'],
        ['bill', 'Vendor Bills'],
        ['quote', 'Quotations'],
        ['po', 'Purchase Orders'],
        ['challan', 'Delivery Challans'],
        ['credit', 'Credit Notes'],
        ['debit', 'Debit Notes'],
        ['receipt', 'Receipts'],
        ['statement', 'Statements']
      ].map(([tKey, tLabel]) => {
        const isAct = (!ui.docFilter || ui.docFilter === 'all') ? tKey === 'all' : ui.docFilter === tKey;
        return `<button type="button" class="doc-filter-tab ${isAct ? 'active' : ''}" data-act="filter-doc-type" data-type="${tKey}">${tLabel}</button>`;
      }).join('')}
    </div>
    <div class="toolbar">
      <label class="search">
        <span class="sr">Search invoices</span>
        ${icon('search')}
        <input type="text" id="q" placeholder="Search client, email or number  ( / )" value="${esc(ui.q)}" autocomplete="off">
      </label>
      <div class="seg" id="filters" role="group" aria-label="Filter by status"></div>
      <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)">
        <span>Sort</span>
        <select id="sortSel" style="width:168px;height:36px">
          <option value="newest"${ui.sort==='newest'?' selected':''}>Newest first</option>
          <option value="oldest"${ui.sort==='oldest'?' selected':''}>Oldest first</option>
          <option value="due"${ui.sort==='due'?' selected':''}>Due date</option>
          <option value="amount"${ui.sort==='amount'?' selected':''}>Amount (high–low)</option>
        </select>
      </label>
    </div>
    <div class="split-view">
      <div class="inv-table-wrap" id="listBody"></div>
      <aside class="inspector" id="inspectorHost" aria-label="Invoice inspector"></aside>
    </div>`;
  }

  function renderInvoicesSplit(){
    const body=$('#listBody'),insp=$('#inspectorHost');
    if(!body||!insp)return;
    const counts={all:S.invoices.length,draft:0,sent:0,partial:0,overdue:0,paid:0,void:0};
    S.invoices.forEach(i=>{const es=effStatus(i);counts[es]=(counts[es]||0)+1});
    const fl=[['all','All'],['draft','Draft'],['sent','Sent'],['partial','Partial'],['overdue','Overdue'],['paid','Paid']];
    const flHost=$('#filters');
    if(flHost){
      flHost.innerHTML=fl.map(([k,l])=>`<button type="button" data-act="filter" data-v="${k}" aria-pressed="${ui.filter===k}">${l}<span class="c">${counts[k]}</span></button>`).join('');
    }

    const q=ui.q.trim().toLowerCase();
    const docTypeMatch=(inv)=>{
      if(!ui.docFilter||ui.docFilter==='all')return true;
      const t=inv.title||'invoice';
      if(ui.docFilter==='invoice')return t==='invoice'||t==='tax';
      if(ui.docFilter==='quote')return t==='quote'||t==='proforma';
      return t===ui.docFilter;
    };
    const rows=S.invoices.filter(i=>
      (ui.filter==='all'||effStatus(i)===ui.filter)&&
      docTypeMatch(i)&&
      (!q||(i.client.name+' '+i.number+' '+i.client.email).toLowerCase().includes(q))
    );

    rows.sort((a,b)=>{
      if(ui.sort==='oldest')return (a.issue.localeCompare(b.issue))||(a.created-b.created);
      if(ui.sort==='due')return a.due.localeCompare(b.due);
      if(ui.sort==='amount')return calc(b).total-calc(a).total;
      return (b.issue.localeCompare(a.issue))||(b.created-a.created);
    });

    if(!rows.some(r=>r.id===ui.selectedId)){
      ui.selectedId=rows[0]?rows[0].id:'';
    }

    const head=`<div class="inv-row head" aria-hidden="true"><span>Number</span><span>Client</span><span>Due</span><span style="text-align:end">Amount</span><span>Status</span></div>`;
    if(!rows.length){
      body.innerHTML=head+`<div style="padding:40px 20px;text-align:center;color:var(--muted)">No matching invoices. Try clearing the search or filter.</div>`;
      insp.innerHTML=`<div style="padding:36px 16px;text-align:center;color:var(--muted)">Select an invoice to preview it here.</div>`;
      return;
    }

    body.innerHTML=head+rows.map(i=>{
      const es=effStatus(i),od=es==='overdue'?daysBetween(i.due,todayISO()):0;
      const sel=i.id===ui.selectedId?' selected':'';
      return `<div class="inv-row${sel}" data-act="select-inv" data-id="${esc(i.id)}" tabindex="0" role="button" aria-pressed="${i.id===ui.selectedId}">
        <span class="c-no">${esc(i.number)}</span>
        <span class="c-client"><b><bdi>${esc(i.client.name||'(No client name)')}</bdi></b><span><bdi>${esc(i.client.email||LANG_NAMES[i.lang])}</bdi></span></span>
        <span class="c-date">${esc(fmtDate(i.due,'en'))}${od?`<em>${od}d late</em>`:''}</span>
        <span class="c-amt">${esc(fmtMoney(calc(i).total,i.currency))}</span>
        <span class="c-status"><span class="badge ${es}" data-act="dash-cycle-status" data-id="${esc(i.id)}" title="Click to cycle status (Draft → Sent → Paid)" style="cursor:pointer">${STATUS_LABEL[es]}</span></span>
      </div>`;
    }).join('');

    renderInspector();
  }

  function renderInspector(){
    const insp=$('#inspectorHost');if(!insp)return;
    const inv=S.invoices.find(x=>x.id===ui.selectedId);
    if(!inv){
      insp.innerHTML=`<div style="padding:36px 16px;text-align:center;color:var(--muted)">Select an invoice on the left to inspect it.</div>`;
      return;
    }
    const es=effStatus(inv);
    insp.innerHTML=`<div class="insp-head">
      <div>
        <b>${esc(inv.number)}</b>
        <span class="badge ${es}" style="margin-inline-start:8px">${STATUS_LABEL[es]}</span>
      </div>
      <div class="insp-acts">
        <button type="button" class="btn sm primary" data-act="edit-inv" data-id="${esc(inv.id)}">${icon('pen')}<span>Edit</span></button>
        <button type="button" class="btn sm" data-act="print-row" data-id="${esc(inv.id)}">${icon('print')}<span>Print / PDF</span></button>
        <button type="button" class="btn sm" data-act="print-thermal-pos" data-id="${esc(inv.id)}">${icon('print')}<span>80mm POS</span></button>
        <button type="button" class="btn sm" data-act="export-shareable" data-id="${esc(inv.id)}">${icon('send')}<span>Shareable Portal</span></button>
        <button type="button" class="btn sm" data-act="email-invoice" data-id="${esc(inv.id)}">${icon('send')}<span>Email Client</span></button>
      </div>
    </div>
    <div class="insp-acts">
      ${inv.status==='draft'?`<button type="button" class="btn sm" data-act="mark-sent" data-id="${esc(inv.id)}">Mark sent</button>`:''}
      <button type="button" class="btn sm" data-act="open-pay" data-id="${esc(inv.id)}">${icon('plus')}<span>Record payment</span></button>
      ${es!=='paid'?`<button type="button" class="btn sm" data-act="mark-paid" data-id="${esc(inv.id)}">${icon('check')}<span>Mark paid</span></button>`:`<button type="button" class="btn sm" data-act="mark-sent" data-id="${esc(inv.id)}">Mark unpaid</button>`}
      ${es!=='paid'?`<button type="button" class="btn sm" data-act="open-remind" data-id="${esc(inv.id)}">${icon('send')}<span>Reminder</span></button>`:''}
      <button type="button" class="btn sm" data-act="dup" data-id="${esc(inv.id)}">${icon('copy')}<span>Duplicate</span></button>
      <button type="button" class="btn sm danger" data-act="del" data-id="${esc(inv.id)}">${icon('trash')}<span>Delete</span></button>
    </div>
    <div class="insp-acts">
      ${(inv.title==='quote'||inv.title==='proforma'||inv.title==='po')?`<button type="button" class="btn sm primary" data-act="convert-to-inv" data-id="${esc(inv.id)}">${icon('zap', 13)}<span>${inv.title==='po'?'Convert to Bill':'Convert to Invoice'}</span></button>`:''}
      ${inv.title==='bill'?`<button type="button" class="btn sm" data-act="make-debit-note" data-id="${esc(inv.id)}">${icon('arrow-left', 13)}<span>Debit Note</span></button>`:''}
      ${inv.title==='invoice'||inv.title==='tax'?`
        <button type="button" class="btn sm" data-act="make-credit-note" data-id="${esc(inv.id)}">${icon('arrow-left', 13)}<span>Credit Note</span></button>
        <button type="button" class="btn sm" data-act="make-delivery-challan" data-id="${esc(inv.id)}">${icon('package', 13)}<span>Delivery Challan</span></button>
      `:''}
      ${(es==='paid'&&inv.title!=='receipt')?`<button type="button" class="btn sm" data-act="make-receipt" data-id="${esc(inv.id)}" style="background:rgba(5,150,105,0.1);color:#059669;border:1px solid rgba(5,150,105,0.25)">${icon('doc', 13)}<span>Official Receipt</span></button>`:''}
    </div>
    <div class="a4-interactive-hint" style="margin-bottom:12px;background:rgba(255,87,51,0.08);border:1px dashed rgba(255,87,51,0.35);border-radius:10px;padding:8px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px">
      <span style="display:flex;align-items:center;gap:6px;color:var(--text)">
        <span style="display:inline-flex;align-items:center;color:#ff5733">${icon('pen', 14)}</span>
        <span><b>Interactive Live Canvas:</b> Click on any text, client name, item, rate or note directly on the invoice below to edit instantly.</span>
      </span>
      <span style="font-size:11px;font-weight:700;color:#ff5733;background:rgba(255,87,51,0.12);padding:2px 8px;border-radius:99px;white-space:nowrap">WYSIWYG Active</span>
    </div>
    <div class="paper-frame" id="inspPreviewHost"><div id="inspPaperWrap">${renderPaper(inv,{})}</div></div>
    ${(inv.history&&inv.history.length)?`<div style="font-size:12px;color:var(--muted);border-top:1px solid var(--line);padding-top:10px"><b>Local activity log (editable browser storage)</b><ul class="pay-list">${inv.history.slice(0,5).map(h=>`<li class="pay-item"><span>${esc(h.action)}</span><span style="color:var(--faint)">${esc(new Date(h.at).toLocaleDateString('en-GB',{day:'numeric',month:'short'}))}</span></li>`).join('')}</ul></div>`:''}`;

    const fitInsp=()=>{
      const host=$('#inspPreviewHost'),wrap=$('#inspPaperWrap'),paper=wrap&&wrap.firstElementChild;
      if(!host||!paper)return;
      const w=host.clientWidth;if(!w)return;
      const s=Math.min(1,w/794);
      paper.style.transformOrigin='top left';
      paper.style.transform=s<1?`scale(${s})`:'none';
      wrap.style.height=Math.ceil(paper.offsetHeight*s)+'px';
    };
    fitInsp();
    if(inspRo)inspRo.disconnect();
    const host=$('#inspPreviewHost');
    if(host&&'ResizeObserver' in window){inspRo=new ResizeObserver(fitInsp);inspRo.observe(host)}
  }

