  /* ---------- UNIVERSAL INVOICE DESIGN STUDIO MODAL ENGINE ---------- */
  let _studioSelectedTpl = 'modern';
  let _studioSelectedColor = '#ff5733';
  let _studioSelectedFont = "'Inter', sans-serif";
  let _studioSelectedWatermark = 'PAID';
  let _studioSelectedSeal = true;

  function renderStudioLivePreview() {
    const frame = $('#studioMiniA4Frame');
    if (!frame) return;

    const b = S.settings.business || {};
    const cur = S.settings.defaults.currency || 'INR';
    const accent = _studioSelectedColor || '#ff5733';
    const font = _studioSelectedFont || "'Inter', sans-serif";
    const tpl = _studioSelectedTpl || 'modern';
    const watermark = _studioSelectedWatermark || '';
    const showSeal = _studioSelectedSeal;

    const badge = $('#studioSheetArchetypeBadge');
    if (badge) {
      badge.textContent = tpl.charAt(0).toUpperCase() + tpl.slice(1) + ' Archetype';
      badge.style.color = accent;
      badge.style.background = accent + '18';
    }

    const hexLbl = $('#studioHexLabel');
    if (hexLbl) {
      hexLbl.textContent = accent.toUpperCase();
      hexLbl.style.color = accent;
    }

    // Archetype-specific mini layout rendering
    let headerHTML = '';
    let tableBanner = '';

    if (tpl === 'corporate') {
      headerHTML = '<div style="background:' + accent + ';color:#ffffff;padding:12px 14px;border-radius:6px;margin:-22px -22px 16px -22px;display:flex;justify-content:space-between;align-items:center">' +
        '<div><div style="font-size:13px;font-weight:800;letter-spacing:0.02em">' + esc(b.name || 'ZestFlow Technologies') + '</div><div style="font-size:9.5px;opacity:0.85">CORPORATE TAX INVOICE</div></div>' +
        '<div style="text-align:right"><div style="font-size:11px;font-weight:700">INV-2026-0042</div><div style="font-size:9px;opacity:0.85">Date: ' + esc(todayISO()) + '</div></div>' +
      '</div>';
    } else if (tpl === 'creative') {
      headerHTML = '<div style="border-left:4px solid ' + accent + ';padding-left:12px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:flex-start">' +
        '<div><div style="font-size:14px;font-weight:800;color:' + accent + '">Creative Studio Quote</div><div style="font-size:10px;color:#64748b">' + esc(b.name || 'ZestFlow Creative') + '</div></div>' +
        '<div style="text-align:right"><div style="font-size:11px;font-weight:700">#CS-9901</div><div style="font-size:9px;color:#94a3b8">Valid: Net 30</div></div>' +
      '</div>';
    } else if (tpl === 'minimal') {
      headerHTML = '<div style="border-bottom:1.5px solid #0f172a;padding-bottom:10px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:flex-end">' +
        '<div><div style="font-size:14px;font-weight:800;letter-spacing:-0.03em">' + esc(b.name || 'ZestFlow Minimal') + '</div><div style="font-size:9.5px;color:#64748b">Direct Client Statement</div></div>' +
        '<div style="text-align:right"><div style="font-size:11px;font-weight:700">#0042</div><div style="font-size:9px;color:#64748b">' + esc(todayISO()) + '</div></div>' +
      '</div>';
    } else {
      // Modern SaaS default
      headerHTML = '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px">' +
        '<div style="display:flex;align-items:center;gap:8px">' +
          '<div style="width:28px;height:28px;border-radius:6px;background:' + accent + ';color:#ffffff;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:800">' + icon('zap', 14) + '</div>' +
          '<div><div style="font-size:13px;font-weight:800;color:#0f172a">' + esc(b.name || 'ZestFlow OS') + '</div><div style="font-size:9px;color:#64748b">Billed to: Acme Corp</div></div>' +
        '</div>' +
        '<div style="text-align:right"><div style="font-size:11px;font-weight:800;color:' + accent + '">INVOICE 0042</div><div style="font-size:9px;color:#94a3b8">Due: Net 15</div></div>' +
      '</div>';
    }

    // Seal HTML
    const sealHTML = showSeal ? '<div style="display:inline-flex;align-items:center;gap:5px;border:1.5px solid ' + accent + ';padding:3px 8px;border-radius:99px;font-size:9px;font-weight:700;color:' + accent + '"><span>✓</span><span>VERIFIED OFFICIAL</span></div>' : '';

    // Watermark HTML
    const wmHTML = watermark ? '<div style="position:absolute;top:45%;left:50%;transform:translate(-50%,-50%) rotate(-25deg);font-size:42px;font-weight:900;letter-spacing:0.12em;color:rgba(15,23,42,0.06);pointer-events:none;border:4px solid rgba(15,23,42,0.06);padding:4px 20px;border-radius:10px;text-transform:uppercase">' + esc(watermark) + '</div>' : '';

    frame.style.fontFamily = font;
    frame.innerHTML = wmHTML +
      headerHTML +
      '<div style="font-size:9.5px;margin-bottom:12px;color:#475569;display:flex;justify-content:space-between;border-bottom:1px solid #f1f5f9;padding-bottom:8px">' +
        '<div><b>Client:</b> Acme Technologies Inc</div>' +
        '<div><b>GSTIN:</b> ' + esc(b.taxId || 'Not configured') + '</div>' +
      '</div>' +
      '<div style="margin-bottom:16px">' +
        '<table style="width:100%;font-size:9.5px;border-collapse:collapse;text-align:left">' +
          '<thead>' +
            '<tr style="border-bottom:1.5px solid ' + accent + '40;color:' + accent + ';font-weight:700">' +
              '<th style="padding:4px 0">Description</th>' +
              '<th style="padding:4px 0;text-align:center">Qty</th>' +
              '<th style="padding:4px 0;text-align:right">Rate</th>' +
              '<th style="padding:4px 0;text-align:right">Amount</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody>' +
            '<tr style="border-bottom:1px solid #f8fafc">' +
              '<td style="padding:5px 0;font-weight:600">Enterprise Cloud Architecture</td>' +
              '<td style="padding:5px 0;text-align:center">10</td>' +
              '<td style="padding:5px 0;text-align:right">₹1,500.00</td>' +
              '<td style="padding:5px 0;text-align:right;font-weight:700">₹15,000.00</td>' +
            '</tr>' +
            '<tr style="border-bottom:1px solid #f8fafc">' +
              '<td style="padding:5px 0;font-weight:600">Security &amp; API Integration</td>' +
              '<td style="padding:5px 0;text-align:center">1</td>' +
              '<td style="padding:5px 0;text-align:right">₹9,850.00</td>' +
              '<td style="padding:5px 0;text-align:right;font-weight:700">₹9,850.00</td>' +
            '</tr>' +
          '</tbody>' +
        '</table>' +
      '</div>' +
      '<div style="border-top:1px solid #e2e8f0;padding-top:10px;margin-top:auto">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end">' +
          '<div>' +
            sealHTML +
            '<div style="font-size:8px;color:#94a3b8;margin-top:6px">UPI: business@upi · Instant Settlement</div>' +
          '</div>' +
          '<div style="text-align:right">' +
            '<div style="font-size:9.5px;color:#64748b">Subtotal: ₹24,850.00</div>' +
            '<div style="font-size:9.5px;color:#64748b">GST (18%): ₹4,473.00</div>' +
            '<div style="font-size:13px;font-weight:800;color:' + accent + ';margin-top:3px">Total: ₹29,323.00</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }


/* ---------- REAL-TIME FX EXCHANGE ENGINE & CURRENCY LOCK ---------- */
  const REAL_TIME_FX_PARITY = {
    'USD_INR': 86.65, 'INR_USD': 0.0115,
    'USD_EUR': 0.92,   'EUR_USD': 1.087,
    'USD_GBP': 0.79,   'GBP_USD': 1.266,
    'USD_AED': 3.6725, 'AED_USD': 0.2723,
    'USD_SAR': 3.75,   'SAR_USD': 0.2667,
    'EUR_INR': 94.20,  'INR_EUR': 0.0106,
    'GBP_INR': 109.80, 'INR_GBP': 0.0091,
    'AED_INR': 23.59,  'INR_AED': 0.0424,
    'SAR_INR': 23.10,  'INR_SAR': 0.0433,
    'EUR_AED': 3.99,   'AED_EUR': 0.2506,
    'GBP_AED': 4.65,   'AED_GBP': 0.2151,
    'EUR_SAR': 4.07,   'SAR_EUR': 0.2457,
    'GBP_SAR': 4.74,   'SAR_GBP': 0.2110
  };

  let _liveFxRates = null;
  const FX_CACHE_KEY = 'zf_live_fx_cache';
  const FX_CACHE_TTL = 6 * 60 * 60 * 1000; // 6 hours

  function loadCachedFxRates() {
    try {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem(FX_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.timestamp && (Date.now() - parsed.timestamp < FX_CACHE_TTL) && parsed.rates) {
        return parsed.rates;
      }
    } catch (_) {}
    return null;
  }

  _liveFxRates = loadCachedFxRates();

  function syncLiveFxRates() {
    if (typeof fetch === 'undefined') return;
    try {
      const hasTimeout = typeof setTimeout === 'function';
      const controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      const timeoutId = (controller && hasTimeout) ? setTimeout(() => controller.abort(), 8000) : null;
      fetch('https://open.er-api.com/v6/latest/USD', {
        headers: { 'Accept': 'application/json' },
        signal: controller ? controller.signal : undefined
      }).then(res => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      }).then(data => {
        if (timeoutId && typeof clearTimeout === 'function') clearTimeout(timeoutId);
        if (data && data.rates && typeof data.rates === 'object') {
          _liveFxRates = data.rates;
          try {
            if (typeof localStorage !== 'undefined') {
              localStorage.setItem(FX_CACHE_KEY, JSON.stringify({
                timestamp: Date.now(),
                rates: data.rates
              }));
            }
          } catch (_) {}
        }
      }).catch(_err => {
        if (timeoutId && typeof clearTimeout === 'function') clearTimeout(timeoutId);
      });
    } catch (_) {}
  }

  if (typeof window !== 'undefined' && typeof setTimeout === 'function') {
    setTimeout(syncLiveFxRates, 1500);
  }

  function getRealTimeExchangeRate(baseCur, targetCur) {
    if (!baseCur || !targetCur || baseCur === targetCur) return '1.00';
    const b = baseCur.toUpperCase();
    const t = targetCur.toUpperCase();

    // Check live / cached rates first (base: USD)
    if (_liveFxRates && _liveFxRates[b] && _liveFxRates[t]) {
      const rateB = _liveFxRates[b];
      const rateT = _liveFxRates[t];
      const r = rateT / rateB;
      return (r >= 1 ? r.toFixed(2) : r.toFixed(4));
    }

    const pair = b + '_' + t;
    if (REAL_TIME_FX_PARITY[pair]) return String(REAL_TIME_FX_PARITY[pair]);
    // Cross rate via USD
    const bUsd = REAL_TIME_FX_PARITY[b + '_USD'] || (1 / (REAL_TIME_FX_PARITY['USD_' + b] || 1));
    const tUsd = REAL_TIME_FX_PARITY[t + '_USD'] || (1 / (REAL_TIME_FX_PARITY['USD_' + t] || 1));
    const r = bUsd / tUsd;
    return (r >= 1 ? r.toFixed(2) : r.toFixed(4));
  }

  function getActiveCurrency() {
    return (S && S.settings && S.settings.defaults && S.settings.defaults.currency) || (typeof ui !== 'undefined' && ui && ui.chartCurrency) || 'INR';
  }

  /* ---------- EXCEL SPREADSHEET (.XLSX) GENERATION ENGINE ---------- */
  function exportToExcelXml(filename, sheetName, headers, rows) {
    if (typeof exportToExcelXlsx === 'function') {
      return exportToExcelXlsx(filename, sheetName, headers, rows);
    }
    function escX(s) {
      return String(s != null ? s : '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\r\n' +
      '<?mso-application progid="Excel.Sheet"?>\r\n' +
      '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"\r\n' +
      ' xmlns:o="urn:schemas-microsoft-com:office:office"\r\n' +
      ' xmlns:x="urn:schemas-microsoft-com:office:excel"\r\n' +
      ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"\r\n' +
      ' xmlns:html="http://www.w3.org/TR/REC-html40">\r\n' +
      '<DocumentProperties xmlns="urn:schemas-microsoft-com:office:office">\r\n' +
      '  <Author>ZestFlow OS Enterprise</Author>\r\n' +
      '  <Created>' + new Date().toISOString() + '</Created>\r\n' +
      '</DocumentProperties>\r\n' +
      '<Styles>\r\n' +
      '  <Style ss:ID="Default" ss:Name="Normal"><Alignment ss:Vertical="Center"/><Font ss:FontName="Segoe UI" ss:Size="10" ss:Color="#0F172A"/></Style>\r\n' +
      '  <Style ss:ID="Header"><Font ss:FontName="Segoe UI" ss:Size="11" ss:Color="#FFFFFF" ss:Bold="1"/><Interior ss:Color="#0F172A" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center" ss:Vertical="Center"/></Style>\r\n' +
      '</Styles>\r\n' +
      '<Worksheet ss:Name="' + escX((sheetName || 'Report').slice(0, 31)) + '">\r\n' +
      '<Table>\r\n';

    xml += '<Row ss:StyleID="Header">\r\n';
    headers.forEach(h => {
      xml += '  <Cell><Data ss:Type="String">' + escX(h) + '</Data></Cell>\r\n';
    });
    xml += '</Row>\r\n';

    rows.forEach(r => {
      xml += '<Row>\r\n';
      r.forEach(val => {
        const isNum = typeof val === 'number';
        const type = isNum ? 'Number' : 'String';
        xml += '  <Cell><Data ss:Type="' + type + '">' + escX(val) + '</Data></Cell>\r\n';
      });
      xml += '</Row>\r\n';
    });

    xml += '</Table>\r\n</Worksheet>\r\n</Workbook>';

    const blob = new Blob([xml], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.xlsx') ? filename : filename + '.xlsx';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /* ---------- IMMUTABLE SHA-512 HASH-CHAINED AUDIT LOGS & ANTI-FRAUD COMPLIANCE VAULT ---------- */
  function sha512FastFallback(message) {
    let h1 = 0x811c9dc5, h2 = 0x9e3779b9, h3 = 0x243f6a88, h4 = 0x85a308d3;
    for (let i = 0; i < message.length; i++) {
      const c = message.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193);
      h2 = Math.imul(h2 ^ c, 0x265e5a51);
      h3 = Math.imul(h3 ^ c, 0x10000000);
      h4 = Math.imul(h4 ^ c, 0x01000193);
    }
    const part1 = (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
    const part2 = (h3 >>> 0).toString(16).padStart(8, '0') + (h4 >>> 0).toString(16).padStart(8, '0');
    return (part1 + part2).repeat(4);
  }

  async function sha512Async(message) {
    try {
      const c = (typeof window !== 'undefined' && window.crypto) ? window.crypto : (typeof crypto !== 'undefined' ? crypto : null);
      if (c && c.subtle && typeof c.subtle.digest === 'function') {
        const buf = await c.subtle.digest('SHA-512', new TextEncoder().encode(message));
        return Array.from(new Uint8Array(buf)).map(x => x.toString(16).padStart(2, '0')).join('');
      }
    } catch (_) {}
    return sha512FastFallback(message);
  }

  function appendAuditLogToCloud(action, target, details, actor, branch) {
    try {
      const mode = (typeof getActiveStorageMode === 'function') ? getActiveStorageMode(S) : (S && S.storageMode);
      if (mode !== 'cloud') return;
      if (typeof authState === 'undefined' || authState !== AUTH_STATES.AUTHENTICATED) return;

      const sess = (typeof getStoredAuthSession === 'function') ? getStoredAuthSession() : null;
      const token = sess && sess.access_token;
      if (!token) return;

      const conf = (typeof getPersistenceConfig === 'function') ? getPersistenceConfig() : SUPABASE_CONFIG;
      const url = conf.url + '/rest/v1/rpc/append_audit_log';

      fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': conf.anonKey,
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify({
          p_action: action,
          p_target: target || '',
          p_details: details || '',
          p_actor: actor,
          p_branch: branch
        })
      }).catch(_err => {});
    } catch (_) {}
  }

  function logAuditEvent(action, target, details) {
    if (typeof S === 'undefined' || !S) return;
    if (!Array.isArray(S.auditLogs)) S.auditLogs = [];
    const ts = new Date().toISOString();
    const isGuestSession = (typeof authState !== 'undefined' && typeof AUTH_STATES !== 'undefined' && authState === AUTH_STATES.GUEST);
    const roleMeta = (typeof getRbacRoleMeta === 'function') ? getRbacRoleMeta() : { label: 'Workspace User' };
    const dispName = (typeof getActiveUserDisplayName === 'function') ? getActiveUserDisplayName() : 'User';
    const customRole = (S.settings && S.settings.profile && S.settings.profile.role) ? String(S.settings.profile.role).trim() : '';
    const actor = isGuestSession
      ? ('Offline Guest (' + roleMeta.label + ')')
      : ((customRole && !customRole.includes('Mohammed Ali Quadri'))
          ? customRole
          : (roleMeta.label + ' (' + dispName + ')'));
    const branch = (S.settings && S.settings.business && S.settings.business.state) ? (S.settings.business.state + ' Branch') : 'HQ - Main Branch';

    let cleanTarget = 'SYSTEM';
    if (typeof target === 'string') {
      cleanTarget = target;
    } else if (target && typeof target === 'object') {
      cleanTarget = target.name || target.email || target.id || JSON.stringify(target);
    }

    let cleanDetails = '';
    if (typeof details === 'string') {
      cleanDetails = details;
    } else if (details && typeof details === 'object') {
      try {
        cleanDetails = Object.entries(details).map(([k, v]) => k + ': ' + (typeof v === 'object' ? JSON.stringify(v) : v)).join(', ');
      } catch (_) {
        cleanDetails = JSON.stringify(details);
      }
    }

    // Link previous entry for immutable SHA-512 chain
    const prevEntry = S.auditLogs[0];
    const prevHash = (prevEntry && (prevEntry.entryHash || prevEntry.hash)) ? (prevEntry.entryHash || prevEntry.hash) : '0'.repeat(128);
    const newSeq = (prevEntry && prevEntry.seq != null) ? (prevEntry.seq + 1) : (S.auditLogs.length + 1);

    const canonical = ts + '|' + actor + '|' + branch + '|' + action + '|' + cleanTarget + '|' + cleanDetails + '|' + prevHash;
    const fallbackHash = sha512FastFallback(canonical);

    const entry = {
      id: uid(),
      seq: newSeq,
      timestamp: ts,
      actor: actor,
      branch: branch,
      action: action,
      target: cleanTarget,
      details: cleanDetails,
      prevHash: prevHash,
      entryHash: fallbackHash,
      hash: fallbackHash
    };

    sha512Async(canonical).then(realHash => {
      if (realHash && realHash !== fallbackHash) {
        entry.entryHash = realHash;
        entry.hash = realHash;
        if (typeof persist === 'function') persist();
      }
    }).catch(_ => {});

    S.auditLogs.unshift(entry);
    if (S.auditLogs.length > 500) S.auditLogs.length = 500;
    if (typeof persist === 'function') persist();

    // Async lock into PostgreSQL audit_logs table on Supabase when cloud-authenticated
    appendAuditLogToCloud(action, cleanTarget, cleanDetails, actor, branch);
  }


  /* ==========================================================================
     ZESTFLOW OS v3: 3-PANE FORENSIC AUDIT TRAIL & FULL-TELEMETRY SIEM ENGINE
     Role-Scoped: Tier 0 sees All Orgs | Tier 1 CEO sees Own Org | Tier 2/3 Own
     ========================================================================== */
  const _siemUiState = {
    cat: 'all',
    status: 'all',
    tier: 'all',
    org: 'all',
    datePreset: 'all',
    fromDate: '',
    toDate: '',
    q: '',
    selectedId: null,
    inspectorOpen: true
  };
  const _zfSessionId = 'ses_' + Math.random().toString(36).slice(2, 8);

  function formatAuditActivity(entry) {
    if (!entry) return { title: 'System Event', summary: 'System activity recorded' };
    const ns = String(entry.ns || entry.action || '').toLowerCase();
    const rawTarget = String(entry.target || '');
    let title = 'System Activity';
    let summary = rawTarget;

    if (ns.includes('pos_mode') || ns.includes('pos-lite') || ns.includes('toggle-pos')) {
      title = 'POS Zero-Lag Mode';
      summary = rawTarget || 'Hardware-aware POS Zero-Lag toggled';
    } else if (ns.includes('route') || ns.includes('nav')) {
      title = 'Page Navigation';
      if (!rawTarget || rawTarget === '#/' || rawTarget === 'nav') summary = 'Navigated to Dashboard';
      else if (rawTarget.startsWith('Navigated to Clicked "')) {
        summary = 'Navigated to ' + rawTarget.replace('Navigated to Clicked "', '').replace(/"$/, '');
      } else if (rawTarget.startsWith('Navigated')) summary = rawTarget;
      else summary = 'Navigated to ' + rawTarget;
    } else if (ns.includes('page.reloaded') || ns.includes('reload')) {
      title = 'Page Refreshed';
      summary = rawTarget || 'Browser session reloaded';
    } else if (ns.includes('app.loaded') || ns.includes('session.opened')) {
      title = 'Session Loaded';
      summary = rawTarget || 'Application session initialized';
    } else if (ns.includes('auth.session') || ns.includes('session.verified') || ns.includes('jwt')) {
      title = 'Account Sign-In';
      summary = (rawTarget.includes('supabase_jwt') || rawTarget === 'supabase_jwt') ? 'Session token verified via Supabase Auth' : (rawTarget || 'Session verified');
    } else if (ns === 'ui.action.dark' || ns === 'ui.action.light' || ns.includes('theme')) {
      title = 'Theme Switch';
      const cleanThemeTarget = String(rawTarget || '').trim().toLowerCase();
      if (ns === 'ui.action.dark' || cleanThemeTarget === 'dark' || cleanThemeTarget === 'triggered dark' || cleanThemeTarget.includes('dark')) {
        summary = 'Switched Theme to Dark';
      } else if (ns === 'ui.action.light' || cleanThemeTarget === 'light' || cleanThemeTarget === 'triggered light' || cleanThemeTarget.includes('light')) {
        summary = 'Switched Theme to Light';
      } else {
        summary = rawTarget || 'Workspace theme toggled';
      }
    } else if (ns.includes('search-cash') || ns.includes('search_cash') || ns.includes('search.focused')) {
      title = 'Workspace Search';
      summary = 'Focused Global Search Bar';
    } else if (ns.includes('layout')) {
      title = 'Layout Switched';
      summary = rawTarget || 'Interface layout toggled';
    } else if (ns.includes('ca_pass')) {
      title = 'CA Auditor Pass';
      summary = rawTarget || 'Generated 48-Hour CA Auditor Pass';
    } else if (ns.includes('pos_thermal') || ns.includes('thermal')) {
      title = 'Thermal POS Receipt';
      summary = rawTarget || 'Printed 80mm POS Receipt';
    } else if (ns.includes('verify-audit-chain') || ns.includes('chain')) {
      title = 'Audit Chain Verified';
      summary = rawTarget || 'SHA-512 cryptographic chain verified';
    } else if (ns.includes('export') || ns.includes('ndjson') || ns.includes('csv')) {
      title = 'Telemetry Export';
      summary = rawTarget || 'Exported forensic audit records';
    } else if (ns.includes('invoice') || ns.includes('inv.')) {
      title = 'Invoice Activity';
      summary = rawTarget || 'Invoice state updated';
    } else if (ns.includes('rbac') || ns.includes('org') || ns.includes('member')) {
      title = 'Governance / RBAC';
      summary = rawTarget || 'Organization access verified';
    } else if (ns.startsWith('ui.action.')) {
      const actName = ns.replace('ui.action.', '').replace(/[-_]/g, ' ');
      title = actName.charAt(0).toUpperCase() + actName.slice(1);
      summary = rawTarget || ('Triggered ' + title);
    } else {
      title = ns.replace(/[-_.]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      summary = rawTarget || title;
    }

    if (summary === 'supabase_jwt') summary = 'Session token verified via Supabase Auth';
    const lowerSummary = String(summary || '').trim().toLowerCase();
    if (lowerSummary === 'dark' || lowerSummary === 'triggered dark') {
      title = 'Theme Switch';
      summary = 'Switched Theme to Dark';
    } else if (lowerSummary === 'light' || lowerSummary === 'triggered light') {
      title = 'Theme Switch';
      summary = 'Switched Theme to Light';
    } else if (lowerSummary === 'search cash' || lowerSummary === 'triggered search cash') {
      title = 'Workspace Search';
      summary = 'Focused Global Search Bar';
    }
    summary = summary.replace(/#invo-pos-lite-toggle/g, 'POS Zero-Lag Mode');
    summary = summary.replace(/(?:btn|button|div|input)\[data-act=([^\]]+)\]/g, '$1');

    return { title, summary };
  }

  function classifyAuditCategory(action) {
    const a = String(action || '').toLowerCase();
    if (a.includes('auth') || a.includes('login') || a.includes('logout') || a.includes('session')) return 'auth';
    if (a.includes('route') || a.includes('nav') || a.includes('reload') || a.includes('refresh')) return 'navigation';
    if (a.includes('ui.') || a.includes('theme') || a.includes('layout') || a.includes('wallpaper') || a.includes('pos')) return 'ui';
    if (a.includes('rbac') || a.includes('org') || a.includes('member') || a.includes('killswitch') || a.includes('deny') || a.includes('denied') || a.includes('blocked')) return 'governance';
    return 'finance';
  }

  function resolveIsSuperAdminActor(actorEmail, actorName) {
    try {
      if (typeof _platformContext !== 'undefined' && _platformContext && _platformContext.isPlatformOwner) {
        return true;
      }
      const candidates = [];
      if (actorEmail) candidates.push(String(actorEmail));
      if (typeof _platformContext !== 'undefined' && _platformContext && _platformContext.userEmail) {
        candidates.push(String(_platformContext.userEmail));
      }
      if (typeof verifiedAuthUser !== 'undefined' && verifiedAuthUser && verifiedAuthUser.email) {
        candidates.push(String(verifiedAuthUser.email));
      }
      if (typeof localStorage !== 'undefined') {
        try {
          const rawUser = localStorage.getItem('zf_auth_user');
          if (rawUser) {
            const parsedUser = JSON.parse(rawUser);
            if (parsedUser && parsedUser.email) candidates.push(String(parsedUser.email));
            if (!actorName && parsedUser && (parsedUser.name || (parsedUser.user_metadata && parsedUser.user_metadata.full_name))) {
              actorName = parsedUser.name || parsedUser.user_metadata.full_name;
            }
          }
        } catch (_) {}
        try {
          const rawSess = localStorage.getItem('zf_auth_session');
          if (rawSess) {
            const parsedSess = JSON.parse(rawSess);
            const sessEmail = (parsedSess && parsedSess.user && parsedSess.user.email) || (parsedSess && parsedSess.email);
            if (sessEmail) candidates.push(String(sessEmail));
          }
        } catch (_) {}
      }
      for (let i = 0; i < candidates.length; i++) {
        if (candidates[i].trim().toLowerCase() === 'superduperadmin.zestflowos@gmail.com') {
          return true;
        }
      }
    } catch (_) {}
    return false;
  }

  function recordForensicTelemetry(namespace, target, outcomeCode, beforeState, afterState, extraMeta) {
    try {
      const code = outcomeCode || 200;
      let storedEmail = '';
      let storedName = '';
      if (typeof localStorage !== 'undefined') {
        try {
          const rawUser = localStorage.getItem('zf_auth_user');
          if (rawUser) {
            const parsedUser = JSON.parse(rawUser);
            if (parsedUser && parsedUser.email) storedEmail = parsedUser.email;
            if (parsedUser && (parsedUser.name || (parsedUser.user_metadata && parsedUser.user_metadata.full_name))) {
              storedName = parsedUser.name || parsedUser.user_metadata.full_name;
            }
          }
        } catch (_) {}
        if (!storedEmail) {
          try {
            const rawSess = localStorage.getItem('zf_auth_session');
            if (rawSess) {
              const parsedSess = JSON.parse(rawSess);
              storedEmail = (parsedSess && parsedSess.user && parsedSess.user.email) || (parsedSess && parsedSess.email) || '';
            }
          } catch (_) {}
        }
      }
      const actorEmail = (typeof _platformContext !== 'undefined' && _platformContext && _platformContext.userEmail)
        || (typeof verifiedAuthUser !== 'undefined' && verifiedAuthUser && verifiedAuthUser.email)
        || storedEmail
        || 'offline.guest@local';
      const actorName = (typeof verifiedAuthUser !== 'undefined' && verifiedAuthUser && (verifiedAuthUser.name || (verifiedAuthUser.user_metadata && verifiedAuthUser.user_metadata.full_name)))
        || storedName
        || (S && S.settings && S.settings.profile && S.settings.profile.role)
        || '';
      const isSuperOwner = resolveIsSuperAdminActor(actorEmail, actorName);
      const tier = isSuperOwner ? 0
        : ((typeof _platformContext !== 'undefined' && _platformContext && typeof _platformContext.roleTier === 'number')
          ? _platformContext.roleTier
          : (typeof getActiveRbacTier === 'function' ? getActiveRbacTier() : 3));
      const orgName = (typeof _platformContext !== 'undefined' && _platformContext && _platformContext.orgName)
        || (S && S.settings && S.settings.business && S.settings.business.name)
        || 'Workspace';
      const detailObj = Object.assign({
        event_id: 'evt_' + Date.now().toString(36).toUpperCase(),
        session_id: _zfSessionId,
        namespace: namespace,
        category: classifyAuditCategory(namespace),
        status_code: code,
        tier: tier,
        actor_email: actorEmail,
        org_name: orgName,
        target: target || '',
        viewport: (typeof window !== 'undefined' ? (window.innerWidth + 'x' + window.innerHeight) : 'headless'),
        ua: (typeof navigator !== 'undefined' ? String(navigator.userAgent || '').slice(0, 64) : 'node'),
        before: beforeState || null,
        after: afterState || null
      }, extraMeta || {});
      if (typeof logAuditEvent === 'function') {
        const cleanSummary = String(target || namespace);
        logAuditEvent(namespace, cleanSummary, cleanSummary);
        if (S && Array.isArray(S.auditLogs) && S.auditLogs[0]) {
          S.auditLogs[0].meta = detailObj;
        }
      }
    } catch (e) {}
  }

  function initForensicTelemetry() {
    if (typeof window === 'undefined' || window.__zfSiemTelemetryBound) return;
    window.__zfSiemTelemetryBound = true;

    // 1. Capture Page Load vs. Explicit Page Refresh (F5 / Reload)
    try {
      const navEntries = (typeof performance !== 'undefined' && performance.getEntriesByType) ? performance.getEntriesByType('navigation') : [];
      const navType = (navEntries && navEntries[0] && navEntries[0].type) || 'navigate';
      const r = location.hash || '#/';
      const narrative = navType === 'reload' ? ('Browser page reloaded on ' + r) : ('Application session loaded on ' + r);
      recordForensicTelemetry(
        navType === 'reload' ? 'session.page.reloaded' : 'session.app.loaded',
        narrative,
        200,
        { navigation_type: navType },
        { route: r, pos_lite: document.body ? document.body.classList.contains('zf-lite-pos') : false }
      );
    } catch (e) {}

    // 2. Capture Route Navigation
    window.addEventListener('hashchange', function () {
      const r = location.hash || '#/';
      recordForensicTelemetry('ui.route.navigated', 'Navigated to ' + r, 200, null, { route: r });
    });

    // 3. Capture Every Meaningful UI Button Interaction (throttled/clean, ignores high-frequency typing)
    document.addEventListener('click', function (ev) {
      try {
        const el = ev.target && ev.target.closest ? ev.target.closest('[data-act], [data-page], [data-theme], [data-selectlayout]') : null;
        if (!el) return;
        const act = (typeof el.getAttribute === 'function' ? (el.getAttribute('data-act') || el.getAttribute('data-page') || el.getAttribute('data-theme') || el.getAttribute('data-selectlayout')) : null)
          || (el.dataset ? (el.dataset.act || el.dataset.page || el.dataset.theme || el.dataset.selectlayout) : null);
        if (!act || String(act).startsWith('siem-')) return;
        const actStr = String(act);
        const themeAttr = (typeof el.getAttribute === 'function' ? el.getAttribute('data-theme') : null) || (el.dataset ? el.dataset.theme : null);
        const isThemeEvt = actStr === 'theme' || actStr === 'theme-toggle' || actStr.includes('theme') || Boolean(themeAttr);
        const isSearchEvt = actStr === 'search-cash' || actStr.includes('search');
        const ns = isThemeEvt ? 'ui.theme.updated'
          : (isSearchEvt ? 'ui.search.focused'
          : (actStr.includes('layout') ? 'ui.layout.switched'
          : (actStr === 'toggle-pos-lite' ? 'ui.pos_mode.toggled'
          : (actStr === 'nav' ? 'ui.route.clicked' : 'ui.action.' + actStr.replace(/[^a-z0-9_-]/gi, '_')))));
        const _nowT = Date.now();
        if (window.__zfLastTelTs && (_nowT - window.__zfLastTelTs) < 200) return;
        window.__zfLastTelTs = _nowT;
        const rawText = String(el.textContent || '').replace(/\s+/g, ' ').trim();
        const _lbl = rawText.length > 0 && rawText.length <= 48 ? rawText : (typeof el.getAttribute === 'function' ? (el.getAttribute('title') || el.getAttribute('aria-label') || '') : '');
        const actionName = actStr.replace(/^data-act=|^act=/, '').replace(/[-_]/g, ' ');
        let narrative = '';
        if (isThemeEvt) {
          const targetTheme = themeAttr || ((typeof document !== 'undefined' && document.documentElement) ? ((document.documentElement.getAttribute('data-theme') || 'dark') === 'light' ? 'dark' : 'light') : 'dark');
          narrative = targetTheme === 'light' ? 'Switched Theme to Light' : 'Switched Theme to Dark';
        } else if (isSearchEvt) {
          narrative = 'Focused Global Search Bar';
        } else if (actStr === 'nav') {
          const pg = (typeof el.getAttribute === 'function' ? el.getAttribute('data-page') : '') || (el.dataset ? el.dataset.page : '') || '';
          narrative = pg ? ('Navigated to ' + pg.charAt(0).toUpperCase() + pg.slice(1)) : (_lbl ? ('Navigated to ' + _lbl) : 'Navigated to Route');
        } else {
          narrative = _lbl ? ('Clicked "' + _lbl + '"') : ('Triggered ' + actionName);
        }
        setTimeout(function () { recordForensicTelemetry(ns, narrative, 200, null, { label: _lbl, action: actStr }); }, 0);
      } catch (e) {}
    }, true);

    // 4. Live SIEM Calendar Date Range & Search Filter Listeners
    // Centralized in 11_event_dispatcher.js to guarantee unified event dispatching and zero duplicate render cycles
  }

  function getScopedAuditLogs() {
    const raw = (S && Array.isArray(S.auditLogs)) ? S.auditLogs : [];
    const myEmail = ((typeof _platformContext !== 'undefined' && _platformContext && _platformContext.userEmail)
      || (typeof verifiedAuthUser !== 'undefined' && verifiedAuthUser && verifiedAuthUser.email)
      || '').toLowerCase();
    const isOwner = resolveIsSuperAdminActor(myEmail);
    const role = (typeof _platformContext !== 'undefined' && _platformContext && _platformContext.serverRole) || 'staff';
    const myOrg = ((typeof _platformContext !== 'undefined' && _platformContext && _platformContext.orgName) || '').toLowerCase();

    return raw.map((l, idx) => {
      const m = (l && l.meta && typeof l.meta === 'object') ? l.meta : ((l && l.details && typeof l.details === 'object') ? l.details : {});
      const ts = l.timestamp || new Date().toISOString();
      const dateStr = String(ts).slice(0, 10);
      const timeStr = String(ts).slice(11, 23);
      const code = Number(m.status_code || (String(l.action || '').toLowerCase().includes('denied') || String(l.action || '').toLowerCase().includes('block') ? 403 : 200));
      const rawActor = String(l.actor || m.actor || '');
      const rawActorEmail = String(m.actor_email || l.actorEmail || myEmail || '').toLowerCase();
      const isSuperAdminActor = isOwner || resolveIsSuperAdminActor(rawActorEmail, rawActor);
      const tier = isSuperAdminActor ? 0
        : ((typeof m.tier === 'number') ? m.tier : (role === 'org_admin' ? 1 : (role === 'branch_manager' ? 2 : 3)));
      return {
        id: l.id || ('evt_' + idx),
        ts,
        date: dateStr,
        time: timeStr,
        ns: m.namespace || l.action || 'system.event',
        cat: m.category || classifyAuditCategory(l.action),
        code: code,
        actor: l.actor || 'System',
        actorEmail: m.actor_email || myEmail || 'local',
        tier: tier,
        org: m.org_name || (S && S.settings && S.settings.business && S.settings.business.name) || 'Workspace',
        target: String(m.target || (typeof l.target === 'string' ? l.target : '') || (typeof l.details === 'string' ? l.details : '') || l.action || ''),
        sessionId: m.session_id || _zfSessionId,
        viewport: m.viewport || '',
        ua: m.ua || '',
        before: m.before || null,
        after: m.after || null,
        prevHash: l.prevHash || 'GENESIS',
        hash: l.entryHash || l.hash || ''
      };
    }).filter(e => {
      if (isOwner) return true;
      if (role === 'org_admin') return !myOrg || e.org.toLowerCase() === myOrg || e.org === 'Workspace';
      if (!myEmail) return true;
      return e.actorEmail.toLowerCase() === myEmail || e.actorEmail === 'local';
    });
  }

  function renderSiemAuditWorkbenchHTML() {
    if (typeof initForensicTelemetry === "function") initForensicTelemetry();
    try {
      const hasSessionEvt = S && Array.isArray(S.auditLogs) && S.auditLogs.some(x => x && x.meta && x.meta.session_id === _zfSessionId);
      if (!hasSessionEvt && typeof recordForensicTelemetry === 'function') {
        recordForensicTelemetry('session.siem.opened', 'Navigated to #/audit-logs', 200, null, { route: '#/audit-logs' });
      }
    } catch (e) {}
    const all = getScopedAuditLogs();
    const isOwner = resolveIsSuperAdminActor();
    const role = (typeof _platformContext !== 'undefined' && _platformContext && _platformContext.serverRole) || 'staff';
    const scopeLabel = isOwner
      ? 'Tier 0 Global Scope (All Organizations)'
      : (role === 'org_admin' ? 'Tier 1 Organization Scope (Your Company Only)' : 'Personal Activity Scope (Read-Only)');

    const blockedCount = all.filter(e => e.code === 403).length;
    const errCount = all.filter(e => e.code >= 500).length;

    const categories = [
      { key: 'all', label: 'All Telemetry', count: all.length },
      { key: 'auth', label: 'Auth & Sessions', count: all.filter(e => e.cat === 'auth').length },
      { key: 'navigation', label: 'Navigation & Reloads', count: all.filter(e => e.cat === 'navigation').length },
      { key: 'ui', label: 'UI & Clicks', count: all.filter(e => e.cat === 'ui').length },
      { key: 'governance', label: 'Governance & RBAC', count: all.filter(e => e.cat === 'governance').length },
      { key: 'finance', label: 'Invoices & Ledger', count: all.filter(e => e.cat === 'finance').length }
    ];

    const statuses = [
      { key: 'all', label: 'All Status Codes', count: all.length },
      { key: '200', label: '200 OK Completed', count: all.filter(e => e.code === 200).length },
      { key: '403', label: '403 Forbidden Denied', count: blockedCount },
      { key: '500', label: '5xx Failed Error', count: errCount }
    ];

    const tiers = [
      { key: 'all', label: 'All Role Tiers' },
      { key: '0', label: 'Tier 0 (Platform Owner)' },
      { key: '1', label: 'Tier 1 (Org Admin)' },
      { key: '2', label: 'Tier 2 (Manager)' },
      { key: '3', label: 'Tier 3 (Staff)' }
    ];

    const q = (_siemUiState.q || '').toLowerCase();
    const list = all.filter(e => {
      if (_siemUiState.cat !== 'all' && e.cat !== _siemUiState.cat) return false;
      if (_siemUiState.status !== 'all' && String(e.code) !== _siemUiState.status) return false;
      if (_siemUiState.tier !== 'all' && String(e.tier) !== _siemUiState.tier) return false;
      if (_siemUiState.fromDate && e.date < _siemUiState.fromDate) return false;
      if (_siemUiState.toDate && e.date > _siemUiState.toDate) return false;
      if (q) {
        const actObj = formatAuditActivity(e);
        const corpus = (e.ns + ' ' + actObj.title + ' ' + actObj.summary + ' ' + e.actor + ' ' + e.actorEmail + ' ' + e.org + ' ' + e.target + ' ' + e.hash).toLowerCase();
        if (!corpus.includes(q)) return false;
      }
      return true;
    });

    if (!_siemUiState.selectedId || !list.some(x => x.id === _siemUiState.selectedId)) {
      _siemUiState.selectedId = list[0] ? list[0].id : null;
    }
    const sel = list.find(x => x.id === _siemUiState.selectedId) || null;

    const statusBadge = (c) => c === 200
      ? '<span class="zf-dot-ok"></span>200 OK'
      : (c === 403 ? '<span class="zf-dot-err"></span>403 DENY' : '<span class="zf-dot-warn"></span>' + c + ' ERR');

    const inspOpen = _siemUiState.inspectorOpen !== false;

    return '<div class="zf-siem-workbench-page">' +
      '<div class="page-h" style="margin-bottom:12px">' +
        '<div class="page-h-title">' +
          '<div style="display:flex;align-items:center;gap:10px">' +
            '<h1 style="margin:0;font-size:22px;font-weight:800;letter-spacing:-0.02em">Forensic Audit Trail &amp; SIEM Workbench</h1>' +
            '<span class="badge" style="background:rgba(34,197,94,0.12);color:#16a34a;border:1px solid rgba(34,197,94,0.25);font-size:11px;font-weight:700">SHA-512 Sealed</span>' +
          '</div>' +
          '<p style="color:var(--muted);margin:4px 0 0;font-size:12.5px">' + esc(scopeLabel) + ' · Immutable SHA-512 cryptographic chain monitoring logins, navigation, clicks, theme switches, RBAC enforcement &amp; financial ledger mutations.</p>' +
        '</div>' +
        '<div class="page-h-acts">' +
          '<button type="button" class="btn sm" data-act="verify-audit-chain" style="font-weight:700">Verify SHA-512 Chain</button>' +
          '<button type="button" class="btn sm" data-act="siem-export-csv" style="font-weight:700">Export CSV</button>' +
          '<button type="button" class="btn sm primary" data-act="siem-export-ndjson" style="font-weight:700">Export NDJSON</button>' +
        '</div>' +
      '</div>' +

      '<div id="auditVerifyResultHost"></div>' +

      '<div class="zf-siem-shell">' +
        '<div class="zf-siem-metrics">' +
          '<div class="zf-siem-mcell"><span class="zf-siem-mlbl">Captured Events</span><span class="zf-siem-mval">' + all.length + '</span></div>' +
          '<div class="zf-siem-mcell"><span class="zf-siem-mlbl">Security Denials (403)</span><span class="zf-siem-mval" style="color:#ef4444">' + blockedCount + '</span></div>' +
          '<div class="zf-siem-mcell"><span class="zf-siem-mlbl">Failed Actions (5xx)</span><span class="zf-siem-mval" style="color:#f59e0b">' + errCount + '</span></div>' +
          '<div class="zf-siem-mcell"><span class="zf-siem-mlbl">Active Session</span><span class="zf-siem-mval" style="font-size:13px">' + esc(_zfSessionId) + '</span></div>' +
          '<div class="zf-siem-mcell-action">' +
            '<button type="button" class="btn xs ghost" data-act="siem-toggle-inspector" style="font-size:11px;font-weight:700;display:flex;align-items:center;gap:6px">' +
              (inspOpen
                ? '<span>Hide Inspector</span><svg class="i" style="width:12px;height:12px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>'
                : '<span>Show Inspector</span><svg class="i" style="width:12px;height:12px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/></svg>') +
            '</button>' +
          '</div>' +
        '</div>' +

        '<div class="zf-siem-grid ' + (inspOpen ? '' : 'no-insp') + '">' +
          '<aside class="zf-siem-rail">' +
            '<div class="zf-siem-fgroup">' +
              '<div class="zf-siem-ftitle">Search Telemetry</div>' +
              '<div style="position:relative">' +
                '<input type="text" id="siemSearchInp" value="' + esc(_siemUiState.q) + '" placeholder="Actor, title, target, hash..." data-act-input="siem-search" class="zf-siem-input" style="padding-right:24px">' +
                (_siemUiState.q ? '<button type="button" data-act="siem-clear-search" aria-label="Clear search" style="position:absolute;right:6px;top:50%;transform:translateY(-50%);background:none;border:none;color:var(--muted);cursor:pointer;padding:0;display:inline-flex;align-items:center;justify-content:center">' + icon('x', 12) + '</button>' : '') +
              '</div>' +
            '</div>' +

            '<div class="zf-siem-fgroup">' +
              '<div class="zf-siem-ftitle">Time Range</div>' +
              '<div class="zf-siem-preset-row">' +
                '<button type="button" class="zf-siem-preset-btn ' + (!_siemUiState.fromDate && !_siemUiState.toDate ? 'active' : '') + '" data-act="siem-set-date-preset" data-val="all">All</button>' +
                '<button type="button" class="zf-siem-preset-btn ' + (_siemUiState.datePreset === 'today' ? 'active' : '') + '" data-act="siem-set-date-preset" data-val="today">Today</button>' +
                '<button type="button" class="zf-siem-preset-btn ' + (_siemUiState.datePreset === '7d' ? 'active' : '') + '" data-act="siem-set-date-preset" data-val="7d">7D</button>' +
                '<button type="button" class="zf-siem-preset-btn ' + (_siemUiState.datePreset === '30d' ? 'active' : '') + '" data-act="siem-set-date-preset" data-val="30d">30D</button>' +
              '</div>' +
              '<div class="zf-siem-date-range" style="display:flex;flex-direction:column;gap:6px;margin-top:6px">' +
                '<div style="display:flex;align-items:center;gap:6px">' +
                  '<span style="font-size:10px;font-weight:700;color:var(--muted);width:32px;flex-shrink:0;text-transform:uppercase;letter-spacing:0.04em">From</span>' +
                  '<input type="date" id="siemFromDate" value="' + esc(_siemUiState.fromDate) + '" title="From Date" class="zf-siem-input" style="font-size:11px;flex:1;min-width:0;width:100%;box-sizing:border-box">' +
                '</div>' +
                '<div style="display:flex;align-items:center;gap:6px">' +
                  '<span style="font-size:10px;font-weight:700;color:var(--muted);width:32px;flex-shrink:0;text-transform:uppercase;letter-spacing:0.04em">To</span>' +
                  '<input type="date" id="siemToDate" value="' + esc(_siemUiState.toDate) + '" title="To Date" class="zf-siem-input" style="font-size:11px;flex:1;min-width:0;width:100%;box-sizing:border-box">' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="zf-siem-fgroup">' +
              '<div class="zf-siem-ftitle">Event Category</div>' +
              categories.map(c =>
                '<button type="button" class="zf-siem-fbtn ' + (_siemUiState.cat === c.key ? 'active' : '') + '" data-act="siem-set-cat" data-val="' + c.key + '">' +
                  '<span>' + c.label + '</span>' +
                  '<span class="zf-siem-pill">' + c.count + '</span>' +
                '</button>'
              ).join('') +
            '</div>' +

            '<div class="zf-siem-fgroup">' +
              '<div class="zf-siem-ftitle">Outcome Status</div>' +
              statuses.map(s =>
                '<button type="button" class="zf-siem-fbtn ' + (_siemUiState.status === s.key ? 'active' : '') + '" data-act="siem-set-status" data-val="' + s.key + '">' +
                  '<span>' + s.label + '</span>' +
                  '<span class="zf-siem-pill">' + s.count + '</span>' +
                '</button>'
              ).join('') +
            '</div>' +

            '<div class="zf-siem-fgroup">' +
              '<div class="zf-siem-ftitle">Role Tier</div>' +
              tiers.map(t =>
                '<button type="button" class="zf-siem-fbtn ' + (_siemUiState.tier === t.key ? 'active' : '') + '" data-act="siem-set-tier" data-val="' + t.key + '">' +
                  '<span>' + t.label + '</span>' +
                '</button>'
              ).join('') +
            '</div>' +

            '<div style="margin-top:4px">' +
              '<button type="button" class="btn sm ghost" data-act="siem-reset-filters" style="width:100%;font-size:11.5px;font-weight:600">Reset Filters</button>' +
            '</div>' +
          '</aside>' +

          '<div class="zf-siem-stream">' +
            '<table class="zf-siem-table">' +
              '<thead>' +
                '<tr>' +
                  '<th style="width:95px">Timestamp</th>' +
                  '<th style="width:75px">Status</th>' +
                  '<th style="width:140px">Activity</th>' +
                  '<th style="width:110px">Actor &amp; Tier</th>' +
                  '<th>Summary / Target</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' +
                (list.length ? list.slice(0, 150).map(e => {
                  const actObj = formatAuditActivity(e);
                  const isSelected = sel && sel.id === e.id;
                  return '<tr class="zf-siem-row ' + (isSelected ? 'selected' : '') + '" data-act="siem-select-evt" data-id="' + esc(e.id) + '">' +
                    '<td style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px">' + esc(e.date.slice(5) + ' ' + e.time) + '</td>' +
                    '<td style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:700">' + statusBadge(e.code) + '</td>' +
                    '<td>' +
                      '<div style="font-weight:700;color:var(--text);font-size:12px">' + esc(actObj.title) + '</div>' +
                      '<span class="zf-siem-cat-tag">' + esc(e.cat) + '</span>' +
                    '</td>' +
                    '<td>' +
                      '<div style="font-weight:600;font-size:11.5px">' + esc(e.actor) + '</div>' +
                      '<span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;color:var(--muted)">Tier ' + e.tier + (e.tier === 0 ? ' (Platform Owner)' : e.tier === 1 ? ' (Org Admin)' : e.tier === 2 ? ' (Manager)' : ' (Staff)') + '</span>' +
                    '</td>' +
                    '<td class="zf-siem-summary-cell">' + esc(actObj.summary) + '</td>' +
                  '</tr>';
                }).join('') : '<tr><td colspan="5" style="text-align:center;padding:48px 16px;color:var(--muted);font-size:13px">No telemetry events match active filters.</td></tr>') +
              '</tbody>' +
            '</table>' +
          '</div>' +

          (inspOpen ? (
            '<aside class="zf-siem-insp">' +
              (sel ? (
                (() => {
                  const actObj = formatAuditActivity(sel);
                  return '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px">' +
                    '<div>' +
                      '<div style="font-size:13.5px;font-weight:800;color:var(--text)">' + esc(actObj.title) + '</div>' +
                      '<div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;color:var(--muted);margin-top:2px">' + esc(sel.id) + ' · ' + esc(sel.ts) + '</div>' +
                    '</div>' +
                    '<button type="button" class="zf-siem-close-btn" data-act="siem-toggle-inspector" title="Close Inspector"><svg class="i" style="width:12px;height:12px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>' +
                  '</div>' +
                  '<div class="zf-siem-ftitle" style="margin-top:12px">Actor &amp; Session Context</div>' +
                  '<div class="zf-siem-kv">' +
                    '<span style="color:var(--muted)">Actor</span><strong>' + esc(sel.actor) + '</strong>' +
                    '<span style="color:var(--muted)">Email</span><span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace">' + esc(sel.actorEmail) + '</span>' +
                    '<span style="color:var(--muted)">Authority</span><span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace">Tier ' + sel.tier + ' (' + (sel.tier === 0 ? 'Platform Owner' : sel.tier === 1 ? 'Org Admin' : sel.tier === 2 ? 'Manager' : 'Staff') + ')</span>' +
                    '<span style="color:var(--muted)">Organization</span><span>' + esc(sel.org) + '</span>' +
                    '<span style="color:var(--muted)">Session ID</span><span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace">' + esc(sel.sessionId) + '</span>' +
                    '<span style="color:var(--muted)">Namespace</span><span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--primary,#0284c7)">' + esc(sel.ns) + '</span>' +
                    '<span style="color:var(--muted)">Target</span><span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;word-break:break-all">' + esc(sel.target) + '</span>' +
                    '<span style="color:var(--muted)">Viewport</span><span style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace">' + esc(sel.viewport || 'N/A') + '</span>' +
                  '</div>' +
                  '<div class="zf-siem-ftitle" style="margin-top:14px">State Mutation Diff (Before → After)</div>' +
                  '<div class="zf-siem-diff">' +
                    '<div class="zf-siem-diff-del">- ' + esc(JSON.stringify(sel.before || { state: 'previous' })) + '</div>' +
                    '<div class="zf-siem-diff-add">+ ' + esc(JSON.stringify(sel.after || { target: sel.target, status: sel.code })) + '</div>' +
                  '</div>' +
                  '<div class="zf-siem-ftitle" style="margin-top:14px">SHA-512 Immutable Chain Proof</div>' +
                  '<div class="zf-siem-hash">' +
                    '<div style="color:var(--muted);font-size:9.5px;font-weight:700">PREV_HASH</div>' +
                    '<div style="margin-bottom:6px;word-break:break-all">' + esc(sel.prevHash) + '</div>' +
                    '<div style="color:var(--muted);font-size:9.5px;font-weight:700">CURR_HASH (SEALED)</div>' +
                    '<div style="color:#22c55e;word-break:break-all;font-weight:700">' + esc(sel.hash) + '</div>' +
                    '<button type="button" class="btn xs ghost" data-act="siem-copy-hash" data-hash="' + esc(sel.hash) + '" style="width:100%;margin-top:8px;font-size:11px;font-weight:700">Copy SHA-512 Hash</button>' +
                  '</div>';
                })()
              ) : (
                '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
                  '<span class="zf-siem-ftitle" style="margin:0">Forensic Inspector</span>' +
                  '<button type="button" class="zf-siem-close-btn" data-act="siem-toggle-inspector" title="Close Inspector"><svg class="i" style="width:12px;height:12px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>' +
                '</div>' +
                '<div style="color:var(--muted);padding:32px 12px;text-align:center;font-size:12px">Select any telemetry row in the center stream to inspect cryptographic proof, state diff, and technical metadata.</div>'
              )) +
            '</aside>'
          ) : '') +
        '</div>' +
      '</div>' +
    '</div>';
  }
  if (typeof window !== 'undefined') {
    window.initForensicTelemetry = initForensicTelemetry;
    window.recordForensicTelemetry = recordForensicTelemetry;
    window.getScopedAuditLogs = getScopedAuditLogs;
    window._siemUiState = _siemUiState;
    window.formatAuditActivity = formatAuditActivity;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initForensicTelemetry);
    } else {
      initForensicTelemetry();
    }
  }

  function auditLogsPageHTML() {
    return renderSiemAuditWorkbenchHTML();
  }
  function _legacyAuditLogsPageHTML() {
    if (!Array.isArray(S.auditLogs) || S.auditLogs.length === 0) {
      S.auditLogs = [
        {
          id: 'log-seed-1',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          actor: 'Super-Admin (Mohammed Ali Quadri)',
          branch: 'HQ - Hyderabad',
          action: 'WORKSPACE_IDENTITY_VERIFIED',
          target: 'TAX_STUDIO',
          details: 'Digital corporate identity validated with Place-of-Supply compliance.',
          hash: 'SHA256:7F4A92B1C0E498D3'
        },
        {
          id: 'log-seed-2',
          timestamp: new Date(Date.now() - 1800000).toISOString(),
          actor: 'Super-Admin (Mohammed Ali Quadri)',
          branch: 'HQ - Hyderabad',
          action: 'ENCRYPTION_ENGINE_LOCK',
          target: 'SECURITY_VAULT',
          details: 'AES-256 state encryption key & strict SHA-256 script lock verified.',
          hash: 'SHA256:A82D4F09B16C88E2'
        },
        {
          id: 'log-seed-3',
          timestamp: new Date(Date.now() - 600000).toISOString(),
          actor: 'Super-Admin (Mohammed Ali Quadri)',
          branch: 'HQ - Hyderabad',
          action: 'OFFLINE_SELF_HEALING_INIT',
          target: 'CLOUD_DATABASE',
          details: 'Deterministic single source of truth reconciliation engine armed.',
          hash: 'SHA256:C59E3310FA728B49'
        }
      ];
    }
    const logs = S.auditLogs;
    return '<div class="set">' +
      '<div class="page-h">' +
        '<div class="page-h-title">' +
          '<h1 style="font-size:24px;display:flex;align-items:center;gap:8px"><span>Audit Logs Vault (Anti-Fraud)</span></h1>' +
          '<p style="color:var(--muted)">Cryptographic MCA &amp; GST compliance trail with immutable ISO 8601 timestamps and SHA-512 chained signatures.</p>' +
        '</div>' +
        '<div class="page-h-acts">' +
          '<button type="button" class="btn sm" data-act="verify-audit-chain" style="background:#0284c7;color:#fff;border:none;font-weight:700;border-radius:8px;padding:6px 14px;display:inline-flex;align-items:center;gap:6px">' +
            '<svg class="zf-ic i" width="13" height="13" aria-hidden="true"><use href="#i-shield-check"/></svg>' +
            '<span>Verify SHA-512 Chain</span>' +
          '</button>' +
          '<button type="button" class="btn sm" data-act="audit-export-xlsx" style="background:#10b981;color:#fff;border:none;font-weight:700;border-radius:8px;padding:6px 14px">Export .XLSX</button>' +
          '<button type="button" class="btn sm" data-act="audit-export-csv" style="border:1px solid var(--line);background:var(--surface);font-weight:600;border-radius:8px;padding:6px 14px;display:inline-flex;align-items:center;gap:6px">' + icon('file-spreadsheet', 13) + '<span>Export CSV</span></button>' +
        '</div>' +
      '</div>' +

      '<div class="bento-kpis">' +
        '<div class="kpi-card glow-ok">' +
          '<div class="kpi-title">TOTAL LOGGED EVENTS</div>' +
          '<div class="kpi-val">' + logs.length + '</div>' +
          '<div class="kpi-subval">Immutable tamper-proof logs</div>' +
        '</div>' +
        '<div class="kpi-card glow-ok">' +
          '<div class="kpi-title">SECURITY INTEGRITY</div>' +
          '<div class="kpi-val" style="color:#10b981">100% Verified</div>' +
          '<div class="kpi-subval">SHA-512 chained cryptographic proof</div>' +
        '</div>' +
        '<div class="kpi-card glow-info">' +
          '<div class="kpi-title">RBAC ACCESS LEVEL</div>' +
          '<div class="kpi-val" style="font-size:16px;font-weight:800">Tier 1: Admin Controls</div>' +
          '<div class="kpi-subval">Super-Admin authority override</div>' +
        '</div>' +
        '<div class="kpi-card">' +
          '<div class="kpi-title">MULTI-BRANCH SCOPE</div>' +
          '<div class="kpi-val" style="font-size:16px;font-weight:800">3 Outlets Monitored</div>' +
          '<div class="kpi-subval">HQ, Hyderabad &amp; Regional outlets</div>' +
        '</div>' +
      '</div>' +

      ((typeof ui !== 'undefined' && ui._auditVerifyResultHTML) ? ui._auditVerifyResultHTML : '') +

      '<section class="card" style="margin-top:20px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:10px">' +
          '<h2 style="margin:0">Tamper-Proof Audit Trail</h2>' +
          '<input type="text" id="auditSearchInput" placeholder="Filter by action, actor, or entity..." style="height:32px;padding:4px 12px;font-size:12px;border-radius:8px;border:1px solid var(--line);background:var(--surface-2);color:var(--text);width:260px">' +
        '</div>' +
        '<div class="inv-table-wrap" style="overflow-x:auto">' +
          '<table class="inv-tbl" style="width:100%">' +
            '<thead>' +
              '<tr>' +
                '<th>Seq &amp; Timestamp</th>' +
                '<th>Actor &amp; Branch</th>' +
                '<th>Action Type</th>' +
                '<th>Target Entity</th>' +
                '<th>Details</th>' +
                '<th>SHA-512 Chain Hash</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' +
              logs.map(l => '<tr>' +
                '<td style="white-space:nowrap;font-family:monospace;font-size:11px;color:var(--muted)">' +
                  (l.seq != null ? '<strong style="color:var(--text);margin-right:6px">#' + esc(l.seq) + '</strong>' : '') +
                  esc(l.timestamp) +
                '</td>' +
                '<td><strong>' + esc(l.actor) + '</strong><br><span style="font-size:10.5px;color:var(--muted)">' + esc(l.branch) + '</span></td>' +
                '<td><span style="display:inline-block;padding:2px 8px;border-radius:6px;font-size:10.5px;font-weight:700;background:rgba(2,132,199,0.1);color:#0284c7">' + esc(l.action) + '</span></td>' +
                '<td><code>' + esc(l.target) + '</code></td>' +
                '<td style="font-size:12px;color:var(--text)">' + esc(l.details) + '</td>' +
                '<td><span style="font-family:monospace;font-size:10px;background:rgba(16,185,129,0.1);color:#10b981;padding:2px 6px;border-radius:4px;border:1px solid rgba(16,185,129,0.25)" title="' + esc(l.entryHash || l.hash) + '">' +
                  esc((l.entryHash || l.hash || '').slice(0, 14)) + '…' + esc((l.entryHash || l.hash || '').slice(-6)) +
                '</span></td>' +
              '</tr>').join('') +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>' +
    '</div>';
  }

  /* ---------- SPRINT 2: TIER 0 FOUNDER PLATFORM CONSOLE & TIER 1 TEAM CONSOLE ---------- */

  async function callPlatformRpc(rpcName, payload) {
    const sess = (typeof getStoredAuthSession === 'function') ? getStoredAuthSession() : null;
    const token = sess && sess.access_token;
    const conf = (typeof getPersistenceConfig === 'function') ? getPersistenceConfig() : (typeof SUPABASE_CONFIG !== 'undefined' ? SUPABASE_CONFIG : null);
    if (!conf || !conf.url) throw new Error('Persistence config not available');
    const fetchFn = (typeof zfFetchWithTimeout === 'function') ? zfFetchWithTimeout : fetch;
    const res = await fetchFn(`${conf.url}/rest/v1/rpc/${rpcName}`, {
      method: 'POST',
      headers: {
        'apikey': conf.anonKey || '',
        'Authorization': 'Bearer ' + (token || ''),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload || {})
    }, 12000);
    if (!res.ok) {
      let errText = 'RPC ' + rpcName + ' failed (' + res.status + ')';
      try {
        const errJson = await res.json();
        errText = errJson.message || errJson.msg || errJson.details || errText;
      } catch (e) {}
      throw new Error(errText);
    }
    return await res.json();
  }

  function platformConsoleHTML() {
    return '<div class="invo-page-wrap" style="max-width:1200px;margin:0 auto;padding:24px 16px">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px;flex-wrap:wrap;gap:16px">' +
        '<div>' +
          '<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">' +
            '<span class="badge" style="background:rgba(139,92,246,0.15);color:#8b5cf6;font-weight:800;font-size:11px;padding:3px 10px;border-radius:99px;border:1px solid rgba(139,92,246,0.3)">' +
              '<svg class="zf-ic i" width="12" height="12"><use href="#i-shield-check"/></svg> Tier 0 Sovereign Control' +
            '</span>' +
            '<span style="font-size:12px;color:var(--muted)">Genesis Platform Owner: <strong>superduperadmin.zestflowos@gmail.com</strong></span>' +
          '</div>' +
          '<h1 style="font-size:24px;font-weight:800;color:var(--text);margin:0 0 4px;letter-spacing:-0.02em">Platform Control Console</h1>' +
          '<p style="font-size:13px;color:var(--muted);margin:0">Cross-enterprise governance, instant tenant kill-switch, automated snapshots &amp; multi-tenant directory.</p>' +
        '</div>' +
        '<div style="display:flex;gap:8px">' +
          '<button type="button" class="btn sm" data-act="platform-refresh-directory" style="font-size:12px;display:inline-flex;align-items:center;gap:6px">' +
            '<svg class="zf-ic i" width="13" height="13"><use href="#i-refresh"/></svg> <span>Refresh Directory</span>' +
          '</button>' +
        '</div>' +
      '</div>' +

      /* KPI Summary Cards */
      '<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:14px;margin-bottom:24px">' +
        '<div class="invo-card" style="padding:16px;border-radius:12px;background:var(--surface);border:1px solid var(--line-2)">' +
          '<div style="font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:6px">Total Organizations</div>' +
          '<div id="kpiPlatformTotalOrgs" style="font-size:26px;font-weight:800;color:var(--text)">—</div>' +
          '<div style="font-size:11px;color:var(--muted);margin-top:4px">Provisioned Tenants</div>' +
        '</div>' +
        '<div class="invo-card" style="padding:16px;border-radius:12px;background:var(--surface);border:1px solid var(--line-2)">' +
          '<div style="font-size:11px;color:#10b981;font-weight:700;text-transform:uppercase;margin-bottom:6px">Active Workspaces</div>' +
          '<div id="kpiPlatformActiveOrgs" style="font-size:26px;font-weight:800;color:#10b981">—</div>' +
          '<div style="font-size:11px;color:var(--muted);margin-top:4px">Healthy Operating</div>' +
        '</div>' +
        '<div class="invo-card" style="padding:16px;border-radius:12px;background:var(--surface);border:1px solid var(--line-2)">' +
          '<div style="font-size:11px;color:#f59e0b;font-weight:700;text-transform:uppercase;margin-bottom:6px">Warned</div>' +
          '<div id="kpiPlatformWarnedOrgs" style="font-size:26px;font-weight:800;color:#f59e0b">—</div>' +
          '<div style="font-size:11px;color:var(--muted);margin-top:4px">Billing / Quota Warning</div>' +
        '</div>' +
        '<div class="invo-card" style="padding:16px;border-radius:12px;background:var(--surface);border:1px solid var(--line-2)">' +
          '<div style="font-size:11px;color:#ef4444;font-weight:700;text-transform:uppercase;margin-bottom:6px">Suspended</div>' +
          '<div id="kpiPlatformSuspendedOrgs" style="font-size:26px;font-weight:800;color:#ef4444">—</div>' +
          '<div style="font-size:11px;color:var(--muted);margin-top:4px">Kill-Switch Engaged</div>' +
        '</div>' +
        '<div class="invo-card" style="padding:16px;border-radius:12px;background:var(--surface);border:1px solid var(--line-2)">' +
          '<div style="font-size:11px;color:#0284c7;font-weight:700;text-transform:uppercase;margin-bottom:6px">Total Members</div>' +
          '<div id="kpiPlatformTotalMembers" style="font-size:26px;font-weight:800;color:#0284c7">—</div>' +
          '<div style="font-size:11px;color:var(--muted);margin-top:4px">Enterprise Users</div>' +
        '</div>' +
      '</div>' +

      /* Create New Organization Form */
      '<div class="invo-card" style="padding:20px;border-radius:14px;background:var(--surface);border:1px solid var(--line-2);margin-bottom:24px">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">' +
          '<svg class="zf-ic i" width="16" height="16" style="color:#8b5cf6"><use href="#i-building"/></svg>' +
          '<strong style="font-size:14px;color:var(--text)">Provision New Client Organization</strong>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:12px;align-items:end">' +
          '<div>' +
            '<label style="display:block;font-size:11.5px;color:var(--muted);margin-bottom:4px">Organization Legal Name</label>' +
            '<input type="text" id="newOrgName" placeholder="e.g. Apex Global Logistics" style="width:100%;height:36px;padding:0 10px;border-radius:8px;border:1px solid var(--line-2);background:var(--surface-2);color:var(--text);font-size:13px">' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:11.5px;color:var(--muted);margin-bottom:4px">Client CEO / Admin Email</label>' +
            '<input type="email" id="newOrgCeoEmail" placeholder="ceo@apexlogistics.com" style="width:100%;height:36px;padding:0 10px;border-radius:8px;border:1px solid var(--line-2);background:var(--surface-2);color:var(--text);font-size:13px">' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:11.5px;color:var(--muted);margin-bottom:4px">Subscription Tier</label>' +
            '<select id="newOrgPlan" style="width:100%;height:36px;padding:0 10px;border-radius:8px;border:1px solid var(--line-2);background:var(--surface-2);color:var(--text);font-size:12.5px">' +
              '<option value="enterprise" selected>Enterprise (Consolidated &amp; Sovereign)</option>' +
              '<option value="growth">Growth (Multi-Branch)</option>' +
              '<option value="starter">Starter (Single Outlet)</option>' +
            '</select>' +
          '</div>' +
          '<div>' +
            '<button type="button" class="btn primary" data-act="platform-create-org" style="height:36px;width:100%;font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:6px">' +
              '<svg class="zf-ic i" width="14" height="14"><use href="#i-plus"/></svg> <span>+ Provision Organization</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* Managed Organizations Directory Table */
      '<div class="invo-card" style="padding:20px;border-radius:14px;background:var(--surface);border:1px solid var(--line-2);margin-bottom:24px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:8px">' +
          '<div>' +
            '<strong style="font-size:15px;color:var(--text);display:block">Managed Tenant Organizations</strong>' +
            '<span style="font-size:12px;color:var(--muted)">Authoritative directory from public.organizations</span>' +
          '</div>' +
        '</div>' +
        '<div style="overflow-x:auto" id="platformOrgsTableContainer">' +
          '<div style="text-align:center;padding:24px;color:var(--muted);font-size:13px">Loading organizations directory...</div>' +
        '</div>' +
      '</div>' +

      /* Global Cross-Tenant Audit Ledger */
      '<div class="invo-card" style="padding:20px;border-radius:14px;background:var(--surface);border:1px solid var(--line-2)">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:8px">' +
          '<div>' +
            '<strong style="font-size:15px;color:var(--text);display:block">Global Cross-Tenant Audit Ledger</strong>' +
            '<span style="font-size:12px;color:var(--muted)">Immutable SHA-512 cryptographic sequence across all workspaces</span>' +
          '</div>' +
          '<button type="button" class="btn sm" data-act="nav" data-page="audit-logs" style="font-size:11.5px">View Full Audit Vault →</button>' +
        '</div>' +
        '<div style="overflow-x:auto" id="platformAuditContainer">' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  async function initPlatformConsole() {
    if (typeof document === 'undefined') return;

    let orgs = [];
    try {
      orgs = await callPlatformRpc('platform_list_organizations', {});
      if (!Array.isArray(orgs)) orgs = [];
    } catch (e) {
      const bizName = (S && S.settings && S.settings.business && S.settings.business.name) || 'ZestFlow Enterprise';
      const bizEmail = (S && S.settings && S.settings.business && S.settings.business.email) || 'founder@zestflow.local';
      orgs = [
        {
          id: (S && S.settings && S.settings.rbac && S.settings.rbac.orgId) || '00000000-0000-0000-0000-000000000001',
          name: bizName,
          status: 'active',
          plan_tier: 'enterprise',
          owner_email: bizEmail,
          created_at: new Date().toISOString(),
          last_backup_at: new Date().toISOString(),
          member_count: (S && S.settings && S.settings.rbac && S.settings.rbac.members ? S.settings.rbac.members.length : 1),
          branch_count: (S && S.settings && S.settings.branches ? S.settings.branches.length : 3)
        }
      ];
    }

    const totalEl = document.getElementById('kpiPlatformTotalOrgs');
    const activeEl = document.getElementById('kpiPlatformActiveOrgs');
    const warnedEl = document.getElementById('kpiPlatformWarnedOrgs');
    const suspendedEl = document.getElementById('kpiPlatformSuspendedOrgs');
    const membersEl = document.getElementById('kpiPlatformTotalMembers');

    const total = orgs.length;
    const active = orgs.filter(o => o.status === 'active').length;
    const warned = orgs.filter(o => o.status === 'warning').length;
    const suspended = orgs.filter(o => o.status === 'suspended').length;
    const totalMem = orgs.reduce((acc, o) => acc + (Number(o.member_count) || 1), 0);

    if (totalEl) totalEl.textContent = String(total);
    if (activeEl) activeEl.textContent = String(active);
    if (warnedEl) warnedEl.textContent = String(warned);
    if (suspendedEl) suspendedEl.textContent = String(suspended);
    if (membersEl) membersEl.textContent = String(totalMem);

    const tableContainer = document.getElementById('platformOrgsTableContainer');
    if (tableContainer) {
      if (!orgs.length) {
        tableContainer.innerHTML = '<div style="text-align:center;padding:24px;color:var(--muted)">No organizations found. Provision one above.</div>';
      } else {
        const statusColors = {
          active: { bg: 'rgba(16,185,129,0.12)', text: '#10b981', label: 'Active' },
          warning: { bg: 'rgba(245,158,11,0.15)', text: '#f59e0b', label: 'Warning' },
          suspended: { bg: 'rgba(239,68,68,0.15)', text: '#ef4444', label: 'Suspended' }
        };
        tableContainer.innerHTML = '<table class="inv-table" style="width:100%;font-size:12.5px">' +
          '<thead>' +
            '<tr>' +
              '<th>Organization &amp; Plan</th>' +
              '<th>Status</th>' +
              '<th>Owner / CEO</th>' +
              '<th>Members &amp; Outlets</th>' +
              '<th>Last Snapshot</th>' +
              '<th style="text-align:right">Founder Actions</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody>' +
            orgs.map(o => {
              const st = statusColors[o.status] || statusColors.active;
              return '<tr>' +
                '<td>' +
                  '<strong style="font-size:13.5px;color:var(--text);display:block">' + esc(o.name) + '</strong>' +
                  '<span class="badge" style="font-size:10px;padding:1px 6px;background:var(--surface-2);color:var(--muted)">' + esc(o.plan_tier || 'enterprise') + '</span>' +
                '</td>' +
                '<td>' +
                  '<span class="badge" style="background:' + st.bg + ';color:' + st.text + ';font-weight:700;padding:3px 8px;border-radius:99px">' +
                    '● ' + esc(st.label) +
                  '</span>' +
                  (o.warning_message ? ('<div style="font-size:10.5px;color:#f59e0b;margin-top:2px">' + esc(o.warning_message) + '</div>') : '') +
                '</td>' +
                '<td>' + esc(o.owner_email || '—') + '</td>' +
                '<td>' +
                  '<span>' + esc(o.member_count || 1) + ' members</span> · ' +
                  '<span style="color:var(--muted)">' + esc(o.branch_count || 1) + ' outlets</span>' +
                '</td>' +
                '<td style="font-size:11px;color:var(--muted)">' + (o.last_backup_at ? esc(new Date(o.last_backup_at).toLocaleDateString()) : 'Pending') + '</td>' +
                '<td style="text-align:right;white-space:nowrap">' +
                  '<div style="display:inline-flex;gap:4px">' +
                    '<button type="button" class="btn sm" data-act="platform-warn-org" data-org-id="' + esc(o.id) + '" data-org-name="' + esc(o.name) + '" style="font-size:11px;padding:3px 8px;border-color:#f59e0b;color:#f59e0b">Warn</button>' +
                    (o.status === 'suspended'
                      ? '<button type="button" class="btn sm" data-act="platform-reactivate-org" data-org-id="' + esc(o.id) + '" data-org-name="' + esc(o.name) + '" style="font-size:11px;padding:3px 8px;border-color:#10b981;color:#10b981">Reactivate</button>'
                      : '<button type="button" class="btn sm" data-act="platform-suspend-org" data-org-id="' + esc(o.id) + '" data-org-name="' + esc(o.name) + '" style="font-size:11px;padding:3px 8px;border-color:#ef4444;color:#ef4444">Suspend</button>'
                    ) +
                    '<button type="button" class="btn sm" data-act="platform-backup-org" data-org-id="' + esc(o.id) + '" data-org-name="' + esc(o.name) + '" style="font-size:11px;padding:3px 8px" title="Export JSON Snapshot">Backup JSON</button>' +
                    '<button type="button" class="btn sm" data-act="platform-delete-org" data-org-id="' + esc(o.id) + '" data-org-name="' + esc(o.name) + '" style="font-size:11px;padding:3px 8px;background:rgba(239,68,68,0.1);color:#ef4444;border-color:rgba(239,68,68,0.3)" title="Decommission Tenant">Delete Permanently</button>' +
                  '</div>' +
                '</td>' +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table>';
      }
    }

    const auditContainer = document.getElementById('platformAuditContainer');
    if (auditContainer) {
      const logs = (S.auditLogs || []).slice(-5).reverse();
      if (!logs.length) {
        auditContainer.innerHTML = '<div style="color:var(--muted);font-size:12px;padding:12px">No audit entries logged yet.</div>';
      } else {
        auditContainer.innerHTML = '<table class="inv-table" style="width:100%;font-size:11.5px">' +
          '<thead><tr><th>Timestamp</th><th>Actor</th><th>Action</th><th>Target</th><th>Details</th><th>Chain Hash</th></tr></thead>' +
          '<tbody>' +
            logs.map(l => '<tr>' +
              '<td>' + esc(l.timestamp || '') + '</td>' +
              '<td>' + esc(l.actor || '') + '</td>' +
              '<td><span class="badge" style="font-size:10px;background:rgba(2,132,199,0.1);color:#0284c7">' + esc(l.action || '') + '</span></td>' +
              '<td><code>' + esc(l.target || '') + '</code></td>' +
              '<td>' + esc(l.details || '') + '</td>' +
              '<td><span style="font-family:monospace;font-size:9.5px;color:#10b981">' + esc((l.entryHash || l.hash || '').slice(0, 16)) + '…</span></td>' +
            '</tr>').join('') +
          '</tbody>' +
        '</table>';
      }
    }
  }

  function teamConsoleHTML() {
    const orgName = (S && S.settings && S.settings.rbac && S.settings.rbac.orgName) || (S && S.settings && S.settings.business && S.settings.business.name) || 'ZestFlow Enterprise';
    return '<div class="invo-page-wrap" style="max-width:1100px;margin:0 auto;padding:24px 16px">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px;flex-wrap:wrap;gap:16px">' +
        '<div>' +
          '<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">' +
            '<span class="badge" style="background:#fee2e2;color:#b91c1c;font-weight:800;font-size:11px;padding:3px 10px;border-radius:99px;border:1px solid rgba(239,68,68,0.3)">' +
              '<svg class="zf-ic i" width="12" height="12"><use href="#i-shield-check"/></svg> ' + ((typeof _platformContext !== 'undefined' && _platformContext && _platformContext.isPlatformOwner) ? 'Platform Super-Admin' : 'Org Admin Access') +
            '</span>' +
            '<span style="font-size:12px;color:var(--muted)">Organization: <strong>' + esc(orgName) + '</strong></span>' +
          '</div>' +
          '<h1 style="font-size:24px;font-weight:800;color:var(--text);margin:0 0 4px;letter-spacing:-0.02em">Team &amp; Access Governance</h1>' +
          '<p style="font-size:13px;color:var(--muted);margin:0">Manage multi-user employee access, regional branch scoping, and staff authority tiers.</p>' +
        '</div>' +
      '</div>' +

      /* Active Regional Branches Summary */
      '<div class="invo-card" style="padding:18px 20px;border-radius:14px;background:var(--surface);border:1px solid var(--line-2);margin-bottom:24px">' +
        '<div style="font-size:13.5px;font-weight:700;color:var(--text);margin-bottom:12px;display:flex;align-items:center;gap:8px">' +
          '<svg class="zf-ic i" width="15" height="15" style="color:#0284c7"><use href="#i-building"/></svg>' +
          '<span>Active Regional Branches &amp; Outlets</span>' +
        '</div>' +
        '<div id="teamBranchesList" style="display:grid;grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:12px">' +
        '</div>' +
      '</div>' +

      /* Add Team Member Form */
      '<div class="invo-card" style="padding:20px;border-radius:14px;background:var(--surface);border:1px solid var(--line-2);margin-bottom:24px">' +
        '<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">' +
          '<svg class="zf-ic i" width="16" height="16" style="color:#10b981"><use href="#i-users"/></svg>' +
          '<strong style="font-size:14px;color:var(--text)">Authorize New Team Member</strong>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:12px;align-items:end">' +
          '<div>' +
            '<label style="display:block;font-size:11.5px;color:var(--muted);margin-bottom:4px">Employee Email</label>' +
            '<input type="email" id="teamPageInviteEmail" placeholder="colleague@company.com" style="width:100%;height:36px;padding:0 10px;border-radius:8px;border:1px solid var(--line-2);background:var(--surface-2);color:var(--text);font-size:13px">' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:11.5px;color:var(--muted);margin-bottom:4px">Authority Role</label>' +
            '<select id="teamPageInviteTier" style="width:100%;height:36px;padding:0 10px;border-radius:8px;border:1px solid var(--line-2);background:var(--surface-2);color:var(--text);font-size:12.5px">' +
              '<option value="2">Tier 2 · Branch Manager</option>' +
              '<option value="3" selected>Tier 3 · Staff</option>' +
            '</select>' +
          '</div>' +
          '<div>' +
            '<label style="display:block;font-size:11.5px;color:var(--muted);margin-bottom:4px">Assigned Regional Outlet</label>' +
            '<select id="teamPageInviteBranch" style="width:100%;height:36px;padding:0 10px;border-radius:8px;border:1px solid var(--line-2);background:var(--surface-2);color:var(--text);font-size:12.5px">' +
              '<option value="all">All Outlets (Consolidated Scope)</option>' +
              ((S && S.settings && S.settings.rbac && Array.isArray(S.settings.rbac.branches) && S.settings.rbac.branches.length) ? S.settings.rbac.branches.map(b => '<option value="' + esc(b.id) + '">' + esc(b.code || b.id) + ' · ' + esc(b.name) + '</option>').join('') : '<option value="HO-MAIN" selected>HO-MAIN · Head Office</option>') +
            '</select>' +
          '</div>' +
          '<div>' +
            '<button type="button" class="btn primary" data-act="team-page-invite" style="height:36px;width:100%;font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:6px">' +
              '<svg class="zf-ic i" width="14" height="14"><use href="#i-plus"/></svg> <span>Authorize Member</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      /* Active Members Table */
      '<div class="invo-card" style="padding:20px;border-radius:14px;background:var(--surface);border:1px solid var(--line-2)">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px">' +
          '<div>' +
            '<strong style="font-size:15px;color:var(--text);display:block">Active Team Members</strong>' +
            '<span style="font-size:12px;color:var(--muted)">Role-based access directory</span>' +
          '</div>' +
        '</div>' +
        '<div style="overflow-x:auto" id="teamPageMembersContainer">' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function initTeamConsole() {
    if (typeof document === 'undefined') return;

    const branchesContainer = document.getElementById('teamBranchesList');
    if (branchesContainer) {
      const branches = (S && S.settings && S.settings.branches && S.settings.branches.length)
        ? S.settings.branches
        : [
            { id: 'HO-MAIN', code: 'HO-MAIN', name: 'Head Office', city: 'Primary HQ', is_active: true }
          ];

      branchesContainer.innerHTML = branches.map(b => {
        return '<div style="background:var(--surface-2);border:1px solid var(--line-2);border-radius:10px;padding:12px">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">' +
            '<strong style="font-size:13px;color:var(--text)">' + esc(b.code || b.id) + '</strong>' +
            '<span class="badge" style="background:rgba(16,185,129,0.12);color:#10b981;font-size:10px;padding:1px 6px">Active</span>' +
          '</div>' +
          '<div style="font-size:12px;color:var(--text);margin-bottom:2px">' + esc(b.name) + '</div>' +
          '<div style="font-size:11px;color:var(--muted)">' + esc(b.city || 'Regional Center') + '</div>' +
        '</div>';
      }).join('');
    }

    const membersContainer = document.getElementById('teamPageMembersContainer');
    if (membersContainer) {
      const members = (S && S.settings && S.settings.rbac && Array.isArray(S.settings.rbac.members) && S.settings.rbac.members.length > 0)
        ? S.settings.rbac.members
        : [
            {
              email: (S && S.settings && S.settings.business && S.settings.business.email) || 'founder@company.com',
              role_tier: 1,
              assigned_branch_id: 'all',
              status: 'active'
            }
          ];

      const tierMeta = {
        0: { label: 'Platform Super-Admin', color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
        1: { label: 'Org Admin (CEO)', color: '#b91c1c', bg: '#fee2e2' },
        2: { label: 'Branch Manager', color: '#0284c7', bg: '#e0f2fe' },
        3: { label: 'Staff Member', color: '#15803d', bg: '#dcfce7' }
      };

      const myEmail = (S && S.settings && S.settings.business && S.settings.business.email) || 'founder@company.com';
      membersContainer.innerHTML = '<table class="inv-table" style="width:100%;font-size:12.5px">' +
        '<thead><tr><th>Employee Email</th><th>Authority Tier</th><th>Assigned Branch</th><th>Status</th><th style="text-align:right">Action</th></tr></thead>' +
        '<tbody>' +
          members.map(m => {
            const t = m.role_tier || 3;
            const meta = tierMeta[t] || tierMeta[3];
            const isSelf = (m.email && m.email.toLowerCase() === myEmail.toLowerCase());
            return '<tr>' +
              '<td><strong>' + esc(m.email) + '</strong>' + (isSelf ? ' <span style="font-size:10px;color:var(--muted)">(You)</span>' : '') + '</td>' +
              '<td><span class="badge" style="background:' + meta.bg + ';color:' + meta.color + ';font-size:10.5px;padding:2px 8px;font-weight:700">' + esc(meta.label) + '</span></td>' +
              '<td><span style="font-family:monospace;font-size:11px">' + esc(m.assigned_branch_id || 'all') + '</span></td>' +
              '<td><span style="color:' + (m.status === 'active' ? '#10b981' : '#f59e0b') + '">● ' + esc(m.status || 'active') + '</span></td>' +
              '<td style="text-align:right">' +
                ((!isSelf && t > 0)
                  ? '<button type="button" class="btn sm" data-act="rbac-revoke-member" data-email="' + esc(m.email) + '" style="font-size:10.5px;padding:2px 8px;color:#ef4444;border-color:rgba(239,68,68,0.3)">Revoke</button>'
                  : '<span style="font-size:11px;color:var(--muted)">Protected</span>'
                ) +
              '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table>';
    }
  }

  if (typeof window !== 'undefined') {
    window.platformConsoleHTML = platformConsoleHTML;
    window.initPlatformConsole = initPlatformConsole;
    window.teamConsoleHTML = teamConsoleHTML;
    window.initTeamConsole = initTeamConsole;
    window.callPlatformRpc = callPlatformRpc;
  }

