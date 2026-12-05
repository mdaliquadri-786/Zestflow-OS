  /* ---------- PAGE 3: INVOICE EDITOR ---------- */
  function fld(label,path,o){
    o=o||{};const inv=(ed&&ed.inv)?ed.inv:(ed||(S.invoices&&S.invoices[0])||newInvoice());const v=getPath(inv,path);
    const attrs=(o.dir?' dir="auto"':'')+(o.attrs?' '+o.attrs:'');
    return `<label class="f"><span>${label}</span><input type="${o.type||'text'}" data-f="${path}" value="${esc(v)}"${o.ph?` placeholder="${esc(o.ph)}"`:''}${attrs}${o.id?` id="${o.id}"`:''}></label>`;
  }
  function selFld(label,path,opts){
    const inv=(ed&&ed.inv)?ed.inv:(ed||(S.invoices&&S.invoices[0])||newInvoice());const v=getPath(inv,path);
    return `<label class="f"><span>${label}</span><select data-f="${path}">${opts.map(([k,l])=>`<option value="${esc(k)}"${String(v)===String(k)?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
  }
  function txt(label,path,ph,rows){
    const inv=(ed&&ed.inv)?ed.inv:(ed||(S.invoices&&S.invoices[0])||newInvoice());
    return `<label class="f"><span>${label}</span><textarea data-f="${path}" dir="auto" rows="${rows||3}" placeholder="${esc(ph||'')}">${esc(getPath(inv,path))}</textarea></label>`;
  }
  function itemRow(it,i){
    return `<div class="it" data-row="${i}">
      <input class="it-d" type="text" dir="auto" data-i="${i}" data-k="desc" value="${esc(it.desc)}" placeholder="Description of work or item" aria-label="Item ${i+1} description">
      <input class="it-hsn" type="text" data-i="${i}" data-k="hsn" value="${esc(it.hsn||'')}" placeholder="HSN/SAC" aria-label="Item ${i+1} HSN/SAC">
      <input class="it-q" type="number" min="0" step="any" inputmode="decimal" data-i="${i}" data-k="qty" value="${esc(it.qty)}" placeholder="Qty" aria-label="Item ${i+1} quantity">
      <input class="it-r" type="number" min="0" step="any" inputmode="decimal" data-i="${i}" data-k="rate" value="${esc(it.rate)}" placeholder="Rate" aria-label="Item ${i+1} rate">
      <div class="amt" data-amt="${i}"></div>
      <button class="btn ghost icon it-x" type="button" data-act="rm-item" data-i="${i}" aria-label="Remove item ${i+1}" title="Remove">${icon('trash')}</button>
    </div>`;
  }
    function editorHTML(){
    const inv=(ed&&ed.inv)?ed.inv:(ed||newInvoice());
    const docType = inv.title || 'invoice';
    const clientHeading = docType === 'po' ? 'Vendor / Supplier' : (docType === 'receipt' ? 'Payer / Received From' : (docType === 'claim' ? 'Sponsor / Organization' : 'Client'));
    const clientNameLabel = docType === 'po' ? 'Vendor / Supplier name' : (docType === 'receipt' ? 'Payer name' : 'Client name');
    const numberLabel = docType === 'po' ? 'PO number' : (docType === 'receipt' ? 'Receipt number' : (docType === 'quote' ? 'Quotation number' : (docType === 'claim' ? 'Claim number' : (docType === 'credit' ? 'Credit Note number' : 'Invoice number'))));
    const dueLabel = docType === 'quote' ? 'Valid until date' : (docType === 'po' ? 'Expected delivery' : (docType === 'receipt' ? 'Settlement date' : 'Due date'));
    const curAccent = (inv.design && inv.design.accentColor) || S.settings.paperColor || '#14171f';
    const curFont = (inv.design && inv.design.fontFamily) || '';

    return `<div class="page-h">
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
          <button class="btn ghost icon" type="button" data-act="nav" data-page="invoices" aria-label="Back to invoices" title="Back">${icon('back')}</button>
          <h1 id="edTitle" style="font-size:22px"></h1>
          <span id="edBadge"></span>
        </div>
        <div class="page-h-acts" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <button class="btn" type="button" data-act="toggle-design-studio" id="btnDesignStudio" style="border-color:rgba(255,87,51,0.3);color:#ff5733;background:rgba(255,87,51,0.06);height:36px"><span>Design Studio</span></button>
          ${(inv.title==='quote'||inv.title==='proforma'||inv.title==='po')?`<button class="btn" type="button" data-act="convert-to-inv" data-id="${esc(inv.id)}" style="height:36px">${icon('refresh-cw', 13)} <span>${inv.title==='po'?'Convert to Bill':'Convert to Invoice'}</span></button>`:''}
          ${(inv.title==='bill')?`<button class="btn" type="button" data-act="make-debit-note" data-id="${esc(inv.id)}" style="border-color:var(--line);background:var(--surface-2);font-weight:600;height:36px">${icon('corner-up-left', 13)} <span>Debit Note</span></button>`:''}
          ${(inv.title==='invoice'||inv.title==='tax')?`
            <button class="btn" type="button" data-act="make-credit-note" data-id="${esc(inv.id)}" style="border-color:var(--line);background:var(--surface-2);font-weight:600;height:36px">${icon('corner-up-left', 13)} <span>Credit Note</span></button>
            <button class="btn" type="button" data-act="make-delivery-challan" data-id="${esc(inv.id)}" style="border-color:var(--line);background:var(--surface-2);font-weight:600;height:36px">${icon('package', 13)} <span>Delivery Challan</span></button>
          `:''}
          ${(inv.title!=='receipt')?`<button class="btn" type="button" data-act="make-receipt" data-id="${esc(inv.id)}" style="background:rgba(5,150,105,0.1);color:#059669;border:1px solid rgba(5,150,105,0.25);font-weight:600;height:36px">${icon('file-text', 13)} <span>Issue Receipt</span></button>`:''}
          <div class="ed-util-toolbar" style="display:inline-flex;align-items:center;gap:4px;background:var(--surface-2);padding:2px 4px;border-radius:8px;border:1px solid var(--line-2);height:36px;box-sizing:border-box">
            <button class="btn ghost sm" type="button" data-act="ai-open-prompt" style="height:30px;font-weight:600"><svg class="zf-ic i" width="13" height="13" style="margin-right:4px" aria-hidden="true"><use href="#i-sparkles"/></svg><span>AI Generate</span></button>
            <button class="btn ghost sm" type="button" data-act="run-cfo-shield" style="height:30px;font-weight:600">${icon('shield', 13)}<span>CFO Shield</span></button>
            <button class="btn ghost sm" type="button" data-act="open-dispatch-simulator" style="height:30px;font-weight:600"><svg class="zf-ic i" width="13" height="13" style="margin-right:4px" aria-hidden="true"><use href="#i-dispatch"/></svg><span>Dispatch</span></button>
            <button class="btn ghost sm" type="button" data-act="share-whatsapp" style="height:30px;font-weight:600"><svg class="zf-ic i" width="13" height="13" style="margin-right:4px" aria-hidden="true"><use href="#i-chat"/></svg><span>WhatsApp</span></button>
          </div>
          <button class="btn" type="button" data-act="print-thermal-pos" data-id="${esc(inv.id)}" style="height:36px">${icon('print', 14)}<span>80mm POS</span></button>
          <button class="btn" type="button" data-act="print" style="height:36px">${icon('print', 14)}<span>Export PDF</span></button>
          <button class="btn primary" type="button" data-act="save" style="height:36px">${icon('check', 14)}<span>Save document</span></button>
        </div>
      </div>

      <!-- Universal Invoice & Document Design Studio Drawer -->
      <div id="designStudioDrawer" class="design-studio-drawer" style="display:none">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid var(--line);padding-bottom:10px">
          <div>
            <h3 style="margin:0;font-size:15px;display:flex;align-items:center;gap:6px"><span>Universal Invoice &amp; Document Design Studio</span></h3>
            <span style="font-size:12px;color:var(--muted)">Customize typography, visual layout, and color accents in real time</span>
          </div>
          <button type="button" class="btn sm ghost" data-act="toggle-design-studio">${icon('x', 14)} <span>Close</span></button>
        </div>

        <div class="studio-section-title">1. Curated Template Archetypes (7 Market-Leading Designs)</div>
        <div class="tpl-chips-grid">
          <button type="button" class="tpl-chip ${(inv.template==='modern')?'active':''}" data-act="pick-tpl-archetype" data-tpl="modern">Modern SaaS</button>
          <button type="button" class="tpl-chip ${(inv.template==='minimal')?'active':''}" data-act="pick-tpl-archetype" data-tpl="minimal">Minimal Swiss</button>
          <button type="button" class="tpl-chip ${(inv.template==='corporate')?'active':''}" data-act="pick-tpl-archetype" data-tpl="corporate">Corporate Ledger</button>
          <button type="button" class="tpl-chip ${(inv.template==='creative')?'active':''}" data-act="pick-tpl-archetype" data-tpl="creative">Creative Studio</button>
          <button type="button" class="tpl-chip ${(inv.template==='claim')?'active':''}" data-act="pick-tpl-archetype" data-tpl="claim">Consultant Claim</button>
          <button type="button" class="tpl-chip ${(inv.template==='compact')?'active':''}" data-act="pick-tpl-archetype" data-tpl="compact">Compact Retail POS</button>
          <button type="button" class="tpl-chip ${(!inv.template||inv.template==='classic')?'active':''}" data-act="pick-tpl-archetype" data-tpl="classic">Classic Clean</button>
        </div>

        <div class="studio-section-title">2. Brand Accent Color Palette</div>
        <div class="color-swatches-row">
          <button type="button" class="color-swatch ${(curAccent==='#14171f')?'active':''}" data-act="pick-accent-color" data-color="#14171f" style="background:#14171f" title="Obsidian Slate"></button>
          <button type="button" class="color-swatch ${(curAccent==='#ff5733')?'active':''}" data-act="pick-accent-color" data-color="#ff5733" style="background:#ff5733" title="Zest Amber"></button>
          <button type="button" class="color-swatch ${(curAccent==='#0f2e5c')?'active':''}" data-act="pick-accent-color" data-color="#0f2e5c" style="background:#0f2e5c" title="Enterprise Navy"></button>
          <button type="button" class="color-swatch ${(curAccent==='#059669')?'active':''}" data-act="pick-accent-color" data-color="#059669" style="background:#059669" title="Emerald Green"></button>
          <button type="button" class="color-swatch ${(curAccent==='#4f46e5')?'active':''}" data-act="pick-accent-color" data-color="#4f46e5" style="background:#4f46e5" title="Royal Indigo"></button>
          <button type="button" class="color-swatch ${(curAccent==='#e11d48')?'active':''}" data-act="pick-accent-color" data-color="#e11d48" style="background:#e11d48" title="Crimson Rose"></button>
          <div style="display:flex;align-items:center;gap:6px;margin-left:8px">
            <span style="font-size:11px;color:var(--muted)">Custom Hex:</span>
            <input type="color" data-act-change="pick-custom-hex" value="${curAccent}" style="width:30px;height:30px;padding:0;border:none;border-radius:6px;cursor:pointer">
          </div>
        </div>

        <div class="studio-section-title">3. Typography, Watermark &amp; Workspace Persistence</div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px">
          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:8px">
              <label style="font-size:12px;font-weight:600">Font Family:</label>
              <select data-act-change="pick-font-family" style="height:32px;font-size:12px;padding:4px 8px;border-radius:8px">
                <option value="" ${(!curFont)?'selected':''}>System Default (Google Sans / Inter)</option>
                <option value="'Inter', sans-serif" ${(curFont.includes('Inter'))?'selected':''}>Inter Modern Variable</option>
                <option value="'Playfair Display', Georgia, serif" ${(curFont.includes('serif')||curFont.includes('Georgia'))?'selected':''}>Editorial Serif (Georgia)</option>
                <option value="'JetBrains Mono', monospace" ${(curFont.includes('mono'))?'selected':''}>Developer Tabular Mono</option>
              </select>
            </div>
            <div style="display:flex;align-items:center;gap:8px">
              <label style="font-size:12px;font-weight:600">Watermark:</label>
              <select data-act-change="pick-watermark" style="height:32px;font-size:12px;padding:4px 8px;border-radius:8px">
                <option value="" ${(!inv.watermark)?'selected':''}>None (Standard Clean)</option>
                <option value="PAID" ${(inv.watermark==='PAID')?'selected':''}>PAID (Settled Official)</option>
                <option value="DRAFT" ${(inv.watermark==='DRAFT')?'selected':''}>DRAFT (Under Review)</option>
                <option value="ORIGINAL" ${(inv.watermark==='ORIGINAL')?'selected':''}>ORIGINAL FOR RECIPIENT</option>
                <option value="DUPLICATE" ${(inv.watermark==='DUPLICATE')?'selected':''}>DUPLICATE FOR TRANSPORTER</option>
                <option value="CONFIDENTIAL" ${(inv.watermark==='CONFIDENTIAL')?'selected':''}>CONFIDENTIAL</option>
                <option value="CANCELLED" ${(inv.watermark==='CANCELLED')?'selected':''}>CANCELLED / VOID</option>
              </select>
            </div>
            <label class="chk" style="font-size:12px;font-weight:600;display:flex;align-items:center;gap:6px;cursor:pointer">
              <input type="checkbox" data-act-change="toggle-seal" ${inv.showSeal?'checked':''}>
              <span>Official Stamp &amp; Seal</span>
            </label>
          </div>
          <button type="button" class="btn sm" data-act="set-default-design" style="background:var(--surface-1);border:1px solid var(--line);display:inline-flex;align-items:center;gap:6px">
            ${icon('star', 12)} <span>Save as Default for All New Documents</span>
          </button>
        </div>
      </div>

      <!-- Fast Document Type Switcher Bar (Clean Segmented Control: Top 4 + More Documents Dropdown) -->
      <div class="doc-type-switcher-bar" style="margin-bottom:14px;background:var(--surface-1);border:1px solid var(--line);border-radius:12px;padding:6px 12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <span style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;white-space:nowrap;display:inline-flex;align-items:center;gap:5px">
          ${icon('file-text', 13)} <span>Document:</span>
        </span>
        <div class="doc-type-segmented" style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap">
          ${DOC_TYPES.slice(0, 4).map(d => `
            <button type="button" class="btn sm ${inv.title===d[0]?'primary':''}" data-act="switch-doc-type" data-type="${d[0]}" style="font-size:11.5px;padding:3px 12px;height:28px;border-radius:8px;white-space:nowrap;${inv.title===d[0]?'':'border:1px solid var(--line);background:var(--surface-2);color:var(--sub)'}">
              ${esc(d[1].split(' / ')[0].split(' (')[0])}
            </button>
          `).join('')}
          <div style="display:inline-flex;align-items:center;position:relative">
            <select data-act-change="switch-doc-type-select" id="moreDocTypesSelect" style="font-size:11.5px;height:28px;padding:2px 20px 2px 10px;border-radius:8px;border:1px solid ${DOC_TYPES.slice(4).some(d => d[0] === inv.title) ? 'var(--primary)' : 'var(--line)'};background:${DOC_TYPES.slice(4).some(d => d[0] === inv.title) ? 'var(--surface-1)' : 'var(--surface-2)'};color:${DOC_TYPES.slice(4).some(d => d[0] === inv.title) ? 'var(--primary)' : 'var(--sub)'};cursor:pointer;font-weight:600">
              <option value="">More Documents ▾</option>
              ${DOC_TYPES.slice(4).map(d => `
                <option value="${d[0]}" ${inv.title===d[0]?'selected':''}>${esc(d[1])}</option>
              `).join('')}
            </select>
          </div>
        </div>
      </div>

      <div class="seg tabs" role="group" aria-label="Edit or preview">
        <button type="button" data-act="tab" data-v="edit" aria-pressed="true">Edit fields</button>
        <button type="button" data-act="tab" data-v="pv" aria-pressed="false">A4 Preview</button>
      </div>
      <div class="ed" id="edRoot">
        <div class="ed-form">
          <div id="errBox"></div>
          <section class="card"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px"><h2 style="margin:0">${esc(clientHeading)}</h2>${getClientGroups().length?`<select data-act-change="pick-client" style="width:210px;height:32px;font-size:12px" aria-label="Quick fill saved client"><option value="">Quick fill saved client…</option>${getClientGroups().map((g,idx)=>`<option value="${idx}">${esc(g.name)}</option>`).join('')}</select>`:''}</div><div class="stack">
            ${fld(clientNameLabel,'client.name',{dir:1,ph:docType==='po'?'Supplier Co.':'Client or company name'})}
            <div class="g2">${fld('Email','client.email',{type:'email',ph:'billing@client.com'})}${fld('Phone (with country code)','client.phone',{type:'tel',ph:'+971 50 123 4567'})}</div>
            ${txt('Address','client.address','Street, city, country',2)}
            <div class="g2">${fld('Client tax ID (optional)' + (inv.client && inv.client.taxId && inv.client.taxId.trim() ? (/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(inv.client.taxId.trim().toUpperCase()) ? ' <span style="font-size:10px;font-weight:700;color:#10b981;background:rgba(16,185,129,0.1);padding:1px 6px;border-radius:4px">✓ Valid 15-Digit GSTIN</span>' : ' <span style="font-size:10px;font-weight:700;color:#f59e0b;background:rgba(245,158,11,0.1);padding:1px 6px;border-radius:4px">⚠ Check GSTIN format (15 chars)</span>') : ''),'client.taxId',{dir:1})}${fld('Place of supply / State (for GST)','placeOfSupply',{dir:1,ph:'Telangana, Maharashtra…'})}</div>
          </div></section>
          <section class="card"><h2>Document details</h2><div class="stack">
            <div class="g2">${fld(numberLabel,'number',{dir:1})}${selFld('Status','status',[['draft','Draft'],['sent','Sent'],['paid','Paid'],['void','Void']])}</div>
            <div class="g3">${fld('Issue date','issue',{type:'date'})}${fld(dueLabel,'due',{type:'date'})}

              ${(() => {
                const isTermsLocked = (inv.status === 'sent' || (typeof effStatus === 'function' && effStatus(inv) === 'paid') || inv.status === 'paid');
                return `<label class="f">
                  <span style="display:flex;align-items:center;justify-content:space-between">
                    <span>Payment terms</span>
                    <span id="fPayTermsLockBadge" style="font-size:10px;font-weight:700;color:#f59e0b;background:rgba(245,158,11,0.12);padding:1px 6px;border-radius:4px;border:1px solid rgba(245,158,11,0.25);display:${isTermsLocked ? 'inline-block' : 'none'}">Locked on Sent/Paid invoice</span>
                  </span>
                  <select id="fPayTerms" data-act-change="terms" ${isTermsLocked ? 'disabled title="Payment terms cannot be altered on issued or paid invoices"' : ''}>
                    <option value="" ${!inv.paymentTerms?'selected':''}>Custom Date</option>
                    <option value="0" ${inv.paymentTerms==='0'?'selected':''}>Due on receipt</option>
                    <option value="7" ${inv.paymentTerms==='7'?'selected':''}>Net 7 days</option>
                    <option value="14" ${inv.paymentTerms==='14'?'selected':''}>Net 14 days</option>
                    <option value="30" ${inv.paymentTerms==='30'?'selected':''}>Net 30 days</option>
                    <option value="45" ${inv.paymentTerms==='45'?'selected':''}>Net 45 days</option>
                    <option value="60" ${inv.paymentTerms==='60'?'selected':''}>Net 60 days</option>
                  </select>
                </label>`;
              })()}
              <label class="f"><span>Branch / Regional Outlet</span><select data-act-change="inv-branch" ${getActiveRbacTier() === 3 ? 'disabled' : ''}>
                ${((S.settings && S.settings.branches) || [
                  { id: 'HO-HYD', code: 'HO', name: 'Head Office (Hyderabad)' },
                  { id: 'BR-BLR', code: 'BLR', name: 'Tech Hub (Bangalore)' },
                  { id: 'BR-DXB', code: 'DXB', name: 'Cross-Border Hub (Dubai)' }
                ]).map(b => `<option value="${esc(b.id)}" ${(inv.branchId || getActiveBranchId() || 'HO-HYD') === b.id ? 'selected' : ''}>${esc(b.code)} · ${esc(b.name)}</option>`).join('')}
              </select></label></div>
            <div class="g3">${selFld('Language','lang',Object.keys(T).map(k=>[k,LANG_NAMES[k]]))}${selFld('Currency','currency',CURRENCIES.map(c=>[c,c]))}${selFld('Document type','title',DOC_TYPES)}</div>
            <div class="g2" style="margin-top:10px">
              ${selFld('Secondary currency (FX display)','secondaryCurrency',[['','None (Single currency)'],...CURRENCIES.map(c=>[c,c])])}
              <div>
                ${fld('Exchange rate (1 '+inv.currency+' = X)','exchangeRate',{attrs:'step="any" inputmode="decimal"',ph:'e.g. 86.65 for INR'})}
                <div style="display:flex;justify-content:flex-end;margin-top:4px">
                  <button type="button" class="btn sm ghost" data-act="sync-live-fx" style="font-size:10.5px;padding:2px 8px;border-radius:6px;color:var(--primary);border:1px solid rgba(255,87,51,0.25)"><svg class="i" style="width:12px;height:12px;vertical-align:middle;margin-right:4px"><use href="#i-refresh"/></svg> Sync Live FX Rate</button>
                </div>
              </div>
            </div>
            <div style="border-top:1px solid var(--line-2);padding-top:12px;margin-top:4px">
              <label class="chk" style="font-weight:600"><input type="checkbox" data-f="recurring.enabled"${(inv.recurring&&inv.recurring.enabled)?' checked':''}>Enable Recurring Billing / Retainer</label>
              <div class="g2" style="margin-top:8px;${(inv.recurring&&inv.recurring.enabled)?'':'display:none'}" id="recurringFieldsRow">
                <label class="f"><span>Billing Frequency</span><select data-f="recurring.frequency"><option value="weekly"${(inv.recurring&&inv.recurring.frequency==='weekly')?' selected':''}>Weekly</option><option value="monthly"${(!inv.recurring||inv.recurring.frequency==='monthly'||!inv.recurring.frequency)?' selected':''}>Monthly</option><option value="quarterly"${(inv.recurring&&inv.recurring.frequency==='quarterly')?' selected':''}>Quarterly</option><option value="yearly"${(inv.recurring&&inv.recurring.frequency==='yearly')?' selected':''}>Yearly</option></select></label>
                ${fld('Next Issue Date','recurring.nextIssue',{type:'date'})}
              </div>
            </div>
          </div></section>
          <section class="card"><h2>Line items &amp; tax engine</h2>
            <div class="it-h"><span>Description</span><span>HSN/SAC</span><span>Qty</span><span>Rate</span><span>Amount</span><span></span></div>
            <div class="items" id="items">${inv.items.map(itemRow).join('')}</div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:12px">
              <button class="btn sm" type="button" data-act="add-item">${icon('plus')}<span>Add line item</span></button>
              <button class="btn sm ghost" type="button" data-act="save-to-catalog">${icon('check')}<span>Save last item to catalog</span></button>
              ${(S.settings.catalog&&S.settings.catalog.length)?`<select data-act-change="pick-catalog" style="width:220px;height:32px;font-size:12px" aria-label="Insert saved catalog item"><option value="">+ Insert from saved catalog…</option>${S.settings.catalog.map((c,idx)=>`<option value="${idx}">${esc(c.desc)} (${esc(c.rate)})</option>`).join('')}</select>`:''}
            </div>
            <div class="g3" style="margin-top:18px">
              ${selFld('Discount type','discountType',[['percent','Discount %'],['fixed','Fixed amount']])}
              ${fld('Discount value','discount',{type:'number',attrs:'min="0" step="any" inputmode="decimal"'})}
              ${selFld('Tax pricing','taxMode',[['exclusive','Tax exclusive'],['inclusive','Tax inclusive']])}
            </div>
            <div class="g3" style="margin-top:14px">
              ${fld('Tax %','taxRate',{type:'number',attrs:'min="0" max="100" step="any" inputmode="decimal"'})}
              ${fld('Tax name','taxLabel',{dir:1,ph:'VAT, GST…'})}
              ${selFld('Tax regime','taxRegime',[['simple','Standard (Single tax)'],['gst_in','India GST (CGST/SGST/IGST)']])}
            </div>
            <div class="g3" style="margin-top:14px">
              ${fld('Shipping / Freight','shipping',{attrs:'min="0" step="any" inputmode="decimal"',ph:'0.00'})}
              ${fld('Supplier state (for GST)','supplierState',{dir:1,ph:'Telangana'})}
              ${selFld('Total rounding','roundingMode',[['none','Exact minor units'],['nearest_unit','Round to nearest unit']])}
            </div>
            <div class="tot" id="edTot"></div>
          </section>
          <section class="card"><h2>Payment &amp; signature</h2><div class="stack">
            ${txt('Payment details','payment','Bank name, account number, IBAN, UPI ID…',3)}
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;margin-bottom:4px">
              <label style="font-size:12px;font-weight:600">Notes or terms:</label>
              <select data-act-change="pick-terms-preset" style="height:28px;font-size:11.5px;padding:2px 8px;border-radius:6px;background:var(--surface-1);border:1px solid var(--line)" aria-label="Select legal terms preset">
                <option value="">+ Choose Legal Terms Preset…</option>
                <option value="due_receipt">Immediate (Due on Receipt)</option>
                <option value="net_15">Net 15 Days (Wire Transfer)</option>
                <option value="net_30">Net 30 Days (Corporate Standard)</option>
                <option value="retail_return">Retail Exchange &amp; Return (7 Days)</option>
                <option value="milestone_consulting">Milestone Consulting &amp; Sign-off</option>
              </select>
            </div>
            ${txt('','notes','Thank you for your business.',3)}
            <div class="sigbox">
              <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-bottom:8px">
                <label class="chk"><input type="checkbox" data-f="showSignature"${inv.showSignature?' checked':''}>Show my signature</label>
                <label class="chk"><input type="checkbox" data-f="showSeal"${inv.showSeal?' checked':''}>Include Verified Official Seal (Stamp)</label>
                <label class="chk"><input type="checkbox" data-f="rcm"${inv.rcm?' checked':''}>Reverse Charge Mechanism (RCM)</label>
              </div>
              <div class="sigimg" id="sigPrev"></div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
              <button class="btn sm" type="button" data-act="trigger-signature-upload">${icon('upload')}<span>Upload digital signature</span></button>
              <button class="btn sm ghost" type="button" data-act="sig-edit">${icon('pen')}<span>Draw signature</span></button>
            </div>
            </div>
          </div></section>
          <section class="card"><h2>Payment reminder</h2><div class="stack">
            <textarea id="remindTxt" dir="auto" rows="3" readonly aria-label="Reminder message"></textarea>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button class="btn sm" type="button" data-act="copy-remind">${icon('copy')}<span>Copy message</span></button>
              <a class="btn sm" id="waLink" target="_blank" rel="noopener noreferrer">${icon('send')}<span>Open in WhatsApp</span></a>
            </div>
          </div></section>
          <section class="card invo-audit-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap;gap:8px">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <h2 style="margin:0;font-size:14px;color:var(--text);display:flex;align-items:center;gap:6px">
                  ${icon('clock', 15)}<span>Audit Trail &amp; Activity Log</span>
                </h2>
                <div class="zf-audit-badge" title="Deterministic Cryptographic Integrity Checksum" style="display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:6px;background:var(--surface-3);border:1px solid var(--line-2);font-family:monospace;font-size:11px;color:var(--primary,#0284c7);font-weight:700">
                  ${icon('shield', 12)}<span>${computeAuditChecksum(inv)}</span>
                </div>
              </div>
              <span style="font-size:11px;font-weight:700;color:var(--muted)">${(inv.history||[]).length} statutory events</span>
            </div>
            <div class="audit-timeline" style="display:grid;gap:8px;font-size:12px;border-left:2px solid var(--line-2);padding-left:14px;margin-left:6px;max-height:160px;overflow-y:auto">
              ${(inv.history||[]).slice(0, 6).map(h => `
                <div class="audit-event" style="position:relative">
                  <div style="position:absolute;left:-19px;top:4px;width:8px;height:8px;border-radius:50%;background:var(--primary,#0284c7)"></div>
                  <div style="font-weight:700;color:var(--text)">${esc(h.note || h.action)}</div>
                  <div style="font-size:10.5px;color:var(--muted)">${new Date(h.ts || h.at || Date.now()).toLocaleString()}</div>
                </div>
              `).join('')}
            </div>
          </section>
        </div>
        <aside class="pv-wrap" id="paperHost"><div class="pv-bar"><span>Live A4 preview</span><span>Ctrl+S to save</span></div><div class="paper-frame" id="previewHost"><div id="paperWrap"></div></div></aside>
      </div>
      <button class="btn primary mobile-preview-fab" data-act="toggle-mobile-preview" type="button" style="display:inline-flex;align-items:center;gap:6px">${icon('eye', 15)}<span>A4 Preview</span></button>`;
  }

  function afterEditor(){
    updateHead();updatePreview();updateTotals();updateSigPrev();updateReminder();
    const host=$('#previewHost');
    if(host&&'ResizeObserver' in window){ro=new ResizeObserver(fitPreview);ro.observe(host)}
  }
  function updateHead(){
    const t=$('#edTitle');
    const docName = (DOC_TYPES.find(d=>d[0]===ed.inv.title)?.[1] || 'Invoice');
    if(t)t.textContent=ed.isNew ? ('New ' + docName) : (ed.inv.number||docName);
    const es=effStatus(ed.inv),b=$('#edBadge');if(b)b.innerHTML=`<span class="badge ${es}">${STATUS_LABEL[es]}</span>`;
  }
  function updateSigPrev(){
    const el=$('#sigPrev');if(!el)return;
    el.innerHTML=S.settings.signature?`<img src="${esc(S.settings.signature)}" alt="Your saved signature">`:'No signature yet';
  }
  function fitPreview(){
    const host=$('#previewHost'),wrap=$('#paperWrap'),paper=wrap&&wrap.firstElementChild;
    if(!host||!paper)return;
    const w=host.clientWidth;if(!w)return;
    const s=Math.min(1,w/794);
    paper.style.transformOrigin='top left';paper.style.transform=s<1?`scale(${s})`:'none';
    wrap.style.height=Math.ceil(paper.offsetHeight*s)+'px';
  }
  function updatePreview(){
    const w=$('#paperWrap');if(!w||!ed)return;
    w.innerHTML=renderPaper(ed.inv,{preview:true});fitPreview();
  }
  function schedulePreview(){cancelAnimationFrame(rafId);rafId=requestAnimationFrame(()=>{updatePreview();updateTotals();updateReminder()})}
  function updateTotals(){
    if(!ed)return;const inv=ed.inv,c=calc(inv),M=n=>esc(fmtMoney(n,inv.currency));
    inv.items.forEach((it,i)=>{const a=$(`[data-amt="${i}"]`);if(a)a.textContent=fmtMoney(lineAmt(it),inv.currency)});
    const t=$('#edTot');if(!t)return;
    let taxLine='';
    if(c.gstMode==='intra'&&c.tax>0){
      const h=+(num(inv.taxRate)/2).toFixed(2);
      taxLine=`<div><span>CGST (${h}%)</span><span>${M(c.cgst)}</span></div><div><span>SGST (${h}%)</span><span>${M(c.sgst)}</span></div>`;
    }else if(c.gstMode==='inter'&&c.tax>0){
      taxLine=`<div><span>IGST (${+num(inv.taxRate).toFixed(2)}%)</span><span>${M(c.igst)}</span></div>`;
    }else if(c.tax>0||num(inv.taxRate)>0){
      taxLine=`<div><span>${esc(inv.taxLabel||'Tax')} ${+num(inv.taxRate).toFixed(2)}%${inv.taxMode==='inclusive'?' (incl.)':''}</span><span>${M(c.tax)}</span></div>`;
    }
    t.innerHTML=`<div><span>Subtotal</span><span>${M(c.sub)}</span></div>${c.disc?`<div><span>Discount</span><span>−${M(c.disc)}</span></div>`:''}${taxLine}${c.shipping>0?`<div><span>Shipping / Freight</span><span>${M(c.shipping)}</span></div>`:''}${c.roundingDelta!==0?`<div><span>Rounding</span><span>${c.roundingDelta>0?'+':'−'}${M(Math.abs(c.roundingDelta))}</span></div>`:''}<div class="grand"><span>Total</span><span>${M(c.total)}</span></div>${c.netPaidMinor>0?`<div><span>Paid</span><span>${M(c.netPaidMinor)}</span></div><div><span>Balance due</span><span>${M(c.balanceMinor)}</span></div>`:''}`;
  }
  function reminderText(inv){
    const L=inv.lang,f=REMIND[L]||REMIND.en,c=calc(inv);
    const dueAmt=c.balanceMinor>0?c.balanceMinor:c.total;
    return f(inv.client.name||'',inv.number,fmtMoney(dueAmt,inv.currency),fmtDate(inv.due,L));
  }
  function updateReminder(){
    const t=$('#remindTxt');if(!t||!ed)return;const txt=reminderText(ed.inv);t.value=txt;
    const digits=isValidE164Digits(ed.inv.client.phone);
    const wa=$('#waLink');
    if(wa){
      wa.href='https://wa.me/'+digits+'?text='+encodeURIComponent(txt);
      wa.title=digits?'Open WhatsApp chat':'Tip: add an 8–15 digit phone number with country code for direct chat';
    }
  }
  function validate(inv){
    const e=[];
    if(!inv.client.name.trim())e.push('Add the client name.');
    if(!inv.number.trim())e.push('Add an invoice number.');
    else if(S.invoices.some(x=>x.id!==inv.id&&x.number.trim().toLowerCase()===inv.number.trim().toLowerCase()))e.push('Invoice number '+inv.number+' is already used. Please change it.');
    const real=inv.items.filter(it=>it.desc.trim()||!isStrictNum(it.qty)||!isStrictNum(it.rate)||num(it.rate)>0);
    if(!real.length)e.push('Add at least one item with a description.');
    inv.items.forEach((it,i)=>{
      if(!isStrictNum(it.qty)||!isStrictNum(it.rate)){
        e.push(`Item ${i+1}: quantity and rate must be valid numbers.`);
        return;
      }
      if(num(it.qty)<0||num(it.rate)<0)e.push(`Item ${i+1}: quantity and rate cannot be negative.`);
      if((it.desc.trim()||num(it.rate)>0)&&num(it.qty)<=0)e.push(`Item ${i+1}: quantity must be more than 0.`);
      if(num(it.rate)>0&&!it.desc.trim())e.push(`Item ${i+1}: add a description.`);
    });
    if(!parseISO(inv.issue)||!parseISO(inv.due))e.push('Choose valid calendar issue and due dates.');
    else if(inv.due<inv.issue)e.push('Due date cannot be before the issue date.');
    if(!isStrictNum(inv.taxRate)||num(inv.taxRate)<0||num(inv.taxRate)>100)e.push('Tax must be a valid number between 0 and 100.');
    if(!isStrictNum(inv.discount)||num(inv.discount)<0)e.push('Discount must be a valid non-negative number.');
    else if(inv.discountType!=='fixed'&&num(inv.discount)>100)e.push('Percentage discount must be between 0 and 100.');
    return e;
  }
  function showErrors(list){
    const box=$('#errBox');if(!box)return;
    box.innerHTML=list.length?`<div class="errs" role="alert"><b>Please fix this before saving:</b><ul>${list.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:'';
    if(list.length)box.scrollIntoView({behavior:'smooth',block:'center'});
  }
  function saveInvoice(){
    if(ed && ed.inv && ed.inv.issue && ed.inv.due && ed.inv.due < ed.inv.issue){
      ed.inv.due = ed.inv.issue;
      const dFld = $('[data-f="due"]');
      if(dFld) dFld.value = ed.inv.issue;
    }
    if(recoveryPending){
      toast('Cannot save: recovery mode is active. Please restore or replace database first.','err');
      return false;
    }
    if(multiTabConflict){
      toast('Cannot save: invoices were modified in another tab. Please resolve the conflict first.','err');
      return false;
    }
    const inv=ed.inv,errs=validate(inv);showErrors(errs);
    if(errs.length)return false;
    const out=normInvoice(inv);out.updated=Date.now();
    if(out.status==='paid'&&!out.paidDate)out.paidDate=todayISO();
    if(out.status!=='paid')out.paidDate='';
    logHistory(out,ed.isNew?'Created document '+out.number:'Updated document '+out.number);
    const idx=S.invoices.findIndex(x=>x.id===out.id);
    if(idx>=0){out.created=S.invoices[idx].created;S.invoices[idx]=out}
    else{const curNum=makeNumber();S.invoices.unshift(out);if(out.number===curNum)S.settings.defaults.next++}
    const wasNewInv = ed.isNew;
    persist();
    if (authState === AUTH_STATES.AUTHENTICATED && getActiveStorageMode() === 'cloud' && typeof syncEngine !== 'undefined') {
      const baseVer = out._version || (wasNewInv ? 0 : 1);
      const act = wasNewInv ? 'create' : 'update';
      syncEngine.enqueueInvoiceMutation(out.id, act, baseVer, out);
    }
    ed.inv=clone(out);ed.dirty=false;ui.selectedId=out.id;
    updateNavCounts();
    if(!S.settings.business.name)toast('Saved. Tip: add your business details in Settings so they appear on the invoice.','ok');
    else toast('Invoice saved','ok');
    if(ed.isNew){ed.isNew=false;$('#edTitle').textContent=out.number;document.title=out.number+' · ZestFlow'}
    updateHead();return true;
  }

  /* ---------- PAGE 4: CLIENTS ---------- */
  function clientsPageHTML(){
    const groups=getClientGroups();
    if(!groups.length){
      return `<div class="page-h">
        <div class="page-h-title"><h1>Clients</h1><p>Your client directory is built automatically from saved invoices.</p></div>
        <div class="page-h-acts" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <div style="display:inline-flex;align-items:center;gap:6px">
            <button type="button" class="btn" data-act="export-clients-xlsx" style="height:36px;font-weight:600">${icon('file-spreadsheet', 13)} <span>Export Clients (.XLSX)</span></button>
            <button type="button" class="btn ghost" data-act="dl-dataset" data-ds="clients" data-fmt="csv" style="height:36px;font-weight:600">${icon('down', 13)} <span>CSV</span></button>
            <button type="button" class="btn ghost" data-act="dl-dataset" data-ds="clients" data-fmt="xml" style="height:36px;font-weight:600">${icon('file-code', 13)} <span>XML</span></button>
          </div>
          <button type="button" class="btn" data-act="add-client-prompt" style="height:36px;font-weight:600">${icon('plus', 13)}<span>Add Client</span></button>
          <button type="button" class="btn primary" data-act="nav-new" style="height:36px">${icon('plus', 14)}<span>New invoice</span></button>
        </div>
      </div>
      <div class="empty">
        <h2>No clients yet</h2>
        <p>Once you save an invoice or load the sample invoices, every client appears here with their total billed and unpaid balance.</p>
        <div class="btns">
          <button type="button" class="btn primary" data-act="nav-new">${icon('plus')}<span>Create invoice</span></button>
          <button type="button" class="btn" data-act="load-sample">Load 4 sample invoices</button>
        </div>
      </div>`;
    }
    return `<div class="page-h">
      <div class="page-h-title"><h1>Clients</h1><p>${groups.length} client${groups.length===1?'':'s'} across your saved invoices.</p></div>
      <div class="page-h-acts" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <div style="display:inline-flex;align-items:center;gap:6px">
          <button type="button" class="btn" data-act="export-clients-xlsx" style="height:36px;font-weight:600">${icon('file-spreadsheet', 13)} <span>Export Clients (.XLSX)</span></button>
          <button type="button" class="btn ghost" data-act="dl-dataset" data-ds="clients" data-fmt="csv" style="height:36px;font-weight:600">${icon('down', 13)} <span>CSV</span></button>
          <button type="button" class="btn ghost" data-act="dl-dataset" data-ds="clients" data-fmt="xml" style="height:36px;font-weight:600">${icon('file-code', 13)} <span>XML</span></button>
        </div>
        <button type="button" class="btn" data-act="add-client-prompt" style="height:36px;font-weight:600">${icon('plus', 13)}<span>Add Client</span></button>
        <button type="button" class="btn primary" data-act="nav-new" style="height:36px">${icon('plus', 14)}<span>New invoice</span></button>
      </div>
    </div>
    <div class="clients-grid">
      ${groups.map((g,idx)=>`<article class="client-card">
        <div>
          <h3><bdi>${esc(g.name)}</bdi></h3>
          <div class="client-meta">
            ${g.email?`<span><bdi>${esc(g.email)}</bdi></span>`:''}
            ${g.phone?`<span><bdi>${esc(g.phone)}</bdi></span>`:''}
            <span>${g.count} invoice${g.count===1?'':'s'}</span>
          </div>
        </div>
        <div class="client-stats">
          <div><span>Total billed</span><b>${inlineCurrencyTotals(g.billed)}</b></div>
          <div><span>Unpaid</span><b style="color:${Object.keys(g.unpaid).length?'var(--gold)':'var(--muted)'}">${inlineCurrencyTotals(g.unpaid)}</b></div>
        </div>
        <div class="client-card-acts" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:4px">
          <button type="button" class="btn sm" data-act="client-filter" data-client="${esc(g.name)}" style="height:32px;font-weight:600">${icon('file-text', 13)} <span>View invoices</span></button>
          <button type="button" class="btn sm" data-act="client-soa" data-idx="${idx}" style="height:32px;font-weight:600">${icon('file-spreadsheet', 13)} <span>Statement (SOA)</span></button>
          <button type="button" class="btn sm" data-act="open-client-chat" data-name="${esc(g.name)}" data-phone="${esc(g.phone||'')}" data-email="${esc(g.email||'')}" style="height:32px;font-weight:600"><svg class="zf-ic i" width="13" height="13" style="margin-right:4px" aria-hidden="true"><use href="#i-chat"/></svg><span>Chat &amp; Notes</span></button>
          <button type="button" class="btn sm ghost" data-act="client-new-inv" data-idx="${idx}" style="height:32px;font-weight:600">${icon('plus', 13)} <span>New invoice</span></button>
        </div>
      </article>`).join('')}
    </div>`;
  }


  /* ---------- PAGE: EXECUTIVE FINANCIAL ANALYTICS & TAX COMPLIANCE REPORT ---------- */
  function reportsPageHTML(){
    const b = S.settings.business || {};
    const cur = getActiveCurrency();
    const tm = computeTreasuryMetrics(cur);
    const activeBranch = (typeof getActiveBranchId === 'function') ? getActiveBranchId() : 'all';
    const allInvs = (S.invoices || []).filter(i => activeBranch === 'all' || !i.branchId || i.branchId === activeBranch);

    // Financial Metrics Calculations (Unified Single Source of Truth)
    let totalBilled = tm.totalBilled;
    let totalCollected = tm.totalPaid;
    let totalOverdue = 0;
    let totalTax = 0;
    let totalCGST = 0;
    let totalSGST = 0;
    let totalIGST = 0;

    allInvs.forEach(inv => {
      if (inv.status === 'void') return;
      const docType = String(inv.title || 'invoice').toLowerCase();
      if (typeof isNonRevenueDoc === 'function' ? isNonRevenueDoc(inv) : ['quote', 'estimate', 'po', 'challan', 'receipt', 'voucher', 'statement'].includes(docType)) return;

      const c = calc(inv);
      const fxRate = (typeof getRealTimeExchangeRate === 'function') ? getRealTimeExchangeRate(inv.currency || cur, cur) : 1;
      const isInter = c.gstMode === 'inter' || Boolean(c.isInterState);
      const cgstAmt = Math.round((isInter ? 0 : (c.cgst != null ? c.cgst : c.cgstMinor || 0)) * fxRate);
      const sgstAmt = Math.round((isInter ? 0 : (c.sgst != null ? c.sgst : c.sgstMinor || 0)) * fxRate);
      const igstAmt = Math.round((isInter ? c.tax : 0) * fxRate);
      const taxAmt = Math.round((c.tax || 0) * fxRate);
      const balInCur = Math.round((c.balanceMinor || 0) * fxRate);

      if (docType === 'credit') {
        totalTax -= taxAmt;
        if (c.taxRegime === 'gst_in') {
          totalIGST -= igstAmt;
          totalCGST -= cgstAmt;
          totalSGST -= sgstAmt;
        }
      } else {
        if (isOverdue(inv)) {
          totalOverdue += balInCur;
        }
        totalTax += taxAmt;
        if (c.taxRegime === 'gst_in') {
          totalIGST += igstAmt;
          totalCGST += cgstAmt;
          totalSGST += sgstAmt;
        }
      }
    });

    totalTax = Math.max(0, totalTax);
    totalCGST = Math.max(0, totalCGST);
    totalSGST = Math.max(0, totalSGST);
    totalIGST = Math.max(0, totalIGST);

    const outstandingAR = tm.totalPending;
    const collectionRate = tm.collectionEfficiency;

    // Ageing schedule
    const ageing = (typeof computeAgeing === 'function') ? computeAgeing() : {};
    const curAge = (ageing && ageing[cur]) || {
      c0: (ageing.current && ageing.current[cur]) || 0,
      c30: (ageing.d30 && ageing.d30[cur]) || 0,
      c60: (ageing.d60 && ageing.d60[cur]) || 0,
      c90: (ageing.d90 && ageing.d90[cur]) || 0
    };

    // Group by Clients for Top Revenue Clients
    const clientMap = {};
    allInvs.forEach(inv => {
      if (inv.status === 'void') return;
      const name = (inv.client && inv.client.name) || 'Direct Client';
      if (!clientMap[name]) {
        clientMap[name] = { name, count: 0, billed: 0, collected: 0, balance: 0, email: (inv.client && inv.client.email) || '' };
      }
      const c = calc(inv);
      const dt = String(inv.title || 'invoice').toLowerCase();
      if (!(typeof isNonRevenueDoc === 'function' ? isNonRevenueDoc(inv) : ['quote', 'estimate', 'po', 'challan', 'receipt', 'voucher', 'statement'].includes(dt))) {
        clientMap[name].count++;
        const fxRate = (typeof getRealTimeExchangeRate === 'function') ? getRealTimeExchangeRate(inv.currency || cur, cur) : 1;
        const invBilled = Math.round((c.total || 0) * fxRate);
        const settledMinor = Math.round((Number(c.netPaidMinor != null ? c.netPaidMinor : (c.paidAmountMinor != null ? c.paidAmountMinor : (effStatus(inv) === 'paid' ? c.total : 0))) || 0) * fxRate);
        const invBal = Math.max(0, invBilled - settledMinor);
        if (dt === 'credit') {
          clientMap[name].billed -= invBilled;
          clientMap[name].collected -= settledMinor;
          clientMap[name].balance -= invBal;
        } else {
          clientMap[name].billed += invBilled;
          clientMap[name].collected += settledMinor;
          clientMap[name].balance += invBal;
        }
      }
    });
    const topClients = Object.values(clientMap).sort((a,b) => b.billed - a.billed).slice(0, 6);

    // Filter tax invoices
    const taxInvs = allInvs.filter(i => i.status !== 'void' && !(typeof isNonRevenueDoc === 'function' && isNonRevenueDoc(i)) && calc(i).tax > 0).slice(0, 8);

    return `<div class="page-h">
        <div>
          <h1 style="display:flex;align-items:center;gap:10px">
            <span style="display:inline-flex;align-items:center">${icon('chart')}</span>
            <span>Executive Financial Analytics &amp; Tax Intelligence</span>
          </h1>
          <p style="color:var(--muted);font-size:13.5px;margin:4px 0 0">
            Real-time P&amp;L revenue volume, GST regulatory splits, accounts receivable ageing, and audit compliance ledger for <b>${esc(b.name || 'ZestFlow OS')}</b>
          </p>
          <div style="display:flex;align-items:center;gap:6px;margin-top:10px;flex-wrap:wrap">
            <span style="font-size:12px;font-weight:700;color:var(--muted)">Report Currency:</span>
            ${['INR', 'USD', 'EUR', 'GBP', 'AED', 'SAR'].map(code => `
              <button type="button" class="btn sm ${code === cur ? 'primary' : 'ghost'}" data-act="chart-cur" data-cur="${code}" style="padding:2px 10px;font-size:11px;border-radius:99px;font-weight:700">${code}</button>
            `).join('')}
          </div>
        </div>
        <div class="page-h-acts" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn" data-act="export-reports-xlsx" style="height:36px;font-weight:600">${icon('file-spreadsheet', 13)} <span>Export P&amp;L (.XLSX)</span></button>
          <button type="button" class="btn" data-act="export-mca-schedule3-xlsx" style="height:36px;font-weight:600">${icon('file-text', 13)} <span>MCA Schedule-III (.XLSX)</span></button>
          <button type="button" class="btn" data-act="open-ca-auditor-pass" style="height:36px;font-weight:600">${icon('shield', 13)} <span>48h CA Auditor Pass</span></button>
          <button type="button" class="btn" data-act="open-branch-forecast" style="height:36px;font-weight:600">${icon('trending-up', 13)} <span>Outlet Forecast</span></button>
          <button type="button" class="btn ghost" data-act="export-pnl-csv" style="height:36px">${icon('down', 13)}<span>Export CSV</span></button>
          <button type="button" class="btn" data-act="print-financial-report" style="height:36px;font-weight:600">${icon('print', 13)} <span>Print Statutory</span></button>
          <button type="button" class="btn primary" data-act="nav-new" style="height:36px">${icon('plus', 14)}<span>New Invoice</span></button>
        </div>
      </div>

      <!-- 4 Executive KPI Performance Cards -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:24px">
        
        <!-- Total Invoiced Volume -->
        <div class="card" style="margin-bottom:0;border-left:4px solid #ff5733;padding:18px 22px">
          <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--muted);margin-bottom:6px">Total Invoiced Volume</div>
          <div style="font-size:24px;font-weight:800;color:var(--text);letter-spacing:-0.02em">${esc(fmtMoney(totalBilled, cur))}</div>
          <div style="font-size:11.5px;color:#10b981;font-weight:600;margin-top:6px;display:flex;align-items:center;gap:4px">
            <span>↑ ${allInvs.length} Invoices Issued</span>
            <span style="color:var(--muted)">· Base Currency: ${esc(cur)}</span>
          </div>
        </div>

        <!-- Net Collections Settled -->
        <div class="card" style="margin-bottom:0;border-left:4px solid #10b981;padding:18px 22px">
          <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--muted);margin-bottom:6px">Realized Collections (Cash)</div>
          <div style="font-size:24px;font-weight:800;color:#10b981;letter-spacing:-0.02em">${esc(fmtMoney(totalCollected, cur))}</div>
          <div style="font-size:11.5px;color:var(--muted);margin-top:6px">
            <span>Settlement Health: <b>${totalBilled > 0 ? collectionRate + '%' : '—'}</b></span>
          </div>
        </div>

        <!-- Outstanding Receivables -->
        <div class="card" style="margin-bottom:0;border-left:4px solid ${outstandingAR > 0 ? '#ef4444' : '#0284c7'};padding:18px 22px">
          <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--muted);margin-bottom:6px">Outstanding Receivables (AR)</div>
          <div style="font-size:24px;font-weight:800;color:${outstandingAR > 0 ? '#ef4444' : 'var(--text)'};letter-spacing:-0.02em">${esc(fmtMoney(outstandingAR, cur))}</div>
          <div style="font-size:11.5px;color:${totalOverdue > 0 ? '#ef4444' : 'var(--muted)'};margin-top:6px">
            <span>Overdue Balances: <b>${esc(fmtMoney(totalOverdue, cur))}</b></span>
          </div>
        </div>

        <!-- GST & Tax Liabilities Accumulated -->
        <div class="card" style="margin-bottom:0;border-left:4px solid #0f2e5c;padding:18px 22px">
          <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--muted);margin-bottom:6px">GST &amp; Tax Reserve Accumulated</div>
          <div style="font-size:24px;font-weight:800;color:var(--text);letter-spacing:-0.02em">${esc(fmtMoney(totalTax, cur))}</div>
          <div style="font-size:11px;color:var(--muted);margin-top:6px">
            <span>CGST: ${esc(fmtMoney(totalCGST, cur))} · SGST: ${esc(fmtMoney(totalSGST, cur))}${totalIGST > 0 ? ' · IGST: ' + esc(fmtMoney(totalIGST, cur)) : ''}</span>
          </div>
        </div>

      </div>

      <!-- 2-Pane Split Section: GST Compliance Ledger & Ageing Receivables -->
      <div class="report-split-grid">
        
        <!-- GST Tax Compliance Ledger -->
        <section class="card" style="margin-bottom:0;display:flex;flex-direction:column;justify-content:space-between;height:100%">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
              <div>
                <h2 style="margin:0;font-size:15px;color:var(--text);display:flex;align-items:center;gap:7px">${icon('building')}<span>GST &amp; Regulatory Tax Schedule</span></h2>
                <span style="font-size:11.5px;color:var(--muted)">Place of supply splits: Intra-State (CGST+SGST) vs Inter-State (IGST)</span>
              </div>
              <span style="font-size:11px;font-weight:700;background:rgba(2,132,199,0.1);color:#0284c7;padding:3px 8px;border-radius:6px">${esc(b.taxId ? 'GSTIN: ' + b.taxId : 'GSTIN: Not configured')}</span>
            </div>

            ${taxInvs.length ? `
              <div style="overflow-x:auto;-webkit-overflow-scrolling:touch">
                <table style="width:100%;font-size:12px;border-collapse:collapse;text-align:left">
                  <thead>
                    <tr style="border-bottom:1.5px solid var(--line-2);color:var(--muted);font-size:11px;text-transform:uppercase">
                      <th style="padding:8px 6px">Doc #</th>
                      <th style="padding:8px 6px">Client</th>
                      <th style="padding:8px 6px;text-align:right">Taxable</th>
                      <th style="padding:8px 6px;text-align:right">CGST</th>
                      <th style="padding:8px 6px;text-align:right">SGST</th>
                      <th style="padding:8px 6px;text-align:right">IGST</th>
                      <th style="padding:8px 6px;text-align:right">Total Tax</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${taxInvs.map(inv => {
                      const c = calc(inv);
                      const isInter = c.gstMode === 'inter' || Boolean(c.isInterState);
                      const cgst = isInter ? 0 : (c.cgst != null ? c.cgst : (c.cgstMinor || Math.round(c.tax / 2)));
                      const sgst = isInter ? 0 : (c.sgst != null ? c.sgst : (c.sgstMinor || Math.round(c.tax / 2)));
                      const igst = isInter ? c.tax : 0;
                      const taxableAmt = c.taxable != null ? c.taxable : c.sub;
                      return `<tr style="border-bottom:1px solid var(--line-2)">
                        <td style="padding:9px 6px;font-weight:700"><a href="#/edit/${encodeURIComponent(inv.id)}" style="color:var(--text);text-decoration:none">${esc(inv.number)}</a></td>
                        <td style="padding:9px 6px">${esc(inv.client.name || '—')}</td>
                        <td style="padding:9px 6px;text-align:right">${esc(fmtMoney(taxableAmt, inv.currency))}</td>
                        <td style="padding:9px 6px;text-align:right;color:var(--muted)">${cgst ? esc(fmtMoney(cgst, inv.currency)) : '—'}</td>
                        <td style="padding:9px 6px;text-align:right;color:var(--muted)">${sgst ? esc(fmtMoney(sgst, inv.currency)) : '—'}</td>
                        <td style="padding:9px 6px;text-align:right;color:var(--muted)">${igst ? esc(fmtMoney(igst, inv.currency)) : '—'}</td>
                        <td style="padding:9px 6px;text-align:right;font-weight:700;color:var(--text)">${esc(fmtMoney(c.tax, inv.currency))}</td>
                      </tr>`;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            ` : `
              <div style="min-height:175px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 20px;background:var(--surface-2);border:1px dashed var(--line-2);border-radius:12px;box-sizing:border-box">
                <div style="margin-bottom:8px;color:var(--muted);display:flex;align-items:center;justify-content:center">${icon('building', 26)}</div>
                <div style="font-weight:700;font-size:13.5px;color:var(--text);margin-bottom:4px">Automated Place-of-Supply Engine Ready</div>
                <div style="font-size:11.5px;color:var(--muted);max-width:390px;line-height:1.45;margin-bottom:14px">
                  Taxable commercial invoices with GST will automatically decompose into Intra-State CGST (9%) + SGST (9%) or Inter-State IGST (18%) in this regulatory schedule.
                </div>
                <button type="button" class="btn sm primary" data-act="nav-new" style="font-weight:700;display:inline-flex;align-items:center;gap:6px">
                  ${icon('plus')}<span>Issue GST Tax Invoice</span>
                </button>
              </div>
            `}
          </div>
        </section>

        <!-- Receivables Ageing Schedule -->
        <section class="card" style="margin-bottom:0;display:flex;flex-direction:column;justify-content:space-between;height:100%">
          <div>
            <div style="margin-bottom:14px">
              <h2 style="margin:0;font-size:15px;color:var(--text);display:flex;align-items:center;gap:7px">${icon('clock', 16)}<span>Receivables Ageing Schedule</span></h2>
              <span style="font-size:11.5px;color:var(--muted)">Unpaid balances categorized by days past invoice due date</span>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px">
              <div style="background:var(--surface-2);padding:14px;border-radius:12px;border:1px solid var(--line-2)">
                <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase">Current (Not Due)</div>
                <div style="font-size:18px;font-weight:800;color:var(--text);margin-top:4px">${esc(fmtMoney(curAge.c0||0, cur))}</div>
              </div>
              <div style="background:var(--surface-2);padding:14px;border-radius:12px;border:1px solid var(--line-2)">
                <div style="font-size:11px;font-weight:700;color:#eab308;text-transform:uppercase">1–30 Days Overdue</div>
                <div style="font-size:18px;font-weight:800;color:#eab308;margin-top:4px">${esc(fmtMoney(curAge.c30||0, cur))}</div>
              </div>
              <div style="background:var(--surface-2);padding:14px;border-radius:12px;border:1px solid var(--line-2)">
                <div style="font-size:11px;font-weight:700;color:#f97316;text-transform:uppercase">31–60 Days Overdue</div>
                <div style="font-size:18px;font-weight:800;color:#f97316;margin-top:4px">${esc(fmtMoney(curAge.c60||0, cur))}</div>
              </div>
              <div style="background:var(--surface-2);padding:14px;border-radius:12px;border:1px solid var(--line-2)">
                <div style="font-size:11px;font-weight:700;color:#ef4444;text-transform:uppercase">61–90+ Days Overdue</div>
                <div style="font-size:18px;font-weight:800;color:#ef4444;margin-top:4px">${esc(fmtMoney(curAge.c90||0, cur))}</div>
              </div>
            </div>
          </div>

          <button type="button" class="btn sm" data-act="nav" data-page="email" style="width:100%;justify-content:center;font-weight:700;margin-top:auto">
            <svg class="i" style="width:13px;height:13px;vertical-align:middle;margin-right:6px"><use href="#i-mail"/></svg> Review &amp; Dispatch Escalation Reminders →
          </button>
        </section>

      </div>

      <!-- Top Revenue Clients Volume Table -->
      <section class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
          <div>
            <h2 style="margin:0;font-size:15px;color:var(--text);display:flex;align-items:center;gap:7px">${icon('users', 16)}<span>Top Client Revenue &amp; Collection Reliability</span></h2>
            <span style="font-size:11.5px;color:var(--muted)">Consolidated billing performance and accounts standing per institutional client</span>
          </div>
          <button type="button" class="btn sm ghost" data-act="nav" data-page="clients">Manage All Clients ↗</button>
        </div>

        ${topClients.length ? `
          <div style="overflow-x:auto;-webkit-overflow-scrolling:touch">
            <table style="width:100%;font-size:12.5px;border-collapse:collapse;text-align:left">
              <thead>
                <tr style="border-bottom:1.5px solid var(--line-2);color:var(--muted);font-size:11px;text-transform:uppercase">
                  <th style="padding:10px 8px">Client Entity</th>
                  <th style="padding:10px 8px">Contact / Email</th>
                  <th style="padding:10px 8px;text-align:center">Invoices</th>
                  <th style="padding:10px 8px;text-align:right">Total Billed</th>
                  <th style="padding:10px 8px;text-align:right">Settled Amount</th>
                  <th style="padding:10px 8px;text-align:right">Outstanding</th>
                  <th style="padding:10px 8px;text-align:center">Status</th>
                </tr>
              </thead>
              <tbody>
                ${topClients.map(cl => {
                  const rate = cl.billed > 0 ? Math.round((cl.collected / cl.billed) * 100) : 100;
                  return `<tr style="border-bottom:1px solid var(--line-2)">
                    <td style="padding:12px 8px;font-weight:700;color:var(--text)">${esc(cl.name)}</td>
                    <td style="padding:12px 8px;color:var(--muted)">${esc(cl.email || '—')}</td>
                    <td style="padding:12px 8px;text-align:center;font-weight:600">${cl.count}</td>
                    <td style="padding:12px 8px;text-align:right;font-weight:700">${esc(fmtMoney(cl.billed, cur))}</td>
                    <td style="padding:12px 8px;text-align:right;color:#10b981;font-weight:600">${esc(fmtMoney(cl.collected, cur))}</td>
                    <td style="padding:12px 8px;text-align:right;font-weight:700;color:${cl.balance > 0 ? '#ef4444' : 'var(--muted)'}">${cl.balance > 0 ? esc(fmtMoney(cl.balance, cur)) : 'Settled ✓'}</td>
                    <td style="padding:12px 8px;text-align:center">
                      <span style="font-size:10.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:${rate >= 90 ? 'rgba(16,185,129,0.12)' : (rate >= 50 ? 'rgba(234,179,8,0.12)' : 'rgba(239,68,68,0.12)')};color:${rate >= 90 ? '#10b981' : (rate >= 50 ? '#b45309' : '#ef4444')}">${rate}% Settled</span>
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        ` : `
          <div style="padding:32px 16px;text-align:center;color:var(--muted);font-size:13px">
            No client transactions recorded yet. Once invoices are generated, top client performance metrics will appear here.
          </div>
        `}
      </section>
  `;
  }


  
