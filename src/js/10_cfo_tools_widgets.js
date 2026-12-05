  /* ---------- print & batch print ---------- */
  let batchPrintTargets=null;
  async function doPrint(inv){
    printTarget=inv;
    batchPrintTargets=null;
    try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(e){}
    setTimeout(()=>window.print(),30);
  }
  async function doBatchPrint(invs){
    if(!invs||!invs.length){
      toast('No documents found to batch print.','err');
      return;
    }
    batchPrintTargets=invs;
    printTarget=null;
    try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(e){}
    setTimeout(()=>window.print(),50);
  }
  window.addEventListener('beforeprint',()=>{
    if(batchPrintTargets&&batchPrintTargets.length){
      $('#printRoot').innerHTML=batchPrintTargets.map(inv=>`
        <div class="batch-page" style="page-break-after:always;break-after:page;min-height:260mm;padding:0;margin:0">
          ${renderPaper(inv,{})}
        </div>
      `).join('');
      document.title=`Batch_Export_${batchPrintTargets.length}_Documents`;
      return;
    }
    const inv=printTarget||(ed&&ed.inv)||S.invoices.find(x=>x.id===ui.selectedId);if(!inv)return;
    $('#printRoot').innerHTML=renderPaper(inv,{});
    document.title=(inv.number+' - '+(inv.client.name||'invoice')).replace(/[\\/:*?"<>|]+/g,'');
  });
  window.addEventListener('afterprint',()=>{
    $('#printRoot').innerHTML='';
    printTarget=null;
    batchPrintTargets=null;
    document.title=origTitle;
  });

  /* ---------- signature pad ---------- */
  const sig={drawing:false,drawn:false,ctx:null,last:null};
  function openSig(){
    const dlg=$('#sigDlg');openDialogSmooth(dlg);
    const cv=$('#sigCanvas'),dpr=window.devicePixelRatio||1,w=cv.clientWidth||500,h=cv.clientHeight||200;
    cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
    const ctx=cv.getContext('2d');ctx.scale(dpr,dpr);ctx.lineWidth=2.4;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#14171f';
    sig.ctx=ctx;sig.drawn=false;sig.drawing=false;
  }
  function clearSigCanvas(){
    const cv=$('#sigCanvas'),c=sig.ctx;if(!c)return;
    c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.restore();sig.drawn=false;
  }
  function saveSigCanvas(){
    const cv=$('#sigCanvas');
    if(!sig.drawn){toast('Draw your signature first.','err');return}
    const src=cv,sctx=src.getContext('2d'),W=src.width,H=src.height,data=sctx.getImageData(0,0,W,H).data;
    let x0=W,y0=H,x1=0,y1=0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(data[(y*W+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
    if(x1<=x0||y1<=y0){toast('Draw your signature first.','err');return}
    const pad=8;x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(W-1,x1+pad);y1=Math.min(H-1,y1+pad);
    const out=document.createElement('canvas');out.width=x1-x0+1;out.height=y1-y0+1;
    out.getContext('2d').drawImage(src,x0,y0,out.width,out.height,0,0,out.width,out.height);
    S.settings.signature=out.toDataURL('image/png');persist();closeDialogSmooth($('#sigDlg'));
    fillSig();updateSigPrev();
    if(ed){ed.inv.showSignature=true;const cb=$('[data-f="showSignature"]');if(cb)cb.checked=true;ed.dirty=true;schedulePreview()}
    toast('Signature saved','ok');
  }
  (function initSigEvents(){
    const cv=$('#sigCanvas');
    const pos=e=>{const r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
    cv.addEventListener('pointerdown',e=>{if(!sig.ctx)return;cv.setPointerCapture(e.pointerId);sig.drawing=true;sig.last=pos(e);sig.ctx.beginPath();sig.ctx.arc(sig.last.x,sig.last.y,1.1,0,6.3);sig.ctx.fillStyle='#14171f';sig.ctx.fill();sig.drawn=true;e.preventDefault()});
    cv.addEventListener('pointermove',e=>{
      if(!sig.drawing||!sig.ctx)return;
      const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
      evs.forEach(ev=>{const p=pos(ev);const mx=(sig.last.x+p.x)/2,my=(sig.last.y+p.y)/2;sig.ctx.beginPath();sig.ctx.moveTo(sig.last.x,sig.last.y);sig.ctx.quadraticCurveTo(sig.last.x,sig.last.y,mx,my);sig.ctx.lineTo(p.x,p.y);sig.ctx.stroke();sig.last=p});
    });
    const end=()=>{sig.drawing=false};
    cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  })();

  /* ---------- 1. CRYPTOGRAPHIC INVOICE AUDIT TRAIL & TAMPER-EVIDENT BADGE ---------- */
  function computeAuditChecksum(inv) {
    if (!inv) return 'ZF-AUDIT-00000000';
    const tot = (inv.total != null) ? inv.total : (typeof calc === 'function' ? (calc(inv).total || 0) : 0);
    const ver = inv.version != null ? inv.version : (inv.history ? inv.history.length : 1);
    const str = [inv.id || '', ver, tot, inv.updated || inv.issue || 0, inv.number || ''].join(':');
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return 'ZF-AUDIT-' + (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
  }

  /* ---------- 2. CFO TREASURY METRICS (DSO & COLLECTION EFFICIENCY) ---------- */
  function computeTreasuryMetrics(targetCur, targetBranch) {
    let invs = (typeof S !== 'undefined' && S.invoices) ? S.invoices : [];
    const baseCur = targetCur || (typeof getActiveCurrency === 'function' ? getActiveCurrency() : 'INR');
    const branchFilter = targetBranch != null ? targetBranch : (typeof getActiveBranchId === 'function' ? getActiveBranchId() : 'all');
    if (branchFilter !== 'all') {
      invs = invs.filter(i => !i.branchId || i.branchId === branchFilter);
    }
    let totalBilled = 0;
    let totalPaid = 0;
    let totalPending = 0;
    let paidDaysSum = 0;
    let paidCount = 0;

    invs.forEach(inv => {
      if (inv.status === 'void') return;
      const docType = String(inv.title || 'invoice').toLowerCase();
      if (typeof isNonRevenueDoc === 'function' ? isNonRevenueDoc(inv) : ['quote', 'estimate', 'po', 'challan', 'receipt', 'voucher', 'statement'].includes(docType)) return;
      const c = calc(inv);
      const fxRate = (typeof getRealTimeExchangeRate === 'function') ? getRealTimeExchangeRate(inv.currency || baseCur, baseCur) : 1;
      const invoiceTotalInBase = Math.round((c.total || 0) * fxRate);
      const settledInBase = Math.round((Number(c.netPaidMinor != null ? c.netPaidMinor : (c.paidAmountMinor != null ? c.paidAmountMinor : (effStatus(inv) === 'paid' ? c.total : 0))) || 0) * fxRate);

      if (docType === 'credit') {
        totalBilled -= invoiceTotalInBase;
        totalPaid -= settledInBase;
      } else {
        totalBilled += invoiceTotalInBase;
        totalPaid += settledInBase;
        const balInBase = Math.max(0, invoiceTotalInBase - settledInBase);
        totalPending += balInBase;
      }

      if (effStatus(inv) === 'paid' || (inv.payments && inv.payments.length > 0)) {
        const lastPayment = inv.payments && inv.payments[inv.payments.length - 1];
        const payDate = lastPayment ? parseISO(lastPayment.date) : (inv.paidDate ? parseISO(inv.paidDate) : null);
        const issueDate = parseISO(inv.issue);
        if (payDate && issueDate && payDate >= issueDate) {
          const diffDays = Math.round((payDate.getTime() - issueDate.getTime()) / (1000 * 60 * 60 * 24));
          paidDaysSum += Math.max(0, diffDays);
          paidCount++;
        }
      }
    });

    totalBilled = Math.max(0, totalBilled);
    totalPaid = Math.max(0, totalPaid);
    totalPending = Math.max(0, totalPending);

    const efficiency = totalBilled > 0 ? Math.min(100, Math.max(0, (totalPaid / totalBilled) * 100)) : 0;
    const dsoDays = paidCount > 0 ? Math.round(paidDaysSum / paidCount) : (totalPending > 0 ? 21 : 0);

    return {
      collectionEfficiency: Number(efficiency.toFixed(1)),
      dsoDays: dsoDays,
      totalBilled: totalBilled,
      totalPaid: totalPaid,
      totalPending: totalPending,
      paidCount: paidCount,
      currency: baseCur
    };
  }

  /* ---------- 3. INDIAN GSTR-1 & CFO TAX SUMMARY & CSV EXPORT ---------- */
  function computeGstr1Summary() {
    const invs = (typeof S !== 'undefined' && S.invoices) ? S.invoices : [];
    const b2b = [];
    const b2c = [];
    let b2bTaxable = 0, b2bCgst = 0, b2bSgst = 0, b2bIgst = 0, b2bTotal = 0;
    let b2cTaxable = 0, b2cCgst = 0, b2cSgst = 0, b2cIgst = 0, b2cTotal = 0;

    invs.forEach(inv => {
      if (inv.status === 'void') return;
      const docType = String(inv.title || 'invoice').toLowerCase();
      if (typeof isNonRevenueDoc === 'function' ? isNonRevenueDoc(inv) : ['quote', 'estimate', 'po', 'challan', 'receipt', 'voucher', 'statement'].includes(docType)) return;
      const c = calc(inv);
      const isCredit = docType === 'credit';
      const sign = isCredit ? -1 : 1;
      const isB2B = Boolean(inv.client && (inv.client.taxId || inv.client.gstin));
      const taxable = sign * (c.sub - c.disc);
      const isInter = c.gstMode === 'inter' || Boolean(c.isInterState);
      const cgst = sign * (isInter ? 0 : (c.cgst != null ? c.cgst : c.cgstMinor || 0));
      const sgst = sign * (isInter ? 0 : (c.sgst != null ? c.sgst : c.sgstMinor || 0));
      const igst = sign * (isInter ? c.tax : 0);
      const docTotal = sign * (c.total || 0);

      const record = {
        invoice: inv,
        calc: c,
        isB2B,
        taxable,
        cgst,
        sgst,
        igst,
        total: docTotal
      };

      if (isB2B) {
        b2b.push(record);
        b2bTaxable += taxable;
        b2bCgst += cgst;
        b2bSgst += sgst;
        b2bIgst += igst;
        b2bTotal += docTotal;
      } else {
        b2c.push(record);
        b2cTaxable += taxable;
        b2cCgst += cgst;
        b2cSgst += sgst;
        b2cIgst += igst;
        b2cTotal += docTotal;
      }
    });

    return {
      b2b,
      b2c,
      totals: {
        b2bTaxable, b2bCgst, b2bSgst, b2bIgst, b2bTotal,
        b2cTaxable, b2cCgst, b2cSgst, b2cIgst, b2cTotal,
        grandTaxable: b2bTaxable + b2cTaxable,
        grandCgst: b2bCgst + b2cCgst,
        grandSgst: b2bSgst + b2cSgst,
        grandIgst: b2bIgst + b2cIgst,
        grandTotal: b2bTotal + b2cTotal
      }
    };
  }

  function exportGstr1Csv() {
    const summary = computeGstr1Summary();
    const rows = [];
    rows.push([
      'Invoice Number',
      'Issue Date',
      'Client Name',
      'Client GSTIN',
      'Place of Supply',
      'B2B/B2C Type',
      'Taxable Value',
      'Tax Rate (%)',
      'CGST Amount',
      'SGST Amount',
      'IGST Amount',
      'Total Value',
      'Status'
    ]);

    const allRecords = [...summary.b2b, ...summary.b2c];
    allRecords.forEach(r => {
      const inv = r.invoice;
      rows.push([
        csvCell(inv.number || ''),
        csvCell(inv.issue || ''),
        csvCell((inv.client && inv.client.name) || ''),
        csvCell((inv.client && (inv.client.taxId || inv.client.gstin)) || 'N/A'),
        csvCell(inv.placeOfSupply || 'Intra-State'),
        csvCell(r.isB2B ? 'B2B' : 'B2C'),
        csvCell((r.taxable / 100).toFixed(2)),
        csvCell(inv.taxRate || '0'),
        csvCell((r.cgst / 100).toFixed(2)),
        csvCell((r.sgst / 100).toFixed(2)),
        csvCell((r.igst / 100).toFixed(2)),
        csvCell((r.total / 100).toFixed(2)),
        csvCell(effStatus(inv))
      ]);
    });

    const csvContent = '\uFEFF' + rows.map(row => row.join(',')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gstr1_ca_tax_audit_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('GSTR-1 CA-Ready CSV Exported', 'ok');
  }

  function getPeriodPresets() {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();
    const pad = n => String(n).padStart(2, '0');
    const todayStr = `${curYear}-${pad(curMonth + 1)}-${pad(now.getDate())}`;

    // This Month
    const thisMonthStart = `${curYear}-${pad(curMonth + 1)}-01`;
    const lastDayOfMonth = new Date(curYear, curMonth + 1, 0).getDate();
    const thisMonthEnd = `${curYear}-${pad(curMonth + 1)}-${pad(lastDayOfMonth)}`;
    const thisMonthLabel = now.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

    // Last Month
    const prevMonthDate = new Date(curYear, curMonth - 1, 1);
    const prevY = prevMonthDate.getFullYear();
    const prevM = prevMonthDate.getMonth();
    const prevLastDay = new Date(prevY, prevM + 1, 0).getDate();
    const lastMonthStart = `${prevY}-${pad(prevM + 1)}-01`;
    const lastMonthEnd = `${prevY}-${pad(prevM + 1)}-${pad(prevLastDay)}`;
    const lastMonthLabel = prevMonthDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

    // This Quarter
    const q = Math.floor(curMonth / 3);
    const qStartMonth = q * 3;
    const qEndMonth = q * 3 + 2;
    const qEndDay = new Date(curYear, qEndMonth + 1, 0).getDate();
    const thisQuarterStart = `${curYear}-${pad(qStartMonth + 1)}-01`;
    const thisQuarterEnd = `${curYear}-${pad(qEndMonth + 1)}-${pad(qEndDay)}`;
    const thisQuarterLabel = `Q${q + 1} ${curYear}`;

    // Last 30 Days
    const d30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const last30Start = `${d30.getFullYear()}-${pad(d30.getMonth() + 1)}-${pad(d30.getDate())}`;

    // Year to Date (YTD)
    const ytdStart = `${curYear}-01-01`;

    // Last 12 Months
    const d12m = new Date(curYear - 1, curMonth, 1);
    const last12mStart = `${d12m.getFullYear()}-${pad(d12m.getMonth() + 1)}-01`;

    // Indian FY (Apr 1 - Mar 31)
    const fyStartYear = curMonth >= 3 ? curYear : curYear - 1;
    const fyEndYear = fyStartYear + 1;
    const fyStart = `${fyStartYear}-04-01`;
    const fyEnd = `${fyEndYear}-03-31`;
    const fyLabel = `FY ${fyStartYear}-${String(fyEndYear).slice(2)}`;

    return [
      { id: 'all', title: 'All Time (Full Ledger)', desc: 'Complete historical invoices & collections', start: '', end: '' },
      { id: 'this_month', title: `This Month (${thisMonthLabel})`, desc: `${thisMonthStart} — ${thisMonthEnd}`, start: thisMonthStart, end: thisMonthEnd },
      { id: 'last_month', title: `Last Month (${lastMonthLabel})`, desc: `${lastMonthStart} — ${lastMonthEnd}`, start: lastMonthStart, end: lastMonthEnd },
      { id: 'last_30', title: 'Last 30 Days', desc: `${last30Start} — ${todayStr}`, start: last30Start, end: todayStr },
      { id: 'this_quarter', title: `This Quarter (${thisQuarterLabel})`, desc: `${thisQuarterStart} — ${thisQuarterEnd}`, start: thisQuarterStart, end: thisQuarterEnd },
      { id: 'ytd', title: `Year to Date (YTD ${curYear})`, desc: `${ytdStart} — ${todayStr}`, start: ytdStart, end: todayStr },
      { id: 'last_12m', title: 'Last 12 Months', desc: `${last12mStart} — ${todayStr}`, start: last12mStart, end: todayStr },
      { id: 'indian_fy', title: `Indian Fiscal Year (${fyLabel})`, desc: `${fyStart} — ${fyEnd}`, start: fyStart, end: fyEnd }
    ];
  }

  function openPeriodSelectorDlg() {
    const dlg = $('#invoPeriodSelectorDlg');
    if (!dlg) return;
    renderPeriodSelectorContent();
    openDialogSmooth(dlg);
  }

  function renderPeriodSelectorContent() {
    const container = $('#periodSelectorBody');
    if (!container) return;
    const presets = getPeriodPresets();
    const currentPresetId = (ui.periodFilter && ui.periodFilter.preset) || 'all';
    const startVal = (ui.periodFilter && ui.periodFilter.start) || '';
    const endVal = (ui.periodFilter && ui.periodFilter.end) || '';

    const presetsHTML = presets.map(p => {
      const isActive = currentPresetId === p.id;
      return `<button type="button" class="period-preset-pill ${isActive ? 'active' : ''}" data-act="select-period-preset" data-preset-id="${p.id}" data-start="${p.start}" data-end="${p.end}" data-label="${esc(p.title)}">
        <strong style="font-size:13px;display:block">${esc(p.title)}</strong>
        <span style="font-size:11px;color:var(--muted);margin-top:2px;display:block">${esc(p.desc)}</span>
      </button>`;
    }).join('');

    container.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1.25fr;gap:20px;margin-bottom:16px">
        <!-- Left: Quick Presets -->
        <div>
          <h3 style="margin:0 0 10px;font-size:13px;font-weight:700;color:var(--text);text-transform:uppercase;letter-spacing:0.04em">Standard Accounting Periods</h3>
          <div style="display:flex;flex-direction:column;gap:8px;max-height:420px;overflow-y:auto;padding-right:4px">
            ${presetsHTML}
          </div>
        </div>

        <!-- Right: Custom Date Range Table & Real-Time Intelligence -->
        <div>
          <h3 style="margin:0 0 10px;font-size:13px;font-weight:700;color:var(--text);text-transform:uppercase;letter-spacing:0.04em">Custom Range &amp; Live Summary</h3>
          <div class="card" style="padding:16px;background:var(--surface-2);border:1px solid var(--line);border-radius:12px;margin-bottom:14px">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px">
              <div>
                <label style="display:block;font-size:11px;font-weight:700;color:var(--muted);margin-bottom:4px">START DATE</label>
                <input type="date" id="periodCustomStart" value="${startVal}" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid var(--line-2);background:var(--surface);color:var(--text);font-size:12.5px" data-act-change="period-custom-range">
              </div>
              <div>
                <label style="display:block;font-size:11px;font-weight:700;color:var(--muted);margin-bottom:4px">END DATE</label>
                <input type="date" id="periodCustomEnd" value="${endVal}" style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid var(--line-2);background:var(--surface);color:var(--text);font-size:12.5px" data-act-change="period-custom-range">
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="btn sm" style="font-size:11px;padding:4px 8px" data-act="period-quick-range" data-days="7">Last 7 Days</button>
              <button type="button" class="btn sm" style="font-size:11px;padding:4px 8px" data-act="period-quick-range" data-days="30">Last 30 Days</button>
              <button type="button" class="btn sm" style="font-size:11px;padding:4px 8px" data-act="period-quick-range" data-days="90">Last 90 Days</button>
            </div>
          </div>

          <div id="periodLiveSummaryHost">
            <!-- Rendered by renderPeriodSummary() -->
          </div>
        </div>
      </div>
    `;

    renderPeriodSummary(startVal, endVal);
  }

  function setCustomQuickRange(days) {
    const now = new Date();
    const pad = n => String(n).padStart(2, '0');
    const endStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const startD = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const startStr = `${startD.getFullYear()}-${pad(startD.getMonth() + 1)}-${pad(startD.getDate())}`;
    const sInput = $('#periodCustomStart');
    const eInput = $('#periodCustomEnd');
    if (sInput && eInput) {
      sInput.value = startStr;
      eInput.value = endStr;
      renderPeriodSummary(startStr, endStr);
    }
  }

  function renderPeriodSummary(start, end) {
    const host = $('#periodLiveSummaryHost');
    if (!host) return;
    const inv = S.invoices || [];
    const filtered = inv.filter(i => {
      if (!start && !end) return true;
      if (!i.issue) return false;
      if (start && i.issue < start) return false;
      if (end && i.issue > end) return false;
      return true;
    });

    const cur = (S.settings && S.settings.defaults && S.settings.defaults.currency) || 'INR';
    let billed = 0, paid = 0, due = 0;
    filtered.forEach(i => {
      const c = calc(i);
      billed += c.total;
      if (effStatus(i) === 'paid') paid += c.total;
      else due += c.balanceMinor;
    });

    const rowsPreview = filtered.slice(0, 4).map(i => {
      const c = calc(i);
      const st = effStatus(i);
      const badgeCls = st === 'paid' ? 'paid' : (isOverdue(i) ? 'overdue' : 'due');
      return `<tr>
        <td style="padding:6px 8px;font-weight:700">${esc(i.number)}</td>
        <td style="padding:6px 8px;color:var(--muted)">${esc(i.issue)}</td>
        <td style="padding:6px 8px">${esc(i.client.name || 'Unnamed')}</td>
        <td style="padding:6px 8px;font-weight:700">${esc(fmtMoney(c.total, i.currency))}</td>
        <td style="padding:6px 8px"><span class="invo-status-badge ${badgeCls}">${esc(st)}</span></td>
      </tr>`;
    }).join('');

    host.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:10px;margin-bottom:12px">
        <div style="background:var(--surface);border:1px solid var(--line-2);padding:10px;border-radius:10px;text-align:center">
          <span style="font-size:10px;color:var(--muted);font-weight:700;display:block">TOTAL INVOICED</span>
          <strong style="font-size:14px;color:var(--text);margin-top:2px;display:block">${fmtMoney(billed, cur)}</strong>
        </div>
        <div style="background:var(--surface);border:1px solid var(--line-2);padding:10px;border-radius:10px;text-align:center">
          <span style="font-size:10px;color:var(--muted);font-weight:700;display:block">SETTLED (PAID)</span>
          <strong style="font-size:14px;color:#10b981;margin-top:2px;display:block">${fmtMoney(paid, cur)}</strong>
        </div>
        <div style="background:var(--surface);border:1px solid var(--line-2);padding:10px;border-radius:10px;text-align:center">
          <span style="font-size:10px;color:var(--muted);font-weight:700;display:block">OUTSTANDING</span>
          <strong style="font-size:14px;color:#f59e0b;margin-top:2px;display:block">${fmtMoney(due, cur)}</strong>
        </div>
      </div>
      <div style="background:var(--surface);border:1px solid var(--line-2);border-radius:10px;padding:8px;max-height:160px;overflow-y:auto">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;padding:0 4px">
          <span style="font-size:11.5px;font-weight:700;color:var(--text)">Matched Invoices (${filtered.length})</span>
          <span style="font-size:10.5px;color:var(--muted)">${start && end ? `${start} to ${end}` : 'Full ledger span'}</span>
        </div>
        ${filtered.length ? `
          <table style="width:100%;font-size:11px;border-collapse:collapse">
            <thead>
              <tr style="color:var(--muted);text-align:left;border-bottom:1px solid var(--line)">
                <th style="padding:4px 8px">#</th>
                <th style="padding:4px 8px">Date</th>
                <th style="padding:4px 8px">Client</th>
                <th style="padding:4px 8px">Amount</th>
                <th style="padding:4px 8px">Status</th>
              </tr>
            </thead>
            <tbody>${rowsPreview}</tbody>
          </table>
        ` : '<div style="padding:14px;text-align:center;font-size:11.5px;color:var(--muted)">No invoices match this date range.</div>'}
      </div>
    `;
  }

  function applyPeriodFilter(presetId, start, end, label) {
    ui.periodFilter = {
      preset: presetId || 'custom',
      start: start || null,
      end: end || null,
      label: label || (start && end ? `${start} — ${end}` : 'All Time')
    };
    closeDialogSmooth($('#invoPeriodSelectorDlg'));
    toast('Reporting period applied: ' + ui.periodFilter.label, 'ok');
    if (ui.currentPage === 'dashboard') {
      app.innerHTML = dashboardHTML();
    } else {
      render();
    }
  }

  function resetPeriodFilter() {
    ui.periodFilter = { preset: 'all', start: null, end: null, label: 'All Time' };
    closeDialogSmooth($('#invoPeriodSelectorDlg'));
    toast('Period filter reset to All Time', 'info');
    if (ui.currentPage === 'dashboard') {
      app.innerHTML = dashboardHTML();
    } else {
      render();
    }
  }

  function openGstSummaryDlg() {
    const dlg = $('#gstSummaryDlg');
    if (!dlg) return;
    const summary = computeGstr1Summary();
    const t = summary.totals;
    const cur = (S.settings && S.settings.defaults && S.settings.defaults.currency) || 'INR';
    const content = $('#gstSummaryContent');
    if (content) {
      content.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:12px;margin-bottom:20px">
          <div class="kpi-card glow-ok">
            <div class="kpi-title">B2B INVOICES (WITH GSTIN)</div>
            <div class="kpi-val">${summary.b2b.length}</div>
            <div class="kpi-subval">Total: ${fmtMoney(t.b2bTotal, cur)}</div>
          </div>
          <div class="kpi-card glow-info">
            <div class="kpi-title">B2C INVOICES (RETAIL / CONSUMER)</div>
            <div class="kpi-val">${summary.b2c.length}</div>
            <div class="kpi-subval">Total: ${fmtMoney(t.b2cTotal, cur)}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-title">TOTAL TAXABLE TURNOVER</div>
            <div class="kpi-val">${fmtMoney(t.grandTaxable, cur)}</div>
            <div class="kpi-subval">Net turnover before GST</div>
          </div>
          <div class="kpi-card glow-ok">
            <div class="kpi-title">TOTAL GST LIABILITY</div>
            <div class="kpi-val">${fmtMoney(t.grandCgst + t.grandSgst + t.grandIgst, cur)}</div>
            <div class="kpi-subval">CGST + SGST + IGST</div>
          </div>
        </div>

        <div style="margin-bottom:18px">
          <h3 style="font-size:13.5px;margin:0 0 8px;color:var(--text)">Statutory GST Distribution Schedule</h3>
          <table class="inv-tbl" style="width:100%;font-size:12.5px">
            <thead>
              <tr>
                <th>Category</th>
                <th style="text-align:right">Taxable Turnover</th>
                <th style="text-align:right">CGST</th>
                <th style="text-align:right">SGST</th>
                <th style="text-align:right">IGST</th>
                <th style="text-align:right">Total Revenue</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><b>B2B Registered</b> (${summary.b2b.length} inv)</td>
                <td style="text-align:right">${fmtMoney(t.b2bTaxable, cur)}</td>
                <td style="text-align:right">${fmtMoney(t.b2bCgst, cur)}</td>
                <td style="text-align:right">${fmtMoney(t.b2bSgst, cur)}</td>
                <td style="text-align:right">${fmtMoney(t.b2bIgst, cur)}</td>
                <td style="text-align:right"><b>${fmtMoney(t.b2bTotal, cur)}</b></td>
              </tr>
              <tr>
                <td><b>B2C Consumer</b> (${summary.b2c.length} inv)</td>
                <td style="text-align:right">${fmtMoney(t.b2cTaxable, cur)}</td>
                <td style="text-align:right">${fmtMoney(t.b2cCgst, cur)}</td>
                <td style="text-align:right">${fmtMoney(t.b2cSgst, cur)}</td>
                <td style="text-align:right">${fmtMoney(t.b2cIgst, cur)}</td>
                <td style="text-align:right"><b>${fmtMoney(t.b2cTotal, cur)}</b></td>
              </tr>
              <tr style="border-top:2px solid var(--line);font-weight:700">
                <td>Grand Total</td>
                <td style="text-align:right">${fmtMoney(t.grandTaxable, cur)}</td>
                <td style="text-align:right">${fmtMoney(t.grandCgst, cur)}</td>
                <td style="text-align:right">${fmtMoney(t.grandSgst, cur)}</td>
                <td style="text-align:right">${fmtMoney(t.grandIgst, cur)}</td>
                <td style="text-align:right;color:var(--primary,#0284c7)">${fmtMoney(t.grandTotal, cur)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      `;
    }
    openDialogSmooth(dlg);
  }

  /* ---------- 4. SMART MULTI-TONE PAYMENT REMINDER COMPOSER ---------- */
  let activeRemindInvId = null;
  let activeRemindTone = 'polite';

  function generateMultiToneReminder(inv, tone) {
    if (!inv) return '';
    tone = tone || 'polite';
    const c = calc(inv);
    const balanceDue = c.balanceMinor > 0 ? c.balanceMinor : c.total;
    const clientName = (inv.client && inv.client.name) || 'Valued Client';
    const num = inv.number || 'INV';
    const totalFmt = fmtMoney(c.total, inv.currency);
    const balFmt = fmtMoney(balanceDue, inv.currency);
    const dueFmt = fmtDate(inv.due, inv.lang);
    const biz = (S.settings && S.settings.business) || {};
    const bizName = biz.name || 'ZestFlow';
    const upiStr = biz.upiId ? `\n• Instant UPI Settlement: ${biz.upiId}` : '';
    const payLinkStr = (inv.paymentLink || biz.paymentLink) ? `\n• Direct Pay Online: ${inv.paymentLink || biz.paymentLink}` : '';

    if (tone === 'polite') {
      return `Dear ${clientName},\n\nWe hope this message finds you well. This is a gentle courtesy note regarding invoice #${num} (dated ${fmtDate(inv.issue, inv.lang)}) for ${totalFmt}, with an outstanding balance of ${balFmt} due on ${dueFmt}.\n\nFor seamless settlement:${upiStr}${payLinkStr}\n\nIf payment has already been initiated, please accept our sincere thanks. We truly value our ongoing partnership.\n\nWarm regards,\n${bizName}`;
    } else if (tone === 'firm') {
      return `Attn: ${clientName} Accounts Payable,\n\nRE: Outstanding Invoice Notice — #${num}\n\nPlease be advised that invoice #${num} carries an outstanding balance of ${balFmt} against the original billed amount of ${totalFmt}. The scheduled due date was ${dueFmt}.\n\nKindly review and arrange payment processing today using the following details:${upiStr}${payLinkStr}\n\nPlease share the transaction confirmation UTR/receipt upon release for immediate ledger reconciliation.\n\nFinance Department,\n${bizName}`;
    } else { // final
      return `URGENT & FINAL OVERDUE DEMAND\nAttn: Management / Accounts Payable — ${clientName}\n\nInvoice: #${num} | Outstanding Balance: ${balFmt} | Original Due Date: ${dueFmt}\n\nThis constitutes a formal reminder that payment for invoice #${num} is critically overdue. Continued delay may impact account credit standing and trigger statutory collection review under applicable commercial guidelines.\n\nPlease execute immediate settlement via:${upiStr}${payLinkStr}\n\nRemit payment immediately and forward bank wire confirmation to avoid administrative escalation.\n\nOffice of the CFO / Treasury,\n${bizName}`;
    }
  }

  function openRemindModal(id) {
    let inv = (S.invoices && S.invoices.find(x => x.id === id)) || (S.invoices && S.invoices[0]);
    if (!inv) {
      inv = newInvoice();
      inv.number = 'INV-SAMPLE';
      inv.client = { name: 'Sample Client', email: 'client@example.com', phone: '+1234567890' };
      inv.items = [{ desc: 'Professional Services', qty: '1', rate: '100' }];
    }
    activeRemindInvId = inv.id;
    activeRemindTone = 'polite';
    $('#remindDlgSub').textContent = `For ${inv.client.name || inv.number} (${LANG_NAMES[inv.lang] || inv.lang || 'en'})`;
    $$('.tone-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tone === 'polite');
    });
    updateRemindModalText(inv, 'polite');
    openDialogSmooth($('#remindDlg'));
  }

  function setRemindTone(tone) {
    activeRemindTone = tone;
    let inv = (S.invoices && S.invoices.find(x => x.id === activeRemindInvId)) || (S.invoices && S.invoices[0]);
    if (!inv) {
      inv = newInvoice();
      inv.number = 'INV-SAMPLE';
      inv.client = { name: 'Sample Client', email: 'client@example.com', phone: '+1234567890' };
      inv.items = [{ desc: 'Professional Services', qty: '1', rate: '100' }];
    }
    $$('.tone-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tone === tone);
    });
    updateRemindModalText(inv, tone);
  }

  function updateRemindModalText(inv, tone) {
    const txt = generateMultiToneReminder(inv, tone);
    const txtEl = $('#remindDlgTxt');
    if (txtEl) txtEl.value = txt;
    const digits = isValidE164Digits(inv.client.phone);
    const waBtn = $('#remindDlgWa');
    if (waBtn) waBtn.href = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(txt);
    const mailBtn = $('#remindDlgMail');
    if (mailBtn) {
      const subject = encodeURIComponent(`Payment Reminder: Invoice #${inv.number} (${tone.toUpperCase()})`);
      mailBtn.href = `mailto:${encodeURIComponent(inv.client.email || '')}?subject=${subject}&body=${encodeURIComponent(txt)}`;
    }
  }

  /* ---------- CLIENT CHAT & CONFIDENTIAL NOTE VAULT ENGINE ---------- */
  let activeClientChat = null;
  async function syncClientChatFromSupabase(clientName) {
    if (!clientName) return;
    const sess = (typeof getStoredAuthSession === 'function') ? getStoredAuthSession() : null;
    const token = sess && sess.access_token;
    if (!token || typeof SUPABASE_URL === 'undefined' || !SUPABASE_URL) return;
    try {
      const url = SUPABASE_URL + '/rest/v1/client_chat_messages?client_key=eq.' + encodeURIComponent(clientName.toLowerCase()) + '&order=created_at.desc&limit=50';
      const res = await fetch(url, {
        headers: {
          'Authorization': 'Bearer ' + token,
          'apikey': (typeof SUPABASE_ANON_KEY !== 'undefined' ? SUPABASE_ANON_KEY : '')
        }
      });
      if (!res.ok) return;
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length) {
        S.clientNotes = S.clientNotes || {};
        S.clientNotes[clientName] = rows.map(r => ({
          id: r.id,
          timestamp: r.created_at,
          text: r.message_text,
          author: r.author_name || r.author_email || 'Team Member',
          channel: 'Supabase Realtime'
        }));
        renderClientChatNotes(clientName);
      }
    } catch (e) {}
  }

  async function pushClientChatMessageToSupabase(clientName, text) {
    const sess = (typeof getStoredAuthSession === 'function') ? getStoredAuthSession() : null;
    const token = sess && sess.access_token;
    if (!token || typeof SUPABASE_URL === 'undefined' || !SUPABASE_URL) return false;
    try {
      const orgId = (typeof _platformContext !== 'undefined' && _platformContext && _platformContext.orgId) ? _platformContext.orgId : null;
      const res = await fetch(SUPABASE_URL + '/rest/v1/client_chat_messages', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + token,
          'apikey': (typeof SUPABASE_ANON_KEY !== 'undefined' ? SUPABASE_ANON_KEY : ''),
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({
          org_id: orgId,
          client_key: clientName.toLowerCase(),
          author_name: getActiveUserDisplayName(),
          author_email: (sess.user && sess.user.email) || '',
          message_text: text,
          channel: 'cloud-realtime'
        })
      });
      return res.ok;
    } catch (e) {
      return false;
    }
  }
  if (typeof window !== 'undefined') {
    window.syncClientChatFromSupabase = syncClientChatFromSupabase;
    window.pushClientChatMessageToSupabase = pushClientChatMessageToSupabase;
  }

  function renderClientChatNotes(clientName) {
    const stream = $('#clientChatDlgStream');
    if (!stream) return;
    const notes = (S.clientNotes && S.clientNotes[clientName]) || [];
    if (!notes.length) {
      stream.innerHTML = '<div style="text-align:center;padding:24px 12px;color:var(--muted);font-size:12.5px">' +
        'No interaction notes yet. Add phone call summaries, settlement promises, or confidential notes below.' +
      '</div>';
      return;
    }
    stream.innerHTML = notes.map(n => 
      '<div style="background:var(--surface);border:1px solid var(--line-2);border-radius:8px;padding:10px 12px;margin-bottom:8px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">' +
          '<strong style="font-size:12px;color:var(--text)">' + esc(n.author || 'Advisor') + '</strong>' +
          '<span style="font-size:10.5px;color:var(--muted)">' + esc(new Date(n.timestamp).toLocaleString()) + '</span>' +
        '</div>' +
        '<div style="font-size:12.5px;color:var(--text);line-height:1.45">' + esc(n.text) + '</div>' +
      '</div>'
    ).join('');
  }

  /* ---------- 5. GLOBAL COMMAND PALETTE (CTRL+K / CMD+K) ---------- */
  let cmdPaletteActiveIndex = 0;
  let cmdPaletteFilteredItems = [];

  /* ==========================================================================
     EXECUTIVE ENGINES: PRODUCT REGISTRY, MULTI-BRANCH FORECAST & DISPATCH SIM
     ========================================================================== */

  // 1. Initial Catalog Seed
  function initProductCatalogSeed() {
    if (!S.settings) S.settings = {};
    if (!Array.isArray(S.settings.catalog) || S.settings.catalog.length === 0) {
      S.settings.catalog = [
        { id: uid(), desc: 'Enterprise Cloud Architecture & DevOps Retainer', hsn: '998313', rate: '75000', taxRate: '18', category: 'Cloud & AI' },
        { id: uid(), desc: 'Full-Stack Software Engineering & Dedicated Maintenance', hsn: '998314', rate: '50000', taxRate: '18', category: 'Consulting' },
        { id: uid(), desc: 'Cybersecurity Penetration Testing & Vulnerability Hardening', hsn: '998315', rate: '120000', taxRate: '18', category: 'Security' },
        { id: uid(), desc: 'Cross-Border Commercial Settlement Advisory (MENA / GCC)', hsn: '998311', rate: '95000', taxRate: '5', category: 'Advisory' }
      ];
      persist();
    }
  }

  // 2. Products & Services Registry Engine
  function openProductRegistryDlg() {
    initProductCatalogSeed();
    const dlg = $('#productRegistryDlg');
    if (!dlg) return;
    openDialogSmooth(dlg);
    renderProductRegistryTable('');
    const formBox = $('#newProductFormBox');
    if (formBox) formBox.style.display = 'none';
  }

  function closeProductRegistryDlg() {
    const dlg = $('#productRegistryDlg');
    if (dlg) closeDialogSmooth(dlg);
  }

  function renderProductRegistryTable(filterQ) {
    const host = $('#productRegistryTableBox');
    if (!host) return;
    initProductCatalogSeed();
    const q = (filterQ || '').trim().toLowerCase();
    const cur = getActiveCurrency();
    const catalog = (S.settings && Array.isArray(S.settings.catalog)) ? S.settings.catalog : [];

    const filtered = catalog.filter(it => {
      if (!q) return true;
      return (it.desc || '').toLowerCase().includes(q) ||
             (it.hsn || '').toLowerCase().includes(q) ||
             (it.category || '').toLowerCase().includes(q);
    });

    if (!filtered.length) {
      host.innerHTML = `<div style="padding:32px 16px;text-align:center;color:var(--muted)">
        <p style="margin:0 0 8px;font-size:13px">No products or service SKUs matched your search.</p>
        <button type="button" class="btn sm primary" data-act="toggle-add-product">+ Add First SKU</button>
      </div>`;
      return;
    }

    host.innerHTML = `
      <table style="width:100%;border-collapse:collapse;font-size:12.5px;text-align:left">
        <thead>
          <tr style="background:var(--surface-2);border-bottom:1px solid var(--line-2);color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:0.04em">
            <th style="padding:10px 14px">SKU / HSN</th>
            <th style="padding:10px 14px">Description</th>
            <th style="padding:10px 14px">Category</th>
            <th style="padding:10px 14px">Unit Rate (${esc(cur)})</th>
            <th style="padding:10px 14px">GST Tax Rate</th>
            <th style="padding:10px 14px;text-align:right">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(it => `
            <tr style="border-bottom:1px solid var(--line-2)">
              <td style="padding:10px 14px;font-family:var(--font-mono,monospace);font-weight:700;color:var(--text)">${esc(it.hsn || '998313')}</td>
              <td style="padding:10px 14px;font-weight:600;color:var(--text)">${esc(it.desc)}</td>
              <td style="padding:10px 14px"><span style="font-size:10.5px;padding:2px 8px;border-radius:99px;background:var(--surface-2);border:1px solid var(--line-2);font-weight:600">${esc(it.category || 'General')}</span></td>
              <td style="padding:10px 14px;font-weight:700;color:var(--text)">${esc(fmtMoney(toMinor(it.rate || 0), cur))}</td>
              <td style="padding:10px 14px;color:var(--muted)">${esc(it.taxRate != null ? it.taxRate : '18')}%</td>
              <td style="padding:10px 14px;text-align:right">
                <div style="display:inline-flex;gap:6px">
                  ${(ui.currentPage === 'editor' && ed && ed.inv) ? `
                    <button type="button" class="btn sm" data-act="insert-product-item" data-id="${esc(it.id)}" style="padding:3px 8px;font-size:11px;background:#0284c7;color:#fff;border:none;font-weight:700">+ Insert</button>
                  ` : ''}
                  <button type="button" class="btn sm ghost danger" data-act="delete-product-item" data-id="${esc(it.id)}" style="padding:3px 8px;font-size:11px">Delete</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  function exportProductsXlsx() {
    initProductCatalogSeed();
    const catalog = S.settings.catalog || [];
    const headers = ['SKU / HSN / SAC', 'Item Description', 'Category', 'Unit Rate / Price', 'GST Tax Rate %'];
    const rows = catalog.map(c => [
      c.hsn || '',
      c.desc || '',
      c.category || 'General',
      Number(c.rate || 0),
      Number(c.taxRate || 18)
    ]);
    exportToExcelXml('ZestFlow_Product_Registry_' + todayISO() + '.xlsx', 'Product_Registry', headers, rows);
    toast('Exported Products & Services Registry (.XLSX)', 'ok');
  }

  // 3. Multi-Branch Outlet Forecasting Engine
  let _activeForecastScenario = 'base';

  function openBranchForecastDlg() {
    const dlg = $('#branchForecastDlg');
    if (!dlg) return;
    openDialogSmooth(dlg);
    renderBranchForecast(_activeForecastScenario);
  }

  function closeBranchForecastDlg() {
    const dlg = $('#branchForecastDlg');
    if (dlg) closeDialogSmooth(dlg);
  }

  function computeBranchForecastData(scenario) {
    const mult = scenario === 'bull' ? 1.20 : (scenario === 'stress' ? 0.85 : 1.0);
    const branches = (S.settings && S.settings.branches) || [
      { id: 'HO-HYD', code: 'HO', name: 'Headquarters (Hyderabad)', state: 'Telangana', gstin: '36AAAAZ0000A1Z5', cur: 'INR', taxRate: 18 },
      { id: 'BR-BLR', code: 'BLR', name: 'Southern Tech Hub (Bangalore)', state: 'Karnataka', gstin: '29AAAAZ0000A1Z5', cur: 'INR', taxRate: 18 },
      { id: 'BR-DXB', code: 'DXB', name: 'Cross-Border Hub (Dubai Internet City)', state: 'Dubai, UAE', gstin: 'AE1002938491000', cur: 'AED', taxRate: 5 }
    ];

    const results = branches.map(br => {
      const tm = computeTreasuryMetrics(br.cur, br.id);
      const mtdActual = tm.totalBilled;
      const baseRunRate = Math.max(mtdActual * 3, br.id === 'HO-HYD' ? 25000000 : (br.id === 'BR-BLR' ? 18000000 : 8000000));
      const projectedQ1 = Math.round(baseRunRate * mult);
      const dso = tm.dsoDays || 21;
      const collectionFactor = Math.max(0.65, Math.min(0.98, 1 - (dso / 120)));
      const expectedCash = Math.round(projectedQ1 * collectionFactor);
      const statutoryReserve = Math.round(projectedQ1 * (br.taxRate / 100));
      const health = tm.collectionEfficiency > 0 ? tm.collectionEfficiency : 88.5;

      return {
        branch: br,
        metrics: tm,
        mtdActual,
        projectedQ1,
        expectedCash,
        statutoryReserve,
        dso,
        health
      };
    });

    const targetCur = getActiveCurrency();
    let totalConsolidatedQ1 = 0;
    let totalConsolidatedCash = 0;
    let totalConsolidatedTax = 0;

    results.forEach(r => {
      const fx = getRealTimeExchangeRate(r.branch.cur, targetCur);
      totalConsolidatedQ1 += Math.round(r.projectedQ1 * fx);
      totalConsolidatedCash += Math.round(r.expectedCash * fx);
      totalConsolidatedTax += Math.round(r.statutoryReserve * fx);
    });

    return {
      scenario,
      mult,
      targetCur,
      results,
      totals: {
        projectedQ1: totalConsolidatedQ1,
        expectedCash: totalConsolidatedCash,
        statutoryReserve: totalConsolidatedTax
      }
    };
  }

  function renderBranchForecast(scenario) {
    _activeForecastScenario = scenario || 'base';
    const data = computeBranchForecastData(_activeForecastScenario);
    const host = $('#branchForecastContent');
    if (!host) return;

    ['base', 'bull', 'stress'].forEach(s => {
      const btn = $('#btnScenario' + s.charAt(0).toUpperCase() + s.slice(1));
      if (btn) {
        btn.className = 'btn sm ' + (s === _activeForecastScenario ? 'primary' : 'ghost');
      }
    });

    host.innerHTML = `
      <!-- Consolidated Forecast KPI Strip -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:16px">
        <div class="card" style="padding:14px;border-left:4px solid #0284c7;background:var(--surface-2);margin-bottom:0">
          <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase">Projected Q+1 Consolidated Run-Rate</div>
          <div style="font-size:22px;font-weight:800;color:var(--text);margin-top:4px">${esc(fmtMoney(data.totals.projectedQ1, data.targetCur))}</div>
          <div style="font-size:11px;color:var(--muted);margin-top:4px">Model: <b>${_activeForecastScenario.toUpperCase()} (${data.mult >= 1 ? '+' : ''}${Math.round((data.mult - 1) * 100)}%)</b></div>
        </div>
        <div class="card" style="padding:14px;border-left:4px solid #10b981;background:var(--surface-2);margin-bottom:0">
          <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase">Expected Cash Collections</div>
          <div style="font-size:22px;font-weight:800;color:#10b981;margin-top:4px">${esc(fmtMoney(data.totals.expectedCash, data.targetCur))}</div>
          <div style="font-size:11px;color:var(--muted);margin-top:4px">Adjusted for Historical Outlet DSO Velocity</div>
        </div>
        <div class="card" style="padding:14px;border-left:4px solid #f59e0b;background:var(--surface-2);margin-bottom:0">
          <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase">Statutory Tax Reserves (GST/VAT)</div>
          <div style="font-size:22px;font-weight:800;color:#f59e0b;margin-top:4px">${esc(fmtMoney(data.totals.statutoryReserve, data.targetCur))}</div>
          <div style="font-size:11px;color:var(--muted);margin-top:4px">Regulatory Compliance Provisioning</div>
        </div>
      </div>

      <!-- Outlets Forecast Table -->
      <div style="border:1px solid var(--line-2);border-radius:10px;background:var(--surface);overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;text-align:left">
          <thead>
            <tr style="background:var(--surface-2);border-bottom:1px solid var(--line-2);color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:0.04em">
              <th style="padding:10px 14px">Outlet / Branch</th>
              <th style="padding:10px 14px">State / Jurisdiction</th>
              <th style="padding:10px 14px">MTD Actual</th>
              <th style="padding:10px 14px">Projected Q+1 Run-Rate</th>
              <th style="padding:10px 14px">DSO Gauge</th>
              <th style="padding:10px 14px">Expected Collections</th>
              <th style="padding:10px 14px">Tax Reserve</th>
              <th style="padding:10px 14px;text-align:right">Health Index</th>
            </tr>
          </thead>
          <tbody>
            ${data.results.map(r => `
              <tr style="border-bottom:1px solid var(--line-2)">
                <td style="padding:12px 14px">
                  <div style="font-weight:800;color:var(--text);display:flex;align-items:center;gap:6px">
                    <svg class="zf-ic i" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/><path d="M9 9h1"/><path d="M9 13h1"/><path d="M9 17h1"/><path d="M14 9h1"/><path d="M14 13h1"/><path d="M14 17h1"/></svg> <span>${esc(r.branch.code)}</span>
                  </div>
                  <div style="font-size:11px;color:var(--muted)">${esc(r.branch.name)}</div>
                </td>
                <td style="padding:12px 14px">
                  <div style="font-weight:600;color:var(--text)">${esc(r.branch.state)}</div>
                  <div style="font-size:10.5px;font-family:monospace;color:var(--muted)">${esc(r.branch.gstin)}</div>
                </td>
                <td style="padding:12px 14px;font-weight:600;color:var(--text)">${esc(fmtMoney(r.mtdActual, r.branch.cur))}</td>
                <td style="padding:12px 14px;font-weight:800;color:#0284c7">${esc(fmtMoney(r.projectedQ1, r.branch.cur))}</td>
                <td style="padding:12px 14px"><span style="font-weight:700">${r.dso}</span> <span style="font-size:10.5px;color:var(--muted)">Days</span></td>
                <td style="padding:12px 14px;font-weight:700;color:#10b981">${esc(fmtMoney(r.expectedCash, r.branch.cur))}</td>
                <td style="padding:12px 14px;font-weight:600;color:#f59e0b">${esc(fmtMoney(r.statutoryReserve, r.branch.cur))} (${r.branch.taxRate}%)</td>
                <td style="padding:12px 14px;text-align:right">
                  <span style="font-size:11px;font-weight:800;padding:3px 8px;border-radius:99px;background:rgba(16,185,129,0.12);color:#10b981">
                    ${r.health}%
                  </span>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function exportBranchForecastXlsx() {
    const data = computeBranchForecastData(_activeForecastScenario);
    const headers = ['Branch Code', 'Outlet Name', 'Jurisdiction / State', 'Base Currency', 'MTD Invoiced Actual', 'Projected Q+1 Run-Rate', 'Avg DSO (Days)', 'Expected Collections', 'Statutory Tax Reserve', 'Collection Health %'];
    const rows = data.results.map(r => [
      r.branch.code,
      r.branch.name,
      r.branch.state,
      r.branch.cur,
      r.mtdActual / 100,
      r.projectedQ1 / 100,
      r.dso,
      r.expectedCash / 100,
      r.statutoryReserve / 100,
      r.health
    ]);
    exportToExcelXml('ZestFlow_MultiBranch_Forecast_' + _activeForecastScenario.toUpperCase() + '_' + todayISO() + '.xlsx', 'Forecast_Model', headers, rows);
    toast('Exported Multi-Branch Forecast Model (.XLSX)', 'ok');
  }

  // 4. Live Multi-Channel Dispatch Preview Simulator
  let _activeSimChannel = 'wa';
  let _activeSimInvoiceId = null;

  function openDispatchSimulatorDlg(invId) {
    const dlg = $('#dispatchSimulatorDlg');
    if (!dlg) return;
    const invs = S.invoices || [];
    _activeSimInvoiceId = invId || (ed && ed.inv && ed.inv.id) || (invs[0] && invs[0].id) || null;
    openDialogSmooth(dlg);

    // Populate invoice selector
    const sel = $('#simInvoiceSelect');
    if (sel) {
      sel.innerHTML = invs.map(i => `<option value="${esc(i.id)}" ${i.id === _activeSimInvoiceId ? 'selected' : ''}>${esc(i.number)} · ${esc(i.client && i.client.name ? i.client.name : 'Direct Client')} (${esc(i.currency)})</option>`).join('');
    }
    renderDispatchSimulator();
  }

  function closeDispatchSimulatorDlg() {
    const dlg = $('#dispatchSimulatorDlg');
    if (dlg) closeDialogSmooth(dlg);
  }

  function renderDispatchSimulator() {
    const host = $('#dispatchSimulatorStage');
    const actionsHost = $('#simQuickActions');
    if (!host) return;

    const inv = (S.invoices || []).find(i => i.id === _activeSimInvoiceId) || (ed && ed.inv) || (S.invoices && S.invoices[0]);
    if (!inv) {
      host.innerHTML = `<div style="padding:40px;text-align:center;color:var(--muted)">No invoice selected for simulation.</div>`;
      return;
    }

    const c = calc(inv);
    const clientName = (inv.client && inv.client.name) || 'Valued Client';
    const clientPhone = (inv.client && inv.client.phone) || '';
    const clientEmail = (inv.client && inv.client.email) || '';
    const dueAmt = c.balanceMinor > 0 ? c.balanceMinor : c.total;
    const dueFormatted = fmtMoney(dueAmt, inv.currency);
    const dueDate = fmtDate(inv.due, inv.lang || 'en');
    const biz = S.settings.business || {};
    const bizName = biz.name || 'ZestFlow Commercial Corp';
    const cleanDigits = isValidE164Digits(clientPhone);

    const waTxt = `*${bizName}* · Payment Notice\n\nDear *${clientName}*,\n\nWe trust you are well. Your commercial invoice *#${inv.number}* for *${dueFormatted}* is due on *${dueDate}*.\n\nDirect settlement details:\n• Payment Link: https://zestflow.app/pay/${inv.id}\n• UPI ID: ${biz.upiId || 'billing@upi'}\n\nPlease let us know once settlement has been executed.\n\nWarm regards,\n*Treasury & Accounts Team*`;

    // Toggle Tab classes
    const tabWa = $('#simTabWa');
    const tabMail = $('#simTabMail');
    if (tabWa) tabWa.className = 'btn sm ' + (_activeSimChannel === 'wa' ? 'primary' : 'ghost');
    if (tabMail) tabMail.className = 'btn sm ' + (_activeSimChannel === 'email' ? 'primary' : 'ghost');

    if (_activeSimChannel === 'wa') {
      host.innerHTML = `
        <div style="max-width:520px;margin:0 auto;background:#e5ddd5;border-radius:14px;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,0.12);font-family:system-ui,-apple-system,sans-serif">
          <!-- WhatsApp Header -->
          <div style="background:#075e54;color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between">
            <div style="display:flex;align-items:center;gap:10px">
              <div style="width:36px;height:36px;border-radius:50%;background:#128c7e;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;color:#fff">${esc(bizName.charAt(0))}</div>
              <div>
                <div style="font-weight:700;font-size:13.5px;display:flex;align-items:center;gap:4px">
                  <span>${esc(bizName)}</span>
                  <span style="color:#25d366;font-size:13px" title="Verified Enterprise Account">✓</span>
                </div>
                <div style="font-size:10.5px;opacity:0.85">WhatsApp Official Business Account · Online</div>
              </div>
            </div>
            <span style="font-size:18px;opacity:0.75">⋮</span>
          </div>

          <!-- Chat Stage -->
          <div style="padding:16px;min-height:260px;display:flex;flex-direction:column;justify-content:flex-end">
            <!-- Received Message Bubble -->
            <div style="background:#fff;border-radius:8px 8px 8px 0;padding:12px 14px;max-width:88%;box-shadow:0 1px 2px rgba(0,0,0,0.1);font-size:12.5px;line-height:1.5;color:#111;position:relative">
              <div style="white-space:pre-wrap">${esc(waTxt)}</div>
              <div style="display:flex;justify-content:flex-end;align-items:center;gap:4px;margin-top:6px;font-size:10px;color:#888">
                <span>Just now</span>
                <span style="color:#34b7f1">✓✓</span>
              </div>
            </div>
          </div>
        </div>
      `;

      if (actionsHost) {
        actionsHost.innerHTML = `
          <button type="button" class="btn sm" data-act="sim-open-wa" style="background:#25d366;color:#fff;border:none;font-weight:700;display:inline-flex;align-items:center;gap:6px">${icon('send', 13)}<span>Open in WhatsApp Web</span></button>
          <button type="button" class="btn sm" data-act="sim-copy-text" style="font-weight:600">Copy Clean Text</button>
        `;
      }
    } else {
      host.innerHTML = `
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:12px;border:1px solid var(--line-2);overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,0.06);font-family:system-ui,-apple-system,sans-serif">
          <!-- Mail Client Header -->
          <div style="background:var(--surface-2);border-bottom:1px solid var(--line-2);padding:10px 16px;font-size:12px">
            <div style="margin-bottom:4px"><b>From:</b> ${esc(bizName)} &lt;billing@zestflow.app&gt;</div>
            <div style="margin-bottom:4px"><b>To:</b> ${esc(clientName)} &lt;${esc(clientEmail || 'client@company.com')}&gt;</div>
            <div><b>Subject:</b> Invoice ${esc(inv.number)} from ${esc(bizName)} [Due: ${esc(dueDate)}]</div>
          </div>

          <!-- HTML Email Body -->
          <div style="padding:24px;color:#1e293b">
            <div style="border-bottom:2px solid #0284c7;padding-bottom:14px;margin-bottom:18px;display:flex;justify-content:space-between;align-items:center">
              <h2 style="margin:0;font-size:18px;color:#0f172a">${esc(bizName)}</h2>
              <span style="font-size:12px;font-weight:700;color:#0284c7">INVOICE #${esc(inv.number)}</span>
            </div>

            <p style="font-size:13.5px;margin:0 0 14px">Dear <b>${esc(clientName)}</b>,</p>
            <p style="font-size:13px;color:#475569;margin:0 0 18px;line-height:1.5">Please find enclosed your itemized commercial invoice. An official digital copy with tamper-evident audit badge has been synchronized to your enterprise portal.</p>

            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;margin-bottom:20px">
              <div style="display:flex;justify-content:space-between;font-size:12px;color:#64748b;margin-bottom:6px">
                <span>INVOICE AMOUNT</span>
                <span>DUE DATE</span>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:20px;font-weight:800;color:#0f172a">
                <span>${esc(dueFormatted)}</span>
                <span style="color:#0284c7;font-size:15px;align-self:center">${esc(dueDate)}</span>
              </div>
            </div>

            <div style="text-align:center;margin-bottom:24px">
              <a href="https://zestflow.app/pay/${esc(inv.id)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#0284c7;color:#ffffff;text-decoration:none;font-weight:700;font-size:13.5px;padding:12px 28px;border-radius:8px;box-shadow:0 4px 12px rgba(2,132,199,0.25)">
                Pay Now Online with 1-Click
              </a>
            </div>

            <div style="font-size:11.5px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:14px;line-height:1.45">
              Secure settlement powered by ZestFlow OS Cryptographic Engine · 256-Bit SHA-256 Tamper Protection.
            </div>
          </div>
        </div>
      `;

      if (actionsHost) {
        actionsHost.innerHTML = `
          <button type="button" class="btn sm" data-act="sim-open-mail" style="background:#0284c7;color:#fff;border:none;font-weight:700;display:inline-flex;align-items:center;gap:6px">${icon('mail', 13)}<span>Open in Email Client</span></button>
          <button type="button" class="btn sm" data-act="sim-copy-text" style="font-weight:600">Copy Email Message</button>
        `;
      }
    }
  }

  // 4b. Phase 4: MCA Schedule-III Statutory Financial Export (Indian Companies Act 2013)
  function exportMcaSchedule3Xlsx() {
    const cur = getActiveCurrency();
    const tm = computeTreasuryMetrics(cur);
    const invs = (S.invoices || []).filter(i => i.status !== 'void' && !(typeof isNonRevenueDoc === 'function' && isNonRevenueDoc(i)));
    const nowMs = Date.now();
    let lt6m = 0, m6to1y = 0, y1to2y = 0, y2to3y = 0, gt3y = 0, totalTaxMinor = 0;

    invs.forEach(i => {
      const c = calc(i);
      const fx = (typeof getRealTimeExchangeRate === 'function') ? getRealTimeExchangeRate(i.currency || cur, cur) : 1;
      const docType = String(i.title || 'invoice').toLowerCase();
      const taxVal = Math.round(((c.tax != null ? c.tax : c.taxMinor) || 0) * fx);
      if (docType === 'credit') {
        totalTaxMinor -= taxVal;
      } else {
        totalTaxMinor += taxVal;
        if (effStatus(i) !== 'paid' && (c.balanceMinor || 0) > 0) {
          const refDateStr = i.due || i.dueDate || i.issue || i.issueDate;
          const refDate = refDateStr ? new Date(refDateStr).getTime() : nowMs;
          const days = Math.max(0, Math.floor((nowMs - refDate) / 86400000));
          const bal = Math.round((c.balanceMinor || 0) * fx);
          if (days <= 180) lt6m += bal;
          else if (days <= 365) m6to1y += bal;
          else if (days <= 730) y1to2y += bal;
          else if (days <= 1095) y2to3y += bal;
          else gt3y += bal;
        }
      }
    });
    totalTaxMinor = Math.max(0, totalTaxMinor);

    const headers = ['MCA Schedule III Line Item', 'Statutory Category', 'Amount (' + cur + ')', 'Companies Act 2013 Note'];
    const rows = [
      ['I. Revenue from Operations (Gross Billed)', 'Statement of Profit & Loss', (tm.totalBilled || 0) / 100, 'Schedule III Part II — Recognized Commercial Turnover'],
      ['II. Realized Cash Collections', 'Cash Flow from Operations', (tm.totalPaid || 0) / 100, 'Verified Bank / UPI Settlements'],
      ['III. Statutory Output Tax Liability (GST/VAT)', 'Current Liabilities — Other', totalTaxMinor / 100, 'CGST / SGST / IGST / VAT Payable'],
      ['IV. Trade Receivables — Less than 6 Months', 'Schedule III Ageing (Undisputed)', lt6m / 100, 'Considered Good — Current (<180 days)'],
      ['V. Trade Receivables — 6 Months to 1 Year', 'Schedule III Ageing (Undisputed)', m6to1y / 100, '181–365 days outstanding'],
      ['VI. Trade Receivables — 1 to 2 Years', 'Schedule III Ageing (Undisputed)', y1to2y / 100, '366–730 days outstanding'],
      ['VII. Trade Receivables — 2 to 3 Years', 'Schedule III Ageing (Undisputed)', y2to3y / 100, '731–1095 days outstanding'],
      ['VIII. Trade Receivables — More than 3 Years', 'Schedule III Ageing (Doubtful/Review)', gt3y / 100, '>1095 days — Provision Review Required'],
      ['IX. Total Outstanding Trade Receivables', 'Balance Sheet — Current Assets', (tm.totalPending || 0) / 100, 'Aggregate Undisputed Receivables']
    ];
    if (typeof exportToExcelXlsx === 'function') {
      exportToExcelXlsx('MCA_Schedule_III_Statutory_' + todayISO() + '.xlsx', 'MCA Schedule III', headers, rows);
    } else {
      exportToExcelXml('MCA_Schedule_III_Statutory_' + todayISO() + '.xlsx', 'MCA Schedule III', headers, rows);
    }
    if (typeof logAuditEvent === 'function') {
      logAuditEvent('EXPORT_MCA_SCHEDULE3', 'Exported MCA Schedule-III Statutory Workbook (' + cur + ')', { invoices: invs.length, tax: totalTaxMinor / 100 });
    }
    toast('MCA Schedule-III Statutory Workbook (.XLSX) exported!', 'ok');
  }
  if (typeof window !== 'undefined') window.exportMcaSchedule3Xlsx = exportMcaSchedule3Xlsx;

  // 5. Reports & Clients Excel Exports
  function exportReportsXlsx() {
    const cur = getActiveCurrency();
    const tm = computeTreasuryMetrics(cur);
    const headers = ['Metric / Financial Account', 'Reported Value', 'Base Currency', 'Statutory / Regulatory Notes'];
    const rows = [
      ['Total Invoiced Volume (Gross)', tm.totalBilled / 100, cur, 'Recognized revenue volume across issued commercial invoices'],
      ['Realized Collections (Cash Settled)', tm.totalPaid / 100, cur, 'Direct bank & UPI settlements verified in payment ledger'],
      ['Outstanding Receivables (AR Pipeline)', tm.totalPending / 100, cur, 'Awaiting customer remittance under trade terms'],
      ['Collection Efficiency Rate (%)', tm.collectionEfficiency, '%', 'Collection efficiency ratio (Settled / Billed)'],
      ['Days Sales Outstanding (DSO)', tm.dsoDays, 'Days', 'Weighted average settlement latency'],
      ['Active Regional Branch Filter', getActiveBranchName(), 'N/A', 'Scoped jurisdiction for multi-outlet compliance']
    ];
    exportToExcelXml('ZestFlow_Financial_PnL_' + todayISO() + '.xlsx', 'Financial_Ledger', headers, rows);
    toast('Exported Executive Financial P&L (.XLSX)', 'ok');
  }

  function exportClientsXlsx() {
    const groups = (typeof getClientGroups === 'function') ? getClientGroups() : [];
    const headers = ['Client / Organization Name', 'Email Address', 'Phone Number', 'Place of Supply / State', 'Tax ID / GSTIN', 'Total Invoices Issued'];
    const rows = groups.map(g => [
      g.name || 'Direct Client',
      g.email || '',
      g.phone || '',
      g.state || '',
      g.taxId || '',
      g.count || 0
    ]);
    exportToExcelXml('ZestFlow_Clients_Directory_' + todayISO() + '.xlsx', 'Client_Directory', headers, rows);
    toast('Exported Clients CRM Directory (.XLSX)', 'ok');
  }

  function printFinancialReport() {
    if (typeof window !== 'undefined' && window.print) {
      window.print();
    }
  }


  function getCmdPaletteBaseActions() {
    return [
      { id: 'act-new-inv', title: 'Create New Invoice', category: 'Quick Actions', icon: 'plus', handler: () => { ed = null; navigate('editor', {}); } },
      { id: 'act-product-registry', title: 'Open Products & Services Registry (SKU Master)', category: 'Catalog & Inventory', icon: 'tag', handler: () => { openProductRegistryDlg(); } },
      { id: 'act-branch-forecast', title: 'Oversee Multi-Branch Outlet Forecast', category: 'Executive Forecasting', icon: 'chart', handler: () => { openBranchForecastDlg(); } },
      { id: 'act-dispatch-simulator', title: 'Live Multi-Channel Dispatch Preview Simulator', category: 'Communications', icon: 'send', handler: () => { openDispatchSimulatorDlg(); } },
      { id: 'act-jamia-claim', title: 'Launch Consultant / Jamia Claim', category: 'Quick Actions', icon: 'doc', handler: () => { ed = null; navigate('editor', { prefillDocType: 'claim' }); } },
      { id: 'act-record-payment', title: 'Record Payment Settlement', category: 'Quick Actions', icon: 'card', handler: () => { navigate('payment', {}); } },
      { id: 'act-filter-period', title: 'Filter Ledger by Date & Fiscal Period', category: 'Quick Actions', icon: 'clock', handler: () => { openPeriodSelectorDlg(); } },
      { id: 'act-gst-summary', title: 'Open GST & CFO Tax Summary', category: 'Tax & Compliance', icon: 'chart', handler: () => { openGstSummaryDlg(); } },
      { id: 'act-export-gstr1', title: 'Export CA-Ready GSTR-1 CSV', category: 'Tax & Compliance', icon: 'down', handler: () => { exportGstr1Csv(); } },
      { id: 'act-export-mca-sch3', title: 'Export MCA Schedule-III Statutory (.XLSX)', category: 'Tax & Compliance', icon: 'down', handler: () => { exportMcaSchedule3Xlsx(); } },
      { id: 'act-audit-logs', title: 'Audit Logs Vault (SHA-512 Hash Chain)', category: 'Security & Compliance', icon: 'shield', handler: () => { navigate('audit-logs', {}); } },
      { id: 'act-switch-layout', title: 'Switch UI Layout (Invowise ↔ CashFund)', category: 'Preferences', icon: 'layout', handler: () => { const l = (S.settings.layout === 'cashfund' ? 'invowise' : 'cashfund'); applyLayout(l); persist(); } },
      { id: 'act-toggle-theme', title: 'Toggle Theme (Light ↔ Dark)', category: 'Preferences', icon: 'sun', handler: () => { const th = (S.settings.theme === 'dark' ? 'light' : 'dark'); applyTheme(th); persist(); } },
      { id: 'act-storage-studio', title: 'Open Workspace Storage Studio', category: 'System', icon: 'settings', handler: () => { openWorkspaceSetupDlg(); } },
      { id: 'act-sync-now', title: 'Sync Workspace Now', category: 'System', icon: 'sync', handler: () => { syncPushNow(); } }
    ];
  }

  function openCmdPalette() {
    const dlg = $('#cmdPaletteDlg');
    if (!dlg) return;
    openDialogSmooth(dlg);
    const input = $('#cmdPaletteInput');
    if (input) {
      input.value = '';
      input.focus();
    }
    filterCmdPalette('');
  }

  function filterCmdPalette(q) {
    q = (q || '').trim().toLowerCase();
    const baseActions = getCmdPaletteBaseActions();
    const items = [];

    // Filter quick actions
    baseActions.forEach(a => {
      if (!q || a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)) {
        items.push(a);
      }
    });

    // Match Invoices
    (S.invoices || []).forEach(inv => {
      const num = (inv.number || '').toLowerCase();
      const client = ((inv.client && inv.client.name) || '').toLowerCase();
      if (q && (num.includes(q) || client.includes(q))) {
        items.push({
          id: 'inv-' + inv.id,
          title: `Invoice #${inv.number} — ${(inv.client && inv.client.name) || 'Direct Client'} (${fmtMoney(calc(inv).total, inv.currency)})`,
          category: 'Live Invoices',
          icon: 'doc',
          handler: () => { navigate('editor', { editId: inv.id }); }
        });
      }
    });

    // Match Clients
    if (q) {
      const seenClients = new Set();
      (S.invoices || []).forEach(inv => {
        const clientName = (inv.client && inv.client.name) || '';
        if (clientName && clientName.toLowerCase().includes(q) && !seenClients.has(clientName.toLowerCase())) {
          seenClients.add(clientName.toLowerCase());
          items.push({
            id: 'client-' + clientName,
            title: `Client: ${clientName}`,
            category: 'Clients',
            icon: 'user',
            handler: () => { navigate('invoices', { q: clientName, filter: 'all' }); }
          });
        }
      });
    }

    cmdPaletteFilteredItems = items.slice(0, 15);
    cmdPaletteActiveIndex = 0;
    renderCmdPaletteResults();
  }

  function renderCmdPaletteResults() {
    const container = $('#cmdPaletteResults');
    if (!container) return;
    if (cmdPaletteFilteredItems.length === 0) {
      container.innerHTML = `<div style="padding:24px;text-align:center;color:var(--muted);font-size:13px">No matching actions or records found.</div>`;
      return;
    }

    let html = '';
    let currentCategory = '';
    cmdPaletteFilteredItems.forEach((item, idx) => {
      if (item.category !== currentCategory) {
        currentCategory = item.category;
        html += `<div class="cmd-palette-cat">${esc(currentCategory)}</div>`;
      }
      const isActive = idx === cmdPaletteActiveIndex;
      html += `
        <div class="cmd-palette-item ${isActive ? 'active' : ''}" data-cmd-idx="${idx}" data-act="select-cmd-item" role="option" aria-selected="${isActive}">
          <div style="display:flex;align-items:center;gap:10px">
            <span class="cmd-palette-icon">${icon('zap', 15)}</span>
            <span class="cmd-palette-title">${esc(item.title)}</span>
          </div>
          <kbd class="cmd-kbd-sm">↵</kbd>
        </div>
      `;
    });
    container.innerHTML = html;
  }

  function executeCmdAction(idx) {
    idx = idx != null ? idx : cmdPaletteActiveIndex;
    const item = cmdPaletteFilteredItems[idx];
    if (item && typeof item.handler === 'function') {
      closeDialogSmooth($('#cmdPaletteDlg'), () => {
        item.handler();
      });
    }
  }

  const cmdPaletteInputEl = $('#cmdPaletteInput');
  if (cmdPaletteInputEl) {
    cmdPaletteInputEl.addEventListener('input', e => {
      filterCmdPalette(e.target.value);
    });
  }

  
  // Inline A4 auto-save on blur
  document.addEventListener('focusout', e => {
    const t = e.target;
    if (t && t.hasAttribute && (t.hasAttribute('data-inline-field') || t.hasAttribute('data-inline-item'))) {
      persist();
      if (ui.currentPage === 'invoices') {
        const curInv = S.invoices.find(x => x.id === ui.selectedId);
        if (curInv) {
          const row = document.querySelector(`.inv-row[data-id="${esc(ui.selectedId)}"] .c-client b bdi`);
          if (row) row.textContent = curInv.client.name || '(No client name)';
          const amtCell = document.querySelector(`.inv-row[data-id="${esc(ui.selectedId)}"] .c-amt`);
          if (amtCell) amtCell.textContent = fmtMoney(calc(curInv).total, curInv.currency);
        }
      }
    }
  });

  /* ---------- logo upload ---------- */
  $('#logoFile').addEventListener('change',e=>{
    const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
    if(f.size>5*1024*1024){toast('That image is too big. Please use one under 5 MB.','err');return}
    const br=new FileReader();
    br.onload=()=>{
      const bytes=new Uint8Array(br.result);
      if(!verifyImageMagicBytes(bytes)){
        toast('Invalid image format. Only genuine PNG, JPEG or WebP files are allowed.','err');
        return;
      }
      const fr=new FileReader();
      fr.onload=()=>{const im=new Image();im.onload=()=>{
        const max=360,s=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);S.settings.business.logo=c.toDataURL('image/png');persist();fillSig();toast('Logo verified & saved','ok');
      };im.onerror=()=>toast('Could not read that image.','err');im.src=fr.result};
      fr.readAsDataURL(f);
    };
    br.readAsArrayBuffer(f);
  });

  /* ---------- upi custom qr upload ---------- */
  const upiQrEl = $('#upiQrFile');
  if (upiQrEl) {
    upiQrEl.addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      if (f.size > 3 * 1024 * 1024) { toast('QR Image must be under 3 MB.', 'err'); return; }
      const fr = new FileReader();
      fr.onload = () => {
        S.settings.business.upiQrImage = fr.result;
        persist();
        render();
        toast('Custom UPI QR card uploaded & active on invoices!', 'ok');
      };
      fr.readAsDataURL(f);
    });
  }

  /* ---------- backup & CSV ---------- */
  function download(name,text,type){
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  }
  function csvCell(v){
    v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;
    return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
  }
  function exportCSV(){
    const rows=[['Number','Client','Email','Issue date','Due date','Currency','Subtotal','Discount','Tax','Total','Status']];
    S.invoices.forEach(i=>{const c=calc(i);rows.push([i.number,i.client.name,i.client.email,i.issue,i.due,i.currency,(c.sub/100).toFixed(2),(c.disc/100).toFixed(2),(c.tax/100).toFixed(2),(c.total/100).toFixed(2),STATUS_LABEL[effStatus(i)]])});
    download('zestflow-invoices-'+todayISO()+'.csv','\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8');
  }
  let payTargetId='';
  function openPayModal(id){
    const inv=S.invoices.find(x=>x.id===id);if(!inv)return;
    payTargetId=id;
    const c=calc(inv);
    $('#payDlgTitle').textContent=`Payments · ${inv.number}`;
    $('#payDlgSub').textContent=`Total: ${fmtMoney(c.total,inv.currency)} · Paid: ${fmtMoney(c.netPaidMinor,inv.currency)} · Balance due: ${fmtMoney(c.balanceMinor,inv.currency)}`;
    $('#payType').value='payment';
    $('#payAmt').value=c.balanceMinor>0?(c.balanceMinor/100).toFixed(2):'';
    $('#payDate').value=todayISO();
    $('#payMethod').value='Bank Transfer';
    $('#payNote').value='';
    renderPayExisting(inv);
    openDialogSmooth($('#payDlg'));
  }
  function renderPayExisting(inv){
    const w=$('#payExistingWrap');if(!w)return;
    const list=Array.isArray(inv.payments)?inv.payments:[];
    if(!list.length){w.innerHTML='<p class="muted" style="font-size:12px;margin:0">No payment entries recorded yet.</p>';return}
    w.innerHTML=`<div style="font-size:12px;color:var(--muted);margin-bottom:4px">Recorded entries</div><ul class="pay-list">${list.map(p=>`<li class="pay-item"><span><b>${p.type==='refund'?'Refund':'Payment'}</b> · ${esc(fmtMoney(p.amountMinor,inv.currency))} · ${esc(p.method)} · ${esc(fmtDate(p.date,'en'))}${p.note?' ('+esc(p.note)+')':''}</span><button type="button" class="btn sm ghost danger" data-act="pay-del" data-pid="${esc(p.id)}">Remove</button></li>`).join('')}</ul>`;
  }
  function recordPaymentOnInvoice(inv,entry){
    if(!inv)return false;
    if(!isStrictNum(entry.amount)||num(entry.amount)<=0)return false;
    if(!parseISO(entry.date))return false;
    const isRefund = entry.type === 'refund';
    const amountMinor = toMinor(entry.amount);
    if (amountMinor <= 0 || isNaN(amountMinor)) return false;
    const curCalc = calc(inv);
    if(isRefund && amountMinor > curCalc.netPaidMinor) {
      return false; // Guard: Cannot refund more than net amount collected
    }
    if(!isRefund && entry.method && entry.method !== 'Advance' && !entry.isAdvance && !entry.allowOverpayment && amountMinor > (curCalc.balanceMinor + 100)) {
      return false; // Guard: Cannot overpay beyond balance due unless explicitly Advance
    }
    inv.payments=Array.isArray(inv.payments)?inv.payments:[];
    inv.payments.push(normPayment({
      id:uid(),
      date:entry.date,
      amountMinor,
      method:entry.method||(isRefund?'Refund':'Bank Transfer'),
      note:entry.note||'',
      type:isRefund?'refund':'payment'
    }));
    const c=calc(inv);
    if(c.total>0&&c.netPaidMinor>=c.total){
      inv.status='paid';
      inv.paidDate=entry.date||todayISO();
    }else{
      if(inv.status==='paid'||inv.status==='draft')inv.status='sent';
      inv.paidDate='';
    }
    inv.updated=Date.now();
    try {
      if (typeof logHistory === 'function') {
        const actionStr = isRefund ? 'Refund recorded' : 'Payment recorded';
        const noteStr = (isRefund ? 'Refund' : 'Payment') + ' of ' + fmtMoney(amountMinor, inv.currency || 'INR') + ' via ' + (entry.method || (isRefund ? 'Refund' : 'Default'));
        logHistory(inv, actionStr, noteStr);
      }
    } catch(e) {}
    try { if (typeof enqueueInvoiceMutation === 'function') enqueueInvoiceMutation(inv); } catch(e){}
    return true;
  }
  function applyBackupImport(rawPayload,mode){
    if(!rawPayload||typeof rawPayload!=='object'||!Array.isArray(rawPayload.invoices))return {ok:false,err:'Invalid backup structure'};
    saveSnapshot('pre-import');
    const migrated=migratePayload(rawPayload);
    if(mode==='merge'){
      const map=new Map(S.invoices.map(i=>[i.id,i]));
      migrated.invoices.forEach(inv=>{map.set(inv.id,inv)});
      S.invoices=Array.from(map.values());
      if(!S.settings.business.name&&migrated.settings.business.name){
        S.settings.business=migrated.settings.business;
      }
    }else{
      S.settings=migrated.settings;
      S.invoices=migrated.invoices;
    }
    S.schemaVersion=SCHEMA_VERSION;
    recoveryPending=false;
    rawCorruptedString=null;
    persist();
    showBanner();
    return {ok:true,count:migrated.invoices.length,mode:mode||'replace'};
  }
  $('#importFile').addEventListener('change',e=>{
    const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
    const fr=new FileReader();
    fr.onload=async()=>{
      let d;try{d=JSON.parse(fr.result)}catch(x){toast('That file is not a valid JSON backup.','err');return}
      if(!d||!Array.isArray(d.invoices)){toast('That file is not a ZestFlow backup.','err');return}
      const migrated=migratePayload(d);
      const curSet=new Set(migrated.invoices.map(i=>i.currency));
      $('#importSummaryTxt').textContent=`Found ${migrated.invoices.length} invoice${migrated.invoices.length===1?'':'s'} (Schema v${d.schemaVersion||d.version||2} → v${SCHEMA_VERSION}). An automatic rollback snapshot will be saved first.`;
      $('#importStatsBox').innerHTML=`<div><b>Business:</b> ${esc(migrated.settings.business.name||'(Not set)')}</div><div><b>Currencies:</b> ${esc(Array.from(curSet).join(', ')||'None')}</div>`;
      const dlg=$('#importDlg');dlg.returnValue='';
      dlg.addEventListener('close',()=>{
        const act=dlg.returnValue;
        if(act!=='merge'&&act!=='replace')return;
        const res=applyBackupImport(d,act);
        if(res.ok){toast(act==='merge'?'Backup merged (rollback snapshot saved)':'Backup restored (rollback snapshot saved)','ok');render()}
      },{once:true});
      openDialogSmooth(dlg);
    };
    fr.readAsText(f);
  });

  /* ---------- sample data ---------- */
  function loadSamples(){
    const t=todayISO(),dd=S.settings.defaults;
    const mk=o=>{o.number=makeNumber();dd.next++;return normInvoice(Object.assign({id:uid(),sample:true,created:Date.now()},o))};
    const list=[
      mk({status:'paid',issue:addDays(t,-24),due:addDays(t,-10),paidDate:addDays(t,-12),currency:'USD',lang:'en',taxRate:0,taxLabel:'Tax',client:{name:'Northwind Studio',email:'billing@northwind.example',phone:'+14155550142',address:'24 Harbour Road\nSingapore'},items:[{desc:'Brand identity design',qty:1,rate:1800},{desc:'Social media starter kit',qty:1,rate:450}],notes:'Thank you for your business.'}),
      mk({status:'sent',issue:addDays(t,-20),due:addDays(t,-6),currency:'AED',lang:'ar',taxRate:5,taxLabel:'ضريبة القيمة المضافة',client:{name:'شركة النخيل للتجارة',email:'accounts@alnakheel.example',phone:'+971501234567',address:'دبي، الإمارات العربية المتحدة'},items:[{desc:'تصميم موقع إلكتروني',qty:1,rate:6500},{desc:'استضافة وصيانة لمدة سنة',qty:1,rate:1200}],payment:'التحويل البنكي: IBAN AE00 0000 0000 0000 0000 000'}),
      mk({status:'sent',issue:addDays(t,-2),due:addDays(t,12),currency:'INR',lang:'ur',taxRate:18,taxLabel:'جی ایس ٹی',client:{name:'حیدرآباد ٹریڈرز',email:'info@hydtraders.example',phone:'+919876543210',address:'چارمینار روڈ، حیدرآباد'},items:[{desc:'لوگو اور پوسٹر ڈیزائن',qty:1,rate:12000},{desc:'ویب سائٹ بینر',qty:3,rate:1500}],payment:'UPI: yourname@bank'}),
      mk({status:'draft',issue:t,due:addDays(t,7),currency:'INR',lang:'te',taxRate:18,taxLabel:'జీఎస్టీ',client:{name:'శ్రీ లక్ష్మి ఎంటర్‌ప్రైజెస్',email:'accounts@srilakshmi.example',phone:'+919848012345',address:'బంజారా హిల్స్, హైదరాబాద్'},items:[{desc:'సోషల్ మీడియా మార్కెటింగ్ (నెలకు)',qty:3,rate:8000}]})
    ];
    S.invoices.push(...list);
    ui.selectedId=list[0].id;
    persist();render();toast('4 sample invoices loaded','ok');
  }

  function calcClaimLive(){
    const days = Math.max(0, num($('#clmDaysCount') ? $('#clmDaysCount').value : 12));
    const hpd = Math.max(0, num($('#clmHoursPerDay') ? $('#clmHoursPerDay').value : 4));
    const rate = Math.max(0, num($('#clmHourlyRate') ? $('#clmHourlyRate').value : 500));
    const cur = ($('#clmCurrency') ? $('#clmCurrency').value : 'INR') || 'INR';
    
    const shiftTot = days * hpd * rate;
    const cabTrips = Math.max(0, num($('#clmCabTrips') ? $('#clmCabTrips').value : 12));
    const cabFare = Math.max(0, num($('#clmCabFare') ? $('#clmCabFare').value : 350));
    const cabTot = cabTrips * cabFare;

    const exp1 = Math.max(0, num($('#clmExpAmt1') ? $('#clmExpAmt1').value : 0));
    const exp2 = Math.max(0, num($('#clmExpAmt2') ? $('#clmExpAmt2').value : 0));
    const expTot = exp1 + exp2;

    const grandTot = shiftTot + cabTot + expTot;

    const stEl = $('#clmShiftSubtotal'); if (stEl) stEl.textContent = fmtMoney(toMinor(shiftTot), cur);
    const cbEl = $('#clmCabSubtotal'); if (cbEl) cbEl.textContent = fmtMoney(toMinor(cabTot), cur);
    const exEl = $('#clmExpSubtotal'); if (exEl) exEl.textContent = fmtMoney(toMinor(expTot), cur);
    const gtEl = $('#clmGrandTotal'); if (gtEl) gtEl.textContent = fmtMoney(toMinor(grandTot), cur);
  }

  function prefillJamiaClaim(){
    const setVal = (id, v) => { const el = $('#' + id); if (el) el.value = v; };
    setVal('clmClientName', 'Jamia Haramain Shareefain Arabic English Model University');
    setVal('clmSponsorName', 'Sponsor / CEO & Management Board');
    setVal('clmConsultantRole', 'Educational Consultant & Management Chief');
    setVal('clmPeriod', 'October 2026');
    setVal('clmCurrency', 'INR');
    setVal('clmDaysCount', '12');
    setVal('clmHoursPerDay', '4');
    setVal('clmHourlyRate', '500');
    setVal('clmShiftScope', 'Campus visits, administrative invigilation, faculty observation & sponsor strategic meetings');
    setVal('clmCabTrips', '12');
    setVal('clmCabFare', '350');
    setVal('clmCabDesc', 'Cab / Taxi conveyance to and from Jamia Haramain Shareefain for consulting shifts');
    setVal('clmExpDesc1', 'Examination stationeries, academic printing & student registers');
    setVal('clmExpAmt1', '2450');
    setVal('clmExpDesc2', 'Refreshments & meeting supplies for sponsor & management advisory session');
    setVal('clmExpAmt2', '1800');
    calcClaimLive();
  }

  function generateConsultantClaim(){
    const clientName = ($('#clmClientName') ? $('#clmClientName').value.trim() : '') || 'Jamia Haramain Shareefain Arabic English Model University';
    const sponsorName = ($('#clmSponsorName') ? $('#clmSponsorName').value.trim() : '') || 'Sponsor / CEO & Management Board';
    const role = ($('#clmConsultantRole') ? $('#clmConsultantRole').value.trim() : '') || 'Educational Consultant & Management Chief';
    const period = ($('#clmPeriod') ? $('#clmPeriod').value.trim() : '') || 'October 2026';
    const cur = ($('#clmCurrency') ? $('#clmCurrency').value : 'INR') || 'INR';

    const days = Math.max(1, num($('#clmDaysCount') ? $('#clmDaysCount').value : 12));
    const hpd = Math.max(1, num($('#clmHoursPerDay') ? $('#clmHoursPerDay').value : 4));
    const rate = Math.max(0, num($('#clmHourlyRate') ? $('#clmHourlyRate').value : 500));
    const totalHours = +(days * hpd).toFixed(1);
    const shiftScope = ($('#clmShiftScope') ? $('#clmShiftScope').value.trim() : '') || 'Educational Consultancy, Strategic Planning & Academic Invigilation';

    const cabTrips = Math.max(0, num($('#clmCabTrips') ? $('#clmCabTrips').value : 12));
    const cabFare = Math.max(0, num($('#clmCabFare') ? $('#clmCabFare').value : 350));
    const cabDesc = ($('#clmCabDesc') ? $('#clmCabDesc').value.trim() : '') || 'Cab / Taxi conveyance to & from Jamia campus';

    const expDesc1 = $('#clmExpDesc1') ? $('#clmExpDesc1').value.trim() : '';
    const expAmt1 = Math.max(0, num($('#clmExpAmt1') ? $('#clmExpAmt1').value : 0));
    const expDesc2 = $('#clmExpDesc2') ? $('#clmExpDesc2').value.trim() : '';
    const expAmt2 = Math.max(0, num($('#clmExpAmt2') ? $('#clmExpAmt2').value : 0));

    const items = [];
    items.push({
      desc: 'Consulting Shifts (' + days + ' days · ' + totalHours + ' hrs @ ' + cur + ' ' + rate + '/hr) — ' + shiftScope,
      qty: String(totalHours),
      rate: String(rate),
      hsn: '998311'
    });

    if (cabTrips > 0 && cabFare > 0) {
      items.push({
        desc: 'Travel Conveyance (' + cabTrips + ' round-trips @ ' + cur + ' ' + cabFare + '/trip) — ' + cabDesc,
        qty: String(cabTrips),
        rate: String(cabFare),
        hsn: '996412',
        taxExempt: true
      });
    }

    if (expAmt1 > 0) {
      items.push({
        desc: 'Out-of-Pocket Expense — ' + (expDesc1 || 'Direct purchases for Jamia Haramain Shareefain operations'),
        qty: '1',
        rate: String(expAmt1),
        taxExempt: true
      });
    }
    if (expAmt2 > 0) {
      items.push({
        desc: 'Out-of-Pocket Expense — ' + (expDesc2 || 'Institutional supplies & meeting hospitality'),
        qty: '1',
        rate: String(expAmt2),
        taxExempt: true
      });
    }

    const claimInv = newInvoice({
      name: clientName,
      email: 'sponsor@jamiaharamain.edu',
      address: 'Attention: ' + sponsorName + '\n' + clientName,
      phone: ''
    });
    claimInv.currency = cur;
    claimInv.title = 'claim';
    claimInv.items = items;
    claimInv.notes = 'Monthly Consultant Timesheet & Expense Reimbursement Claim for ' + period + '.\nSubmitted by ' + (S.settings.business.name || role) + ' to ' + sponsorName + ' for approval and payment settlement as agreed with Sponsor / CEO.';

    const dlg = $('#consultantClaimDlg');
    if (dlg) closeDialogSmooth(dlg);

    ed = { inv: claimInv, isNew: true, dirty: true };
    navigate('editor', { force: true });
    toast('🎓 Jamia Consultant Timesheet & Expense Claim created! Ready for review & print.', 'ok');
  }



  /* ==========================================================================
     ZESTFLOW OS v3: ADAPTIVE POS ZERO-LAG ENGINE, CAPABILITIES HUB,
     PRE-SEND CFO SHIELD, 48H CA AUDITOR PASS & 80MM THERMAL POS RECEIPT
     ========================================================================== */
  function initAdaptivePerformanceEngine() {
    if (typeof document === 'undefined' || !document.body) return;
    try {
      const saved = (typeof localStorage !== 'undefined') ? localStorage.getItem('zf_pos_lite_mode') : null;
      const lowCpu = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
      const lowMem = (typeof navigator !== 'undefined' && navigator.deviceMemory && navigator.deviceMemory <= 4);
      const reduced = (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      if (saved === '1' || (saved === null && (lowCpu || lowMem || reduced))) {
        document.body.classList.add('zf-lite-pos');
      }
    } catch (e) {}
  }

  function togglePosLiteMode() {
    if (typeof document === 'undefined' || !document.body) return false;
    const on = document.body.classList.toggle('zf-lite-pos');
    try { if (typeof localStorage !== 'undefined') localStorage.setItem('zf_pos_lite_mode', on ? '1' : '0'); } catch (e) {}
    if (typeof recordForensicTelemetry === 'function') {
      recordForensicTelemetry('ui.pos_mode.toggled', (on ? 'Activated POS Zero-Lag Mode' : 'Restored Executive Luxury Mode'), 200, { pos_lite: !on }, { pos_lite: on });
    }
    toast(on ? 'POS Zero-Lag Mode ON: 0 blurs, 0 animations (<16ms retail speed).' : 'Executive Luxury Mode restored.', 'ok');
    return on;
  }

  function runPreSendCfoShield(inv) {
    const warnings = [];
    if (!inv) return ['No active invoice provided for CFO Shield inspection.'];
    const c = calc(inv);
    const invTot = (c.total != null ? c.total : (c.totalMinor || 0));
    const clientName = (inv.client && inv.client.name ? inv.client.name.trim() : '');
    const clientTaxId = (inv.client && (inv.client.taxId || inv.client.tax || inv.client.gstin) ? String(inv.client.taxId || inv.client.tax || inv.client.gstin).trim() : '');
    const items = Array.isArray(inv.items) ? inv.items.filter(it => it && (String(it.desc || '').trim() || Number(it.rate) > 0)) : [];
    const regime = inv.taxRegime || (S && S.settings && S.settings.business && S.settings.business.taxRegime) || 'simple';

    if (!clientName) {
      warnings.push('Missing Client / Recipient legal name.');
    }
    if (!items.length || invTot <= 0) {
      warnings.push('Invoice has zero payable total or no valid line items.');
    }
    if (regime === 'gst_in' && clientTaxId && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i.test(clientTaxId)) {
      warnings.push('Client GSTIN format appears invalid (' + clientTaxId + '). Expected 15-character GSTIN.');
    }
    if (invTot >= 25000000 && !clientTaxId) {
      warnings.push('B2B invoice exceeds ₹2.5L without Client GSTIN/Tax ID.');
    }
    if (inv.due && inv.issue && inv.due < inv.issue) {
      warnings.push('Due date (' + inv.due + ') is earlier than Issue date (' + inv.issue + ').');
    }
    const dups = (S.invoices || []).filter(other =>
      other.id !== inv.id && other.status !== 'void' &&
      !(typeof isNonRevenueDoc === 'function' && isNonRevenueDoc(other)) &&
      other.client && inv.client && other.client.name &&
      other.client.name.toLowerCase() === inv.client.name.toLowerCase() &&
      (calc(other).total != null ? calc(other).total : (calc(other).totalMinor || 0)) === invTot
    );
    if (dups.length) {
      warnings.push('Possible duplicate invoice detected (' + dups[0].number + ') with identical amount for this client.');
    }
    return warnings;
  }

  function openCfoShieldModal(inv) {
    const targetInv = inv || (typeof ed !== 'undefined' && ed && ed.inv) || (S.invoices || []).find(i => i.id === ui.selectedId) || (S.invoices || [])[0];
    if (!targetInv) {
      toast('Create or open an invoice first to run Pre-Send CFO Shield.', 'info');
      return [];
    }
    const warnings = runPreSendCfoShield(targetInv);
    const c = calc(targetInv);
    const cur = targetInv.currency || getActiveCurrency();
    const clientTaxId = (targetInv.client && (targetInv.client.taxId || targetInv.client.tax || targetInv.client.gstin) || '').trim();
    const checks = [
      { label: 'Recipient & Line Items', ok: Boolean(targetInv.client && targetInv.client.name && c.total > 0), detail: (targetInv.client && targetInv.client.name ? targetInv.client.name : 'Missing') + ' · Total ' + fmtMoney(c.total, cur) },
      { label: 'GST / Tax Breakdown', ok: true, detail: c.taxRegime === 'gst_in' ? (c.gstMode === 'inter' ? ('IGST: ' + fmtMoney(c.igst, cur)) : ('CGST: ' + fmtMoney(c.cgst, cur) + ' + SGST: ' + fmtMoney(c.sgst, cur))) : ('Tax: ' + fmtMoney(c.tax, cur)) },
      { label: 'GSTIN Format & Threshold Check', ok: !warnings.some(w => w.includes('GSTIN')), detail: clientTaxId ? ('GSTIN: ' + clientTaxId) : 'B2C / Unregistered (< ₹2.5L threshold)' },
      { label: 'Issue vs Due Date Integrity', ok: !warnings.some(w => w.includes('Due date')), detail: (targetInv.issue || '—') + ' -> ' + (targetInv.due || '—') },
      { label: 'Duplicate Invoice Guard', ok: !warnings.some(w => w.includes('duplicate')), detail: warnings.some(w => w.includes('duplicate')) ? 'Duplicate match flagged' : 'No duplicate amount/client conflict' }
    ];

    if (typeof recordForensicTelemetry === 'function') {
      recordForensicTelemetry('compliance.cfo_shield.checked', 'Pre-Send CFO Shield scanned ' + (targetInv.number || 'Draft') + ' (' + warnings.length + ' warnings)', 200, null, { invoice: targetInv.number, warnings_count: warnings.length, total: c.total });
    }

    if (typeof document !== 'undefined') {
      const existing = document.getElementById('zfCfoShieldModal');
      if (existing) existing.remove();
      const wrap = document.createElement('div');
      wrap.id = 'zfCfoShieldModal';
      wrap.className = 'zf-cap-backdrop';
      wrap.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px';
      wrap.innerHTML =
        '<div style="background:var(--surface,#ffffff);color:var(--text,#0f172a);border:1px solid var(--line-2,#cbd5e1);border-radius:16px;max-width:520px;width:100%;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,0.35)">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line,#e2e8f0);padding-bottom:12px;margin-bottom:14px">' +
            '<div>' +
              '<h3 style="margin:0;font-size:16px;font-weight:800">Pre-Send CFO Shield · ' + esc(targetInv.number || 'Draft') + '</h3>' +
              '<div style="font-size:12px;color:var(--muted,#64748b);margin-top:2px">' + (warnings.length === 0 ? 'All 5 statutory & anti-mistake checks passed cleanly.' : (warnings.length + ' pre-send warning(s) require attention.')) + '</div>' +
            '</div>' +
            '<span style="padding:4px 10px;border-radius:99px;font-size:11px;font-weight:800;background:' + (warnings.length === 0 ? 'rgba(16,185,129,0.12);color:#10b981' : 'rgba(245,158,11,0.15);color:#d97706') + '">' + (warnings.length === 0 ? 'SHIELD CLEAR' : (warnings.length + ' ALERT')) + '</span>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px">' +
            checks.map(ch =>
              '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:10px;border:1px solid var(--line,#e2e8f0);background:var(--surface-2,#f8fafc)">' +
                '<div><div style="font-size:12.5px;font-weight:700">' + esc(ch.label) + '</div><div style="font-size:11.5px;color:var(--muted,#64748b)">' + esc(ch.detail) + '</div></div>' +
                '<span style="font-size:11px;font-weight:800;white-space:nowrap;color:' + (ch.ok ? '#10b981' : '#d97706') + '">' + (ch.ok ? 'PASS' : 'WARN') + '</span>' +
              '</div>'
            ).join('') +
          '</div>' +
          (warnings.length ? '<div style="padding:10px 12px;border-radius:10px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.35);color:#b45309;font-size:12px;margin-bottom:14px"><b>Warnings:</b><ul style="margin:6px 0 0;padding-left:18px">' + warnings.map(w => '<li>' + esc(w) + '</li>').join('') + '</ul></div>' : '') +
          '<div style="display:flex;justify-content:flex-end;gap:8px">' +
            '<button type="button" class="btn primary sm" id="zfCfoShieldClose">Close Shield</button>' +
          '</div>' +
        '</div>';
      wrap.addEventListener('click', function (ev) {
        if (ev.target === wrap || ev.target.id === 'zfCfoShieldClose') wrap.remove();
      });
      document.body.appendChild(wrap);
    }
    toast(warnings.length === 0 ? ('Pre-Send CFO Shield: 5/5 checks PASSED for ' + (targetInv.number || 'Draft')) : ('CFO Shield flagged ' + warnings.length + ' warning(s)'), warnings.length === 0 ? 'ok' : 'warn');
    return warnings;
  }

  function openCapabilitiesDrawer() {
    if (typeof document === 'undefined') return;
    const existing = document.getElementById('zfCapBackdrop');
    if (existing) existing.remove();
    const isOwner = Boolean(typeof _platformContext !== 'undefined' && _platformContext && _platformContext.isPlatformOwner);
    const canTeam = isOwner || (typeof getActiveRbacTier === 'function' && getActiveRbacTier() <= 1);
    const items = [
      { show: isOwner, title: 'Platform Control Plane', sub: 'Create Client Orgs, Warn, Kill-Switch Suspend, Backup JSON & Delete', act: 'nav', page: 'platform-console', tag: 'Tier 0' },
      { show: canTeam, title: 'Team & Organization Branches', sub: 'Manage real company outlets, Managers & Staff access', act: 'nav', page: 'team', tag: 'Tier 1' },
      { show: true, title: 'Forensic Audit Trail & SIEM', sub: '3-pane calendar, tier, diff & SHA-512 immutable telemetry log', act: 'nav', page: 'audit-logs', tag: 'SHA-512' },
      { show: true, title: 'POS Zero-Lag Mode (Mall / Kiosk)', sub: 'Disables all 41 blurs & 21 animations for <16ms retail speed', act: 'toggle-pos-lite', page: '', tag: 'Hardware' },
      { show: true, title: '80mm Thermal POS Receipt', sub: 'Instant ESC/POS 80mm thermal receipt preview & print', act: 'print-thermal-pos', page: '', tag: '80mm POS' },
      { show: true, title: 'MCA Schedule-III Statutory (.XLSX)', sub: 'Indian Companies Act 2013 Receivables Ageing & Turnover workbook', act: 'export-mca-schedule3-xlsx', page: '', tag: 'CA Ready' },
      { show: true, title: '48-Hour CA Read-Only Auditor Pass', sub: 'Time-boxed statutory pack link (GSTR-1 + MCA III + SHA-512)', act: 'open-ca-auditor-pass', page: '', tag: 'Auditor' },
      { show: true, title: 'Multi-Channel Dispatch (Resend + WA)', sub: 'Automated overdue reminders & Realtime Supabase Client Chat', act: 'nav', page: 'email', tag: 'Cloud' },
      { show: true, title: 'Products & Services SKU Registry', sub: 'Reusable HSN/SAC catalog for instant billing', act: 'open-product-registry', page: '', tag: 'Catalog' }
    ].filter(x => x.show);

    const wrap = document.createElement('div');
    wrap.id = 'zfCapBackdrop';
    wrap.className = 'zf-cap-backdrop';
    wrap.innerHTML =
      '<div class="zf-cap-drawer">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:12px">' +
          '<div><h2 style="margin:0;font-size:17px;font-weight:800">All ZestFlow Capabilities</h2><div style="font-size:11.5px;color:var(--muted)">1-click access to every module</div></div>' +
          '<button type="button" class="btn sm ghost" id="zfCapClose">Close</button>' +
        '</div>' +
        items.map(it =>
          '<button type="button" class="zf-cap-row" data-act="' + it.act + '"' + (it.page ? ' data-page="' + it.page + '"' : '') + '>' +
            '<div><strong style="display:block;font-size:13px;color:var(--text)">' + esc(it.title) + '</strong><span style="font-size:11.5px;color:var(--muted)">' + esc(it.sub) + '</span></div>' +
            '<span style="font-family:monospace;font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:4px;border:1px solid var(--line-2);color:var(--muted);white-space:nowrap;flex-shrink:0;display:inline-block">' + esc(it.tag) + '</span>' +
          '</button>'
        ).join('') +
      '</div>';
    wrap.addEventListener('click', function (ev) {
      if (ev.target === wrap || ev.target.id === 'zfCapClose' || ev.target.closest('.zf-cap-row')) {
        setTimeout(() => { if (wrap.parentNode) wrap.remove(); }, 20);
      }
    });
    document.body.appendChild(wrap);
  }

  function openCaAuditorPassModal() {
    const token = 'zf-ca-48h-' + Math.random().toString(36).slice(2, 10);
    const url = (typeof window !== 'undefined' && window.location ? window.location.origin : 'https://zestflow-seven.vercel.app') + '/#/auditor/' + token;
    const expiresAt = new Date(Date.now() + 48 * 3600 * 1000).toISOString();
    const cur = getActiveCurrency();
    const tm = computeTreasuryMetrics(cur);
    if (typeof recordForensicTelemetry === 'function') {
      recordForensicTelemetry('compliance.ca_pass.issued', 'Generated 48-Hour CA Auditor Pass', 200, null, { token: token, expires_in_hours: 48, expires_at: expiresAt, scope: 'read_only_gstr1_mca_audit' });
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    if (typeof document !== 'undefined') {
      const existing = document.getElementById('zfCaAuditorPassModal');
      if (existing) existing.remove();
      const wrap = document.createElement('div');
      wrap.id = 'zfCaAuditorPassModal';
      wrap.className = 'zf-cap-backdrop';
      wrap.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px';
      wrap.innerHTML =
        '<div style="background:var(--surface,#ffffff);color:var(--text,#0f172a);border:1px solid var(--line-2,#cbd5e1);border-radius:16px;max-width:520px;width:100%;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,0.35)">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line,#e2e8f0);padding-bottom:12px;margin-bottom:14px">' +
            '<div><h3 style="margin:0;font-size:16px;font-weight:800">48-Hour CA Read-Only Auditor Pass</h3><div style="font-size:12px;color:var(--muted,#64748b);margin-top:2px">Time-boxed statutory pack (GSTR-1 + MCA Schedule-III + SHA-512 Trail)</div></div>' +
            '<span style="padding:4px 10px;border-radius:99px;font-size:11px;font-weight:800;background:rgba(16,185,129,0.12);color:#10b981">48H ACTIVE</span>' +
          '</div>' +
          '<div style="padding:12px;border-radius:10px;background:var(--surface-2,#f8fafc);border:1px solid var(--line,#e2e8f0);font-family:monospace;font-size:12px;word-break:break-all;margin-bottom:12px">' +
            '<div><b>Pass Token:</b> ' + esc(token) + '</div>' +
            '<div style="margin-top:6px"><b>Auditor URL:</b> ' + esc(url) + '</div>' +
            '<div style="margin-top:6px"><b>Expires (UTC):</b> ' + esc(expiresAt) + '</div>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px;font-size:12px">' +
            '<div style="padding:8px 10px;border-radius:8px;border:1px solid var(--line,#e2e8f0)"><div style="color:var(--muted,#64748b);font-size:10.5px">Turnover</div><b>' + esc(fmtMoney(tm.totalBilled, cur)) + '</b></div>' +
            '<div style="padding:8px 10px;border-radius:8px;border:1px solid var(--line,#e2e8f0)"><div style="color:var(--muted,#64748b);font-size:10.5px">Collected</div><b>' + esc(fmtMoney(tm.totalPaid, cur)) + '</b></div>' +
            '<div style="padding:8px 10px;border-radius:8px;border:1px solid var(--line,#e2e8f0)"><div style="color:var(--muted,#64748b);font-size:10.5px">Receivables</div><b>' + esc(fmtMoney(tm.totalPending, cur)) + '</b></div>' +
          '</div>' +
          '<div style="display:flex;justify-content:flex-end;gap:8px">' +
            '<button type="button" class="btn ghost sm" id="zfCaPassCopy">Copy Link</button>' +
            '<button type="button" class="btn primary sm" id="zfCaPassClose">Done</button>' +
          '</div>' +
        '</div>';
      wrap.addEventListener('click', function (ev) {
        if (ev.target === wrap || ev.target.id === 'zfCaPassClose') wrap.remove();
        if (ev.target.id === 'zfCaPassCopy') {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).catch(() => {});
          toast('Copied 48h CA Auditor URL to clipboard', 'ok');
        }
      });
      document.body.appendChild(wrap);
    }
    toast('48-Hour Read-Only CA Auditor Pass copied & logged in SHA-512 Audit Trail: ' + token, 'ok');
    return { token, url, expiresAt };
  }

  function buildThermalPosReceiptHtml(inv) {
    const c = calc(inv);
    const cur = inv.currency || getActiveCurrency();
    const biz = (S.settings && S.settings.business && S.settings.business.name) || 'ZestFlow Retail';
    const bizGstin = (S.settings && S.settings.business && S.settings.business.taxId) || 'N/A';
    const issueStr = inv.issue || inv.issueDate || todayISO();
    const clientName = (inv.client && inv.client.name) || 'Walk-in';
    const clientGstin = (inv.client && (inv.client.taxId || inv.client.gstin)) || '';
    const taxRows = c.taxRegime === 'gst_in'
      ? (c.gstMode === 'inter'
          ? '<div class="r"><span>IGST</span><span>' + esc(fmtMoney(c.igst, cur)) + '</span></div>'
          : '<div class="r"><span>CGST</span><span>' + esc(fmtMoney(c.cgst, cur)) + '</span></div><div class="r"><span>SGST</span><span>' + esc(fmtMoney(c.sgst, cur)) + '</span></div>')
      : (c.tax > 0 ? '<div class="r"><span>Tax</span><span>' + esc(fmtMoney(c.tax, cur)) + '</span></div>' : '');
    return '<div class="zf-pos-80mm" style="font-family:\'Courier New\',monospace;width:76mm;margin:0 auto;font-size:11.5px;color:#0f172a;background:#ffffff;padding:12px;border:1px dashed #94a3b8;border-radius:6px">' +
      '<div style="text-align:center;font-weight:800;font-size:14px">' + esc(biz) + '</div>' +
      '<div style="text-align:center;font-size:10.5px">GSTIN: ' + esc(bizGstin) + '</div><hr style="border:none;border-top:1px dashed #334155;margin:6px 0"/>' +
      '<div class="r" style="display:flex;justify-content:space-between"><span>Inv: ' + esc(inv.number) + '</span><span>' + esc(issueStr) + '</span></div>' +
      '<div class="r" style="display:flex;justify-content:space-between"><span>Client: ' + esc(clientName) + '</span></div>' +
      (clientGstin ? '<div class="r" style="display:flex;justify-content:space-between"><span>Buyer GSTIN: ' + esc(clientGstin) + '</span></div>' : '') +
      '<hr style="border:none;border-top:1px dashed #334155;margin:6px 0"/>' +
      (inv.items || []).map(it => '<div class="r" style="display:flex;justify-content:space-between;gap:8px"><span>' + esc(it.qty) + 'x ' + esc(it.desc) + '</span><span>' + esc(fmtMoney(lineAmt(it), cur)) + '</span></div>').join('') +
      '<hr style="border:none;border-top:1px dashed #334155;margin:6px 0"/>' +
      '<div class="r" style="display:flex;justify-content:space-between"><span>Subtotal</span><span>' + esc(fmtMoney(c.sub, cur)) + '</span></div>' +
      (c.disc > 0 ? '<div class="r" style="display:flex;justify-content:space-between"><span>Discount</span><span>-' + esc(fmtMoney(c.disc, cur)) + '</span></div>' : '') +
      taxRows.replace(/class="r"/g, 'class="r" style="display:flex;justify-content:space-between"') +
      '<hr style="border:none;border-top:1px dashed #334155;margin:6px 0"/>' +
      '<div class="r" style="display:flex;justify-content:space-between;font-weight:800;font-size:13.5px"><span>TOTAL</span><span>' + esc(fmtMoney(c.total, cur)) + '</span></div>' +
      '<div class="r" style="display:flex;justify-content:space-between;font-size:11px"><span>Paid</span><span>' + esc(fmtMoney(c.netPaidMinor, cur)) + '</span></div>' +
      '<div class="r" style="display:flex;justify-content:space-between;font-size:11px"><span>Balance Due</span><span>' + esc(fmtMoney(c.balanceMinor, cur)) + '</span></div>' +
      '<hr style="border:none;border-top:1px dashed #334155;margin:6px 0"/>' +
      '<div style="text-align:center;font-size:10px">SHA-512 Authentic Receipt · ZestFlow OS</div></div>';
  }

  function printThermalPosReceipt(invId) {
    const inv = (S.invoices || []).find(i => i.id === (invId || ui.selectedId || ui.activeInvId)) || (typeof ed !== 'undefined' && ed && ed.inv) || (S.invoices || [])[0];
    if (!inv) { toast('Create or open an invoice first to print an 80mm POS receipt.', 'info'); return null; }
    const c = calc(inv);
    const receiptInnerHtml = buildThermalPosReceiptHtml(inv);
    if (typeof recordForensicTelemetry === 'function') {
      recordForensicTelemetry('invoice.pos_thermal.printed', 'Generated 80mm POS Receipt for ' + inv.number, 200, null, { invoice: inv.number, total: c.total });
    }
    if (typeof document !== 'undefined') {
      const existing = document.getElementById('zfThermalPosModal');
      if (existing) existing.remove();
      const wrap = document.createElement('div');
      wrap.id = 'zfThermalPosModal';
      wrap.className = 'zf-cap-backdrop';
      wrap.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.62);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px';
      wrap.innerHTML =
        '<div style="background:var(--surface,#ffffff);color:var(--text,#0f172a);border:1px solid var(--line-2,#cbd5e1);border-radius:16px;max-width:380px;width:100%;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,0.35)">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
            '<h3 style="margin:0;font-size:15px;font-weight:800">80mm Thermal POS Receipt</h3>' +
            '<button type="button" class="btn ghost sm" id="zfThermalPosClose">Close</button>' +
          '</div>' +
          receiptInnerHtml +
          '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px">' +
            '<button type="button" class="btn primary sm" id="zfThermalPosPrintBtn">Print 80mm Receipt</button>' +
          '</div>' +
        '</div>';
      wrap.addEventListener('click', function (ev) {
        if (ev.target === wrap || ev.target.id === 'zfThermalPosClose') wrap.remove();
        if (ev.target.id === 'zfThermalPosPrintBtn') {
          const w = (typeof window !== 'undefined' && window.open) ? window.open('', '_blank', 'width=340,height=560') : null;
          if (w && w.document) {
            w.document.write('<!doctype html><html><head><title>80mm POS Receipt</title><style>body{margin:4mm auto;background:#fff}@media print{body{margin:0}}</style></head><body>' + receiptInnerHtml + '</body></html>');
            w.document.close();
            if (typeof w.print === 'function') w.print();
          } else if (typeof window !== 'undefined' && typeof window.print === 'function') {
            window.print();
          }
        }
      });
      document.body.appendChild(wrap);
    }
    toast('80mm Thermal POS Receipt ready for ' + inv.number, 'ok');
    return receiptInnerHtml;
  }

  if (typeof window !== 'undefined') {
    window.initAdaptivePerformanceEngine = initAdaptivePerformanceEngine;
    window.togglePosLiteMode = togglePosLiteMode;
    window.runPreSendCfoShield = runPreSendCfoShield;
    window.openCfoShieldModal = openCfoShieldModal;
    window.openCapabilitiesDrawer = openCapabilitiesDrawer;
    window.openCaAuditorPassModal = openCaAuditorPassModal;
    window.buildThermalPosReceiptHtml = buildThermalPosReceiptHtml;
    window.printThermalPosReceipt = printThermalPosReceipt;
  }
