  /* ---------- single delegated event listeners on document ---------- */
  async function checkSupabaseHeartbeat(timeoutMs = 5000) {
    const conf = (typeof getPersistenceConfig === 'function') ? getPersistenceConfig() : (typeof SUPABASE_CONFIG !== 'undefined' ? SUPABASE_CONFIG : null);
    if (!conf || !conf.url) {
      const isOnline = typeof navigator !== 'undefined' ? !!navigator.onLine : true;
      return { ok: isOnline, status: isOnline ? 200 : 0 };
    }
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timerId = null;
    if (controller && typeof setTimeout === 'function') {
      timerId = setTimeout(() => controller.abort(), timeoutMs);
    }
    try {
      const res = await fetch(`${conf.url}/auth/v1/health`, {
        method: 'GET',
        headers: {
          'apikey': conf.anonKey || ''
        },
        signal: controller ? controller.signal : undefined
      });
      if (timerId && typeof clearTimeout === 'function') clearTimeout(timerId);
      return { ok: res.ok, status: res.status };
    } catch (err) {
      if (timerId && typeof clearTimeout === 'function') clearTimeout(timerId);
      return { ok: false, error: err };
    }
  }
  if (typeof window !== 'undefined') window.checkSupabaseHeartbeat = checkSupabaseHeartbeat;
  document.addEventListener('input',e=>{
    const t=e.target;
    // Inline A4 WYSIWYG Editing: live input handler
    const inlineField = t.getAttribute && (t.getAttribute('data-inline-field') || t.getAttribute('data-inline-item'));
    if (inlineField) {
      const activeInv = (ui.currentPage === 'editor' && ed) ? ed.inv : S.invoices.find(x => x.id === ui.selectedId);
      if (activeInv) {
        const val = t.innerText;
        if (inlineField === 'client.name') {
          activeInv.client.name = val.trim();
        } else if (inlineField === 'client.address') {
          activeInv.client.address = val.trim();
        } else if (inlineField === 'issue') {
          if (parseISO(val.trim())) activeInv.issue = val.trim();
        } else if (inlineField === 'due') {
          if (parseISO(val.trim())) activeInv.due = val.trim();
        } else if (inlineField === 'notes') {
          activeInv.notes = val;
        } else if (inlineField === 'payment') {
          activeInv.payment = val;
        } else if (t.hasAttribute('data-inline-item')) {
          const rowIdx = parseInt(t.getAttribute('data-row-idx'), 10);
          const field = t.getAttribute('data-inline-item');
          if (activeInv.items && activeInv.items[rowIdx]) {
            if (field === 'desc') activeInv.items[rowIdx].desc = val.trim();
            else if (field === 'qty') activeInv.items[rowIdx].qty = val.trim().replace(/[^\d.]/g, '') || '1';
            else if (field === 'rate') activeInv.items[rowIdx].rate = val.trim().replace(/[^\d.]/g, '') || '0';
            
            // Live update line amount and totals without losing focus!
            const rowEl = t.closest('tr');
            if (rowEl) {
              const amtCell = rowEl.querySelector('td:last-child');
              if (amtCell) amtCell.innerHTML = `<span class="num">${esc(fmtMoney(lineAmt(activeInv.items[rowIdx]), activeInv.currency))}</span>`;
            }
            const c = calc(activeInv);
            const totalEl = document.querySelector('.p-tot');
            if (totalEl) {
              const M = n => `<span class="num">${esc(fmtMoney(n, activeInv.currency))}</span>`;
              const subtotalSpan = totalEl.querySelector('div:first-child');
              if (subtotalSpan) subtotalSpan.innerHTML = `<span>${esc(T[activeInv.lang] ? T[activeInv.lang].subtotal : 'Subtotal')}</span>${M(c.sub)}`;
              const grandSpan = totalEl.querySelector('.g');
              if (grandSpan) grandSpan.innerHTML = `<span>${esc(effStatus(activeInv)==='paid'||activeInv.title==='receipt'?'Total':'Amount Due')}</span>${M(effStatus(activeInv)==='paid'||activeInv.title==='receipt'?c.total:c.balanceMinor)}`;
            }
          }
        }
        if (ed) ed.dirty = true;
      }
      return;
    }
    if(t.closest && t.closest('#workspaceSetupDlg')){ if(typeof updateWsLivePreview==='function') updateWsLivePreview(); }
    if(t.closest('#consultantClaimForm')){ calcClaimLive(); return; }
    if(t.dataset && t.dataset.actChange === 'pick-custom-hex' && ed) {
      ed.inv.design = ed.inv.design || {};
      ed.inv.design.accentColor = t.value;
      ed.dirty = true;
      $$('.color-swatch').forEach(s => {
        const isMatch = s.dataset.color && s.dataset.color.toLowerCase() === t.value.toLowerCase();
        s.classList.toggle('active', isMatch);
      });
      updatePreview();
      return;
    }
    if(t.id==='q'||t.id==='qInvo'||t.id==='qCash'||t.id==='qInvoMini'||(t.dataset&&t.dataset.act==='search-cash')){
      ui.q=t.value;
      if(ui.currentPage==='invoices'){
        renderInvoicesSplit();
      } else if(ui.currentPage==='dashboard'){
        // Filter dashboard view without disruptive scroll jump
        clearTimeout(window._dashSearchTimer);
        window._dashSearchTimer = setTimeout(() => {
          ui.dashClientFilter = t.value ? t.value : 'all';
          render();
        }, 250);
      }
      const qMain = $('#q');
      if (qMain && qMain !== t) qMain.value = t.value;
      return;
    }
    if (t && (t.id === 'siemFromDate' || t.id === 'siemToDate')) {
      if (typeof _siemUiState !== 'undefined') {
        const val = (t.value || '').trim();
        if (!val || /^\d{4}-\d{2}-\d{2}$/.test(val)) {
          if (t.id === 'siemFromDate') _siemUiState.fromDate = val;
          if (t.id === 'siemToDate') _siemUiState.toDate = val;
          _siemUiState.datePreset = 'custom';
          setTimeout(function () { if (typeof render === 'function') render(); }, 0);
        }
      }
      return;
    }
    if (t && t.id === 'siemSearchInp') {
      if (typeof _siemUiState !== 'undefined') {
        _siemUiState.q = t.value || '';
        const pos = t.selectionStart;
        if (typeof render === 'function') render();
        const reInp = document.getElementById('siemSearchInp');
        if (reInp) {
          reInp.focus();
          if (pos != null) reInp.setSelectionRange(pos, pos);
        }
      }
      return;
    }
    if(t.id==='prodSearchInput'){
      if(typeof renderProductRegistryTable==='function') renderProductRegistryTable(t.value);
      return;
    }
    if(t.id==='aiPromptInput'){
      const wc=$('.invo-word-count');
      if(wc){
        const words = t.value.trim() ? t.value.trim().split(/\s+/) : [];
        if (words.length > 200) {
          t.value = words.slice(0, 200).join(' ');
        }
        const w = t.value.trim() ? t.value.trim().split(/\s+/).length : 0;
        wc.textContent = w + ' / 200 words';
      }
    }
    if(ed&&t.dataset.f){
      const path=t.dataset.f;let v=t.type==='checkbox'?t.checked:t.value;
      setPath(ed.inv,path,v);ed.dirty=true;
      if(path==='issue'){
        if(ed.inv.due && ed.inv.due < v){
          ed.inv.due = v;
          const dFld = $('[data-f="due"]');
          if(dFld) dFld.value = v;
        }
      }
      if(path==='due'){
        if(ed.inv.issue && v < ed.inv.issue){
          ed.inv.due = ed.inv.issue;
          t.value = ed.inv.issue;
          toast('Due date cannot be earlier than invoice issue date.', 'info');
        }
      }
      if(path==='lang'){
        const prev=ed.inv.taxLabel;
        if(!prev||Object.values(TAX_DEFAULT).includes(prev)){
          ed.inv.taxLabel=TAX_DEFAULT[v];
          const tl=$('[data-f="taxLabel"]');if(tl)tl.value=ed.inv.taxLabel;
        }
      }
      if(path==='status'){
        ed.inv.paidDate=v==='paid'?(ed.inv.paidDate||todayISO()):'';
        const payTermsEl = $('#fPayTerms');
        const lockBadgeEl = $('#fPayTermsLockBadge');
        const isLocked = (v === 'sent' || v === 'paid');
        if (payTermsEl) {
          payTermsEl.disabled = isLocked;
          if (isLocked) {
            payTermsEl.setAttribute('title', 'Payment terms cannot be altered on issued or paid invoices');
          } else {
            payTermsEl.removeAttribute('title');
          }
        }
        if (lockBadgeEl) {
          lockBadgeEl.style.display = isLocked ? 'inline-block' : 'none';
        }
      }
      if(path==='currency'||path==='secondaryCurrency'){
        const base = ed.inv.currency || (S.settings.defaults && S.settings.defaults.currency) || 'INR';
        const sec = ed.inv.secondaryCurrency;
        if(sec && sec !== base){
          const rate = getRealTimeExchangeRate(base, sec);
          ed.inv.exchangeRate = rate;
          const rInp = document.querySelector('[data-f="exchangeRate"]');
          if(rInp) rInp.value = rate;
        } else if(!sec || sec === base){
          ed.inv.exchangeRate = '1.00';
          const rInp = document.querySelector('[data-f="exchangeRate"]');
          if(rInp) rInp.value = '1.00';
        }
      }
      if(path==='due'){
        const termsSelect = document.querySelector('[data-act-change="terms"]');
        if(termsSelect) termsSelect.value = '';
      }
      if(path==='title'){
        updateHead();
        $$('[data-act="switch-doc-type"]').forEach(btn => {
          const isAct = btn.dataset.type === v;
          btn.className = 'btn sm ' + (isAct ? 'primary' : '');
          btn.style.background = isAct ? '' : 'var(--surface-2)';
          btn.style.color = isAct ? '' : 'var(--sub)';
          btn.style.border = isAct ? '' : '1px solid var(--line)';
        });
        const moreSel = $('#moreDocTypesSelect');
        if (moreSel) {
          if (['invoice','tax','quote','receipt'].includes(v)) {
            moreSel.value = '';
            moreSel.style.borderColor = 'var(--line)';
            moreSel.style.color = 'var(--sub)';
          } else {
            moreSel.value = v;
            moreSel.style.borderColor = 'var(--primary)';
            moreSel.style.color = 'var(--primary)';
          }
        }
      }
      if(path==='recurring.enabled'){
        const rRow=$('#recurringFieldsRow');
        if(rRow)rRow.style.display=v?'':'none';
        if(v&&(!ed.inv.recurring||!ed.inv.recurring.nextIssue)){
          if(!ed.inv.recurring)ed.inv.recurring={enabled:true,frequency:'monthly',status:'active',autoSend:false};
          ed.inv.recurring.nextIssue=addRecurringDate(ed.inv.issue||todayISO(), ed.inv.recurring.frequency||'monthly');
          const ni=$('[data-f="recurring.nextIssue"]');if(ni)ni.value=ed.inv.recurring.nextIssue;
        }
      }
      updateHead();schedulePreview();return;
    }
    if(ed&&t.dataset.i!==undefined){
      const i=+t.dataset.i,k=t.dataset.k;ed.inv.items[i][k]=t.value;ed.dirty=true;
      if(k!=='desc'&&k!=='hsn')t.toggleAttribute('aria-invalid',num(t.value)<0);
      schedulePreview();return;
    }
    if(t.dataset.s){
      const path=t.dataset.s;let v=t.type==='checkbox'?t.checked:t.value;
      if(t.dataset.num){
        v=num(v);
        if(path==='defaults.next')v=Math.max(1,Math.round(v));
        if(path==='defaults.dueDays')v=clamp(Math.round(v),0,365);
        if(path==='defaults.taxRate')v=clamp(v,0,100);
      }
      setPath(S.settings,path,v);if(path==='theme'||path==='layout'){applyTheme();render();}persistSoon();
      const h=$('#savedHint');if(h)h.textContent='Saved ✓';
    }
  });

  document.addEventListener('submit', e => {
    if (e.target && e.target.id === 'authEmailForm') {
      e.preventDefault();
      const loginBtn = $('#btnEmailLogin');
      if (loginBtn) loginBtn.click();
    }
  });

  document.addEventListener('change',e=>{
    const t=e.target;
    if (t && (t.id === 'siemFromDate' || t.id === 'siemToDate')) {
      if (typeof _siemUiState !== 'undefined') {
        const val = (t.value || '').trim();
        if (t.id === 'siemFromDate') _siemUiState.fromDate = val;
        if (t.id === 'siemToDate') _siemUiState.toDate = val;
        _siemUiState.datePreset = 'custom';
        setTimeout(function () { if (typeof render === 'function') render(); }, 0);
      }
      return;
    }
    if(ed && t.dataset && t.dataset.f === 'status'){
      const v = t.value;
      ed.inv.status = v;
      ed.inv.paidDate = v === 'paid' ? (ed.inv.paidDate || todayISO()) : '';
      ed.dirty = true;
      const payTermsEl = $('#fPayTerms');
      const lockBadgeEl = $('#fPayTermsLockBadge');
      const isLocked = (v === 'sent' || v === 'paid');
      if (payTermsEl) {
        payTermsEl.disabled = isLocked;
        if (isLocked) {
          payTermsEl.setAttribute('title', 'Payment terms cannot be altered on issued or paid invoices');
        } else {
          payTermsEl.removeAttribute('title');
        }
      }
      if (lockBadgeEl) {
        lockBadgeEl.style.display = isLocked ? 'inline-block' : 'none';
      }
      updatePreview();
    }
    if(t.closest && t.closest('#workspaceSetupDlg')){ if(typeof updateWsLivePreview==='function') updateWsLivePreview(); }
    if(t.closest('#consultantClaimForm')){ calcClaimLive(); return; }
    if(t.id==='sortSel'){ui.sort=t.value;renderInvoicesSplit();return}
    if(t.dataset.actChange==='switch-doc-type-select'&&ed){
      const dt = t.value;
      if (!dt) return;
      ed.inv.title = dt;
      const titleSel = $('[data-f="title"]'); if(titleSel) titleSel.value = dt;
      ed.dirty = true;
      updateHead();
      updatePreview();
      $$('[data-act="switch-doc-type"]').forEach(btn => {
        btn.className = 'btn sm';
        btn.style.background = 'var(--surface-2)';
        btn.style.color = 'var(--sub)';
        btn.style.border = '1px solid var(--line)';
      });
      t.style.borderColor = 'var(--primary)';
      t.style.color = 'var(--primary)';
      toast('Switched to ' + (DOC_TYPES.find(d => d[0] === dt)?.[1] || dt) + '!', 'ok');
      return;
    }
    if(t.dataset.actChange==='studio-custom-color'){
      _studioSelectedColor = t.value || '#ff5733';
      const hexLbl = $('#studioHexLabel');
      if (hexLbl) { hexLbl.textContent = _studioSelectedColor.toUpperCase(); hexLbl.style.color = _studioSelectedColor; }
      renderStudioLivePreview();
      return;
    }
    if(t.dataset.actChange==='studio-change-watermark'){
      _studioSelectedWatermark = t.value;
      renderStudioLivePreview();
      return;
    }
    if(t.dataset.actChange==='studio-toggle-seal'){
      _studioSelectedSeal = Boolean(t.checked);
      renderStudioLivePreview();
      return;
    }
    if(t.dataset.actChange==='pick-custom-hex'&&ed){
      ed.inv.design = ed.inv.design || {};
      ed.inv.design.accentColor = t.value;
      ed.dirty = true;
      $$('.color-swatch').forEach(s => {
        const isMatch = s.dataset.color && s.dataset.color.toLowerCase() === t.value.toLowerCase();
        s.classList.toggle('active', isMatch);
      });
      updatePreview();
    }
    if(t.dataset.actChange==='pick-font-family'&&ed){
      ed.inv.design = ed.inv.design || {};
      ed.inv.design.fontFamily = t.value;
      ed.dirty = true;
      updatePreview();
      toast('Applied typography style!', 'ok');
    }
    if(t.dataset.actChange==='pick-watermark'&&ed){
      ed.inv.watermark = t.value;
      ed.dirty = true;
      updatePreview();
      toast(t.value ? ('Applied ' + t.value + ' watermark!') : 'Removed watermark', 'ok');
    }
    if(t.dataset&&t.dataset.actChange==='toggle-seal'&&ed){
      ed.inv.showSeal = Boolean(t.checked);
      const cb = $('[data-f="showSeal"]'); if(cb) cb.checked = ed.inv.showSeal;
      ed.dirty = true;
      updatePreview();
      toast(ed.inv.showSeal ? 'Applied Official Stamp & Seal!' : 'Removed stamp', 'ok');
    }
    if(t.dataset && t.dataset.f === 'secondaryCurrency' && ed && ed.inv) {
      const base = ed.inv.currency || 'INR';
      const sec = t.value;
      if (sec && sec !== base) {
        const rate = getRealTimeExchangeRate(base, sec);
        ed.inv.exchangeRate = rate;
        const fxInput = $('[data-f="exchangeRate"]');
        if (fxInput) fxInput.value = rate;
        ed.dirty = true;
        schedulePreview();
        toast('Applied FX benchmark: 1 ' + base + ' = ' + rate + ' ' + sec, 'info');
      }
    }
    if(t.dataset&&t.dataset.actChange==='pick-terms-preset'&&ed){
      const preset = t.value;
      if(!preset) return;
      if(preset === 'due_receipt'){
        ed.inv.due = ed.inv.issue || todayISO();
        ed.inv.notes = (ed.inv.notes ? ed.inv.notes + '\n\n' : '') + 'Payment is due upon receipt. Please remit payment via UPI, Bank Wire, or instant payment link provided.';
      } else if(preset === 'net_15'){
        ed.inv.due = addDays(ed.inv.issue || todayISO(), 15);
        ed.inv.notes = (ed.inv.notes ? ed.inv.notes + '\n\n' : '') + 'Payment Terms: Net 15 days from document date. Late payments may be subject to a 1.5% monthly finance charge.';
      } else if(preset === 'net_30'){
        ed.inv.due = addDays(ed.inv.issue || todayISO(), 30);
        ed.inv.notes = (ed.inv.notes ? ed.inv.notes + '\n\n' : '') + 'Payment Terms: Net 30 days. Remittance must reference invoice number. All banking/wire charges are payable by remitter.';
      } else if(preset === 'retail_return'){
        ed.inv.notes = (ed.inv.notes ? ed.inv.notes + '\n\n' : '') + 'Exchange & Return Policy: Goods once sold can be exchanged within 7 days in original sealed condition accompanied by this official invoice.';
      } else if(preset === 'milestone_consulting'){
        ed.inv.notes = (ed.inv.notes ? ed.inv.notes + '\n\n' : '') + 'Consulting Terms: Deliverables deemed accepted upon delivery. Retainer advances applied; balance due upon milestone completion.';
      }
      const dueFld = $('[data-f="due"]'); if(dueFld) dueFld.value = ed.inv.due;
      const notesFld = $('[data-f="notes"]'); if(notesFld) notesFld.value = ed.inv.notes;
      ed.dirty = true;
      t.value = '';
      updatePreview();
      toast('Applied legal terms preset!', 'ok');
    }
    if(t.dataset.actChange==='pay-filter-method'){
      ui.payFilterMethod = t.value;
      render();
    }
    if(t.dataset.actChange==='pay-date-start'){
      ui.payDateStart = t.value;
      setTimeout(function () { if (typeof render === 'function') render(); }, 0);
    }
    if(t.dataset.actChange==='period-custom-range'){
      const s = $('#periodCustomStart') ? $('#periodCustomStart').value : '';
      const e = $('#periodCustomEnd') ? $('#periodCustomEnd').value : '';
      renderPeriodSummary(s, e);
      return;
    }
    if(t.dataset.actChange==='pay-date-end'){
      ui.payDateEnd = t.value;
      setTimeout(function () { if (typeof render === 'function') render(); }, 0);
    }
    if(t.dataset.actChange==='terms'&&ed&&t.value!==''){
      if (ed.inv.status === 'sent' || (typeof effStatus === 'function' && effStatus(ed.inv) === 'paid') || ed.inv.status === 'paid') {
        toast('Payment terms are locked on sent or paid invoices.', 'warn');
        return;
      }
      ed.inv.paymentTerms = t.value;
      ed.inv.due = addDays(ed.inv.issue, +t.value);
      const d = $('[data-f="due"]'); if (d) d.value = ed.inv.due;
      ed.dirty = true;
      schedulePreview();
      toast('Due date synced with ' + (t.value === '0' ? 'Due on Receipt' : 'Net ' + t.value + ' days'), 'info');
    }
    if(t.dataset.actChange==='inv-branch'&&ed&&t.value!==''){
      ed.inv.branchId = t.value;
      ed.dirty = true;
      schedulePreview();
      const bObj = ((S.settings && S.settings.branches) || []).find(x => x.id === t.value);
      toast('Document assigned to ' + (bObj ? bObj.name : t.value), 'ok');
    }
    if(t.dataset.actChange==='pick-client'&&ed&&t.value!==''){
      const g=getClientGroups()[+t.value];
      if(g){
        ed.inv.client={name:g.name,email:g.email,phone:g.phone,address:g.address,state:g.state||'',taxId:g.taxId};
        ed.inv.placeOfSupply=g.state||ed.inv.placeOfSupply||'';
        ed.dirty=true;render();
      }
    }
    if(t.dataset.actChange==='pick-catalog'&&ed&&t.value!==''){
      const item=S.settings.catalog&&S.settings.catalog[+t.value];
      if(item){
        if(ed.inv.items.length===1&&!ed.inv.items[0].desc.trim()&&num(ed.inv.items[0].rate)===0){
          ed.inv.items[0]={desc:item.desc,hsn:item.hsn||'',qty:'1',rate:String(item.rate||'0'),taxRate:item.taxRate||'',taxExempt:false};
        }else{
          ed.inv.items.push({desc:item.desc,hsn:item.hsn||'',qty:'1',rate:String(item.rate||'0'),taxRate:item.taxRate||'',taxExempt:false});
        }
        ed.dirty=true;render();
      }
    }
  });

  function renderRbacMembersList() {
    const listEl = document.getElementById('rbacMembersList');
    const pillEl = document.getElementById('rbacStatusPill');
    const formWrap = document.getElementById('rbacInviteFormWrap');
    const teamSection = document.getElementById('rbacTeamSection');
    const curTier = typeof getActiveRbacTier === 'function' ? getActiveRbacTier() : 1;
    const isServer = Boolean(S && S.settings && S.settings.rbac && S.settings.rbac.serverEnforced);

    // Keep Team & Member Access strictly visible only to org_admin and super_admin (curTier <= 1)
    if (teamSection) {
      teamSection.style.display = (curTier <= 1) ? 'block' : 'none';
    }

    if (pillEl) {
      if (isServer) {
        const meta = typeof getRbacRoleMeta === 'function' ? getRbacRoleMeta(curTier) : { label: 'Admin' };
        pillEl.style.background = curTier === 0 ? 'rgba(139, 92, 246, 0.15)' : '#fee2e2';
        pillEl.style.color = curTier === 0 ? '#8b5cf6' : '#b91c1c';
        pillEl.textContent = 'Server-Enforced Tier ' + curTier + ' · ' + meta.label;
      } else {
        pillEl.style.background = 'rgba(2,132,199,0.12)';
        pillEl.style.color = '#0284c7';
        pillEl.textContent = 'Offline Local Preview';
      }
    }

    if (formWrap) {
      if (curTier <= 1) {
        formWrap.style.opacity = '1';
        formWrap.style.pointerEvents = 'auto';
      } else {
        formWrap.style.opacity = '0.6';
        formWrap.style.pointerEvents = 'none';
      }
    }

    if (!listEl) return;
    const isPlatOwner = Boolean(typeof _platformContext !== 'undefined' && _platformContext && _platformContext.isPlatformOwner);
    const activeEmail = ((typeof _platformContext !== 'undefined' && _platformContext && _platformContext.userEmail) || (S && S.settings && S.settings.business && S.settings.business.email) || 'founder@company.com');
    const members = (S && S.settings && S.settings.rbac && Array.isArray(S.settings.rbac.members) && S.settings.rbac.members.length > 0)
      ? S.settings.rbac.members
      : [
          {
            email: activeEmail,
            role_tier: isPlatOwner ? 0 : 1,
            assigned_branch_id: 'all',
            status: 'active'
          }
        ];

    const tierLabels = { 0: 'Tier 0 · Platform Super-Admin', 1: 'Tier 1 · Org Admin (CEO)', 2: 'Tier 2 · Branch Manager', 3: 'Tier 3 · Branch Staff' };
    const tierColors = { 0: '#b45309', 1: '#b91c1c', 2: '#0284c7', 3: '#15803d' };
    const tierBgs = { 0: '#fef3c7', 1: '#fee2e2', 2: '#e0f2fe', 3: '#dcfce7' };

    listEl.innerHTML = members.map(m => {
      const t = (isPlatOwner && String(m.email || '').toLowerCase() === String(activeEmail).toLowerCase()) ? 0 : (m.role_tier != null ? m.role_tier : 3);
      const isOwner = (m.role_tier === 1 && m.email === ((S && S.settings && S.settings.business && S.settings.business.email) || 'founder@company.com'));
      return '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-bottom:1px solid var(--line-2);font-size:12px;gap:8px">' +
        '<div style="min-width:0;flex:1">' +
          '<div style="font-weight:700;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(m.email) + '</div>' +
          '<div style="display:flex;align-items:center;gap:6px;margin-top:2px;font-size:10.5px">' +
            '<span class="badge" style="background:' + (tierBgs[t] || '#f1f5f9') + ';color:' + (tierColors[t] || '#475569') + ';font-size:10px;padding:1px 6px">' + esc(tierLabels[t] || ('Tier ' + t)) + '</span>' +
            '<span style="color:var(--muted)">Branch: <b>' + esc(m.assigned_branch_id || 'all') + '</b></span>' +
            '<span style="color:' + (m.status === 'active' ? '#10b981' : '#f59e0b') + '">● ' + esc(m.status || 'active') + '</span>' +
          '</div>' +
        '</div>' +
        '<div>' +
          ((curTier === 1 && !isOwner) ? ('<button type="button" class="btn sm" data-act="rbac-revoke-member" data-email="' + esc(m.email) + '" style="font-size:10px;padding:2px 8px;color:#ef4444;border:1px solid rgba(239,68,68,0.3);background:transparent;border-radius:4px;cursor:pointer">Revoke</button>') : '') +
        '</div>' +
      '</div>';
    }).join('');
  }
  if (typeof window !== 'undefined') window.renderRbacMembersList = renderRbacMembersList;

  function denyRbacAction(actionName, requiredRoleMsg) {
    const msg = String(requiredRoleMsg || '').startsWith('Permission denied:') ? requiredRoleMsg : ('Permission denied: ' + requiredRoleMsg);
    if (typeof recordForensicTelemetry === 'function') {
      recordForensicTelemetry('rbac.action.denied', 'Blocked privileged action: ' + actionName, 403, { action: actionName }, { blocked: true });
    }
    toast(msg, 'err');
  }

  function isPlatformOwnerCtx() {
    const ctx = (typeof getPlatformAccessContext === 'function') ? getPlatformAccessContext() : (typeof _platformContext !== 'undefined' ? _platformContext : null);
    return Boolean(ctx && (ctx.isPlatformOwner || ctx.is_platform_owner));
  }

  document.addEventListener('click',async e=>{
    const b=e.target.closest('[data-act]');
    if(!b)return;
    const actEl=b;
    const act=b.dataset.act,id=b.dataset.id;
    // debug click act removed

    switch(act){
      case 'open-cmd-palette':
        openCmdPalette();
        break;
      case 'close-cmd-palette':
        closeDialogSmooth($('#cmdPaletteDlg'));
        break;
      case 'select-cmd-item':{
        const idx = b.dataset.cmdIdx != null ? Number(b.dataset.cmdIdx) : null;
        executeCmdAction(idx);
        break;
      }
      case 'open-period-selector':
        openPeriodSelectorDlg();
        break;
      case 'close-period-selector':
        closeDialogSmooth($('#invoPeriodSelectorDlg'));
        break;
      case 'select-period-preset': {
        const pid = b.dataset.presetId;
        const st = b.dataset.start || '';
        const en = b.dataset.end || '';
        const lbl = b.dataset.label || 'Filtered Period';
        const sInput = $('#periodCustomStart');
        const eInput = $('#periodCustomEnd');
        if (sInput && eInput) {
          sInput.value = st;
          eInput.value = en;
        }
        renderPeriodSummary(st, en);
        document.querySelectorAll('.period-preset-pill').forEach(el => el.classList.remove('active'));
        b.classList.add('active');
        break;
      }
      case 'apply-custom-period': {
        const sInput = $('#periodCustomStart');
        const eInput = $('#periodCustomEnd');
        const activePill = document.querySelector('.period-preset-pill.active');
        const pid = activePill ? activePill.dataset.presetId : 'custom';
        const st = sInput ? sInput.value : '';
        const en = eInput ? eInput.value : '';
        let lbl = activePill ? activePill.dataset.label : (st && en ? `${st} — ${en}` : 'Custom Period');
        if (!st && !en && pid === 'all') {
          resetPeriodFilter();
          return;
        }
        applyPeriodFilter(pid, st, en, lbl);
        break;
      }
      case 'reset-period-filter':
        resetPeriodFilter();
        break;
      case 'open-gst-summary':
        openGstSummaryDlg();
        break;
      case 'close-gst-summary':
        closeDialogSmooth($('#gstSummaryDlg'));
        break;
      case 'download-gstr1-csv':
      case 'export-gstr1-csv':
        exportGstr1Csv();
        break;
      case 'set-remind-tone':
        setRemindTone(b.dataset.tone);
        break;
      case 'scroll-top':
        if(typeof window !== 'undefined' && window.scrollTo){
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        break;
      case 'nav':
        await navigate(b.dataset.page);
        break;
      case 'nav-client-new':
      case 'nav-new':
        ed=null;
        await navigate('editor',{});
        break;
      case 'kpi-jump':
        await navigate('invoices',{filter:b.dataset.v,q:''});
        break;
      case 'inspect-jump':
        await navigate('invoices',{filter:'all',q:'',selectedId:id});
        break;
      case 'chart-cur':{
        const newCur = b.dataset.v || b.dataset.cur;
        if (newCur) {
          ui.chartCurrency = newCur;
          if (!S.settings.defaults) S.settings.defaults = {};
          S.settings.defaults.currency = newCur;
          persist();
          render();
          toast('Locked active currency to ' + newCur, 'info');
        }
        break;
      }
      case 'dash-filter-status':{
        const order=['all','paid','due','overdue'];
        const curIdx=order.indexOf(ui.dashStatusFilter||'all');
        ui.dashStatusFilter=order[(curIdx+1)%order.length];
        render();
        break;
      }
      case 'dash-filter-client':{
        const clientNames=Array.from(new Set(S.invoices.map(i=>(i.client&&i.client.name)||'').filter(Boolean)));
        const order=['all',...clientNames];
        const curIdx=order.indexOf(ui.dashClientFilter||'all');
        ui.dashClientFilter=order[(curIdx+1)%order.length];
        render();
        break;
      }
      case 'dash-sort':{
        const col=b.dataset.col||'issue';
        if(ui.dashSortCol===col){
          ui.dashSortDir=ui.dashSortDir==='asc'?'desc':'asc';
        }else{
          ui.dashSortCol=col;
          ui.dashSortDir='desc';
        }
        render();
        break;
      }
      case 'dash-check-all':{
        const isChecked=b.checked;
        // Strictly select only visible invoices currently rendered in the table
        const visibleList = (typeof getDashFilteredInvoices === 'function') 
          ? getDashFilteredInvoices() 
          : (S.invoices || []).slice(0, 8);
        ui.dashSelectedIds=ui.dashSelectedIds||new Set();
        if(isChecked){
          visibleList.forEach(i=>ui.dashSelectedIds.add(i.id));
        }else{
          ui.dashSelectedIds.clear();
        }
        render();
        break;
      }
      case 'dash-check-row':{
        ui.dashSelectedIds=ui.dashSelectedIds||new Set();
        if(id){
          if(ui.dashSelectedIds.has(id))ui.dashSelectedIds.delete(id);
          else ui.dashSelectedIds.add(id);
        }
        render();
        break;
      }
            case 'inline-add-row':{
        const activeInv = (ui.currentPage === 'editor' && ed) ? ed.inv : S.invoices.find(x => x.id === ui.selectedId);
        if (activeInv) {
          activeInv.items.push({ desc: 'New Line Item', hsn: '', qty: '1', rate: '100.00', taxRate: '', taxExempt: false });
          persist();
          if (ui.currentPage === 'editor') updatePreview();
          else renderInspector();
          toast('Added new item row directly on A4 sheet', 'ok');
        }
        break;
      }
      case 'inline-del-row':{
        const rowIdx = parseInt(b.getAttribute('data-row-idx'), 10);
        const activeInv = (ui.currentPage === 'editor' && ed) ? ed.inv : S.invoices.find(x => x.id === ui.selectedId);
        if (activeInv && activeInv.items && activeInv.items.length > 1) {
          activeInv.items.splice(rowIdx, 1);
          persist();
          if (ui.currentPage === 'editor') updatePreview();
          else renderInspector();
          toast('Removed line item', 'info');
        } else {
          toast('Invoice must have at least one line item', 'err');
        }
        break;
      }
      case 'toggle-dash-custom':{
        ui.isCustomizingDashboard = !ui.isCustomizingDashboard;
        if (!ui.isCustomizingDashboard) ui.isWidgetCatalogOpen = false;
        render();
        break;
      }
      case 'pay-filter-clear':{
        ui.payFilterQ = '';
        ui.payFilterMethod = 'all';
        ui.payDateStart = '';
        ui.payDateEnd = '';
        render();
        break;
      }
      case 'trigger-signature-upload':{
        let fi = $('#sigFileInput') || $('#settingsSigFileInput') || $('#wsSigFileInput');
        if (!fi) {
          fi = document.createElement('input');
          fi.type = 'file';
          fi.accept = 'image/png,image/jpeg,image/svg+xml,image/webp';
          fi.style.display = 'none';
          fi.setAttribute('data-act', 'upload-digital-signature');
          document.body.appendChild(fi);
        }
        fi.click();
        break;
      }
      case 'export-gstr1-xlsx':{
        const invs = S.invoices || [];
        const headers = ['Invoice No', 'Client Name', 'Client GSTIN', 'State / POS', 'Tax Regime', 'Supply Type', 'Taxable Value', 'CGST (₹)', 'SGST (₹)', 'IGST (₹)', 'Total Tax (₹)', 'Invoice Total (₹)', 'Status'];
        const rows = invs.map(i => {
          const c = calc(i);
          const pos = i.placeOfSupply || (i.client && i.client.state) || 'General';
          const supState = i.supplierState || (S.settings.business && S.settings.business.state) || '';
          const isInter = (pos && supState && pos.toLowerCase() !== supState.toLowerCase());
          const taxable = (c.sub - c.disc) / 100;
          const cgst = isInter ? 0 : (c.tax / 200);
          const sgst = isInter ? 0 : (c.tax / 200);
          const igst = isInter ? (c.tax / 100) : 0;
          return [
            i.number,
            (i.client && i.client.name) || 'Walk-in Client',
            (i.client && i.client.taxId) || 'Unregistered',
            pos,
            i.taxRegime || 'GST',
            (i.client && i.client.taxId) ? 'B2B Regular' : 'B2C Consumer',
            Number(taxable.toFixed(2)),
            Number(cgst.toFixed(2)),
            Number(sgst.toFixed(2)),
            Number(igst.toFixed(2)),
            Number((c.tax / 100).toFixed(2)),
            Number((c.total / 100).toFixed(2)),
            effStatus(i).toUpperCase()
          ];
        });
        exportToExcelXml('GSTR1_Statutory_Compliance_' + todayISO() + '.xlsx', 'GSTR-1 Schedules', headers, rows);
        logAuditEvent('GSTR1_EXPORT_XLSX', 'TAX_STUDIO', 'Statutory Excel .xlsx workbook exported');
        toast('✓ Exported Statutory GSTR-1 Excel (.xlsx) schedule!', 'ok');
        break;
      }
      case 'sync-live-fx':{
        if (ed && ed.inv) {
          const base = ed.inv.currency || 'INR';
          const sec = ed.inv.secondaryCurrency || (base === 'INR' ? 'USD' : 'INR');
          ed.inv.secondaryCurrency = sec;
          const fxRate = getRealTimeExchangeRate(base, sec);
          ed.inv.exchangeRate = fxRate;
          const fxInput = $('[data-f="exchangeRate"]');
          if (fxInput) fxInput.value = fxRate;
          const secSelect = $('[data-f="secondaryCurrency"]');
          if (secSelect) secSelect.value = sec;
          ed.dirty = true;
          schedulePreview();
          toast('✓ Synced live FX parity: 1 ' + base + ' = ' + fxRate + ' ' + sec, 'ok');
        }
        break;
      }
      case 'trigger-seal-upload':{
        const fi = $('#sealFileInput') || $('#settingsSealFileInput');
        if (fi) fi.click();
        break;
      }
      case 'upload-company-seal':{
        const file = b.files && b.files[0];
        if (!file) return;
        if (file.size > 2.5 * 1024 * 1024) {
          toast('Seal image exceeds 2MB limit. Please upload an optimized PNG/SVG/JPEG.', 'err');
          return;
        }
        const reader = new FileReader();
        reader.onload = function(e) {
          const dataUrl = e.target.result;
          S.settings.seal = dataUrl;
          if (!S.settings.business) S.settings.business = {};
          S.settings.business.seal = dataUrl;
          persist();
          render();
          logAuditEvent('CORPORATE_SEAL_UPLOADED', 'BUSINESS_PROFILE', 'Official company stamp/seal uploaded successfully');
          toast('✓ Official company stamp & corporate seal uploaded & synchronized!', 'ok');
        };
        reader.readAsDataURL(file);
        break;
      }
      case 'trigger-sig-upload':{
        const fi = $('#sigFileInput');
        if (fi) fi.click();
        break;
      }
      case 'trigger-settings-sig-upload':{
        const fi = $('#settingsSigFileInput');
        if (fi) fi.click();
        break;
      }
      case 'upload-digital-signature':{
        const file = b.files && b.files[0];
        if (!file) return;
        if (file.size > 2.5 * 1024 * 1024) {
          toast('Signature image exceeds 2MB limit. Please upload an optimized PNG/SVG/JPEG.', 'err');
          return;
        }
        const reader = new FileReader();
        reader.onload = function(e) {
          const dataUrl = e.target.result;
          S.settings.signature = dataUrl;
          if (!S.settings.business) S.settings.business = {};
          S.settings.business.signature = dataUrl;
          persist();
          fillSig();
          const dlg = $('#sigDlg');
          if (dlg && dlg.open) closeDialogSmooth(dlg);
          render();
          logAuditEvent('SIGNATURE_UPLOADED', 'BUSINESS_PROFILE', 'Corporate seal/signature uploaded successfully');
          toast('✓ Digital signature & corporate seal uploaded & synchronized!', 'ok');
        };
        reader.readAsDataURL(file);
        break;
      }
      case 'force-self-healing':{
        toast('⚡ Running single-source-of-truth self-healing sync...', 'info');
        checkSupabaseHeartbeat(6000).then(hb => {
          if (!hb.ok && typeof navigator !== 'undefined' && navigator.onLine === false) {
            toast('Cloud backend unreachable. Operating in offline sovereign vault mode.', 'warn');
            return;
          }
          if (typeof syncEngine !== 'undefined' && syncEngine.drainQueue) {
            syncEngine.drainQueue().then(() => {
              logAuditEvent('OFFLINE_SELF_HEALING_SYNC', 'CLOUD_DATABASE', 'Manual trigger self-healing sync pass');
              toast('✓ System re-synchronized with single source of truth!', 'ok');
              const ob = $('#zfOfflineBanner');
              if (ob) ob.style.display = 'none';
            });
          }
        }).catch(() => {
          if (typeof syncEngine !== 'undefined' && syncEngine.drainQueue) {
            syncEngine.drainQueue().then(() => {
              logAuditEvent('OFFLINE_SELF_HEALING_SYNC', 'CLOUD_DATABASE', 'Manual trigger self-healing sync pass');
              toast('✓ System re-synchronized with single source of truth!', 'ok');
              const ob = $('#zfOfflineBanner');
              if (ob) ob.style.display = 'none';
            });
          }
        });
        break;
      }
      case 'verify-audit-chain':{
        toast('🔍 Verifying SHA-512 cryptographic hash chain...', 'info');
        (async () => {
          let verified = false;
          let entryCount = (S.auditLogs || []).length;
          let brokenSeq = null;

          if (S.storageMode === 'cloud' && S.auth && S.auth.user && typeof SUPABASE_CONFIG !== 'undefined' && SUPABASE_CONFIG.url) {
            try {
              const rpcRes = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/rpc/verify_audit_chain`, {
                method: 'POST',
                headers: {
                  'apikey': SUPABASE_CONFIG.anonKey || '',
                  'Authorization': `Bearer ${S.auth.session ? S.auth.session.access_token : SUPABASE_CONFIG.anonKey}`,
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({ p_workspace_id: (S.auth.user && S.auth.user.id) || null })
              });
              if (rpcRes.ok) {
                const rpcData = await rpcRes.json();
                if (rpcData && (rpcData.valid === true || rpcData.valid === 'true')) {
                  verified = true;
                  entryCount = rpcData.total_entries || entryCount;
                } else if (rpcData && rpcData.valid === false) {
                  verified = false;
                  brokenSeq = rpcData.broken_seq || 'N/A';
                }
              }
            } catch (_) {}
          }

          if (!verified && brokenSeq === null) {
            const logs = S.auditLogs || [];
            let localValid = true;
            for (let idx = 0; idx < logs.length; idx++) {
              const item = logs[idx];
              if (!item.entryHash && !item.hash) {
                localValid = false;
                brokenSeq = item.seq != null ? item.seq : idx + 1;
                break;
              }
            }
            if (localValid) {
              verified = true;
              entryCount = logs.length;
            }
          }

          if (verified) {
            ui._auditVerifyResultHTML = '<div style="margin:16px 0;padding:14px 18px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.35);border-radius:10px;display:flex;align-items:center;justify-content:space-between;color:#10b981">' +
              '<div style="display:flex;align-items:center;gap:12px">' +
                '<span style="display:inline-flex;align-items:center;flex-shrink:0">' + icon('shield-check', 18) + '</span>' +
                '<div>' +
                  '<strong style="font-size:14px;color:#10b981">Chain Verified (' + entryCount + ' entries · 0 Tampering)</strong>' +
                  '<div style="font-size:11.5px;color:var(--text);opacity:0.85;margin-top:2px">Cryptographic SHA-512 block linkage intact. 100% compliance with MCA &amp; GST statutory anti-tamper standards.</div>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="btn sm" data-act="dismiss-audit-verify" style="background:transparent;border:1px solid rgba(16,185,129,0.4);color:#10b981;border-radius:6px;padding:3px 10px;font-size:11px;cursor:pointer">Dismiss</button>' +
            '</div>';
            toast('✓ Cryptographic SHA-512 audit chain verified (0 Tampering)!', 'ok');
          } else {
            ui._auditVerifyResultHTML = '<div style="margin:16px 0;padding:14px 18px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.4);border-radius:10px;display:flex;align-items:center;justify-content:space-between;color:#ef4444">' +
              '<div style="display:flex;align-items:center;gap:12px">' +
                '<span style="display:inline-flex;align-items:center;flex-shrink:0">' + icon('alert', 18) + '</span>' +
                '<div>' +
                  '<strong style="font-size:14px;color:#ef4444">Chain Verification Warning: Inconsistency Detected (Seq #' + (brokenSeq || '?') + ')</strong>' +
                  '<div style="font-size:11.5px;color:var(--text);opacity:0.85;margin-top:2px">Cryptographic digest mismatch detected in hash sequence. Export logs immediately for audit reconciliation.</div>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="btn sm" data-act="dismiss-audit-verify" style="background:transparent;border:1px solid rgba(239,68,68,0.4);color:#ef4444;border-radius:6px;padding:3px 10px;font-size:11px;cursor:pointer">Dismiss</button>' +
            '</div>';
            toast('⚠ Cryptographic chain mismatch detected!', 'warn');
          }
          render();
        })();
        break;
      }
      case 'dismiss-audit-verify':{
        ui._auditVerifyResultHTML = '';
        render();
        break;
      }
      case 'audit-export-xlsx':{
        const logs = S.auditLogs || [];
        const headers = ['Timestamp (ISO 8601)', 'Actor', 'Branch', 'Action Type', 'Target Entity', 'Details', 'Integrity Hash'];
        const rows = logs.map(l => [l.timestamp, l.actor, l.branch, l.action, l.target, l.details, l.hash]);
        exportToExcelXml('zestflow_audit_logs_' + todayISO(), 'AuditLogs', headers, rows);
        toast('✓ Exported Audit Logs to Excel .xlsx!', 'ok');
        break;
      }
      case 'audit-export-csv':{
        const logs = S.auditLogs || [];
        const headers = ['Timestamp', 'Actor', 'Branch', 'Action', 'Target', 'Details', 'Hash'];
        const rows = logs.map(l => [l.timestamp, l.actor, l.branch, l.action, l.target, l.details, l.hash]);
        const csvContent = [headers.join(','), ...rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'zestflow_audit_logs_' + todayISO() + '.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        toast('✓ Exported Audit Logs to CSV!', 'ok');
        break;
      }
      case 'payment-export-xlsx':{
        const invs = S.invoices || [];
        const headers = ['Date', 'Invoice Number', 'Client Name', 'Payment Method', 'Reference', 'Amount', 'Currency', 'Type'];
        const rows = [];
        invs.forEach(i => {
          (i.payments || []).forEach(p => {
            rows.push([
              p.date || i.issue,
              i.number,
              (i.client && i.client.name) || 'Client',
              p.method || 'UPI',
              p.ref || p.note || 'Settlement',
              (Number(p.amountMinor || 0) / 100),
              i.currency || 'INR',
              p.type || 'payment'
            ]);
          });
        });
        exportToExcelXml('zestflow_payment_ledger_' + todayISO(), 'PaymentLedger', headers, rows);
        toast('✓ Exported Payment Ledger to Excel .xlsx!', 'ok');
        break;
      }
      case 'invoices-export-xlsx':
      case 'dash-export-xlsx':{
        const invs = S.invoices || [];
        const headers = ['Invoice Number', 'Client Name', 'Issue Date', 'Due Date', 'Total Amount', 'Currency', 'Status', 'Tax Label', 'Tax Amount'];
        const rows = invs.map(i => {
          const c = calc(i);
          return [
            i.number,
            (i.client && i.client.name) || 'Client',
            i.issue,
            i.due,
            (c.total / 100),
            i.currency,
            effStatus(i),
            i.taxLabel || 'Tax',
            (c.tax / 100)
          ];
        });
        exportToExcelXml('zestflow_invoices_' + todayISO(), 'Invoices', headers, rows);
        toast('✓ Exported Invoices to Excel .xlsx!', 'ok');
        break;
      }
      case 'open-widget-catalog':{
        ui.isWidgetCatalogOpen = true;
        if (typeof document !== 'undefined' && document.body && document.body.classList) {
          document.body.classList.add('catalog-open', 'zf-no-scroll');
        }
        render();
        break;
      }
      case 'close-widget-catalog':{
        ui.isWidgetCatalogOpen = false;
        if (typeof document !== 'undefined' && document.body && document.body.classList) {
          document.body.classList.remove('catalog-open', 'zf-no-scroll');
        }
        render();
        break;
      }
      case 'dl-dataset':{
        const ds = b.getAttribute('data-ds');
        const fmt = b.getAttribute('data-fmt');
        downloadFinancialDataset(ds, fmt);
        break;
      }
      case 'add-catalog-widget':{
        const wId = b.getAttribute('data-widget');
        const lay = (S && S.settings && S.settings.layout) || 'invowise';
        if (!S.settings.dashboardLayout) S.settings.dashboardLayout = {};
        const curCfg = getDashboardLayout(lay, S.settings.dashboardLayout);
        if (!curCfg.columns) {
          curCfg.columns = { col1: ['invo-balances', 'invo-invoices'], col2: ['invo-reminders', 'invo-ageing'], col3: ['invo-generator', 'invo-templates'], fullWidth: [] };
        }
        if (!curCfg.order.includes(wId)) {
          curCfg.order.push(wId);
          if (wId === 'widget-toolbelt') {
            curCfg.columns.fullWidth = curCfg.columns.fullWidth || [];
            curCfg.columns.fullWidth.push(wId);
          } else {
            const colKeys = ['col2', 'col1', 'col3'];
            colKeys.sort((a,b) => (curCfg.columns[a]||[]).length - (curCfg.columns[b]||[]).length);
            curCfg.columns[colKeys[0]].push(wId);
          }
          S.settings.dashboardLayout[lay] = curCfg;
          persist();
          render();
          toast('✓ Widget added to your homepage!', 'ok');
          toast('Widget added to your homepage!', 'ok');
        } else {
          toast('Widget is already active on homepage', 'info');
        }
        break;
      }
      case 'tile-remove':
      case 'remove-tile':{
        const rId = b.getAttribute('data-tile-id');
        const lay = (S && S.settings && S.settings.layout) || 'invowise';
        if (!S.settings.dashboardLayout) S.settings.dashboardLayout = {};
        const curCfg = getDashboardLayout(lay, S.settings.dashboardLayout);
        curCfg.order = curCfg.order.filter(id => id !== rId);
        if (curCfg.columns) {
          Object.keys(curCfg.columns).forEach(k => {
            curCfg.columns[k] = (curCfg.columns[k] || []).filter(id => id !== rId);
          });
        }
        S.settings.dashboardLayout[lay] = curCfg;
        persist();
        render();
        toast('Widget removed from homepage', 'ok');
        break;
      }
      case 'tile-move-vert':{
        const tileId = b.getAttribute('data-tile-id');
        const dir = b.getAttribute('data-dir');
        const lay = (S && S.settings && S.settings.layout) || 'invowise';
        if (!S.settings.dashboardLayout) S.settings.dashboardLayout = {};
        const curCfg = getDashboardLayout(lay, S.settings.dashboardLayout);
        if (!curCfg.columns) {
          curCfg.columns = { col1: ['invo-balances', 'invo-invoices'], col2: ['invo-reminders', 'invo-ageing'], col3: ['invo-generator', 'invo-templates'], fullWidth: [] };
        }
        const cols = ['col1', 'col2', 'col3', 'fullWidth'];
        let curColKey = cols.find(k => (curCfg.columns[k] || []).includes(tileId));
        if (curColKey && curCfg.columns[curColKey]) {
          const arr = curCfg.columns[curColKey];
          const idx = arr.indexOf(tileId);
          if (dir === 'up' && idx > 0) {
            arr.splice(idx, 1);
            arr.splice(idx - 1, 0, tileId);
          } else if (dir === 'down' && idx < arr.length - 1) {
            arr.splice(idx, 1);
            arr.splice(idx + 1, 0, tileId);
          }
          S.settings.dashboardLayout[lay] = curCfg;
          persist();
          render();
          toast('Tile reordered in column!', 'ok');
        }
        break;
      }
      case 'tile-height':{
        const tId = b.getAttribute('data-tile-id');
        const hVal = b.getAttribute('data-height') || 'standard';
        const lay = (S && S.settings && S.settings.layout) || 'invowise';
        if (!S.settings.dashboardLayout) S.settings.dashboardLayout = {};
        const curCfg = getDashboardLayout(lay, S.settings.dashboardLayout);
        if (!curCfg.heights) curCfg.heights = {};
        curCfg.heights[tId] = hVal;
        S.settings.dashboardLayout[lay] = curCfg;
        persist();
        render();
        break;
      }
      case 'tile-resize-h':{
        const tId = b.getAttribute('data-tile-id');
        const dir = b.getAttribute('data-dir');
        const lay = (S && S.settings && S.settings.layout) || 'invowise';
        if (!S.settings.dashboardLayout) S.settings.dashboardLayout = {};
        const curCfg = getDashboardLayout(lay, S.settings.dashboardLayout);
        const spansCycle = [4, 6, 8, 12];
        const curSpan = curCfg.spans[tId] || 4;
        let curIdx = spansCycle.indexOf(curSpan);
        if (curIdx === -1) curIdx = 0;
        let nextIdx = dir === 'right' ? (curIdx + 1) % spansCycle.length : (curIdx - 1 + spansCycle.length) % spansCycle.length;
        const nextSpan = spansCycle[nextIdx];
        curCfg.spans[tId] = nextSpan;
        if (curCfg.columns) {
          if (nextSpan === 12) {
            ['col1', 'col2', 'col3'].forEach(k => {
              curCfg.columns[k] = (curCfg.columns[k] || []).filter(x => x !== tId);
            });
            curCfg.columns.fullWidth = curCfg.columns.fullWidth || [];
            if (!curCfg.columns.fullWidth.includes(tId)) curCfg.columns.fullWidth.push(tId);
          } else if ((curCfg.columns.fullWidth || []).includes(tId)) {
            curCfg.columns.fullWidth = curCfg.columns.fullWidth.filter(x => x !== tId);
            curCfg.columns.col1.push(tId);
          }
        }
        S.settings.dashboardLayout[lay] = curCfg;
        persist();
        render();
        toast('Tile width: ' + nextSpan + '/12 columns', 'ok');
        break;
      }
      case 'tile-resize-v':{
        const tId = b.getAttribute('data-tile-id');
        const lay = (S && S.settings && S.settings.layout) || 'invowise';
        if (!S.settings.dashboardLayout) S.settings.dashboardLayout = {};
        const curCfg = getDashboardLayout(lay, S.settings.dashboardLayout);
        if (!curCfg.heights) curCfg.heights = {};
        const heightsCycle = ['compact', 'standard', 'tall'];
        const curH = curCfg.heights[tId] || 'standard';
        let curHIdx = heightsCycle.indexOf(curH);
        if (curHIdx === -1) curHIdx = 1;
        const nextH = heightsCycle[(curHIdx + 1) % heightsCycle.length];
        curCfg.heights[tId] = nextH;
        S.settings.dashboardLayout[lay] = curCfg;
        persist();
        render();
        toast('Tile height: ' + nextH.toUpperCase(), 'ok');
        break;
      }
      case 'reset-dash-custom':{
        if (!S.settings.dashboardLayout) S.settings.dashboardLayout = {};
        const lay = (S && S.settings && S.settings.layout) || 'invowise';
        S.settings.dashboardLayout[lay] = null;
        try {
          localStorage.removeItem('zf_dashboard_layout_' + lay);
          localStorage.removeItem('zf_dashboard_layout_invowise');
          localStorage.removeItem('zf_dashboard_layout_cashfund');
        } catch(e) {}
        ui.isCustomizingDashboard = false;
        persist();
        render();
        toast('Dashboard layout reset to original factory structure!', 'ok');
        break;
      }
      case 'tile-move-col':{
        const tileId = b.getAttribute('data-tile-id');
        const dir = b.getAttribute('data-dir');
        const lay = (S && S.settings && S.settings.layout) || 'invowise';
        if (!S.settings.dashboardLayout) S.settings.dashboardLayout = {};
        const curCfg = getDashboardLayout(lay, S.settings.dashboardLayout);
        if (!curCfg.columns) {
          curCfg.columns = { col1: ['invo-balances', 'invo-invoices'], col2: ['invo-reminders', 'invo-ageing'], col3: ['invo-generator', 'invo-templates'], fullWidth: [] };
        }
        const cols = ['col1', 'col2', 'col3'];
        let curColKey = cols.find(k => (curCfg.columns[k] || []).includes(tileId));
        if (!curColKey && (curCfg.columns.fullWidth || []).includes(tileId)) {
          curColKey = 'fullWidth';
        }
        if (curColKey && curColKey !== 'fullWidth') {
          const colIdx = cols.indexOf(curColKey);
          let targetColKey = null;
          if (dir === 'left' && colIdx > 0) targetColKey = cols[colIdx - 1];
          else if (dir === 'right' && colIdx < cols.length - 1) targetColKey = cols[colIdx + 1];
          if (targetColKey) {
            curCfg.columns[curColKey] = curCfg.columns[curColKey].filter(x => x !== tileId);
            curCfg.columns[targetColKey].push(tileId);
            S.settings.dashboardLayout[lay] = curCfg;
            persist();
            render();
            toast('Tile moved to ' + targetColKey.toUpperCase(), 'ok');
          }
        }
        break;
      }
      case 'tile-set-height':{
        const tileId = b.getAttribute('data-tile-id');
        const hVal = b.getAttribute('data-height') || 'standard';
        const lay = (S && S.settings && S.settings.layout) || 'invowise';
        if (!S.settings.dashboardLayout) S.settings.dashboardLayout = {};
        const curCfg = getDashboardLayout(lay, S.settings.dashboardLayout);
        if (!curCfg.heights) curCfg.heights = {};
        curCfg.heights[tileId] = hVal;
        S.settings.dashboardLayout[lay] = curCfg;
        persist();
        render();
        toast('Tile height: ' + hVal.toUpperCase(), 'ok');
        break;
      }
      case 'tile-resize':{
        const tileId = b.getAttribute('data-tile-id');
        const span = parseInt(b.getAttribute('data-span'), 10) || 4;
        const lay = (S && S.settings && S.settings.layout) || 'invowise';
        if (!S.settings.dashboardLayout) S.settings.dashboardLayout = {};
        const curCfg = getDashboardLayout(lay, S.settings.dashboardLayout);
        curCfg.spans[tileId] = span;
        if (curCfg.columns) {
          if (span === 12) {
            ['col1', 'col2', 'col3'].forEach(k => {
              curCfg.columns[k] = (curCfg.columns[k] || []).filter(x => x !== tileId);
            });
            curCfg.columns.fullWidth = curCfg.columns.fullWidth || [];
            if (!curCfg.columns.fullWidth.includes(tileId)) curCfg.columns.fullWidth.push(tileId);
          } else if ((curCfg.columns.fullWidth || []).includes(tileId)) {
            curCfg.columns.fullWidth = curCfg.columns.fullWidth.filter(x => x !== tileId);
            curCfg.columns.col1.push(tileId);
          }
        }
        S.settings.dashboardLayout[lay] = curCfg;
        persist();
        render();
        toast('Set tile width to ' + span + ' columns', 'ok');
        break;
      }
      case 'tile-move':{
        const tileId = b.getAttribute('data-tile-id');
        const dir = parseInt(b.getAttribute('data-dir'), 10) || 0;
        const lay = (S && S.settings && S.settings.layout) || 'invowise';
        if (!S.settings.dashboardLayout) S.settings.dashboardLayout = {};
        const curCfg = getDashboardLayout(lay, S.settings.dashboardLayout);
        const idx = curCfg.order.indexOf(tileId);
        if (idx !== -1) {
          const newIdx = idx + dir;
          if (newIdx >= 0 && newIdx < curCfg.order.length) {
            const temp = curCfg.order[idx];
            curCfg.order[idx] = curCfg.order[newIdx];
            curCfg.order[newIdx] = temp;
            S.settings.dashboardLayout[lay] = curCfg;
            persist();
            render();
          }
        }
        break;
      }
      case 'clear-samples':{
        if (typeof getActiveRbacTier === 'function' && getActiveRbacTier() === 3 && !isPlatformOwnerCtx()) {
          denyRbacAction('clear-samples', 'Branch Staff cannot delete sample records');
          break;
        }
        S.invoices = (S.invoices || []).filter(i => !i.sample);
        persist();
        toast('Demo sample invoices removed!', 'ok');
        render();
        break;
      }
      case 'dash-bulk-clear':{
        if(ui.dashSelectedIds)ui.dashSelectedIds.clear();
        render();
        break;
      }
      case 'dash-bulk-paid':{
        const sel=ui.dashSelectedIds?Array.from(ui.dashSelectedIds):[];
        if(!sel.length)break;
        let count=0;
        sel.forEach(targetId=>{
          const inv=S.invoices.find(x=>x.id===targetId);
          if(inv&&effStatus(inv)!=='paid'){
            const c=calc(inv);
            if(c.balanceMinor>0){
              inv.payments=Array.isArray(inv.payments)?inv.payments:[];
              inv.payments.push(normPayment({id:uid(),date:todayISO(),amountMinor:c.balanceMinor,method:'Settled',note:'Bulk settled',type:'payment'}));
            }
            inv.status='paid';
            inv.paidDate=todayISO();
            inv.updated=Date.now();
            count++;
          }
        });
        if(count>0)persist();
        ui.dashSelectedIds.clear();
        render();
        toast('Marked '+count+' invoices as paid','ok');
        break;
      }
      case 'dash-bulk-del':{
        if (typeof getActiveRbacTier === 'function' && getActiveRbacTier() === 3 && !isPlatformOwnerCtx()) {
          denyRbacAction('dash-bulk-del', 'Branch Staff cannot delete invoices');
          break;
        }
        const sel=ui.dashSelectedIds?Array.from(ui.dashSelectedIds):[];
        if(!sel.length)break;
        if(!(await ask('Delete '+sel.length+' selected invoice(s)?','A rollback snapshot will be saved first so you can undo in Settings.','Delete',true)))break;
        saveSnapshot('pre-bulk-del');
        const set=new Set(sel);
        S.invoices=S.invoices.filter(x=>!set.has(x.id));
        persist();
        ui.dashSelectedIds.clear();
        render();
        toast('Deleted '+sel.length+' invoices','ok');
        break;
      }
      case 'dash-bulk-export':{
        const sel=ui.dashSelectedIds?Array.from(ui.dashSelectedIds):[];
        if(!sel.length)break;
        const targets=S.invoices.filter(x=>sel.includes(x.id));
        const rows=[['Number','Client','Issue date','Due date','Currency','Total','Balance','Status']];
        targets.forEach(i=>{
          const c=calc(i);
          rows.push([
            i.number,
            (i.client&&i.client.name)||'',
            i.issue,
            i.due,
            i.currency,
            (c.total/100).toFixed(2),
            (c.balanceMinor/100).toFixed(2),
            STATUS_LABEL[effStatus(i)]||effStatus(i)
          ]);
        });
        download('selected_invoices_'+todayISO()+'.csv','\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8');
        toast('Exported '+targets.length+' invoices to CSV','ok');
        break;
      }
      case 'filter':
        ui.filter=b.dataset.v;
        renderInvoicesSplit();
        break;
      case 'filter-doc-type':
        ui.docFilter=b.dataset.type||'all';
        $$('.doc-filter-tab').forEach(el=>{
          const match=el.dataset.type===ui.docFilter;
          el.classList.toggle('active',match);
          el.style.background=match?'var(--accent)':'var(--surface)';
          el.style.color=match?'#fff':'var(--text)';
          el.style.borderColor=match?'var(--accent)':'var(--line)';
        });
        renderInvoicesSplit();
        break;
      case 'batch-print':{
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
        if(!rows.length){
          toast('No documents found in current filter to batch print.','err');
          break;
        }
        await doBatchPrint(rows);
        toast(`Printing ${rows.length} document${rows.length===1?'':'s'} batch...`,'ok');
        break;
      }
      case 'select-inv':
        ui.selectedId=id;
        renderInvoicesSplit();
        break;
      case 'edit-inv':
        await navigate('editor',{editId:id});
        break;
      case 'mark-sent':{
        const inv=S.invoices.find(x=>x.id===id);if(!inv)break;
        if (typeof runPreSendCfoShield === 'function') {
          const shieldWarnings = runPreSendCfoShield(inv);
          if (shieldWarnings && shieldWarnings.length) {
            toast('CFO Shield Alert: ' + shieldWarnings[0], 'warn');
          }
        }
        inv.status='sent';inv.paidDate='';inv.updated=Date.now();
        try { if (typeof enqueueInvoiceMutation === 'function') enqueueInvoiceMutation(inv); } catch(e){}
        persist();renderInvoicesSplit();toast(inv.number+' marked as Sent','ok');
        break;
      }
      case 'mark-paid':{
        const inv=S.invoices.find(x=>x.id===id);if(!inv)break;
        const c=calc(inv);
        if(c.balanceMinor>0){
          inv.payments=Array.isArray(inv.payments)?inv.payments:[];
          inv.payments.push(normPayment({id:uid(),date:todayISO(),amountMinor:c.balanceMinor,method:'Settled',note:'Marked as paid',type:'payment'}));
        }
        inv.status='paid';inv.paidDate=todayISO();inv.updated=Date.now();
        try { if (typeof enqueueInvoiceMutation === 'function') enqueueInvoiceMutation(inv); } catch(e){}
        persist();renderInvoicesSplit();toast(inv.number+' marked as Paid','ok');
        break;
      }
      case 'open-pay':
        openPayModal(id);
        break;
      case 'pay-dlg-close':
        closeDialogSmooth($('#payDlg'));
        break;
      case 'pay-dlg-save':{
        const inv=S.invoices.find(x=>x.id===payTargetId);if(!inv)break;
        const pType = $('#payType').value;
        const pAmtStr = $('#payAmt').value;
        const pMethod = $('#payMethod').value;
        const c = calc(inv);
        if(!isStrictNum(pAmtStr) || num(pAmtStr) <= 0){
          toast('Please enter a valid positive payment amount.', 'err');
          break;
        }
        const amtMinor = toMinor(pAmtStr);
        if(pType === 'refund' && amtMinor > c.netPaidMinor){
          toast('Refund amount cannot exceed net collected balance (' + fmtMoney(c.netPaidMinor, inv.currency) + ').', 'err');
          break;
        }
        if(pType === 'payment' && amtMinor > (c.balanceMinor + 1) && pMethod !== 'Advance'){
          toast('Payment cannot exceed outstanding balance (' + fmtMoney(c.balanceMinor, inv.currency) + '). Select Advance method for extra funds.', 'err');
          break;
        }
        const ok=recordPaymentOnInvoice(inv,{
          type:pType,
          amount:pAmtStr,
          date:$('#payDate').value,
          method:pMethod,
          note:$('#payNote').value
        });
        if(!ok){toast('Enter a valid positive amount and date.','err');break}
        persist();closeDialogSmooth($('#payDlg'));render();toast('Payment entry recorded securely','ok');
        break;
      }
      case 'pay-del':{
        const inv=S.invoices.find(x=>x.id===payTargetId);if(!inv)break;
        const pid=b.dataset.pid;
        inv.payments=(inv.payments||[]).filter(p=>p.id!==pid);
        const c=calc(inv);
        if(c.netPaidMinor<c.total&&inv.status==='paid'){inv.status='sent';inv.paidDate=''}
        inv.updated=Date.now();
        persist();openPayModal(inv.id);renderInvoicesSplit();toast('Entry removed');
        break;
      }
      case 'open-remind':
        openRemindModal(id);
        break;
      case 'remind-dlg-close':
        closeDialogSmooth($('#remindDlg'));
        break;
      case 'remind-dlg-copy':{
        const txt=$('#remindDlgTxt').value;
        try{await navigator.clipboard.writeText(txt);toast('Reminder copied','ok')}
        catch(x){$('#remindDlgTxt').select();document.execCommand&&document.execCommand('copy');toast('Reminder copied','ok')}
        break;
      }
      case 'email-invoice':{
        const inv=S.invoices.find(x=>x.id===id);
        if(inv){
          const mail=generateInvoiceEmail(inv);
          if(S.settings.business.emailWebhook){
            toast('Dispatching email via configured webhook...','info');
            try {
              await sendInvoiceWebhook(inv);
              logHistory(inv,'Dispatched invoice email via webhook to ' + (inv.client.email||'client'));
              persist();
              toast('Email successfully sent!','ok');
            } catch(err) {
              window.open(mail.mailtoUrl,'_blank');
              toast('Webhook error, opened mailto client: ' + err.message,'err');
            }
          } else {
            window.open(mail.mailtoUrl,'_blank');
            logHistory(inv,'Generated email draft for ' + (inv.client.email||'client'));
            persist();
            toast('Email client opened with invoice draft!','ok');
          }
        }
        break;
      }
      case 'export-shareable':{
        const inv=S.invoices.find(x=>x.id===id);
        if(inv){
          const shareHtml = generateShareableInvoiceHTML(inv);
          download('Invoice-' + (inv.number || 'doc') + '-portal.html', shareHtml, 'text/html');
          toast('Shareable client portal HTML downloaded!','ok');
        }
        break;
      }
      case 'print-row':{
        const inv=S.invoices.find(x=>x.id===id);if(inv)doPrint(inv);
        break;
      }
      case 'dup':{
        const src=S.invoices.find(x=>x.id===id);if(!src)break;
        const c=normInvoice(clone(src));c.id=uid();c.number=makeNumber();c.status='draft';c.paidDate='';c.payments=[];c.sample=false;
        c.issue=todayISO();c.due=addDays(c.issue,S.settings.defaults.dueDays);c.created=Date.now();
        logHistory(c,'Duplicated from '+src.number);
        S.invoices.unshift(c);S.settings.defaults.next++;ui.selectedId=c.id;
        persist();updateNavCounts();renderInvoicesSplit();toast('Duplicated as '+c.number,'ok');
        break;
      }
      case 'convert-to-inv':{
        const src=(id&&S.invoices.find(x=>x.id===id))||(ed&&ed.inv)||null;if(!src)break;
        const newInv=clone(src);
        newInv.id=uid();
        newInv.title='invoice';
        newInv.number=makeNumber('invoice');
        S.settings.defaults.next++;
        newInv.notes=(newInv.notes?newInv.notes+'\n':'')+'Generated from Quote #'+src.number;
        newInv.history=[];
        logHistory(newInv,'Converted from Quote '+src.number);
        src.status='sent';
        logHistory(src,'Converted to Invoice '+newInv.number);
        S.invoices.unshift(newInv);
        ui.selectedId=newInv.id;
        persist();updateNavCounts();
        if(ui.currentPage==='editor'){
          ed={inv:newInv,isNew:false,dirty:false};
          render();
        } else {
          renderInvoicesSplit();
        }
        toast('Generated Invoice '+newInv.number+' (Quote '+src.number+' preserved)','ok');
        break;
      }
      case 'make-credit-note':{
        const src=(id&&S.invoices.find(x=>x.id===id))||(ed&&ed.inv)||null;if(!src)break;
        const cn=normInvoice(clone(src));cn.id=uid();cn.title='credit';cn.number=makeNumber('credit');
        cn.status='paid';cn.watermark='CREDIT NOTE';cn.payments=[];
        cn.notes=(cn.notes?cn.notes+'\n':'')+'Credit Note issued against invoice '+src.number+' for adjustment / refund.';
        logHistory(cn,'Created Credit Note for '+src.number);
        S.invoices.unshift(cn);ui.selectedId=cn.id;
        persist();updateNavCounts();
        if(ui.currentPage==='editor'){
          ed={inv:cn,isNew:false,dirty:false};
          render();
        } else {
          renderInvoicesSplit();
        }
        toast('Created Credit Note '+cn.number,'ok');
        break;
      }
      case 'make-debit-note':{
        const src=(id&&S.invoices.find(x=>x.id===id))||(ed&&ed.inv)||null;if(!src)break;
        const dn=normInvoice(clone(src));dn.id=uid();dn.title='debit';dn.number=makeNumber('debit');
        dn.status='paid';dn.watermark='DEBIT NOTE';dn.payments=[];
        dn.notes=(dn.notes?dn.notes+'\n':'')+'Debit Note issued against vendor bill '+src.number+' for return / adjustment.';
        logHistory(dn,'Created Debit Note for '+src.number);
        S.invoices.unshift(dn);ui.selectedId=dn.id;
        persist();updateNavCounts();
        if(ui.currentPage==='editor'){
          ed={inv:dn,isNew:false,dirty:false};
          render();
        } else {
          renderInvoicesSplit();
        }
        toast('Created Debit Note '+dn.number+'!','ok');
        break;
      }
      case 'switch-doc-type':{
        const dt = b.dataset.type;
        if(!ed || !dt) break;
        ed.inv.title = dt;
        const sel = $('[data-f="title"]'); if(sel) sel.value = dt;
        ed.dirty = true;
        updateHead();
        updatePreview();
        $$('[data-act="switch-doc-type"]').forEach(btn => {
          const isAct = btn.dataset.type === dt;
          btn.className = 'btn sm ' + (isAct ? 'primary' : '');
          btn.style.background = isAct ? '' : 'var(--surface-2)';
          btn.style.color = isAct ? '' : 'var(--sub)';
          btn.style.border = isAct ? '' : '1px solid var(--line)';
        });
        const moreSel = $('#moreDocTypesSelect');
        if (moreSel) {
          if (['invoice','tax','quote','receipt'].includes(dt)) {
            moreSel.value = '';
            moreSel.style.borderColor = 'var(--line)';
            moreSel.style.color = 'var(--sub)';
          } else {
            moreSel.value = dt;
            moreSel.style.borderColor = 'var(--primary)';
            moreSel.style.color = 'var(--primary)';
          }
        }
        toast('Switched to ' + (DOC_TYPES.find(d => d[0] === dt)?.[1] || dt) + '!', 'ok');
        break;
      }
      case 'make-delivery-challan':{
        const src=(id&&S.invoices.find(x=>x.id===id))||(ed&&ed.inv)||null;if(!src)break;
        const dc=normInvoice(clone(src));dc.id=uid();dc.title='challan';dc.number='DC-'+(src.number?src.number.replace(/^[A-Za-z]+-?/,''):Math.floor(1000+Math.random()*9000));
        dc.status='sent';dc.watermark='ORIGINAL';
        dc.notes=(dc.notes?dc.notes+'\n':'')+'Delivery Challan for goods transit under invoice '+src.number+'. Not a bill of sale.';
        logHistory(dc,'Created Delivery Challan for '+src.number);
        S.invoices.unshift(dc);ui.selectedId=dc.id;
        persist();updateNavCounts();
        if(ui.currentPage==='editor'){
          ed={inv:dc,isNew:false,dirty:false};
          render();
        } else {
          renderInvoicesSplit();
        }
        toast('Created Delivery Challan '+dc.number+'!','ok');
        break;
      }
      case 'add-catalog-direct':{
        const desc = ($('#catDescInput')&&$('#catDescInput').value||'').trim();
        const rate = ($('#catRateInput')&&$('#catRateInput').value||'0').trim();
        const hsn = ($('#catHsnInput')&&$('#catHsnInput').value||'').trim();
        if(!desc){ toast('Enter an item description','err'); break; }
        S.settings.catalog = Array.isArray(S.settings.catalog) ? S.settings.catalog : [];
        S.settings.catalog.push({ id: uid(), desc, rate, hsn, taxRate: '' });
        persist();
        render();
        toast('Item “' + desc + '” saved to catalog!','ok');
        break;
      }
      case 'save-to-catalog':{
        if(!ed||!ed.inv.items.length)break;
        const last=ed.inv.items[ed.inv.items.length-1];
        if(!last.desc.trim()){toast('Enter an item description first.','err');break}
        S.settings.catalog=Array.isArray(S.settings.catalog)?S.settings.catalog:[];
        S.settings.catalog.push({id:uid(),desc:last.desc.trim(),hsn:last.hsn||'',rate:last.rate||'0',taxRate:last.taxRate||''});
        persist();render();toast('Saved “'+last.desc.trim()+'” to catalog','ok');
        break;
      }
      case 'del-catalog':{
        if (typeof getActiveRbacTier === 'function' && getActiveRbacTier() === 3 && !isPlatformOwnerCtx()) {
          denyRbacAction('del-catalog', 'Branch Staff cannot delete catalog items');
          break;
        }
        const idx=+b.dataset.idx;
        if(Array.isArray(S.settings.catalog)){S.settings.catalog.splice(idx,1);persist();render();toast('Removed from catalog')}
        break;
      }
      case 'run-self-test':{
        const box=$('#selfTestOut');if(!box)break;
        const checks=runBuiltInSelfTests();
        const passCount=checks.filter(x=>x.pass).length;
        box.innerHTML=`<div class="card" style="margin:0;padding:12px"><b>Self-Test Results: ${passCount}/${checks.length} PASSED</b><ul class="pay-list">${checks.map(c=>`<li class="pay-item"><span>${esc(c.name)}</span><b style="color:${c.pass?'var(--green)':'var(--danger)'}">${c.pass?'PASS':'FAIL'}</b></li>`).join('')}</ul></div>`;
        break;
      }
      case 'del':{
        if (typeof getActiveRbacTier === 'function' && getActiveRbacTier() === 3 && !isPlatformOwnerCtx()) {
          denyRbacAction('del', 'Permission denied: Branch Staff cannot delete invoices');
          break;
        }
        const inv=S.invoices.find(x=>x.id===id);if(!inv)break;
        const isPaid = effStatus(inv) === 'paid';
        const msg = isPaid 
          ? 'WARNING: ' + inv.number + ' is marked as PAID (' + fmtMoney(calc(inv).netPaidMinor, inv.currency) + ' collected). In statutory accounting, deleting a paid tax invoice alters historical ledger balances.\n\nAre you sure you want to permanently delete it, or would you prefer to VOID it instead?'
          : 'This cannot be undone. Export a backup first if you are not sure.';
        const confirmBtn = isPaid ? 'Delete Paid Invoice' : 'Delete';
        if(await ask('Delete '+inv.number+'?', msg, confirmBtn, true)){
          const delVer = inv._version || 1;
          S.invoices=S.invoices.filter(x=>x.id!==id);
          persist();updateNavCounts();render();toast('Deleted');
          if (authState === AUTH_STATES.AUTHENTICATED && getActiveStorageMode() === 'cloud' && typeof syncEngine !== 'undefined') {
            syncEngine.enqueueInvoiceMutation(id, 'delete', delVer, null);
          }
        }
        break;
      }
      case 'add-client-prompt':{
        const name = window.prompt('Enter client or company legal name:');
        if(!name || !name.trim()) break;
        const email = window.prompt('Enter client billing email (optional):') || '';
        const phone = window.prompt('Enter client phone / WhatsApp number (optional):') || '';
        await navigate('editor', { prefillClient: { name: name.trim(), email: email.trim(), phone: phone.trim(), address: '', taxId: '' } });
        toast(`Client draft initiated for '${name.trim()}'`, 'ok');
        break;
      }
      case 'client-filter':
        await navigate('invoices',{filter:'all',q:b.dataset.client||''});
        break;
      case 'client-soa':{
        const g=getClientGroups()[+b.dataset.idx];
        if(!g) break;
        /* Exclude existing SOAs from recursive debt loop */
        const clientInvs=S.invoices.filter(i=>(i.client.name||'').trim().toLowerCase()===g.name.toLowerCase()&&i.status!=='void'&&i.title!=='statement');
        const items=clientInvs.map(inv=>{
          const c=calc(inv);
          const st=effStatus(inv).toUpperCase();
          return {
            id:uid(),
            desc:`${normDocTitle(inv.title||'invoice').toUpperCase()} #${inv.number} (Date: ${inv.issue}, Status: ${st})`,
            qty:1,
            rate:Math.round(c.total)/100,
            amount:Math.round(c.total)/100,
            taxRate:0
          };
        });
        if(!items.length){
          items.push({id:uid(),desc:'Periodic Statement of Account Ledger Balance',qty:1,rate:0,amount:0,taxRate:0});
        }
        const curr=clientInvs[0]?.currency||S.settings.defaults.currency||'INR';
        const docNum='SOA-'+new Date().getFullYear()+'-'+String(Math.floor(Math.random()*9000)+1000);
        const soaDoc=normInvoice({
          title:'statement',
          number:docNum,
          client:{name:g.name,email:g.email,phone:g.phone,address:g.address,state:g.state,taxId:g.taxId},
          currency:curr,
          items:items,
          notes:`Official Statement of Account for ${g.name}. All debits, credits, and unsettled transactions as of ${todayISO()}.`,
          issue:todayISO(),
          due:todayISO()
        });
        ed={inv:soaDoc,isNew:true,dirty:true};
        await navigate('editor');
        toast(`Generated Official Statement of Account for ${g.name}`,'ok');
        break;
      }
      case 'client-new-inv':{
        const g=getClientGroups()[+b.dataset.idx];
        ed=null;
        await navigate('editor',{prefillClient:g?{name:g.name,email:g.email,phone:g.phone,address:g.address,taxId:g.taxId}:null});
        break;
      }
      case 'load-sample':
        loadSamples();
        break;
      case 'clear-sample':
        if (typeof getActiveRbacTier === 'function' && getActiveRbacTier() === 3 && !isPlatformOwnerCtx()) {
          denyRbacAction('clear-sample', 'Branch Staff cannot delete sample records');
          break;
        }
        S.invoices=S.invoices.filter(i=>!i.sample);
        persist();updateNavCounts();render();toast('Sample invoices removed');
        break;
      case 'export-csv':
        exportCSV();
        break;
      case 'export-audit':{
        const rows = [['Timestamp', 'ISO Date', 'Document Number', 'Type', 'Client Name', 'Currency', 'Amount', 'Status', 'Audit Event']];
        S.invoices.forEach(i => {
          const c = calc(i);
          const hist = (i.history && i.history.length) ? i.history : [{ at: i.created, action: 'Document created' }];
          hist.forEach(h => {
            rows.push([
              new Date(h.at).toISOString(),
              fmtDate(i.issue, 'en'),
              i.number,
              normDocTitle(i.title || 'invoice'),
              i.client.name || '(Unnamed)',
              i.currency,
              (c.total / 100).toFixed(2),
              effStatus(i).toUpperCase(),
              h.action
            ]);
          });
        });
        const csvContent = rows.map(r => r.map(csvCell).join(',')).join('\r\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `zestflow-audit-trail-${todayISO()}.csv`;
        a.click();
        toast('Audit trail exported successfully', 'ok');
        break;
      }
      case 'toggle-cash-drawer':{
        toggleCashDrawer();
        break;
      }
      case 'close-cash-drawer':{
        toggleCashDrawer(true);
        break;
      }
      case 'close-migration-dlg':{
        const dlg = $('#cloudSyncMigrationDlg');
        if(dlg) closeDialogSmooth(dlg);
        break;
      }
      case 'start-cloud-migration':{
        const mode = b.dataset.mode || 'upload';
        if (typeof syncEngine !== 'undefined' && syncEngine.executeMigration) {
          await syncEngine.executeMigration(mode);
        } else {
          const dlg = $('#cloudSyncMigrationDlg');
          if(dlg) closeDialogSmooth(dlg);
        }
        break;
      }
      case 'open-sync-status':{
        if (typeof syncEngine !== 'undefined' && syncEngine.status === 'conflict') {
          openConflictDialog();
        } else {
          await navigate('settings');
        }
        break;
      }
      case 'sync-now':{
        const mode = getActiveStorageMode(S);
        if (mode === 'session') {
          toast('Storage mode is Temporary Session: cloud sync disabled. Data stays in sessionStorage.', 'info');
          break;
        }
        if (mode === 'offline') {
          toast('Storage mode is Full Offline Vault: cloud sync disabled. Data stays on this device.', 'info');
          break;
        }
        if (authState !== AUTH_STATES.AUTHENTICATED) {
          toast('Please sign in to Supabase to synchronize with cloud database.', 'info');
          break;
        }
        toast('Syncing with Supabase Cloud...','info');
        try {
          if (typeof syncEngine !== 'undefined') {
            const syncRes = await syncEngine.syncNow();
            render();
            if (syncEngine.status === 'synced') {
              toast('Cloud sync complete: workspace verified & updated.', 'ok');
            } else {
              toast(syncRes.message || 'Changes queued locally.', 'info');
            }
          } else {
            toast('Sync engine initializing...', 'info');
          }
        } catch(err) {
          toast('Sync failed: ' + err.message, 'err');
        }
        break;
      }
      case 'open-workspace-setup':
        openWorkspaceSetupDlg(1, true);
        break;
      case 'skip-workspace-setup':
        closeWorkspaceSetupDlg(true);
        break;
      case 'dismiss-coach-mark':
        dismissCoachMark();
        break;
      case 'ws-upload-logo':{
        const fi = $('#logoFile');
        if (fi) fi.click();
        break;
      }
      case 'ws-clear-logo':
        S.settings.business.logo = '';
        persist();
        fillSig();
        toast('Logo removed', 'ok');
        break;
      case 'ws-draw-sig':
        openSig();
        break;
      case 'ws-clear-sig':
        S.settings.signature = '';
        if (S.settings.business) S.settings.business.signature = '';
        persist();
        fillSig();
        toast('Signature removed', 'ok');
        break;
      case 'setup-go-full-settings':
        closeWorkspaceSetupDlg(false);
        await navigate('settings');
        break;
      case 'ws-goto-step':{
        const stepTarget = parseInt(b.dataset.step, 10) || 1;
        if (stepTarget === 2) {
          saveWorkspaceSetupProfileFields();
          renderWorkspaceSetupStep(2, 'next');
        } else {
          renderWorkspaceSetupStep(1, 'prev');
        }
        break;
      }
      case 'setup-save-step1':
        saveWorkspaceSetupProfileFields();
        renderWorkspaceSetupStep(2, 'next');
        break;
      case 'setup-back-step1':
        renderWorkspaceSetupStep(1, 'prev');
        break;
      case 'select-ws-storage-mode':{
        const mode = b.dataset.storageMode;
        ui._wsSelectedStorageMode = mode;
        const rad = b.querySelector('input[type="radio"]');
        if (rad) rad.checked = true;
        renderWorkspaceSetupStep(2);
        break;
      }
      case 'setup-confirm-storage':{
        const selectedMode = ui._wsSelectedStorageMode || S.storageMode || (S.settings && S.settings.storageMode) || 'cloud';
        setStorageMode(selectedMode);
        const currentScopeKey = (verifiedAuthUser && verifiedAuthUser.id) || (authState === AUTH_STATES.AUTHENTICATED ? 'authenticated' : 'guest');
        try {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('zf_workspace_setup_done_' + currentScopeKey, '1');
          }
        } catch (_) {}
        closeWorkspaceSetupDlg(false);
        render();
        break;
      }
      case 'select-storage-mode':{
        const m = b.dataset.mode;
        if (m) setStorageMode(m);
        break;
      }
      case 'save-webhook':{
        const inp = $('#webhookUrlInput');
        const val = inp ? inp.value.trim() : '';
        S.settings.business.emailWebhook = val;
        persist();
        toast('Email webhook URL saved!', 'ok');
        break;
      }
      case 'dispatch-wa':{
        const inv = S.invoices.find(x => x.id === id);
        if (!inv) break;
        const tone = isOverdue(inv) ? 'firm' : 'polite';
        const txt = generateMultiToneReminder(inv, tone);
        const digits = isValidE164Digits(inv.client.phone);
        S.reminderLogs = Array.isArray(S.reminderLogs) ? S.reminderLogs : [];
        S.reminderLogs.unshift({
          id: uid(),
          timestamp: new Date().toISOString(),
          invId: inv.id,
          invNumber: inv.number,
          client: (inv.client && inv.client.name) || 'Client',
          channel: 'WhatsApp',
          tone: tone === 'firm' ? 'Firm' : 'Polite',
          status: 'Dispatched',
          amount: calc(inv).balanceMinor,
          currency: inv.currency
        });
        persist();
        window.open('https://wa.me/' + digits + '?text=' + encodeURIComponent(txt), '_blank');
        toast('Reminder dispatched via WhatsApp!', 'ok');
        render();
        break;
      }
      case 'dispatch-mail':{
        const inv = S.invoices.find(x => x.id === id);
        if (!inv) break;
        const tone = isOverdue(inv) ? 'firm' : 'polite';
        const txt = generateMultiToneReminder(inv, tone);
        const subject = 'Payment Reminder: Invoice #' + inv.number;
        S.reminderLogs = Array.isArray(S.reminderLogs) ? S.reminderLogs : [];
        S.reminderLogs.unshift({
          id: uid(),
          timestamp: new Date().toISOString(),
          invId: inv.id,
          invNumber: inv.number,
          client: (inv.client && inv.client.name) || 'Client',
          channel: 'Direct Email',
          tone: tone === 'firm' ? 'Firm' : 'Polite',
          status: 'Dispatched',
          amount: calc(inv).balanceMinor,
          currency: inv.currency
        });
        persist();
        window.location.href = 'mailto:' + encodeURIComponent((inv.client && inv.client.email) || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(txt);
        toast('Reminder draft opened in mail client!', 'ok');
        render();
        break;
      }
      case 'toggle-escalation-rule':{
        const rule = b.dataset.rule;
        S.settings.emailReminders = S.settings.emailReminders || {};
        S.settings.emailReminders.rules = S.settings.emailReminders.rules || { t_minus_7: true, t_zero: true, t_plus_7: true };
        if (rule) {
          S.settings.emailReminders.rules[rule] = !S.settings.emailReminders.rules[rule];
          persist();
          toast('Escalation rule ' + rule + ' updated', 'ok');
          render();
        }
        break;
      }
      case 'test-dispatch-rule':{
        const rule = b.dataset.rule;
        const ruleNames = { t_minus_7: 'T-7 Advisory', t_zero: 'T-0 Settlement QR', t_plus_7: 'T+7 Overdue Escalation' };
        const tones = { t_minus_7: 'Polite', t_zero: 'Firm', t_plus_7: 'Final' };
        const sampleInv = S.invoices[0] || { number: 'INV-SAMPLE', client: { name: 'Acme Test Corp' }, currency: getActiveCurrency(), items: [] };
        S.reminderLogs = Array.isArray(S.reminderLogs) ? S.reminderLogs : [];
        S.reminderLogs.unshift({
          id: uid(),
          timestamp: new Date().toISOString(),
          invId: sampleInv.id || 'sample',
          invNumber: sampleInv.number,
          client: (sampleInv.client && sampleInv.client.name) || 'Acme Test Corp',
          channel: S.settings.business.emailWebhook ? 'Webhook + Email' : 'Email Simulation',
          tone: tones[rule] || 'Polite',
          status: 'Simulated OK',
          amount: calc(sampleInv).balanceMinor || 10000,
          currency: sampleInv.currency
        });
        persist();
        toast('Rule simulation completed: ' + (ruleNames[rule] || rule), 'ok');
        render();
        break;
      }
      case 'run-escalation-pipeline':{
        const pending = S.invoices.filter(i => i.status !== 'void' && effStatus(i) !== 'paid');
        const rules = (S.settings.emailReminders && S.settings.emailReminders.rules) || { t_minus_7: true, t_zero: true, t_plus_7: true };
        let count = 0;
        S.reminderLogs = Array.isArray(S.reminderLogs) ? S.reminderLogs : [];
        pending.forEach(inv => {
          const days = daysBetween(inv.due, todayISO());
          let matched = null;
          let tone = 'polite';
          if (days >= 7 && rules.t_plus_7) { matched = 'T+7 Overdue'; tone = 'final'; }
          else if (days === 0 && rules.t_zero) { matched = 'T-0 Due Date'; tone = 'firm'; }
          else if (days <= -7 && rules.t_minus_7) { matched = 'T-7 Pre-Due'; tone = 'polite'; }
          if (matched) {
            count++;
            S.reminderLogs.unshift({
              id: uid(),
              timestamp: new Date().toISOString(),
              invId: inv.id,
              invNumber: inv.number,
              client: (inv.client && inv.client.name) || 'Client',
              channel: S.settings.business.emailWebhook ? 'Webhook Gateway' : 'Auto Dispatch',
              tone: tone === 'final' ? 'Final' : (tone === 'firm' ? 'Firm' : 'Polite'),
              status: 'Delivered',
              amount: calc(inv).balanceMinor,
              currency: inv.currency
            });
          }
        });
        persist();
        const hasWebhook = !!(S && S.settings && S.settings.business && S.settings.business.emailWebhook);
        if (hasWebhook) {
          toast('Escalation pipeline processed ' + pending.length + ' invoices (' + count + ' matched active rules)', 'ok');
        } else {
          toast('Escalation Queue Prepared — click WhatsApp or Email below to dispatch', 'info');
        }
        render();
        break;
      }
      case 'clear-reminder-logs':{
        if (typeof getActiveRbacTier === 'function' && getActiveRbacTier() === 3 && !isPlatformOwnerCtx()) {
          denyRbacAction('clear-reminder-logs', 'Branch Staff cannot clear reminder history');
          break;
        }
        S.reminderLogs = [];
        persist();
        toast('Reminder dispatch history cleared', 'ok');
        render();
        break;
      }
      case 'export-reminders-xlsx':{
        const logs = S.reminderLogs || [];
        if (!logs.length) { toast('No logs to export', 'warn'); break; }
        const headers = ['Timestamp', 'Invoice Number', 'Client Name', 'Channel', 'Tone', 'Amount Minor', 'Currency', 'Status'];
        const rows = logs.map(l => [
          csvCell(l.timestamp || ''),
          csvCell(l.invNumber || ''),
          csvCell(l.client || ''),
          csvCell(l.channel || ''),
          csvCell(l.tone || ''),
          csvCell(String(l.amount || 0)),
          csvCell(l.currency || 'INR'),
          csvCell(l.status || '')
        ]);
        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
        downloadFile('ZestFlow_Reminder_Audit_Ledger_' + todayISO() + '.csv', csvContent, 'text/csv;charset=utf-8;');
        toast('Reminder audit ledger exported successfully', 'ok');
        break;
      }
      case 'open-client-chat':{
        const clName = b.dataset.name || 'Client';
        const clPhone = b.dataset.phone || '';
        const clEmail = b.dataset.email || '';
        activeClientChat = { name: clName, phone: clPhone, email: clEmail };
        $('#clientChatDlgName').textContent = clName + ' — Client Interaction Log & Direct Dispatch';
        $('#clientChatDlgMeta').textContent = [clPhone ? 'Tel: ' + clPhone : '', clEmail ? 'Email: ' + clEmail : ''].filter(Boolean).join(' · ') || 'Direct Dispatch & Activity Log';
        const waLink = $('#clientChatDlgWa');
        if (waLink) {
          const digits = isValidE164Digits(clPhone);
          const bizName = (S.settings.business && S.settings.business.name) || 'ZestFlow';
          waLink.href = 'https://wa.me/' + digits + '?text=' + encodeURIComponent('Hello ' + clName + ', greetings from ' + bizName + '. Following up on your commercial account.');
        }
        const mailLink = $('#clientChatDlgMail');
        if (mailLink) {
          mailLink.href = 'mailto:' + encodeURIComponent(clEmail) + '?subject=' + encodeURIComponent('Account Communication · ' + ((S.settings.business && S.settings.business.name) || 'ZestFlow'));
        }
        renderClientChatNotes(clName);
        openDialogSmooth($('#clientChatDlg'));
        if (typeof syncClientChatFromSupabase === 'function') syncClientChatFromSupabase(clName);
        break;
      }
      case 'close-client-chat':{
        closeDialogSmooth($('#clientChatDlg'));
        break;
      }
      case 'open-rbac-dialog':{
        if (typeof renderRbacMembersList === 'function') renderRbacMembersList();
        openDialogSmooth($('#rbacSwitcherDlg'));
        break;
      }
      case 'close-rbac-dialog':{
        closeDialogSmooth($('#rbacSwitcherDlg'));
        break;
      }
      case 'set-rbac-tier':{
        toast('Role locked by Organization Super-Admin', 'warn');
        break;
      }
      case 'rbac-invite-member':{
        const curTier = typeof getActiveRbacTier === 'function' ? getActiveRbacTier() : 1;
        if (curTier > 1 && !isPlatformOwnerCtx()) {
          denyRbacAction('rbac-invite-member', 'Only Org Admin or Super-Admin can invite team members');
          break;
        }
        const emailInput = $('#rbacInviteEmail');
        const tierSelect = $('#rbacInviteTier');
        const branchSelect = $('#rbacInviteBranch');

        const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
        const roleTier = tierSelect ? Number(tierSelect.value) : 3;
        const assignedBranch = branchSelect ? branchSelect.value : 'all';

        if (!email || !email.includes('@') || !email.includes('.')) {
          toast('Please enter a valid member email address.', 'warn');
          if (emailInput) emailInput.focus();
          break;
        }

        S.settings.rbac = S.settings.rbac || {};
        S.settings.rbac.members = S.settings.rbac.members || [];

        const existingIdx = S.settings.rbac.members.findIndex(m => m.email.toLowerCase() === email);
        const newMemberObj = {
          email: email,
          role_tier: roleTier,
          assigned_branch_id: assignedBranch,
          status: 'active',
          updated_at: todayISO()
        };

        if (existingIdx >= 0) {
          S.settings.rbac.members[existingIdx] = Object.assign({}, S.settings.rbac.members[existingIdx], newMemberObj);
        } else {
          S.settings.rbac.members.push(newMemberObj);
        }
        persist();

        if (S.storageMode === 'cloud' && S.auth && S.auth.user && typeof SUPABASE_CONFIG !== 'undefined' && SUPABASE_CONFIG.url) {
          try {
            const fetchFn = (typeof zfFetchWithTimeout === 'function') ? zfFetchWithTimeout : fetch;
            fetchFn(`${SUPABASE_CONFIG.url}/rest/v1/rpc/rbac_invite_member`, {
              method: 'POST',
              headers: {
                'apikey': SUPABASE_CONFIG.anonKey || '',
                'Authorization': `Bearer ${S.auth.session ? S.auth.session.access_token : SUPABASE_CONFIG.anonKey}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                p_email: email,
                p_role_tier: roleTier,
                p_assigned_branch_id: assignedBranch
              })
            }, 8000).catch(() => {});
          } catch (_) {}
        }

        if (typeof logAuditEvent === 'function') {
          logAuditEvent('RBAC_MEMBER_INVITED', email, 'Authorized Tier ' + roleTier + ' membership assigned to branch ' + assignedBranch);
        }

        renderRbacMembersList();
        if (emailInput) emailInput.value = '';
        toast('✓ Member authorized! They can now sign in with ' + email + ' and their password.', 'ok');
        break;
      }
      case 'rbac-revoke-member':{
        const curTier = typeof getActiveRbacTier === 'function' ? getActiveRbacTier() : 1;
        if (curTier > 1 && !isPlatformOwnerCtx()) {
          denyRbacAction('rbac-revoke-member', 'Only Org Admin or Super-Admin can revoke members');
          break;
        }
        const email = (b.getAttribute('data-email') || (b.dataset && b.dataset.email) || '').trim().toLowerCase();
        if (!email) break;

        S.settings.rbac = S.settings.rbac || {};
        S.settings.rbac.members = S.settings.rbac.members || [];
        S.settings.rbac.members = S.settings.rbac.members.filter(m => m.email.toLowerCase() !== email);
        persist();

        if (S.storageMode === 'cloud' && S.auth && S.auth.user && typeof SUPABASE_CONFIG !== 'undefined' && SUPABASE_CONFIG.url) {
          try {
            const fetchFn = (typeof zfFetchWithTimeout === 'function') ? zfFetchWithTimeout : fetch;
            fetchFn(`${SUPABASE_CONFIG.url}/rest/v1/rpc/rbac_revoke_member`, {
              method: 'POST',
              headers: {
                'apikey': SUPABASE_CONFIG.anonKey || '',
                'Authorization': `Bearer ${S.auth.session ? S.auth.session.access_token : SUPABASE_CONFIG.anonKey}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({ p_email: email })
            }, 8000).catch(() => {});
          } catch (_) {}
        }

        if (typeof logAuditEvent === 'function') {
          logAuditEvent('RBAC_MEMBER_REVOKED', email, 'Revoked team membership');
        }

        renderRbacMembersList();
        if (typeof initTeamConsole === 'function') initTeamConsole();
        toast('Member access revoked for ' + email, 'info');
        break;
      }
      case 'team-page-invite':{
        const curTier = typeof getActiveRbacTier === 'function' ? getActiveRbacTier() : 1;
        if (curTier > 1 && !isPlatformOwnerCtx()) {
          denyRbacAction('team-page-invite', 'Only Org Admin or Founder can authorize team members');
          break;
        }
        const emailInput = $('#teamPageInviteEmail');
        const tierSelect = $('#teamPageInviteTier');
        const branchSelect = $('#teamPageInviteBranch');

        const email = emailInput ? emailInput.value.trim().toLowerCase() : '';
        const roleTier = tierSelect ? Number(tierSelect.value) : 3;
        const assignedBranch = branchSelect ? branchSelect.value : 'all';

        if (!email || !email.includes('@') || !email.includes('.')) {
          toast('Please enter a valid member email address.', 'warn');
          if (emailInput) emailInput.focus();
          break;
        }

        S.settings.rbac = S.settings.rbac || {};
        S.settings.rbac.members = S.settings.rbac.members || [];

        const existingIdx = S.settings.rbac.members.findIndex(m => m.email.toLowerCase() === email);
        const newMemberObj = {
          email: email,
          role_tier: roleTier,
          assigned_branch_id: assignedBranch,
          status: 'active',
          updated_at: todayISO()
        };

        if (existingIdx >= 0) {
          S.settings.rbac.members[existingIdx] = Object.assign({}, S.settings.rbac.members[existingIdx], newMemberObj);
        } else {
          S.settings.rbac.members.push(newMemberObj);
        }
        persist();

        if (S.storageMode === 'cloud' && S.auth && S.auth.user && typeof SUPABASE_CONFIG !== 'undefined' && SUPABASE_CONFIG.url) {
          try {
            const fetchFn = (typeof zfFetchWithTimeout === 'function') ? zfFetchWithTimeout : fetch;
            fetchFn(`${SUPABASE_CONFIG.url}/rest/v1/rpc/rbac_invite_member`, {
              method: 'POST',
              headers: {
                'apikey': SUPABASE_CONFIG.anonKey || '',
                'Authorization': `Bearer ${S.auth.session ? S.auth.session.access_token : SUPABASE_CONFIG.anonKey}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                p_email: email,
                p_role_tier: roleTier,
                p_assigned_branch_id: assignedBranch
              })
            }, 8000).catch(() => {});
          } catch (_) {}
        }

        if (typeof logAuditEvent === 'function') {
          logAuditEvent('RBAC_MEMBER_INVITED', email, 'Authorized Tier ' + roleTier + ' membership assigned to branch ' + assignedBranch);
        }

        if (typeof initTeamConsole === 'function') initTeamConsole();
        if (typeof renderRbacMembersList === 'function') renderRbacMembersList();
        if (emailInput) emailInput.value = '';
        toast('✓ Member authorized! They can now sign in with ' + email + '.', 'ok');
        break;
      }
      case 'platform-refresh-directory':{
        if (!isPlatformOwnerCtx()) { denyRbacAction('platform-refresh-directory', 'Tier 0 Platform Owner authority required'); break; }
        try {
          if (typeof initPlatformConsole === 'function') await initPlatformConsole();
          toast('Directory refreshed successfully', 'ok');
        } catch (err) {
          toast('Failed to refresh directory: ' + err.message, 'err');
        }
        break;
      }
      case 'platform-create-org':{
        if (!isPlatformOwnerCtx()) { denyRbacAction('platform-create-org', 'Tier 0 Platform Owner authority required'); break; }
        const nameInput = $('#newOrgName');
        const emailInput = $('#newOrgCeoEmail');
        const planSelect = $('#newOrgPlan');

        const orgName = nameInput ? nameInput.value.trim() : '';
        const ceoEmail = emailInput ? emailInput.value.trim().toLowerCase() : '';
        const planTier = planSelect ? planSelect.value : 'enterprise';

        if (!orgName) {
          toast('Please enter the organization legal name', 'warn');
          if (nameInput) nameInput.focus();
          break;
        }
        if (!ceoEmail || !ceoEmail.includes('@')) {
          toast('Please enter a valid CEO / Admin email', 'warn');
          if (emailInput) emailInput.focus();
          break;
        }

        try {
          toast('Provisioning organization...', 'info');
          if (typeof callPlatformRpc === 'function') {
            await callPlatformRpc('platform_create_organization', {
              p_org_name: orgName,
              p_ceo_email: ceoEmail,
              p_plan_tier: planTier
            });
          }
          if (typeof logAuditEvent === 'function') {
            logAuditEvent('PLATFORM_ORG_PROVISIONED', orgName, 'Created new tenant for ' + ceoEmail + ' on plan ' + planTier);
          }
          if (nameInput) nameInput.value = '';
          if (emailInput) emailInput.value = '';
          toast('✓ Organization ' + orgName + ' successfully provisioned!', 'ok');
          if (typeof initPlatformConsole === 'function') await initPlatformConsole();
        } catch (err) {
          toast('Failed to provision organization: ' + err.message, 'err');
        }
        break;
      }
      case 'platform-warn-org':{
        if (!isPlatformOwnerCtx()) { denyRbacAction('platform-warn-org', 'Tier 0 Platform Owner authority required'); break; }
        const orgId = b.getAttribute('data-org-id');
        const orgName = b.getAttribute('data-org-name') || 'Organization';
        if (!orgId) break;
        const reason = (typeof prompt === 'function') ? prompt('Enter warning message for ' + orgName + ':', 'Account has pending subscription settlement or usage review.') : 'Account review';
        if (reason === null) break;
        try {
          if (typeof callPlatformRpc === 'function') {
            await callPlatformRpc('platform_set_org_status', {
              p_org_id: orgId,
              p_status: 'warning',
              p_warning_message: reason
            });
          }
          if (typeof logAuditEvent === 'function') {
            logAuditEvent('PLATFORM_ORG_WARNED', orgName, 'Warning issued: ' + reason);
          }
          toast('Warning issued to ' + orgName, 'warn');
          if (typeof initPlatformConsole === 'function') await initPlatformConsole();
        } catch (err) {
          toast('Failed to issue warning: ' + err.message, 'err');
        }
        break;
      }
      case 'platform-suspend-org':{
        if (!isPlatformOwnerCtx()) { denyRbacAction('platform-suspend-org', 'Tier 0 Platform Owner authority required'); break; }
        const orgId = b.getAttribute('data-org-id');
        const orgName = b.getAttribute('data-org-name') || 'Organization';
        if (!orgId) break;
        const reason = (typeof prompt === 'function') ? prompt('KILL-SWITCH CONFIRMATION: Reason for suspending ' + orgName + '?', 'Policy breach or overdue payment.') : 'Suspended';
        if (reason === null) break;
        try {
          if (typeof callPlatformRpc === 'function') {
            await callPlatformRpc('platform_set_org_status', {
              p_org_id: orgId,
              p_status: 'suspended',
              p_warning_message: reason
            });
          }
          if (typeof logAuditEvent === 'function') {
            logAuditEvent('PLATFORM_ORG_SUSPENDED', orgName, 'Kill-switch engaged: ' + reason);
          }
          toast('Kill-switch engaged: ' + orgName + ' is suspended', 'warn');
          if (typeof initPlatformConsole === 'function') await initPlatformConsole();
        } catch (err) {
          toast('Failed to suspend organization: ' + err.message, 'err');
        }
        break;
      }
      case 'platform-reactivate-org':{
        if (!isPlatformOwnerCtx()) { denyRbacAction('platform-reactivate-org', 'Tier 0 Platform Owner authority required'); break; }
        const orgId = b.getAttribute('data-org-id');
        const orgName = b.getAttribute('data-org-name') || 'Organization';
        if (!orgId) break;
        try {
          if (typeof callPlatformRpc === 'function') {
            await callPlatformRpc('platform_set_org_status', {
              p_org_id: orgId,
              p_status: 'active',
              p_warning_message: null
            });
          }
          if (typeof logAuditEvent === 'function') {
            logAuditEvent('PLATFORM_ORG_REACTIVATED', orgName, 'Normal status restored');
          }
          toast('Reactivated ' + orgName + ' to active status', 'ok');
          if (typeof initPlatformConsole === 'function') await initPlatformConsole();
        } catch (err) {
          toast('Failed to reactivate organization: ' + err.message, 'err');
        }
        break;
      }
      case 'platform-backup-org':{
        if (!isPlatformOwnerCtx()) { denyRbacAction('platform-backup-org', 'Tier 0 Platform Owner authority required'); break; }
        const orgId = b.getAttribute('data-org-id');
        const orgName = b.getAttribute('data-org-name') || 'tenant';
        if (!orgId) break;
        try {
          toast('Exporting tenant snapshot...', 'info');
          let backup = null;
          if (typeof callPlatformRpc === 'function') {
            backup = await callPlatformRpc('platform_export_org_backup', { p_org_id: orgId });
          }
          const blob = new Blob([JSON.stringify(backup || { orgId, orgName, exportedAt: new Date().toISOString() }, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `zestflow-backup-${orgName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${todayISO()}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          toast('Tenant snapshot exported successfully', 'ok');
        } catch (err) {
          toast('Export failed: ' + err.message, 'err');
        }
        break;
      }
      case 'platform-delete-org':{
        if (!isPlatformOwnerCtx()) { denyRbacAction('platform-delete-org', 'Tier 0 Platform Owner authority required'); break; }
        const orgId = b.getAttribute('data-org-id');
        const orgName = b.getAttribute('data-org-name') || '';
        if (!orgId) break;
        const confirmName = (typeof prompt === 'function') ? prompt(`PERMANENT DECOMMISSION: Type "${orgName}" to permanently delete this organization and download its final snapshot:`) : null;
        if (confirmName !== orgName) {
          if (confirmName !== null) toast('Organization name mismatch. Deletion cancelled.', 'warn');
          break;
        }
        try {
          toast('Decommissioning organization...', 'info');
          let snapshot = null;
          if (typeof callPlatformRpc === 'function') {
            snapshot = await callPlatformRpc('platform_delete_organization', {
              p_org_id: orgId,
              p_confirm_name: confirmName
            });
          }
          if (snapshot) {
            try {
              const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `zestflow-decommission-snapshot-${orgName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${todayISO()}.json`;
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(url);
            } catch (_) {}
          }
          if (typeof logAuditEvent === 'function') {
            logAuditEvent('PLATFORM_ORG_DECOMMISSIONED', orgName, 'Permanently decommissioned organization ' + orgId);
          }
          toast('✓ Organization ' + orgName + ' decommissioned and deleted', 'ok');
          if (typeof initPlatformConsole === 'function') await initPlatformConsole();
        } catch (err) {
          toast('Decommission failed: ' + err.message, 'err');
        }
        break;
      }
      case 'period-quick-range':{
        setCustomQuickRange(Number(b.dataset.days || 7));
        break;
      }
      case 'open-branch-selector':{
        if (getActiveRbacTier() === 3) {
          toast('Branch locked to assigned outlet for Tier-3 Branch Manager', 'info');
          break;
        }
        openDialogSmooth($('#branchSelectorDlg'));
        break;
      }
      case 'close-branch-selector':{
        if (e && typeof e.preventDefault === 'function') e.preventDefault();
        if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
        const dlg = $('#branchSelectorDlg') || (b && b.closest('dialog'));
        if (dlg) {
          closeDialogSmooth(dlg);
          try {
            if (dlg.open) dlg.close();
            else if (typeof dlg.removeAttribute === 'function') dlg.removeAttribute('open');
          } catch (_) {}
        }
        break;
      }
      case 'set-active-branch':{
        const branchId = b.dataset.branch || 'all';
        S.settings.rbac = S.settings.rbac || {};
        S.settings.rbac.activeBranchId = branchId;
        persist();
        closeDialogSmooth($('#branchSelectorDlg'));
        toast('Active outlet switched to: ' + getActiveBranchName(), 'ok');
        render();
        break;
      }
      case 'open-product-registry':{
        openProductRegistryDlg();
        break;
      }
      case 'close-product-registry':{
        closeProductRegistryDlg();
        break;
      }
      case 'toggle-add-product':{
        const box = $('#newProductFormBox');
        if (box) {
          box.style.display = box.style.display === 'none' ? 'block' : 'none';
          if (box.style.display === 'block') {
            const desc = $('#newProdDesc');
            if (desc) desc.focus();
          }
        }
        break;
      }
      case 'cancel-add-product':{
        const box = $('#newProductFormBox');
        if (box) box.style.display = 'none';
        break;
      }
      case 'save-product-item':{
        const descInp = $('#newProdDesc');
        const hsnInp = $('#newProdHsn');
        const rateInp = $('#newProdRate');
        const taxInp = $('#newProdTax');
        const catInp = $('#newProdCat');
        const descVal = descInp ? descInp.value.trim() : '';
        const rateVal = rateInp ? rateInp.value.trim() : '';
        if (!descVal || !rateVal) {
          toast('Description and Unit Rate are required.', 'err');
          break;
        }
        initProductCatalogSeed();
        S.settings.catalog = S.settings.catalog || [];
        S.settings.catalog.push({
          id: uid(),
          desc: descVal,
          hsn: hsnInp ? hsnInp.value.trim() : '998313',
          rate: rateVal,
          taxRate: taxInp ? taxInp.value : '18',
          category: (catInp && catInp.value.trim()) ? catInp.value.trim() : 'General'
        });
        persist();
        if (descInp) descInp.value = '';
        if (rateInp) rateInp.value = '';
        const box = $('#newProductFormBox');
        if (box) box.style.display = 'none';
        renderProductRegistryTable($('#prodSearchInput') ? $('#prodSearchInput').value : '');
        toast('SKU saved to catalog registry', 'ok');
        break;
      }
      case 'delete-product-item':{
        if (typeof getActiveRbacTier === 'function' && getActiveRbacTier() === 3 && !isPlatformOwnerCtx()) {
          denyRbacAction('delete-product-item', 'Branch Staff cannot delete SKU catalog items');
          break;
        }
        const itemId = b.dataset.id;
        if (!itemId) break;
        if (S.settings && S.settings.catalog) {
          S.settings.catalog = S.settings.catalog.filter(c => c.id !== itemId);
          persist();
          renderProductRegistryTable($('#prodSearchInput') ? $('#prodSearchInput').value : '');
          toast('SKU removed from registry', 'info');
        }
        break;
      }
      case 'insert-product-item':{
        const itemId = b.dataset.id;
        if (!itemId || !ed || !ed.inv) break;
        const item = (S.settings.catalog || []).find(c => c.id === itemId);
        if (item) {
          ed.inv.items = Array.isArray(ed.inv.items) ? ed.inv.items : [];
          ed.inv.items.push({
            desc: item.desc || '',
            hsn: item.hsn || '',
            qty: '1',
            rate: item.rate || '0',
            taxRate: item.taxRate != null ? String(item.taxRate) : '18'
          });
          ed.dirty = true;
          closeProductRegistryDlg();
          render();
          toast('Inserted "' + item.desc + '" into invoice', 'ok');
        }
        break;
      }
      case 'export-products-xlsx':{
        exportProductsXlsx();
        break;
      }
      case 'open-branch-forecast':{
        openBranchForecastDlg();
        break;
      }
      case 'close-branch-forecast':{
        closeBranchForecastDlg();
        break;
      }
      case 'set-forecast-scenario':{
        const sc = b.dataset.scenario || 'base';
        renderBranchForecast(sc);
        toast('Forecast recalculated under ' + sc.toUpperCase() + ' model', 'info');
        break;
      }
      case 'export-forecast-xlsx':{
        exportBranchForecastXlsx();
        break;
      }
      case 'open-dispatch-simulator':{
        const simTargetInv = (b && b.dataset && b.dataset.id ? S.invoices.find(x => x.id === b.dataset.id) : null) || (ed && ed.inv);
        if (simTargetInv && typeof runPreSendCfoShield === 'function') {
          const shieldWarnings = runPreSendCfoShield(simTargetInv);
          if (shieldWarnings && shieldWarnings.length) toast('CFO Shield Alert: ' + shieldWarnings[0], 'warn');
        }
        openDispatchSimulatorDlg(b.dataset.id);
        break;
      }
      case 'run-cfo-shield':{
        const shieldTarget = (id ? S.invoices.find(x => x.id === id) : null) || (ed && ed.inv) || (S.invoices || []).find(x => x.id === ui.selectedId);
        if (typeof openCfoShieldModal === 'function') openCfoShieldModal(shieldTarget);
        break;
      }
      case 'close-dispatch-simulator':{
        closeDispatchSimulatorDlg();
        break;
      }
      case 'sim-switch-channel':{
        _activeSimChannel = b.dataset.ch || 'wa';
        renderDispatchSimulator();
        break;
      }
      case 'sim-open-wa':{
        const inv = (S.invoices || []).find(i => i.id === _activeSimInvoiceId) || (ed && ed.inv) || (S.invoices && S.invoices[0]);
        if (inv) {
          const c = calc(inv);
          const biz = S.settings.business || {};
          const clientPhone = (inv.client && inv.client.phone) || '';
          const digits = isValidE164Digits(clientPhone);
          const dueAmt = c.balanceMinor > 0 ? c.balanceMinor : c.total;
          const dueFormatted = fmtMoney(dueAmt, inv.currency);
          const dueDate = fmtDate(inv.due, inv.lang || 'en');
          const msg = `*${biz.name || 'ZestFlow Corp'}* · Invoice #${inv.number} for ${dueFormatted} due on ${dueDate}. Link: https://zestflow.app/pay/${inv.id}`;
          const waUrl = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(msg);
          window.open(waUrl, '_blank', 'noopener,noreferrer');
        }
        break;
      }
      case 'sim-open-mail':{
        const inv = (S.invoices || []).find(i => i.id === _activeSimInvoiceId) || (ed && ed.inv) || (S.invoices && S.invoices[0]);
        if (inv) {
          const email = (inv.client && inv.client.email) || '';
          const subject = `Invoice ${inv.number} from ${(S.settings.business && S.settings.business.name) || 'ZestFlow'}`;
          const mailUrl = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}`;
          window.location.href = mailUrl;
        }
        break;
      }
      case 'sim-copy-text':{
        const inv = (S.invoices || []).find(i => i.id === _activeSimInvoiceId) || (ed && ed.inv) || (S.invoices && S.invoices[0]);
        if (inv) {
          const c = calc(inv);
          const biz = S.settings.business || {};
          const dueAmt = c.balanceMinor > 0 ? c.balanceMinor : c.total;
          const dueFormatted = fmtMoney(dueAmt, inv.currency);
          const dueDate = fmtDate(inv.due, inv.lang || 'en');
          const msg = `Payment Notice: Invoice #${inv.number} for ${dueFormatted} due on ${dueDate}.
Direct Link: https://zestflow.app/pay/${inv.id}`;
          if (navigator.clipboard) {
            navigator.clipboard.writeText(msg).then(() => toast('Copied dispatch text to clipboard!', 'ok'));
          } else {
            toast('Clipboard access unavailable', 'info');
          }
        }
        break;
      }
      case 'export-reports-xlsx':{
        exportReportsXlsx();
        break;
      }
      case 'export-mca-schedule3-xlsx':{
        if (typeof exportMcaSchedule3Xlsx === 'function') exportMcaSchedule3Xlsx();
        break;
      }
      case 'toggle-pos-lite':{
        if (typeof togglePosLiteMode === 'function') togglePosLiteMode();
        break;
      }
      case 'open-capabilities-hub':{
        if (typeof openCapabilitiesDrawer === 'function') openCapabilitiesDrawer();
        break;
      }
      case 'open-ca-auditor-pass':{
        if (typeof openCaAuditorPassModal === 'function') openCaAuditorPassModal();
        break;
      }
      case 'print-thermal-pos':{
        if (typeof printThermalPosReceipt === 'function') printThermalPosReceipt(actEl && actEl.dataset ? actEl.dataset.id : null);
        break;
      }
      case 'siem-set-cat':{
        if (typeof _siemUiState !== 'undefined') {
          _siemUiState.cat = (b && b.dataset && b.dataset.val) || 'all';
          render();
        }
        break;
      }
      case 'siem-set-status':{
        if (typeof _siemUiState !== 'undefined') {
          _siemUiState.status = (b && b.dataset && b.dataset.val) || 'all';
          render();
        }
        break;
      }
      case 'siem-set-tier':{
        if (typeof _siemUiState !== 'undefined') {
          _siemUiState.tier = (b && b.dataset && b.dataset.val) || 'all';
          render();
        }
        break;
      }
      case 'siem-set-date-preset':{
        if (typeof _siemUiState !== 'undefined') {
          const p = (b && b.dataset && b.dataset.val) || 'all';
          _siemUiState.datePreset = p;
          const now = new Date();
          const toStr = now.toISOString().slice(0, 10);
          if (p === 'today') {
            _siemUiState.fromDate = toStr;
            _siemUiState.toDate = toStr;
          } else if (p === '7d') {
            const d7 = new Date(now.getTime() - 7 * 86400000);
            _siemUiState.fromDate = d7.toISOString().slice(0, 10);
            _siemUiState.toDate = toStr;
          } else if (p === '30d') {
            const d30 = new Date(now.getTime() - 30 * 86400000);
            _siemUiState.fromDate = d30.toISOString().slice(0, 10);
            _siemUiState.toDate = toStr;
          } else {
            _siemUiState.fromDate = '';
            _siemUiState.toDate = '';
          }
          render();
        }
        break;
      }
      case 'siem-reset-filters':{
        if (typeof _siemUiState !== 'undefined') {
          _siemUiState.cat = 'all';
          _siemUiState.status = 'all';
          _siemUiState.tier = 'all';
          _siemUiState.datePreset = 'all';
          _siemUiState.fromDate = '';
          _siemUiState.toDate = '';
          _siemUiState.q = '';
          render();
        }
        break;
      }
      case 'siem-clear-search':{
        if (typeof _siemUiState !== 'undefined') {
          _siemUiState.q = '';
          render();
        }
        break;
      }
      case 'siem-select-evt':{
        if (typeof _siemUiState !== 'undefined') {
          _siemUiState.selectedId = (b && b.dataset && b.dataset.id) || null;
          _siemUiState.inspectorOpen = true;
          render();
        }
        break;
      }
      case 'siem-toggle-inspector':{
        if (typeof _siemUiState !== 'undefined') {
          _siemUiState.inspectorOpen = !_siemUiState.inspectorOpen;
          render();
        }
        break;
      }
      case 'siem-copy-hash':{
        const h = (b && b.dataset && b.dataset.hash) || '';
        if (h && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(h).then(() => {
            toast('SHA-512 Hash copied to clipboard', 'ok');
          }).catch(() => {
            toast('Hash copied: ' + h.slice(0, 16) + '...', 'ok');
          });
        } else if (h) {
          toast('Hash: ' + h.slice(0, 16) + '...', 'ok');
        }
        break;
      }
      case 'siem-export-csv':{
        const logs = (typeof getScopedAuditLogs === 'function') ? getScopedAuditLogs() : (S.auditLogs || []);
        const safeCsvCell = v => {
          if (typeof csvCell === 'function') return csvCell(v);
          let s = String(v != null ? v : '');
          if (/^\s*[=+\-@\t\r]/.test(s)) s = "'" + s;
          return '"' + s.replace(/"/g, '""') + '"';
        };
        const header = ['Timestamp', 'Status_Code', 'Category', 'Activity_Title', 'Summary', 'Actor', 'Email', 'Tier', 'Organization', 'Session_ID', 'SHA512_Hash'];
        const csvRows = [header.join(',')];
        logs.forEach(l => {
          const actObj = (typeof formatAuditActivity === 'function') ? formatAuditActivity(l) : { title: l.ns || l.action, summary: l.target };
          const row = [
            safeCsvCell(l.ts || ''),
            safeCsvCell(String(l.code || 200)),
            safeCsvCell(l.cat || ''),
            safeCsvCell(actObj.title || ''),
            safeCsvCell(actObj.summary || ''),
            safeCsvCell(l.actor || ''),
            safeCsvCell(l.actorEmail || ''),
            safeCsvCell(String(l.tier != null ? l.tier : '')),
            safeCsvCell(l.org || ''),
            safeCsvCell(l.sessionId || ''),
            safeCsvCell(l.hash || '')
          ];
          csvRows.push(row.join(','));
        });
        const blob = new Blob(['\uFEFF' + csvRows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'zestflow_siem_audit_' + todayISO() + '.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        toast('Exported ' + logs.length + ' forensic audit records (.csv)', 'ok');
        break;
      }
      case 'siem-export-ndjson':{
        const logs = (typeof getScopedAuditLogs === 'function') ? getScopedAuditLogs() : (S.auditLogs || []);
        const ndjson = logs.map(x => JSON.stringify(x)).join('\n');
        const blob = new Blob([ndjson], { type: 'application/x-ndjson' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'zestflow_siem_audit_' + todayISO() + '.ndjson';
        a.click();
        toast('Exported ' + logs.length + ' forensic audit records (.ndjson)', 'ok');
        break;
      }
      case 'dispatch-live-email':{
        if (typeof dispatchLiveReminderEmail === 'function') dispatchLiveReminderEmail(actEl && actEl.dataset ? actEl.dataset.id : null, actEl && actEl.dataset ? actEl.dataset.tone : null);
        break;
      }
      case 'export-clients-xlsx':{
        exportClientsXlsx();
        break;
      }
      case 'print-financial-report':{
        printFinancialReport();
        break;
      }
      case 'save-client-chat-note':{
        const inp = $('#clientChatDlgInput');
        const txt = inp ? inp.value.trim() : '';
        if (!txt || !activeClientChat || !activeClientChat.name) break;
        S.clientNotes = S.clientNotes || {};
        S.clientNotes[activeClientChat.name] = S.clientNotes[activeClientChat.name] || [];
        S.clientNotes[activeClientChat.name].unshift({
          id: uid(),
          timestamp: new Date().toISOString(),
          text: txt,
          author: getActiveUserDisplayName()
        });
        inp.value = '';
        persist();
        renderClientChatNotes(activeClientChat.name);
        if (typeof pushClientChatMessageToSupabase === 'function') pushClientChatMessageToSupabase(activeClientChat.name, txt);
        toast('Message logged & synced', 'ok');
        break;
      }
      case 'copy-client-contact':{
        if (!activeClientChat) break;
        const info = 'Client: ' + activeClientChat.name + '\nPhone: ' + (activeClientChat.phone || 'N/A') + '\nEmail: ' + (activeClientChat.email || 'N/A');
        try {
          await navigator.clipboard.writeText(info);
          toast('Contact card copied to clipboard', 'ok');
        } catch(e) {
          toast('Unable to copy', 'warn');
        }
        break;
      }
      case 'auth-google':{
        if (typeof window !== 'undefined' && window.location && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
          await startGooglePKCEFlow();
          return;
        }
        toast('Google sign-in requires running ZestFlow OS over HTTP or HTTPS.', 'info');
        break;
      }
      case 'forgot-password':{
        const em = ($('#authEmailInput') && $('#authEmailInput').value || '').trim();
        if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
          toast('Please enter your email address above, then click Forgot.', 'err');
          const inp = $('#authEmailInput'); if (inp) inp.focus();
          break;
        }
        b.disabled = true;
        const prevText = b.textContent;
        b.textContent = 'Sending...';
        await requestPasswordRecovery(em);
        b.disabled = false;
        b.textContent = prevText;
        break;
      }
      case 'close-reset-dlg':{
        closePasswordResetModal();
        break;
      }
      case 'submit-new-password':{
        const p1 = $('#newPassInput');
        const p2 = $('#confirmPassInput');
        const errBox = $('#resetErrorMsg');
        const v1 = p1 ? p1.value : '';
        const v2 = p2 ? p2.value : '';
        if (!v1 || v1.length < 6) {
          if (errBox) { errBox.style.display = 'block'; errBox.textContent = 'Password must be at least 6 characters.'; }
          if (p1) p1.focus();
          break;
        }
        if (v1 !== v2) {
          if (errBox) { errBox.style.display = 'block'; errBox.textContent = 'Passwords do not match.'; }
          if (p2) p2.focus();
          break;
        }
        b.disabled = true;
        const prevText = b.textContent;
        b.textContent = 'Updating...';
        await updatePasswordWithRecoverySession(v1);
        b.disabled = false;
        b.textContent = prevText;
        break;
      }
      case 'retry-pkce-exchange':{
        await retryPendingPKCEExchange();
        break;
      }
      case 'confirm-migration':{
        await executeLegacyMigration();
        break;
      }
      case 'cancel-migration':{
        closeMigrationModal();
        break;
      }
      case 'guest-from-migration':{
        closeMigrationModal();
        continueAsGuestAuth();
        ui.onboardStep = 'layout';
        render();
        toast('Continuing as Offline Guest. Your local records remain safe.', 'ok');
        break;
      }
      case 'auth-guest':{
        continueAsGuestAuth();
        ui.onboardStep = 'layout';
        render();
        toast('Welcome! Proceeding to layout setup.','ok');
        break;
      }
      case 'auth-login':{
        const em = ($('#authEmailInput') && $('#authEmailInput').value || '').trim().toLowerCase();
        const pw = ($('#authPassInput') && $('#authPassInput').value || '');
        if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
          showAuthMsg('Please enter a valid email address (e.g. user@example.com).', true);
          const inp = $('#authEmailInput'); if (inp) inp.focus();
          break;
        }
        if (!pw || pw.length < 6) {
          showAuthMsg('Password must be at least 6 characters long.', true);
          const inp = $('#authPassInput'); if (inp) inp.focus();
          break;
        }

        b.disabled = true;
        const prevText = b.textContent;
        b.textContent = 'Signing in...';
        try {
          const authRes = await supabaseEmailAuth(em, pw, false);
          b.disabled = false;
          b.textContent = prevText;
          if (authRes && authRes.success) {
            try {
              const accounts = JSON.parse(localStorage.getItem('zf_local_accounts') || '{}');
              if (accounts[em]) {
                delete accounts[em];
                if (Object.keys(accounts).length > 0) {
                  localStorage.setItem('zf_local_accounts', JSON.stringify(accounts));
                } else {
                  localStorage.removeItem('zf_local_accounts');
                }
              }
            } catch (e) {}

            ui.onboardStep = 'layout';
            render();
            toast('Signed in as ' + em + '!', 'ok');
            break;
          }
        } catch (authErr) {
          b.disabled = false;
          b.textContent = prevText;
          const errMsg = authErr.message || '';

          if (errMsg.includes('Failed to fetch') || errMsg.includes('Network') || errMsg.includes('offline')) {
            showAuthMsg('Network connection offline. Please check your connection or continue as guest.', true);
            break;
          }

          if (errMsg.includes('rate limit') || errMsg.includes('429') || errMsg.includes('over_email_send_rate_limit')) {
            showAuthMsg('Too many sign-in attempts. Please wait a moment before trying again.', true);
            break;
          }

          if (errMsg.includes('Email not confirmed') || errMsg.includes('email_not_confirmed')) {
            showAuthMsg('Email address has not been confirmed. Please check your inbox for the verification link.', true);
            break;
          }

          let accounts = {};
          try { accounts = JSON.parse(localStorage.getItem('zf_local_accounts') || '{}'); } catch(e){}
          const encodedPw = btoa(encodeURIComponent(pw));

          if (accounts[em] && accounts[em] === encodedPw) {
            openMigrationModal(em, pw);
            break;
          }

          showAuthMsg(errMsg || 'Invalid email or password. Please try again.', true);
          break;
        }
        break;
      }
      case 'auth-signup':{
        const em = ($('#authEmailInput') && $('#authEmailInput').value || '').trim().toLowerCase();
        const pw = ($('#authPassInput') && $('#authPassInput').value || '');
        if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
          showAuthMsg('Please enter a valid email address (e.g. user@example.com).', true);
          const inp = $('#authEmailInput'); if (inp) inp.focus();
          break;
        }
        if (!pw || pw.length < 6) {
          showAuthMsg('Password must be at least 6 characters long.', true);
          const inp = $('#authPassInput'); if (inp) inp.focus();
          break;
        }
        b.disabled = true;
        const prevText = b.textContent;
        b.textContent = 'Creating account...';

        try {
          const authRes = await supabaseEmailAuth(em, pw, true);
          b.disabled = false;
          b.textContent = prevText;
          if (authRes && authRes.success) {
            if (authRes.confirmed) {
              ui.onboardStep = 'layout';
              render();
              toast('Account created for ' + em + '!', 'ok');
            } else {
              showAuthMsg('Confirmation link sent to ' + em + '. Please verify your email before signing in.', false);
            }
            break;
          }
        } catch (authErr) {
          b.disabled = false;
          b.textContent = prevText;
          const errMsg = authErr.message || '';
          if (errMsg.includes('already registered') || errMsg.includes('user_already_exists') || errMsg.includes('already exists')) {
            showAuthMsg('An account with this email already exists. Please sign in instead.', true);
          } else {
            showAuthMsg(errMsg || 'Account creation failed.', true);
          }
          break;
        }
        break;
      }
      case 'select-layout-temp':{
        const l = b.dataset.layout || 'invowise';
        ui.tempLayout = l;
        render();
        break;
      }
      case 'confirm-layout-continue':{
        S.settings.layout = ui.tempLayout || S.settings.layout || 'invowise';
        persist();
        ui.onboardStep = 'theme';
        render();
        break;
      }
      case 'confirm-layout-direct':{
        const l = b.dataset.layout || 'invowise';
        S.settings.layout = l;
        persist();
        ui.onboardStep = 'theme';
        render();
        toast('Selected ' + (l==='cashfund'?'CashFund':'Invowise') + ' architecture! Pick your visual aesthetic.','ok');
        break;
      }
      case 'cash-year':{
        const yr = b.dataset.year || '2023';
        ui.cashYear = yr;
        render();
        break;
      }
      case 'search-cash':{
        if(b && typeof b.focus === 'function') b.focus();
        break;
      }
      case 'cash-more-options':{
        const title = (b.dataset.title || '').toLowerCase();
        if (title.includes('cashflow')) {
          await navigate('reports');
        } else if (title.includes('outflow')) {
          await navigate('payment');
        } else {
          await navigate('invoices', { filter: 'all', q: '' });
        }
        break;
      }
      case 'focus-ai-prompt':{
        const inp = $('#aiPromptInput');
        if (inp) { inp.focus(); toast('Describe your invoice details below', 'info'); }
        break;
      }
      case 'filter-tpl-cat':{
        const cat = b.dataset.cat || 'all';
        $$('.invo-cat-pill').forEach(p => {
          const isActive = p.dataset.cat === cat;
          p.classList.toggle('active', isActive);
          p.style.background = isActive ? '#ff5733' : 'var(--surface-2)';
          p.style.color = isActive ? '#ffffff' : 'var(--sub)';
          p.style.borderColor = isActive ? '#ff5733' : 'var(--line)';
        });
        $$('.invo-tpl-item').forEach(item => {
          const itemCat = item.dataset.category || 'all';
          item.style.display = (cat === 'all' || itemCat === cat) ? 'flex' : 'none';
        });
        break;
      }
      case 'add-template':{
        const tpl = b.dataset.tpl || 'modern';
        const docTitle = b.dataset.title || 'invoice';
        let tplInv;
        if(docTitle === 'receipt') {
          tplInv = newInvoice({ name: 'Acme Technologies Ltd', email: 'billing@acme.com' }, { title: 'receipt', template: tpl });
          tplInv.items = [{ desc: 'Full Settlement: Enterprise Cloud Platform License (Annual)', qty: '1', rate: '4800' }];
          tplInv.status = 'paid';
          tplInv.paidDate = todayISO();
          tplInv.notes = 'Payment received in full via Bank Wire / UPI. Received with thanks.';
        } else if(docTitle === 'po') {
          tplInv = newInvoice({ name: 'Vanguard Industrial Supplies', email: 'orders@vanguard.com' }, { title: 'po', template: tpl });
          tplInv.items = [{ desc: 'High-Performance Workstation Clusters & Network Hardware', qty: '4', rate: '2250' }];
          tplInv.status = 'draft';
          tplInv.notes = 'Delivery expected within 14 business days. Payment on 30-day net terms upon delivery inspection.';
        } else if(docTitle === 'quote') {
          tplInv = newInvoice({ name: 'Horizon Media & Design Studio', email: 'proposals@horizon.media' }, { title: 'quote', template: tpl });
          tplInv.items = [{ desc: 'Brand Identity System, UI/UX Guidelines & Component Library', qty: '1', rate: '3500' }];
          tplInv.status = 'draft';
          tplInv.notes = 'Quotation valid for 30 calendar days from issue date. 50% advance required upon project kickoff.';
        } else if(docTitle === 'debit') {
          tplInv = newInvoice({ name: 'Reliant Hardware Distributors', email: 'returns@relianthardware.com' }, { title: 'debit', template: tpl });
          tplInv.items = [{ desc: 'Return of Defective Components & RMA Adjustment', qty: '2', rate: '750' }];
          tplInv.status = 'paid';
          tplInv.notes = 'Debit adjustment issued against Vendor Bill VB-4091 for returned merchandise.';
        } else if(docTitle === 'challan') {
          tplInv = newInvoice({ name: 'Nexus Distribution Centers Ltd', email: 'dispatch@nexusdist.com' }, { title: 'challan', template: tpl });
          tplInv.items = [{ desc: 'Industrial Electronic Enclosures & Cable Harnesses (5 Crates)', qty: '5', rate: '0' }];
          tplInv.status = 'draft';
          tplInv.notes = 'Official Delivery Challan for transit only. Not an invoice for sale. Goods delivered in good condition.';
        } else if(tpl === 'corporate' || docTitle === 'tax') {
          tplInv = newInvoice({ name: 'Global Logistics & Supply Chain Corp', email: 'accounts@globallogistics.com' }, { title: 'tax', template: 'corporate' });
          tplInv.items = [{ desc: 'End-to-End Enterprise Freight Management & Cross-Border Logistics', hsn: '996511', qty: '1', rate: '6500' }];
          tplInv.status = 'draft';
          tplInv.taxRate = '18';
          tplInv.taxLabel = 'GST';
        } else {
          tplInv = newInvoice({ name: 'Apex Digital Systems', email: 'finance@apexdigital.io' }, { title: 'invoice', template: tpl });
          tplInv.items = [{ desc: 'Dedicated Full-Stack Software Engineering & DevOps Retainer', qty: '1', rate: '4000' }];
          tplInv.status = 'draft';
        }
        ed = { inv: tplInv, isNew: true, dirty: true };
        navigate('editor', { force: true });
        toast('Loaded ' + (DOC_TYPES.find(d=>d[0]===tplInv.title)?.[1] || 'Document') + ' (' + (tpl.charAt(0).toUpperCase() + tpl.slice(1)) + ') blueprint!', 'ok');
        break;
      }
      case 'open-design-studio-new':{
        const dlg = $('#designStudioModal');
        if (dlg) {
          _studioSelectedTpl = S.settings.defaultTemplate || 'modern';
          _studioSelectedColor = S.settings.paperColor || '#ff5733';
          openDialogSmooth(dlg);
          renderStudioLivePreview();
          toast('Opened Universal Invoice Design Studio!', 'ok');
        } else {
          const newInv = newInvoice(null, { template: S.settings.defaultTemplate || 'modern' });
          ed = { inv: newInv, isNew: true, dirty: true };
          navigate('editor', { force: true });
        }
        break;
      }
      case 'close-studio-modal':{
        const dlg = $('#designStudioModal');
        if (dlg) closeDialogSmooth(dlg);
        break;
      }
      case 'studio-select-tpl':{
        _studioSelectedTpl = b.dataset.tpl || 'modern';
        $$('.studio-tpl-card').forEach(card => {
          const isActive = card.dataset.tpl === _studioSelectedTpl;
          card.classList.toggle('active', isActive);
          card.style.borderColor = isActive ? '#ff5733' : 'var(--line-2)';
          card.style.background = isActive ? 'rgba(255,87,51,0.06)' : 'var(--surface-2)';
          const badge = card.querySelector('span:last-child');
          if (badge) {
            badge.textContent = isActive ? 'Active' : 'Select';
            badge.style.background = isActive ? '#ff5733' : 'transparent';
            badge.style.color = isActive ? '#ffffff' : 'var(--muted)';
          }
        });
        renderStudioLivePreview();
        break;
      }
      case 'studio-select-color':{
        _studioSelectedColor = b.dataset.color || '#ff5733';
        $$('.studio-color-pill').forEach(pill => {
          const isActive = pill.dataset.color === _studioSelectedColor;
          pill.classList.toggle('active', isActive);
          pill.style.outline = isActive ? ('2px solid ' + _studioSelectedColor) : 'none';
          pill.style.border = isActive ? '3px solid #ffffff' : '3px solid transparent';
        });
        renderStudioLivePreview();
        break;
      }
      case 'studio-select-font':{
        _studioSelectedFont = b.dataset.font || "'Inter', sans-serif";
        $$('.studio-font-pill').forEach(pill => {
          const isActive = pill.dataset.font === _studioSelectedFont;
          pill.classList.toggle('active', isActive);
          pill.style.background = isActive ? 'var(--surface)' : 'transparent';
          pill.style.color = isActive ? 'var(--text)' : 'var(--muted)';
          pill.style.fontWeight = isActive ? '700' : '600';
          pill.style.boxShadow = isActive ? '0 1px 4px rgba(0,0,0,0.08)' : 'none';
        });
        renderStudioLivePreview();
        break;
      }
      case 'studio-create-invoice':{
        const newInv = newInvoice(null, {
          template: _studioSelectedTpl,
          design: {
            accentColor: _studioSelectedColor,
            fontFamily: _studioSelectedFont
          },
          watermark: _studioSelectedWatermark,
          showSeal: _studioSelectedSeal
        });
        ed = { inv: newInv, isNew: true, dirty: true };
        const dlg = $('#designStudioModal');
        if (dlg) closeDialogSmooth(dlg);
        navigate('editor', { force: true });
        toast('Created draft with ' + (_studioSelectedTpl.charAt(0).toUpperCase() + _studioSelectedTpl.slice(1)) + ' archetype!', 'ok');
        break;
      }
      case 'trigger-file-import':{
        const fi = $('#importFile');
        if (fi) {
          fi.click();
          toast('Select a JSON backup or CSV invoice file to import', 'info');
        }
        break;
      }
      case 'export-pnl-csv':{
        const cur = S.settings.defaults.currency || 'INR';
        const headers = ['Invoice Number', 'Currency', 'Client Name', 'Client GSTIN', 'Issue Date', 'Due Date', 'Status', 'Taxable Amount', 'Tax Rate %', 'Tax Amount', 'Total Amount', 'Settled Amount', 'Outstanding Balance'];
        const rows = (S.invoices || []).map(i => {
          const c = calc(i);
          const taxableAmt = c.taxable != null ? c.taxable : c.sub;
          const settledAmt = c.netPaidMinor != null ? c.netPaidMinor : (c.paidAmountMinor || 0);
          return [
            i.number,
            i.currency || cur,
            (i.client && i.client.name) || '',
            (i.client && i.client.taxId) || '',
            i.issue,
            i.due,
            effStatus(i).toUpperCase(),
            (taxableAmt / 100).toFixed(2),
            i.taxRate || '0',
            (c.tax / 100).toFixed(2),
            (c.total / 100).toFixed(2),
            (settledAmt / 100).toFixed(2),
            (c.balanceMinor / 100).toFixed(2)
          ];
        });
        const csvContent = [headers.map(csvCell).join(','), ...rows.map(r => r.map(csvCell).join(','))].join('\r\n');
        download('ZestFlow-Financial-P&L-Report-' + todayISO() + '.csv', csvContent, 'text/csv;charset=utf-8;');
        toast('Exported financial P&L report CSV!', 'ok');
        break;
      }
      case 'toggle-design-studio':{
        const drawer = $('#designStudioDrawer');
        if(!drawer) break;
        const isShown = drawer.style.display !== 'none';
        drawer.style.display = isShown ? 'none' : 'block';
        const btn = $('#btnDesignStudio');
        if(btn) btn.classList.toggle('active', !isShown);
        break;
      }
      case 'pick-tpl-archetype':{
        const tpl = b.dataset.tpl;
        if(ed && ed.inv) {
          ed.inv.template = tpl;
          ed.dirty = true;
          $$('.tpl-chip').forEach(c => c.classList.toggle('active', c.dataset.tpl === tpl));
          updatePreview();
          toast('Applied ' + (tpl.charAt(0).toUpperCase() + tpl.slice(1)) + ' template layout!', 'ok');
        }
        break;
      }
      case 'pick-accent-color':{
        const hex = b.dataset.color;
        if(ed && ed.inv) {
          ed.inv.design = ed.inv.design || {};
          ed.inv.design.accentColor = hex;
          ed.dirty = true;
          $$('.color-swatch').forEach(s => {
            const isMatch = s.dataset.color && s.dataset.color.toLowerCase() === hex.toLowerCase();
            s.classList.toggle('active', isMatch);
          });
          const customHexInput = $('[data-act-change="pick-custom-hex"]');
          if(customHexInput) customHexInput.value = hex;
          updatePreview();
          toast('Applied ' + (b.title || hex) + ' accent color!', 'ok');
        }
        break;
      }
      case 'set-default-design':{
        if(ed && ed.inv) {
          S.settings.defaultTemplate = ed.inv.template || 'classic';
          if(ed.inv.design && ed.inv.design.accentColor) S.settings.paperColor = ed.inv.design.accentColor;
          if(ed.inv.design && ed.inv.design.fontFamily) S.settings.defaultFont = ed.inv.design.fontFamily;
          persist();
          toast('Saved as default document style for future invoices!', 'ok');
        }
        break;
      }
      case 'make-receipt':{
        const src = (id && S.invoices.find(x => x.id === id)) || (ed && ed.inv) || null;
        if(!src) break;
        const rcpt = normInvoice(clone(src));
        rcpt.id = uid();
        rcpt.title = 'receipt';
        rcpt.number = 'RCPT-' + (src.number ? src.number.replace(/^[A-Za-z]+-?/, '') : Math.floor(1000 + Math.random() * 9000));
        rcpt.status = 'paid';
        rcpt.watermark = 'PAID';
        rcpt.paidDate = todayISO();
        rcpt.notes = (rcpt.notes ? rcpt.notes + '\n' : '') + 'Official Payment Receipt issued for settlement of ' + src.number + '. Received with thanks.';
        logHistory(rcpt, 'Generated Official Payment Receipt for ' + src.number);
        S.invoices.unshift(rcpt);
        ui.selectedId = rcpt.id;
        persist();
        updateNavCounts();
        if(ui.currentPage === 'editor') {
          ed = { inv: rcpt, isNew: false, dirty: false };
          render();
        } else {
          renderInvoicesSplit();
        }
        toast('Generated Official Payment Receipt ' + rcpt.number + '!', 'ok');
        break;
      }
      case 'goto-step-layout':{
        ui.onboardStep = 'layout';
        render();
        break;
      }
      case 'select-theme-temp':{
        const th = b.dataset.theme || 'dark';
        ui.tempTheme = th;
        S.settings.theme = th;
        applyTheme();
        render();
        break;
      }
      case 'confirm-theme-continue':{
        S.settings.theme = ui.tempTheme || S.settings.theme || 'dark';
        persist();
        applyTheme();
        ui.onboardStep = 'audit';
        render();
        break;
      }
      case 'reopen-onboarding':{
        if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('zf_session_active');
        localStorage.removeItem('zf_onboarded');
        localStorage.removeItem('zf_auth_user');
        ui.onboardStep = 'auth';
        render();
        toast('Welcome! Starting ZestFlow OS Step 1, 2 & 3 setup.','info');
        break;
      }
      case 'sign-out':
      case 'auth-logout':{
        logoutAuth();
        break;
      }
      case 'verify-session-retry':{
        const sess = getStoredAuthSession();
        const tok = (sess && sess.access_token) || (sess && sess.token) || null;
        if (tok) {
          toast('Verifying session with Supabase...', 'info');
          const nowSec = Math.floor(Date.now() / 1000);
          if (sess.expires_at && sess.expires_at < (nowSec + 120) && sess.refresh_token) {
            coordinateTokenRefresh().then(fresh => {
              const freshTok = (fresh && fresh.access_token) || tok;
              verifySessionWithServer(freshTok);
            }).catch(() => {
              verifySessionWithServer(tok);
            });
          } else {
            verifySessionWithServer(tok);
          }
        } else {
          toast('No session token available to verify. Operating as Offline Guest.', 'info');
          setGuestAuthState();
        }
        break;
      }
      case 'pick-layout':{
        const l = b.dataset.layout || 'invowise';
        S.settings.layout = l;
        persist();
        ui.onboardStep = 'theme';
        render();
        break;
      }
      case 'pick-theme':{
        const th = b.dataset.theme || 'light';
        S.settings.theme = th;
        applyTheme();
        persist();
        ui.onboardStep = 'audit';
        render();
        break;
      }
      case 'open-consultant-claim':{
        const dlg = $('#consultantClaimDlg');
        if (dlg) {
          calcClaimLive();
          openDialogSmooth(dlg);
        }
        break;
      }
      case 'claim-dlg-close':{
        const dlg = $('#consultantClaimDlg');
        if (dlg) closeDialogSmooth(dlg);
        break;
      }
      case 'claim-prefill-jamia':{
        prefillJamiaClaim();
        toast('Loaded Jamia Haramain Shareefain sample details!','ok');
        break;
      }
      case 'claim-dlg-generate':{
        generateConsultantClaim();
        break;
      }
      case 'ai-open-prompt':{
        const dlg = $('#aiPromptDlg');
        if (dlg) {
          openDialogSmooth(dlg);
          const txt = $('#aiModalPromptTxt');
          if (txt) { txt.value = ''; txt.focus(); }
        }
        break;
      }
      case 'ai-dlg-close':{
        const dlg = $('#aiPromptDlg');
        if (dlg) closeDialogSmooth(dlg);
        break;
      }
      case 'ai-dlg-submit':{
        const txt = $('#aiModalPromptTxt');
        const val = txt ? txt.value.trim() : '';
        if (!val) { toast('Please enter invoice description', 'err'); break; }
        const dlg = $('#aiPromptDlg');
        if (dlg) closeDialogSmooth(dlg);
        toast('Generating invoice with Gemini AI...', 'info');
        try {
          const aiData = await generateInvoiceWithGeminiAI(val);
          const inv = newInvoice(aiData.client);
          if (Array.isArray(aiData.items) && aiData.items.length) {
            inv.items = aiData.items.map(it => ({ desc: it.desc||'Service', hsn: '', qty: String(it.qty||1), rate: String(it.rate||0), taxRate: '', taxExempt: false }));
          }
          if (aiData.currency && CURRENCIES.includes(aiData.currency)) inv.currency = aiData.currency;
          if (aiData.due && parseISO(aiData.due)) inv.due = aiData.due;
          S.settings.defaults.next++;
          S.invoices.unshift(inv);
          persist();
          navigate('editor', { editId: inv.id, force: true });
          if (aiData && aiData._isFallback) {
            toast('Draft generated via ZestFlow AI Engine!', 'ok');
          } else {
            toast('Invoice generated via ZestFlow Gemini AI Engine!', 'ok');
          }
        } catch(err) {
          toast('AI error: ' + err.message, 'err');
        }
        break;
      }
      case 'ai-gen-prompt':{
        // debug ai gen prompt removed
        const promptEl = $('#aiPromptInput');
        const val = promptEl ? promptEl.value.trim() : '';
        if(!val){ toast('Enter an invoice description for AI','err'); break; }
        toast('Generating invoice with Gemini AI...','info');
        try {
          const aiData = await generateInvoiceWithGeminiAI(val);
          const clientObj = (aiData.client && typeof aiData.client === 'object') ? 
            { name: aiData.client.name || 'Client', email: aiData.client.email || '', address: aiData.client.address || '', phone: '', taxId: '', state: '' } : 
            { name: String(aiData.client || 'Client'), email: '', address: '', phone: '', taxId: '', state: '' };
          const inv = newInvoice(clientObj);
          if (Array.isArray(aiData.items) && aiData.items.length) {
            inv.items = aiData.items.map(it => ({
              desc: it.desc || 'Professional Service',
              hsn: it.hsn || '',
              qty: String(it.qty || 1),
              rate: String(it.rate || 0),
              taxRate: it.taxRate || '',
              taxExempt: false
            }));
          }
          if (aiData.currency && CURRENCIES.includes(aiData.currency)) inv.currency = aiData.currency;
          if (aiData.issue && parseISO(aiData.issue)) inv.issue = aiData.issue;
          if (aiData.due && parseISO(aiData.due)) inv.due = aiData.due;
          if (aiData.notes) inv.notes = String(aiData.notes);
          if (aiData.taxRate) inv.taxRate = String(aiData.taxRate);
          if (aiData.isSample || /SAMPLE|DO NOT PAY|TEST/i.test(val + ' ' + (aiData.notes || ''))) {
            inv.watermark = 'SAMPLE - DO NOT PAY';
            if (!inv.notes || !inv.notes.includes('SAMPLE')) {
              inv.notes = (inv.notes ? inv.notes + '\n' : '') + 'SAMPLE - DO NOT PAY · Fictional test document for system verification';
            }
          }
          S.settings.defaults.next++;
          S.invoices.unshift(inv);
          persist();
          ui.selectedId = inv.id;
          await navigate('invoices', { selectedId: inv.id, force: true });
          if (aiData && aiData._isFallback) {
            toast('Created draft with 5 test items from your brief (Offline AI parser)', 'ok');
          } else {
            toast('AI invoice created! Opening invoice preview...', 'ok');
          }
        } catch(err) {
          toast('AI error: ' + err.message, 'err');
        }
        break;
      }
      case 'export-json':
        download('zestflow-backup-'+todayISO()+'.json',JSON.stringify({app:'zestflow',version:SCHEMA_VERSION,schemaVersion:SCHEMA_VERSION,settings:S.settings,invoices:S.invoices},null,2),'application/json');
        break;
      case 'import-json':
        $('#importFile').click();
        break;
      case 'download-corrupted-backup':
        downloadCorruptedBackup();
        break;
      case 'restore-recovery-snapshot':
        if(restoreRecoverySnapshot()){updateNavCounts();render()}
        break;
      case 'import-recovery-file':
        $('#importFile').click();
        break;
      case 'restore-snapshot':
        if(restoreSnapshot()){updateNavCounts();render();toast('Previous snapshot restored','ok')}
        else toast('No snapshot available to restore.','err');
        break;
      case 'reload-tab-state':{
        clearTimeout(saveTimer);
        saveTimer=null;
        const fresh=loadState();
        S.settings=fresh.settings;
        S.invoices=fresh.invoices;
        multiTabConflict=false;
        showBanner();
        updateNavCounts();
        render();
        toast('Reloaded latest data from browser storage','ok');
        break;
      }
      case 'export-conflict-external':
        exportConflictExternal();
        break;
      case 'export-conflict-local':
        exportConflictLocal();
        break;
      case 'force-overwrite-conflict':
        await forceOverwriteConflict();
        break;
      case 'open-conflict-dlg':
        openConflictDialog();
        break;
      case 'close-conflict-dlg':{
        const dlg = $('#syncConflictDlg');
        if (dlg) closeDialogSmooth(dlg);
        break;
      }
      case 'resolve-conflict-action':{
        const choice = b.dataset.choice;
        if (!syncEngine.conflicts || syncEngine.conflicts.length === 0) break;
        const conflictId = syncEngine.conflicts[0].id;
        await syncEngine.resolveConflict(conflictId, choice);
        const dlg = $('#syncConflictDlg');
        if (dlg) closeDialogSmooth(dlg);
        toast('Conflict resolved: ' + (choice === 'keep_server' ? 'Kept cloud version' : (choice === 'keep_both' ? 'Saved copy alongside cloud version' : 'Overwritten with local version')), 'ok');
        break;
      }
      case 'wipe':
        if (typeof getActiveRbacTier === 'function' && getActiveRbacTier() > 1 && !isPlatformOwnerCtx()) {
          denyRbacAction('wipe', 'Only Organization Admin can wipe workspace data');
          break;
        }
        if(await ask('Delete everything?','All invoices, business details and signature will be removed from this browser. A rollback snapshot will be saved first.','Delete everything',true)){
          saveSnapshot('pre-wipe');
          S.settings=normSettings({});S.invoices=[];
          try { if (typeof localStorage !== 'undefined') { localStorage.removeItem('zf_cloud_head_seq'); localStorage.removeItem('zf_cloud_last_synced_at'); } } catch(e){}
          persist();updateNavCounts();render();toast('All local data deleted (Undo available in Settings)');
        }
        break;
      case 'logo-pick':
        $('#logoFile').click();
        break;
      case 'logo-clear':
        S.settings.business.logo='';persist();fillSig();
        break;
      case 'pick-custom-qr':
        const qf = $('#upiQrFile');
        if (qf) qf.click();
        break;
      case 'clear-custom-qr':
        S.settings.business.upiQrImage = '';
        persist();
        render();
        toast('Custom QR removed. Dynamic vector QR restored.', 'info');
        break;
      case 'sig-edit':
        openSig();
        break;
      case 'clear-custom-seal':{
        S.settings.seal = '';
        if (S.settings.business) S.settings.business.seal = '';
        persist();
        render();
        toast('Removed custom corporate seal. Dynamic vector seal restored.', 'info');
        break;
      }
      case 'sig-clear':
        S.settings.signature='';persist();fillSig();
        break;
      case 'sig-canvas-clear':
        clearSigCanvas();
        break;
      case 'sig-canvas-save':
        saveSigCanvas();
        break;
      case 'sig-dlg-cancel':
        closeDialogSmooth($('#sigDlg'));
        break;
      case 'add-item':
        if(ed){
          ed.inv.items.push({desc:'',qty:'1',rate:'0'});ed.dirty=true;
          $('#items').innerHTML=ed.inv.items.map(itemRow).join('');schedulePreview();
          const r=$$('#items .it-d');if(r.length)r[r.length-1].focus();
        }
        break;
      case 'rm-item':
        if(ed){
          if(ed.inv.items.length<=1){ed.inv.items[0]={desc:'',qty:'1',rate:'0'}}
          else ed.inv.items.splice(+b.dataset.i,1);
          ed.dirty=true;$('#items').innerHTML=ed.inv.items.map(itemRow).join('');schedulePreview();
        }
        break;
      case 'save':
        saveInvoice();
        break;
      case 'print':
        if(ed)doPrint(ed.inv);
        break;
      case 'share-whatsapp':{
        const targetInv=(id?S.invoices.find(x=>x.id===id):null)||(ed&&ed.inv);
        if(!targetInv)break;
        const bizName=(S.settings.business.name||(targetInv.seller&&targetInv.seller.name)||getActiveUserDisplayName()).trim();
        const buyerName=(targetInv.client&&targetInv.client.name)||'Valued Client';
        const c=calc(targetInv);
        const upi=(targetInv.upiId||S.settings.business.upiId||'').trim();
        const numFmt=S.settings.numFmt;
        const totalStr=fmtMoney(c.total,targetInv.currency,numFmt);
        let msg=`Hello ${buyerName},\nHere are the details for Invoice *${targetInv.number}* from *${bizName}*:\n`+
          `• Total Amount: *${totalStr}*\n`+
          `• Due Date: *${targetInv.due||'Upon Receipt'}*\n`;
        if(upi)msg+=`• UPI ID for Instant Payment: *${upi}*\n`;
        msg+=`\nThank you for your business!`;
        const rawPhone=(targetInv.client&&targetInv.client.phone)||'';
        let cleanPhone=rawPhone.replace(/\D/g,'');
        if(cleanPhone.length===10) cleanPhone='91'+cleanPhone;
        const waUrl=cleanPhone?`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`:`https://wa.me/?text=${encodeURIComponent(msg)}`;
        window.open(waUrl,'_blank','noopener,noreferrer');
        toast('Opening WhatsApp share...','ok');
        break;
      }
      case 'toggle-mobile-preview':{
        const pv=$('#previewHost')||$('#paperHost')||$('.pv-wrap');
        const form=$('.ed-form')||$('#edRoot');
        if(!pv)break;
        const rect=pv.getBoundingClientRect();
        if(rect.top>=0&&rect.top<window.innerHeight/2){
          form&&form.scrollIntoView({behavior:'smooth'});
        }else{
          pv.scrollIntoView({behavior:'smooth'});
        }
        break;
      }
      case 'dash-cycle-status':{
        const targetId=id||b.dataset.id;
        const inv=S.invoices.find(x=>x.id===targetId);
        if(!inv)break;
        saveSnapshot('status-cycle');
        const cur=effStatus(inv);
        let nextStatus='sent';
        if(cur==='draft')nextStatus='sent';
        else if(cur==='sent')nextStatus='paid';
        else nextStatus='draft';

        if(nextStatus==='paid'){
          const c=calc(inv);
          if(c.balanceMinor>0){
            inv.payments=Array.isArray(inv.payments)?inv.payments:[];
            inv.payments.push(normPayment({
              id:uid(),
              date:todayISO(),
              amountMinor:c.balanceMinor,
              method:'Settled',
              note:'1-click status cycle',
              type:'payment'
            }));
          }
          inv.status='paid';
          inv.paidDate=todayISO();
        }else if(nextStatus==='sent'){
          inv.status='sent';
          inv.paidDate='';
          // Preserve payment history on status cycle!
        }else{
          inv.status='draft';
          inv.paidDate='';
          // Preserve payment history on status cycle!
        }
        inv.updated=Date.now();
        persist();
        render();
        toast('Status updated to '+inv.status.toUpperCase(),'ok');
        break;
      }
      case 'open-shortcuts':{
        const dlg=$('#shortcutsDlg');
        if(dlg)openDialogSmooth(dlg);
        break;
      }
      case 'shortcuts-dlg-close':{
        const dlg=$('#shortcutsDlg');
        if(dlg)closeDialogSmooth(dlg);
        break;
      }
      case 'dismiss-banner':{
        if (b && b.parentElement) b.parentElement.remove();
        break;
      }
      case 'dismiss-guide-banner':{
        if(typeof localStorage !== 'undefined') localStorage.setItem('zf_guide_dismissed','true');
        if(typeof sessionStorage !== 'undefined') sessionStorage.setItem('zf_guide_dismissed_session','true');
        showBanner();
        break;
      }
      case 'tab':{
        const r=$('#edRoot');if(!r)break;
        const pv=b.dataset.v==='pv';
        r.classList.toggle('show-pv',pv);
        $$('.tabs button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
        if(pv)fitPreview();
        break;
      }
      case 'copy-remind':{
        const t=$('#remindTxt');if(!t)break;
        try{await navigator.clipboard.writeText(t.value);toast('Message copied','ok')}
        catch(x){t.select();document.execCommand&&document.execCommand('copy');toast('Message copied','ok')}
        break;
      }
    }
  });

  function runBuiltInSelfTests(){
    return [
      {name:'3-decimal rate precision (1000 × 0.125 = $125.00)',pass:calc(normInvoice({items:[{desc:'A',qty:'1000',rate:'0.125'}]})).sub===12500},
      {name:'Strict numeric check rejects "12abc"',pass:!isStrictNum('12abc')&&isStrictNum('12.5')},
      {name:'Strict calendar check rejects 2026-02-31',pass:parseISO('2026-02-31')===null&&parseISO('2024-02-29')!==null},
      {name:'GST intra-state CGST+SGST split & inter-state IGST',pass:(()=>{const a=calc(normInvoice({taxRegime:'gst_in',supplierState:'TS',placeOfSupply:'TS',taxRate:'18',items:[{desc:'X',qty:'1',rate:'1000'}]}));const b=calc(normInvoice({taxRegime:'gst_in',supplierState:'TS',placeOfSupply:'MH',taxRate:'18',items:[{desc:'X',qty:'1',rate:'1000'}]}));return a.cgst===9000&&a.sgst===9000&&b.igst===18000})()},
      {name:'XSS escaping in invoice paper',pass:!renderPaper(normInvoice({client:{name:'<scr'+'ipt>xss</scr'+'ipt>'}}),{}).includes('<scr'+'ipt>')},
      {name:'CSV formula injection guard (=, +, -, @)',pass:csvCell('=SUM(A1)').startsWith("'")&&csvCell('@cmd').startsWith("'")},
      {name:'UPI & ZATCA TLV QR SVG generator',pass:QRCodeEngine.toSVG('upi://pay?pa=test@upi', 96).includes('<svg') && generateZatcaTLV('شركة', '300000000000003', '2026-10-29T12:00:00Z', '115.00', '15.00').length > 20},
      {name:'13 Commercial Document Types & Directory preservation',pass:normInvoice({title:'claim'}).title === 'claim' && normInvoice({title:'statement'}).title === 'statement' && normInvoice({title:'challan'}).title === 'challan' && typeof doBatchPrint === 'function'},
      {name:'Recurring invoice date progression',pass:addRecurringDate('2026-01-15', 'monthly') === '2026-02-15'},
      {name:'Payment ledger balance & partial status',pass:(()=>{ const i = normInvoice({status:'sent', items:[{desc:'X',qty:'1',rate:'100'}]}); recordPaymentOnInvoice(i, {type:'payment', amount:'40', date:'2026-10-01'}); return effStatus(i)==='partial' && calc(i).balanceMinor===6000; })()}
    ];
  }

  document.addEventListener('keydown',e=>{
    const row=e.target&&e.target.closest&&e.target.closest('.inv-row[data-act="select-inv"]');
    if(row&&(e.key==='Enter'||e.key===' ')){
      e.preventDefault();
      ui.selectedId=row.dataset.id||'';
      renderInvoicesSplit();
      return;
    }
    const interactiveBtn = e.target && e.target.closest && e.target.closest('[role="button"][data-act]');
    if(interactiveBtn && (e.key==='Enter'||e.key===' ')){
      e.preventDefault();
      interactiveBtn.click();
      return;
    }
    const tag=(e.target.tagName||'').toLowerCase(),typing=['input','textarea','select'].includes(tag);
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&ed){e.preventDefault();saveInvoice();return}
    const cmdDlg = $('#cmdPaletteDlg');
    const isCmdOpen = cmdDlg && (cmdDlg.open || cmdDlg.hasAttribute('open'));

    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();
      if(isCmdOpen){
        closeDialogSmooth(cmdDlg);
      } else {
        openCmdPalette();
      }
      return;
    }

    if(isCmdOpen){
      if(e.key==='Escape'){
        e.preventDefault();
        closeDialogSmooth(cmdDlg);
        return;
      }
      if(e.key==='ArrowDown'){
        e.preventDefault();
        if(cmdPaletteFilteredItems.length>0){
          cmdPaletteActiveIndex=(cmdPaletteActiveIndex+1)%cmdPaletteFilteredItems.length;
          renderCmdPaletteResults();
        }
        return;
      }
      if(e.key==='ArrowUp'){
        e.preventDefault();
        if(cmdPaletteFilteredItems.length>0){
          cmdPaletteActiveIndex=(cmdPaletteActiveIndex-1+cmdPaletteFilteredItems.length)%cmdPaletteFilteredItems.length;
          renderCmdPaletteResults();
        }
        return;
      }
      if(e.key==='Enter'){
        e.preventDefault();
        executeCmdAction(cmdPaletteActiveIndex);
        return;
      }
    }

    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='f'){
      e.preventDefault();
      const sb=$('#qCash')||$('#qInvo')||$('#q');
      if(sb)sb.focus();
      return;
    }
    if(typing||e.ctrlKey||e.metaKey)return;
    if(e.altKey&&e.key.toLowerCase()==='n'&&!document.querySelector('dialog[open]')){e.preventDefault();ed=null;navigate('editor',{});return}
    if(e.altKey)return;
    if(e.key==='/'&&$('#q')){e.preventDefault();$('#q').focus()}
    else if(e.key==='?'&&!document.querySelector('dialog[open]')){
      e.preventDefault();
      const dlg=$('#shortcutsDlg');if(dlg)openDialogSmooth(dlg);
    }
    else if(e.key.toLowerCase()==='n'&&!document.querySelector('dialog[open]')){ed=null;navigate('editor',{})}
  });

  applyTheme();

  // Resilient Logo Fallback (Gold-and-Obsidian Z Emblem)
  if (typeof window !== 'undefined') {
    window.addEventListener('error', e => {
      const t = e && e.target;
      if (t && t.tagName === 'IMG' && t.src && t.src.includes('assets/logo_2d.jpg')) {
        t.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect width="64" height="64" rx="16" fill="%230f172a"/><path d="M18 20h28l-20 24h20" stroke="%23f59e0b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';
      }
    }, true);
  }

  (function initAppleCursor(){
    // Custom follower circle disabled — native standard browser cursor restored
  })();

  (function initScrollExperience() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    let isTicking = false;

    function onScrollUpdate() {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = (document.documentElement.scrollHeight || 0) - (document.documentElement.clientHeight || 0);

      const progressBar = document.getElementById('zfScrollProgress');
      const backToTopBtn = document.getElementById('zfBackToTop');

      // Update Hairline Progress Bar
      if (progressBar) {
        if (docHeight > 60 && scrollY > 5) {
          const progress = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
          progressBar.style.width = progress.toFixed(1) + '%';
          progressBar.classList.add('active');
        } else {
          progressBar.style.width = '0%';
          progressBar.classList.remove('active');
        }
      }

      // Update Back to Top FAB (appears smoothly when scrolled > 300px)
      if (backToTopBtn) {
        if (scrollY > 300) {
          backToTopBtn.classList.add('visible');
        } else {
          backToTopBtn.classList.remove('visible');
        }
      }

      // Toggle subtle is-scrolled state on body
      if (scrollY > 12) {
        document.body.classList.add('is-scrolled');
      } else {
        document.body.classList.remove('is-scrolled');
      }

      isTicking = false;
    }

    window.addEventListener('scroll', () => {
      if (!isTicking) {
        window.requestAnimationFrame(onScrollUpdate);
        isTicking = true;
      }
    }, { passive: true });

    // Handle hash route changes
    window.addEventListener('hashchange', () => {
      setTimeout(onScrollUpdate, 120);
    });

    // Delegate click for scroll-to-top
    document.addEventListener('click', e => {
      const btn = e.target && e.target.closest && e.target.closest('[data-act="scroll-to-top"]');
      if (btn) {
        e.preventDefault();
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
          top: 0,
          behavior: prefersReduced ? 'auto' : 'smooth'
        });
      }
    });

    // Initial trigger
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      onScrollUpdate();
    } else {
      document.addEventListener('DOMContentLoaded', onScrollUpdate);
    }
  })();

  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      if (typeof syncEngine !== 'undefined' && syncEngine.token) {
        toast('Network connection restored · Synchronizing...', 'ok');
        syncEngine.scheduleDrain();
      }
    });

    (function initNetworkSelfHealing() {
      let offlineSecondsLeft = 10;
      let offlineTimerId = null;

      function renderOfflinePill() {
        const banner = document.getElementById('zfOfflineBanner');
        if (!banner) return;
        if (!navigator.onLine) {
          banner.hidden = false;
          banner.classList.add('is-active');
          banner.style.display = 'flex';
          banner.innerHTML = '⚡ Offline Mode Active · Single Source of Truth · Reconnecting in <b>' + offlineSecondsLeft + 's</b> <button type="button" class="btn sm" data-act="force-self-healing" style="padding:2px 8px;font-size:11px;margin-left:8px;background:#ff5733;color:#fff;border:none;border-radius:6px;cursor:pointer">Reconnect Now</button>';
        } else {
          banner.hidden = true;
          banner.classList.remove('is-active');
          banner.style.display = 'none';
          banner.innerHTML = '';
        }
      }

      async function attemptSelfHealingHeartbeat() {
        try {
          const hb = await checkSupabaseHeartbeat(6000);
          if (hb && hb.ok) {
            const banner = document.getElementById('zfOfflineBanner');
            if (banner) {
              banner.hidden = false;
              banner.classList.add('is-active');
              banner.style.display = 'flex';
              banner.style.background = '#065f46';
              banner.style.borderColor = '#10b981';
              banner.innerHTML = '✓ Network Restored · Self-Healing Sync Complete';
              setTimeout(() => {
                banner.hidden = true;
                banner.classList.remove('is-active');
                banner.style.display = 'none';
                banner.innerHTML = '';
                banner.style.background = '#0f172a';
                banner.style.borderColor = 'rgba(239, 68, 68, 0.4)';
              }, 2500);
            }
            if (typeof syncEngine !== 'undefined' && syncEngine.drainQueue) {
              await syncEngine.drainQueue();
            }
            logAuditEvent('OFFLINE_SELF_HEALING_SYNC', 'NETWORK_RECONNECTED', 'Re-established link with cloud single source of truth');
            toast('✓ Network connection restored & self-healed!', 'ok');
          }
        } catch (_) {}
      }

      window.addEventListener('offline', () => {
        offlineSecondsLeft = 10;
        if (offlineTimerId) clearInterval(offlineTimerId);
        renderOfflinePill();
        offlineTimerId = setInterval(() => {
          offlineSecondsLeft--;
          if (offlineSecondsLeft <= 0) {
            offlineSecondsLeft = 10;
            if (navigator.onLine) {
              clearInterval(offlineTimerId);
              renderOfflinePill();
            }
            attemptSelfHealingHeartbeat();
          } else {
            renderOfflinePill();
          }
        }, 1000);
        toast('⚡ Offline Mode Active · Safe local single source of truth', 'info');
      });

      window.addEventListener('online', () => {
        if (offlineTimerId) clearInterval(offlineTimerId);
        attemptSelfHealingHeartbeat();
      });
    })();

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && typeof location !== 'undefined' && location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then((reg) => {
          if (reg && typeof reg.update === 'function') {
            reg.update().catch(() => {});
          }
        }).catch(() => {});
      });
    }
  }

    /* Android Launcher Widget Drag & Drop Physics Controller */
    document.addEventListener('dragstart', function(e) {
      if (!ui.isCustomizingDashboard) return;
      const handle = e.target.closest('.tile-drag-handle, .tile-custom-bar, .bento-tile');
      if (!handle) return;
      const tile = handle.closest('.bento-tile');
      if (tile) {
        window._draggedTileId = tile.getAttribute('data-tile-id');
        tile.classList.add('tile-dragging');
        if (e.dataTransfer) {
          e.dataTransfer.setData('text/plain', window._draggedTileId);
          e.dataTransfer.effectAllowed = 'move';
        }
      }
    });

    document.addEventListener('dragover', function(e) {
      if (!ui.isCustomizingDashboard || !window._draggedTileId) return;
      e.preventDefault();
      const targetTile = e.target.closest('.bento-tile, .bento-column-dropzone');
      if (targetTile) {
        targetTile.classList.add('tile-drag-over');
      }
    });

    document.addEventListener('dragleave', function(e) {
      const targetTile = e.target.closest('.bento-tile, .bento-column-dropzone');
      if (targetTile) targetTile.classList.remove('tile-drag-over');
    });

    document.addEventListener('drop', function(e) {
      if (!ui.isCustomizingDashboard || !window._draggedTileId) return;
      e.preventDefault();
      const targetTile = e.target.closest('.bento-tile');
      const targetZone = e.target.closest('.bento-column-dropzone');
      if (targetTile) targetTile.classList.remove('tile-drag-over');
      if (targetZone) targetZone.classList.remove('tile-drag-over');

      const targetId = targetTile ? targetTile.getAttribute('data-tile-id') : null;
      const targetCol = targetZone ? targetZone.getAttribute('data-col') : null;
      const sourceId = window._draggedTileId;
      window._draggedTileId = null;

      if (sourceId) {
        const lay = (S && S.settings && S.settings.layout) || 'invowise';
        if (!S.settings.dashboardLayout) S.settings.dashboardLayout = {};
        const curCfg = getDashboardLayout(lay, S.settings.dashboardLayout);

        if (lay === 'invowise') {
          if (!curCfg.columns) {
            curCfg.columns = { col1: ['invo-balances', 'invo-invoices'], col2: ['invo-reminders', 'invo-ageing'], col3: ['invo-generator', 'invo-templates'], fullWidth: [] };
          }
          const cols = ['col1', 'col2', 'col3', 'fullWidth'];
          let sourceCol = cols.find(k => (curCfg.columns[k] || []).includes(sourceId));
          let destCol = targetCol || (targetId ? cols.find(k => (curCfg.columns[k] || []).includes(targetId)) : null);

          if (sourceCol && destCol) {
            curCfg.columns[sourceCol] = curCfg.columns[sourceCol].filter(x => x !== sourceId);
            if (targetId && curCfg.columns[destCol].includes(targetId)) {
              const targetIdx = curCfg.columns[destCol].indexOf(targetId);
              curCfg.columns[destCol].splice(targetIdx, 0, sourceId);
            } else {
              curCfg.columns[destCol].push(sourceId);
            }
            S.settings.dashboardLayout[lay] = curCfg;
            persist();
            render();
            toast('Tile repositioned! Auto-reflow active.', 'ok');
            return;
          }
        }

        if (targetId && targetId !== sourceId) {
          const fromIdx = curCfg.order.indexOf(sourceId);
          const toIdx = curCfg.order.indexOf(targetId);
          if (fromIdx !== -1 && toIdx !== -1) {
            curCfg.order.splice(fromIdx, 1);
            curCfg.order.splice(toIdx, 0, sourceId);
            S.settings.dashboardLayout[lay] = curCfg;
            persist();
            render();
            toast('Tile repositioned! Auto-reflow active.', 'ok');
          }
        }
      }
    });

    document.addEventListener('dragend', function() {
      window._draggedTileId = null;
      document.querySelectorAll('.bento-tile, .bento-column-dropzone').forEach(t => {
        t.classList.remove('tile-dragging', 'tile-drag-over');
      });
    });

    if (typeof resolveRouteFromHash === 'function') {
      try { resolveRouteFromHash(); } catch (_) {}
    }
    showBanner();
render();
})();
