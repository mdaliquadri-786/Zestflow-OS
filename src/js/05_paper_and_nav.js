  /* ---------- A4 invoice paper ---------- */
  function renderPaper(inv,opts){
    opts=opts||{};const st=S.settings,b=st.business,L=T[inv.lang]||T.en,c=calc(inv),es=effStatus(inv);
    const isEditable = opts.editable !== false && !opts.forPrint && !opts.forShare;
    const t=Object.assign({},c,{grand:c.total/100});
    const sellerName=((inv.seller&&inv.seller.name)||b.name||getActiveUserDisplayName()).trim();
    const tpl = inv.template || st.defaultTemplate || 'classic';
    const curAccent = (inv.design && inv.design.accentColor) || st.paperColor || '#14171f';
    const curFont = (inv.design && inv.design.fontFamily) || '';
    const fontStyleAttr = curFont ? `font-family:${curFont};` : '';

    const signBlockHTML='<div class="p-sign" style="text-align:right;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-end;min-height:70px"><div style="font-size:10px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:.06em">For '+esc(sellerName||'Authorised Business')+'</div><div style="font-family:Georgia,serif;font-style:italic;font-size:15px;color:var(--ink);margin:10px 0 4px;opacity:.85">'+esc(sellerName||'Authorized Signatory')+'</div><div style="border-top:1px solid #cbd5e1;padding-top:4px;font-size:10px;color:#64748b;min-width:140px;text-align:center">Authorized Signatory</div></div>';
    const numMode=(inv.lang==='ar'||inv.lang==='ur')?st.numerals:'western';
    const D=v=>fmtDigits(v,numMode);
    const M=n=>`<span class="num">${esc(D(fmtMoney(n,inv.currency)))}</span>`;
    const titleMap={invoice:L.invoice,tax:L.taxInvoice,quote:L.quote,proforma:L.proforma,credit:L.credit,debit:L.debit||'Debit Note',receipt:L.receipt,voucher:L.voucher,po:L.po,bill:L.bill||'Vendor Bill',challan:L.challan||'Delivery Challan',statement:L.statement,claim:L.claim};
    const enTitleMap={invoice:T.en.invoice,tax:T.en.taxInvoice,quote:T.en.quote,proforma:T.en.proforma,credit:T.en.credit,debit:T.en.debit||'Debit Note',receipt:T.en.receipt,voucher:T.en.voucher,po:T.en.po,bill:T.en.bill||'Vendor Bill',challan:T.en.challan||'Delivery Challan',statement:T.en.statement,claim:T.en.claim};
    const baseTitle=titleMap[inv.title]||L.invoice;
    const title=(st.bilingualPrint&&inv.lang!=='en')?`${baseTitle} / ${enTitleMap[inv.title]||T.en.invoice}`:baseTitle;
    const lbl=k=>(st.bilingualPrint&&inv.lang!=='en'&&L[k]!==T.en[k])?`${L[k]} / ${T.en[k]}`:L[k];
    const qtyF=q=>D(String(+num(q).toFixed(3)));
    const rateF=r=>{const n=num(r);const dec=(String(r).split('.')[1]||'').length;return dec>2?`<span class="num">${esc(inv.currency+' '+n.toFixed(3))}</span>`:M(toMinor(r))};
    const rows=inv.items.filter(it=>isEditable||it.desc.trim()||num(it.rate)>0).map((it,idx)=>{
      const hsnTag=it.hsn?` <span style="font-size:11px;color:var(--sub)">[HSN/SAC: ${esc(it.hsn)}]</span>`:'';
      if(isEditable){
        return `<tr data-row-idx="${idx}">
          <td class="d" style="position:relative">
            <div data-inline-item="desc" data-row-idx="${idx}" contenteditable="true" title="Click to edit description" style="cursor:text;outline:none;border-radius:4px;padding:1px 4px;display:inline-block;width:calc(100% - 24px)">${esc(it.desc||'Service Item')}</div>${hsnTag}
            <button type="button" class="inline-item-del-btn" data-act="inline-del-row" data-row-idx="${idx}" title="Delete item" style="position:absolute;right:4px;top:50%;transform:translateY(-50%);border:none;background:rgba(239,68,68,0.1);color:#ef4444;border-radius:4px;width:18px;height:18px;cursor:pointer;font-size:12px;display:inline-flex;align-items:center;justify-content:center;line-height:1">×</button>
          </td>
          <td class="n"><span class="num" data-inline-item="qty" data-row-idx="${idx}" contenteditable="true" title="Click to edit quantity" style="cursor:text;outline:none;border-radius:4px;padding:1px 4px">${esc(qtyF(it.qty))}</span></td>
          <td class="n"><span class="num" data-inline-item="rate" data-row-idx="${idx}" contenteditable="true" title="Click to edit unit rate" style="cursor:text;outline:none;border-radius:4px;padding:1px 4px">${esc(String(it.rate||0))}</span></td>
          <td class="n">${M(lineAmt(it))}</td>
        </tr>`;
      }else{
        return `<tr><td class="d">${esc(it.desc)}${hsnTag}</td><td class="n"><span class="num">${esc(qtyF(it.qty))}</span></td><td class="n">${rateF(it.rate)}</td><td class="n">${M(lineAmt(it))}</td></tr>`;
      }
    }).join('');
    const addRowTr = isEditable ? `<tr class="inline-add-row-tr"><td colspan="4" style="padding:6px 0;border:none"><button type="button" class="inline-add-item-btn" data-act="inline-add-row" title="Add item directly to table" style="background:transparent;border:1px dashed rgba(255,87,51,0.4);color:#ff5733;padding:5px 12px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;width:100%;display:flex;align-items:center;justify-content:center;gap:4px">+ Add Line Item</button></td></tr>` : '';
    const biz=b.name?esc(b.name):(opts.preview?'<span class="ph">Your business name</span>':'');
    const bizLines=[b.address,b.state?('State: '+b.state):'',b.email,b.phone,b.taxId?((b.taxIdLabel||L.taxId)+': '+b.taxId):''].filter(Boolean).join('\n');
    const cl=inv.client;
    const clLines=[cl.address,(inv.placeOfSupply||cl.state)?('Place of supply: '+(inv.placeOfSupply||cl.state)):'',cl.email,cl.phone,cl.taxId?((b.taxIdLabel||L.taxId)+': '+cl.taxId):''].filter(Boolean).join('\n');
    const taxLabel=(inv.taxLabel||L.tax)+(num(inv.taxRate)>0?` (${+num(inv.taxRate).toFixed(2)}%${inv.taxMode==='inclusive'?' incl.':''})`:'');
    const discLabel=inv.discountType==='fixed'?L.discount:`${L.discount} (${+num(inv.discount).toFixed(2)}%)`;
    let taxRowsHTML='';
    if(c.gstMode==='intra'&&c.tax>0){
      const half=+(num(inv.taxRate)/2).toFixed(2);
      taxRowsHTML=`<div><span>CGST (${half}%)</span>${M(c.cgst)}</div><div><span>SGST (${half}%)</span>${M(c.sgst)}</div>`;
    }else if(c.gstMode==='inter'&&c.tax>0){
      taxRowsHTML=`<div><span>IGST (${+num(inv.taxRate).toFixed(2)}%)</span>${M(c.igst)}</div>`;
    }else if(c.tax>0||num(inv.taxRate)>0){
      taxRowsHTML=`<div><span>${esc(taxLabel)}</span>${M(c.tax)}</div>`;
    }
    
    let qrHTML='';
    const upiId=(inv.upiId||b.upiId||'').trim();
    const isINR=inv.currency==='INR';
    const isZatca=(b.zatcaEnabled||inv.currency==='SAR')&&Boolean(b.taxId);
    const payLink=(inv.paymentLink||b.paymentLink||'').trim();
    if(isINR&&upiId&&c.balanceMinor>0){
      const upiUri=generateUpiURI(upiId,b.name||'Merchant',c.balanceMinor,inv.number);
      const upiSvg=QRCodeEngine.toSVG(upiUri,96);
      const qrGraphic=b.upiQrImage ? ('<img src="' + esc(b.upiQrImage) + '" style="width:96px;height:96px;object-fit:contain;border-radius:6px" alt="UPI QR">') : upiSvg;
      qrHTML='<div class="p-qr-wrap"><div class="p-qr-box">'+qrGraphic+'</div><div class="p-qr-meta"><div class="p-qr-title">Instant UPI Payment</div><div>Scan with Google Pay, PhonePe, Paytm or any BHIM UPI App</div><div>UPI ID: <strong>'+esc(upiId)+'</strong> · Amount: <strong>₹'+(c.balanceMinor/100).toFixed(2)+'</strong></div></div></div>';
    }else if(isZatca){
      const zatcaTime = inv.created ? new Date(inv.created).toISOString() : ((inv.issue||todayISO()) + 'T' + (new Date().toISOString().split('T')[1]));
      const zatcaB64=generateZatcaTLV(b.name||'Seller',b.taxId,zatcaTime,(c.total/100).toFixed(2),(c.tax/100).toFixed(2));
      const zatcaSvg=QRCodeEngine.toSVG(zatcaB64,96);
      qrHTML='<div class="p-qr-wrap"><div class="p-qr-box">'+zatcaSvg+'</div><div class="p-qr-meta"><div class="p-qr-title">ZATCA Compliant E-Invoice</div><div>Official electronic tax invoice QR code (KSA / GCC standard)</div><div>Tax ID: <strong>'+esc(b.taxId)+'</strong> · Total: <strong>'+esc(inv.currency)+' '+(c.total/100).toFixed(2)+'</strong></div></div></div>';
    }
    let payLinkHTML='';
    if(payLink&&c.balanceMinor>0){
      payLinkHTML='<div style="margin-top:12px"><a href="'+esc(payLink)+'" target="_blank" rel="noopener noreferrer" class="p-pay-link"><span>Pay Invoice Online</span></a></div>';
    }

    // Dynamic Context Stamps & Headings
    let stampHTML = '';
    if (inv.title === 'receipt' || es === 'paid') {
      stampHTML = `<div class="stamp stamp-paid">${esc(inv.title === 'receipt' ? 'OFFICIAL RECEIPT' : L.paid)}</div>`;
    } else if (inv.title === 'quote') {
      stampHTML = `<div class="stamp stamp-quote">ESTIMATE / QUOTE</div>`;
    } else if (inv.title === 'po') {
      stampHTML = `<div class="stamp stamp-po">PURCHASE ORDER</div>`;
    } else if (inv.title === 'proforma') {
      stampHTML = `<div class="stamp stamp-proforma">PRO FORMA</div>`;
    } else if (inv.title === 'credit') {
      stampHTML = `<div class="stamp stamp-credit">CREDIT NOTE</div>`;
    } else if (inv.title === 'debit') {
      stampHTML = `<div class="stamp stamp-debit">DEBIT NOTE</div>`;
    } else if (inv.title === 'challan') {
      stampHTML = `<div class="stamp stamp-challan">DELIVERY CHALLAN</div>`;
    } else if (inv.title === 'bill') {
      stampHTML = `<div class="stamp stamp-bill">VENDOR BILL</div>`;
    } else if (inv.title === 'statement') {
      stampHTML = `<div class="stamp stamp-statement">STATEMENT</div>`;
    } else if (inv.title === 'claim') {
      stampHTML = `<div class="stamp stamp-claim">OFFICIAL CLAIM</div>`;
    } else if (es === 'sent') {
      stampHTML = `<div class="stamp stamp-sent">ISSUED</div>`;
    } else if (es === 'void') {
      stampHTML = `<div class="stamp stamp-void">VOID</div>`;
    }

    // Context-sensitive counterparty and date labels
    const clientHeadingLabel = (inv.title === 'po' || inv.title === 'bill' || inv.title === 'debit') ?
                               (inv.lang==='ar'?'المورّد':(inv.lang==='ur'?'فروخت کنندہ':'Vendor / Supplier')) :
                               (inv.title === 'receipt' ? (inv.lang==='ar'?'المستلم منه':(inv.lang==='ur'?'وصول کنندہ':'Received From')) :
                               (inv.title === 'challan' ? (inv.lang==='ar'?'المرسل إليه':(inv.lang==='ur'?'ترسیل بنام':'Consignee / Deliver To')) :
                               (inv.title === 'statement' ? (inv.lang==='ar'?'كشف حساب العميل':(inv.lang==='ur'?'اکاؤنٹ برائے':'Account Statement For')) :
                               (inv.title === 'claim' ? (inv.lang==='ar'?'الجهة المقدم إليها':(inv.lang==='ur'?'پیش خدمت':'Submitted To')) : lbl('billTo')))));
    const dueDateLabel = inv.title === 'quote' ? (inv.lang==='ar'?'صالح حتى':(inv.lang==='ur'?'قابل عمل تا':'Valid Until')) :
                          (inv.title === 'po' ? (inv.lang==='ar'?'تاريخ التوريد':(inv.lang==='ur'?'تاریخ ترسیل':'Delivery Expected')) :
                          (inv.title === 'challan' ? (inv.lang==='ar'?'تاريخ الإرسال':(inv.lang==='ur'?'تاریخ ترسیل':'Dispatch Date')) :
                          (inv.title === 'statement' ? (inv.lang==='ar'?'فترة الكشف':(inv.lang==='ur'?'مدتِ گوشوارہ':'Statement Period')) :
                          (inv.title === 'receipt' ? (inv.lang==='ar'?'تاريخ السداد':(inv.lang==='ur'?'تاریخ ادائیگی':'Payment Date')) : lbl('due')))));
    const totalGrandLabel = inv.title === 'receipt' ? 'Amount Received & Settled' :
                            (inv.title === 'quote' ? 'Estimated Total' :
                            (inv.title === 'po' ? 'Total Order Value' :
                            (inv.title === 'challan' ? 'Total Declared Value' :
                            (inv.title === 'debit' ? 'Total Debit Adjustment' :
                            (inv.title === 'statement' ? 'Closing Outstanding Balance' :
                            (inv.title === 'bill' ? 'Total Bill Payable' : (es === 'paid' ? L.total : L.amountDue)))))));

    return `<div class="paper tpl-${esc(tpl)}" lang="${inv.lang}" dir="${L.dir}" style="--ink:${esc(curAccent)};${fontStyleAttr}">
      ${inv.watermark ? `<div class="paper-watermark ${esc(inv.watermark.toLowerCase().replace(/[^a-z]/g, ''))}">${esc(inv.watermark)}</div>` : ''}
      ${tpl === 'claim' || inv.title === 'claim' ? '<div class="claim-badge">Institutional Timesheet &amp; Reimbursement Matrix</div>' : ''}
      <div class="p-top">
        <div class="p-biz">${b.logo?`<img class="p-logo" src="${b.logo}" alt="">`:''}<div class="n">${biz}</div><div class="s">${esc(bizLines)}</div></div>
        <div class="p-title"><h2>${esc(title)}</h2><div class="no"><span class="num">${esc(D(inv.number))}</span></div>${stampHTML}</div>
      </div>
      <div class="p-meta">
        <div><h3>${esc(clientHeadingLabel)}</h3>${isEditable ? `<div class="cn" data-inline-field="client.name" contenteditable="true" title="Click to edit client name" style="cursor:text;outline:none;border-radius:4px;padding:1px 4px;margin:-1px -4px">${cl.name ? esc(cl.name) : '<span class="ph">Click to enter client name</span>'}</div><div class="cs" data-inline-field="client.address" contenteditable="true" title="Click to edit address &amp; contact info" style="cursor:text;outline:none;border-radius:4px;padding:1px 4px;margin:-1px -4px;white-space:pre-line">${esc(clLines || 'Click to enter client address / email')}</div>` : `<div class="cn">${cl.name?esc(cl.name):(opts.preview?'<span class="ph">Client name</span>':'')}</div><div class="cs">${esc(clLines)}</div>`}</div>
        <dl class="p-dates" style="margin:0"><dt>${esc(lbl('issued'))}</dt>${isEditable ? `<dd data-inline-field="issue" contenteditable="true" title="Click to edit issue date (YYYY-MM-DD)" style="cursor:text;outline:none;border-radius:4px;padding:1px 4px">${esc(D(fmtDate(inv.issue, inv.lang)))}</dd>` : `<dd>${esc(D(fmtDate(inv.issue,inv.lang)))}</dd>`}<dt>${esc(dueDateLabel)}</dt>${isEditable ? `<dd data-inline-field="due" contenteditable="true" title="Click to edit due date (YYYY-MM-DD)" style="cursor:text;outline:none;border-radius:4px;padding:1px 4px">${esc(D(fmtDate(inv.due, inv.lang)))}</dd>` : `<dd>${esc(D(fmtDate(inv.due,inv.lang)))}</dd>`}</dl>
      </div>
      <table class="p-tbl"><thead><tr><th>${esc(lbl('desc'))}</th><th class="n">${esc(lbl('qty'))}</th><th class="n">${esc(lbl('rate'))}</th><th class="n">${esc(lbl('amount'))}</th></tr></thead><tbody>${rows||`<tr><td class="d ph" colspan="4">&nbsp;</td></tr>`}${addRowTr}</tbody></table>
      <div class="p-tot">
        <div><span>${esc(lbl('subtotal'))}</span>${M(c.sub)}</div>
        ${c.disc>0?`<div><span>${esc(discLabel)}</span><span class="num">−${esc(fmtMoney(c.disc,inv.currency))}</span></div>`:''}
        ${inv.taxMode==='inclusive'&&c.tax>0?`<div><span>Taxable value</span>${M(c.taxable)}</div>`:''}
        ${taxRowsHTML}
        ${c.shipping>0?`<div><span>${esc(L.shipping||'Shipping / Freight')}</span>${M(c.shipping)}</div>`:''}
        ${c.roundingDelta!==0?`<div><span>Rounding</span><span class="num">${c.roundingDelta>0?'+':'−'}${esc(fmtMoney(Math.abs(c.roundingDelta),inv.currency))}</span></div>`:''}
        <div class="g"><span>${esc(totalGrandLabel)}</span>${M(es==='paid'||inv.title==='receipt'?c.total:c.balanceMinor)}</div>
        ${c.netPaidMinor>0&&c.balanceMinor>0&&inv.title!=='receipt'?`<div><span>${esc(L.paid)}</span>${M(c.netPaidMinor)}</div><div><span><strong>Balance due</strong></span>${M(c.balanceMinor)}</div>`:''}
        ${c.overpaidMinor>0?`<div><span>Overpaid credit</span>${M(c.overpaidMinor)}</div>`:''}
      </div>
      <div class="p-words" style="margin-top:10px;padding:8px 12px;background:#f8fafc;border-left:3px solid var(--ink);font-size:11px;color:#334155"><strong>Amount in Words:</strong> ${esc(amountInWords(t.grand, inv.currency))}</div>
      ${(inv.secondaryCurrency&&num(inv.exchangeRate)>0)?`<div class="p-fx" style="margin-top:6px;font-size:11px;color:#475569;background:#f1f5f9;padding:4px 10px;border-radius:4px;border:1px solid #e2e8f0;display:inline-block">FX Equivalent: 1 ${esc(inv.currency)} = ${esc(inv.exchangeRate)} ${esc(inv.secondaryCurrency)} · Approx: <strong>${esc(inv.secondaryCurrency)} ${esc(((c.total/100)*num(inv.exchangeRate)).toFixed(2))}</strong></div>`:''}
      ${qrHTML}${payLinkHTML}
      <div class="p-foot">
        <div>
          ${inv.payment?`<div><h3>${esc(L.payment)}</h3><p style="white-space:pre-line">${esc(inv.payment)}</p></div>`:''}
          ${inv.notes?`<div style="margin-top:8px"><h3>${esc(L.notes)}</h3><p style="white-space:pre-line">${esc(inv.notes)}</p></div>`:''}
          ${inv.rcm?`<div class="rcm-badge" style="margin-top:10px;font-size:11px;font-weight:700;color:#0369a1;background:#f0f9ff;padding:4px 8px;border-radius:4px;border:1px solid #bae6fd;display:inline-block">Reverse Charge Applicable (Tax payable by Recipient)</div>`:''}
        </div>
        <div style="position:relative;display:flex;flex-direction:column;align-items:flex-end;justify-content:flex-end">
          ${tpl === 'corporate' ? `
            <div style="font-size:10px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:.06em;margin-bottom:12px">For ${esc(sellerName||'Authorised Business')}</div>
            <div style="display:flex;gap:24px">
              <div style="border-top:1px solid #cbd5e1;padding-top:4px;font-size:10px;color:#64748b;min-width:110px;text-align:center">Prepared By</div>
              <div style="border-top:1px solid #cbd5e1;padding-top:4px;font-size:10px;color:#64748b;min-width:130px;text-align:center">Authorized Signatory</div>
            </div>
          ` : signBlockHTML}
          ${inv.showSeal ? `
            <div class="company-seal-stamp" aria-hidden="true">
              ${(st.seal || (S.settings.business && S.settings.business.seal)) ? `
                <img src="${st.seal || S.settings.business.seal}" style="width:96px;height:96px;object-fit:contain" alt="Corporate Seal">
              ` : `
                <svg width="100" height="100" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="46" fill="none" stroke="#1d4ed8" stroke-width="1.8" stroke-dasharray="3 2"/>
                  <circle cx="50" cy="50" r="41" fill="none" stroke="#1d4ed8" stroke-width="1.2"/>
                  <path id="sealPath-${esc(inv.id||'def')}" d="M 17 50 A 33 33 0 1 1 83 50" fill="none"/>
                  <text font-size="6.8" font-weight="700" fill="#1d4ed8" letter-spacing="1">
                    <textPath href="#sealPath-${esc(inv.id||'def')}" startOffset="50%" text-anchor="middle">${esc((sellerName||'VERIFIED BUSINESS').toUpperCase())}</textPath>
                  </text>
                  <text x="50" y="47" font-size="7" font-weight="800" text-anchor="middle" fill="#1d4ed8">★ ★ ★</text>
                  <text x="50" y="57" font-size="7.5" font-weight="900" text-anchor="middle" fill="#1d4ed8">OFFICIAL SEAL</text>
                  <text x="50" y="67" font-size="5" font-weight="600" text-anchor="middle" fill="#1d4ed8">GOVT &amp; CORP VERIFIED</text>
                </svg>
              `}
            </div>
          ` : ''}
        </div>
      </div>
      ${inv.showSignature&&st.signature?`<div class="p-sig"><img src="${st.signature}" alt=""><div class="ln">${esc(L.signature)}</div></div>`:''}
      <div class="p-sp"></div>
      ${st.showCredit?'<div class="p-credit">Issued via ZestFlow OS · Enterprise Financial Platform</div>':''}
    </div>`;
  }


  /* ---------- state-driven navigation (works on file:// without relying on hashchange) ---------- */
  var ui={
    currentPage:'dashboard',
    filter:'all',
    docFilter:'all',
    q:'',
    sort:'newest',
    selectedId:'',
    chartCurrency:'',
    periodFilter:{ preset:'all', start:null, end:null, label:'All Time' },
    payFilterQ:'',
    payFilterMethod:'all',
    payDateStart:'',
    payDateEnd:''
  };
  let ed=null,ro=null,inspRo=null,printTarget=null,origTitle=document.title,rafId=0;

  function getClientGroups(){
    const map=new Map();
    S.invoices.forEach(inv=>{
      if(inv.status==='void')return;
      const name=(inv.client.name||'').trim()||'(Unnamed client)';
      const key=name.toLowerCase()+'|'+(inv.client.email||'').trim().toLowerCase();
      if(!map.has(key)){
        map.set(key,{key,name,email:inv.client.email||'',phone:inv.client.phone||'',address:inv.client.address||'',state:inv.client.state||'',taxId:inv.client.taxId||'',count:0,billed:{},unpaid:{}});
      }
      const g=map.get(key);
      g.count++;
      if(typeof isNonRevenueDoc==='function'&&isNonRevenueDoc(inv))return;
      const c=calc(inv);
      const dt=String(inv.title||'invoice').toLowerCase();
      if(dt==='credit'){
        g.billed[inv.currency]=Math.max(0,(g.billed[inv.currency]||0)-c.total);
      }else{
        g.billed[inv.currency]=(g.billed[inv.currency]||0)+c.total;
        if(effStatus(inv)!=='paid'&&c.balanceMinor>0){
          g.unpaid[inv.currency]=(g.unpaid[inv.currency]||0)+c.balanceMinor;
        }
      }
    });
    return Array.from(map.values());
  }

  function updateNavCounts(){
    const ic=$('#navCountInv');if(ic)ic.textContent=String(S.invoices.length);
    const cc=$('#navCountCli');if(cc)cc.textContent=String(getClientGroups().length);
    const biz=getActiveUserDisplayName();
    const uInit=getActiveUserInitials();
    const suName=$('#sideUserName');if(suName)suName.textContent=biz;
    const suInit=$('#sideUserInitial');if(suInit)suInit.textContent=uInit;
    const active=ui.currentPage==='editor'?'invoices':ui.currentPage;
    ['dashboard','invoices','clients','settings','team','platform-console'].forEach(p=>{
      const b1=$('#nav-'+p),b2=$('#mnav-'+p),b3=$('#cnav-'+p),b4=$('#invo-nav-'+p);
      if(b1){if(p===active)b1.setAttribute('aria-current','page');else if(typeof b1.removeAttribute==='function')b1.removeAttribute('aria-current')}
      if(b2){if(p===active)b2.setAttribute('aria-current','page');else if(typeof b2.removeAttribute==='function')b2.removeAttribute('aria-current')}
      if(b3){if(p===active)b3.setAttribute('aria-current','page');else if(typeof b3.removeAttribute==='function')b3.removeAttribute('aria-current')}
      if(b4){if(p===active){b4.setAttribute('aria-current','page');b4.classList.add('active');}else{if(typeof b4.removeAttribute==='function')b4.removeAttribute('aria-current');b4.classList.remove('active');}}
    });
    const mn=$('#mnav-new');
    if(mn){if(ui.currentPage==='editor'&&ed&&ed.isNew)mn.setAttribute('aria-current','page');else mn.removeAttribute('aria-current')}
  }

  async function navigate(page,opts){
    if (typeof toggleCashDrawer === 'function') toggleCashDrawer(true);
    opts=opts||{};
    if (typeof document !== 'undefined' && document.body && !document.querySelector('dialog[open]:not(.zf-closing), .catalog-slide-drawer')) {
      document.body.classList.remove('zf-no-scroll');
    }
    if(ed&&ed.dirty&&!opts.force){
      const ok=await ask('Leave without saving?','You have unsaved changes on this invoice.','Leave',true);
      if(!ok)return false;
      ed.dirty=false;
    }
    if (typeof checkRouteRbacAccess === 'function' && !checkRouteRbacAccess(page)) {
      page = 'dashboard';
      try { history.replaceState(null, '', '#/'); } catch(e) {}
    }
    ui.currentPage=page;
    if(opts.filter!==undefined)ui.filter=opts.filter;
    if(opts.q!==undefined)ui.q=opts.q;
    if(opts.selectedId!==undefined)ui.selectedId=opts.selectedId;
    try{
      const hashMap={dashboard:'#/',invoices:'#/invoices',clients:'#/clients',payment:'#/payment',report:'#/report',email:'#/email',settings:'#/settings','audit-logs':'#/audit-logs','platform-console':'#/platform-console',team:'#/team',instructions:'#/instructions',about:'#/about',editor:opts.editId?'#/edit/'+encodeURIComponent(opts.editId):'#/new'};
      history.replaceState(null,'',hashMap[page]||'#/');
    }catch(e){}
    render(opts);
    if (typeof checkAndTriggerWorkspaceSetup === 'function') {
      checkAndTriggerWorkspaceSetup();
    }
    return true;
  }

  function resolveRouteFromHash() {
    try {
      const hash = (typeof window !== 'undefined' && window.location && window.location.hash) ? window.location.hash : '';
      if (!hash || hash === '#/' || hash === '#') return;
      if (hash === '#/platform-console') navigate('platform-console');
      else if (hash === '#/team') navigate('team');
      else if (hash === '#/audit-logs') navigate('audit-logs');
      else if (hash === '#/invoices') navigate('invoices');
      else if (hash === '#/clients') navigate('clients');
      else if (hash === '#/payment') navigate('payment');
      else if (hash === '#/report') navigate('report');
      else if (hash === '#/email') navigate('email');
      else if (hash === '#/settings') navigate('settings');
      else if (hash === '#/instructions') navigate('instructions');
      else if (hash === '#/about') navigate('about');
      else if (hash.startsWith('#/edit/')) {
        const editId = decodeURIComponent(hash.slice(7));
        navigate('editor', { editId });
      } else if (hash === '#/new') {
        navigate('editor', {});
      }
    } catch(e) {}
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', resolveRouteFromHash);
    window.resolveRouteFromHash = resolveRouteFromHash;
  }


  try {
    if (typeof window !== 'undefined' && window.location && window.location.search && (window.location.search.includes('onboard') || window.location.search.includes('reset') || window.location.search.includes('setup'))) {
      localStorage.removeItem('zf_onboarded');
      localStorage.removeItem('zf_auth_user');
    }
  } catch(e){}

  function render(opts){
    opts=opts||{};
    if(ro){ro.disconnect();ro=null}
    if(inspRo){inspRo.disconnect();inspRo=null}
    const app=$('#app');
    updateNavCounts();

    const authUser = (typeof localStorage !== 'undefined' ? localStorage.getItem('zf_auth_user') : null);
    const onboarded = (typeof localStorage !== 'undefined' ? localStorage.getItem('zf_onboarded') : null);
    const onboardRoot = $('#onboardOverlay');

    if(authState === AUTH_STATES.UNAUTHENTICATED || !onboarded){
      if (typeof document !== 'undefined' && document.body && document.body.classList) {
        document.body.classList.add('onboard-active');
      }
      if (onboardRoot) {
        onboardRoot.hidden = false;
        onboardRoot.classList.remove('hidden');
        onboardRoot.style.display = 'block';
        onboardRoot.style.opacity = '1';
        onboardRoot.style.visibility = 'visible';
        onboardRoot.style.pointerEvents = 'auto';
      }
      if (typeof renderOnboardingStage === 'function') {
        renderOnboardingStage();
      } else if (onboardRoot) {
        onboardRoot.style.display = 'flex';
        onboardRoot.innerHTML = authScreenHTML();
      }
      applyLayout();
      showBanner();
      if (typeof requestAnimationFrame !== 'undefined') {
        requestAnimationFrame(() => {
          if (typeof document !== 'undefined' && document.body && document.body.classList) {
            if (typeof initAdaptivePerformanceEngine === 'function') initAdaptivePerformanceEngine(); if (typeof initForensicTelemetry === 'function') initForensicTelemetry(); document.body.classList.remove('zf-booting');
          }
        });
      }
      return;
    }

    // Fully authenticated and onboarded:
    if (typeof document !== 'undefined' && document.body && document.body.classList) {
      document.body.classList.remove('onboard-active', 'zf-booting');
      if (typeof initAdaptivePerformanceEngine === 'function') initAdaptivePerformanceEngine();
      if (typeof initForensicTelemetry === 'function') initForensicTelemetry();
    }
    if(onboardRoot){
      onboardRoot.hidden = true;
      onboardRoot.classList.add('hidden');
      onboardRoot.style.display = 'none';
    }
    applyLayout();
    showBanner();

    if (typeof checkRouteRbacAccess === 'function' && !checkRouteRbacAccess(ui.currentPage)) {
      ui.currentPage = 'dashboard';
      try { history.replaceState(null, '', '#/'); } catch(e) {}
    }

    if(ui.currentPage==='editor'){
      if(opts.editId){
        const f=S.invoices.find(x=>x.id===opts.editId);
        if(!f){toast('That invoice was not found.','err');ui.currentPage='invoices';render();return}
        ed={inv:clone(f),isNew:false,dirty:false};
        document.title=f.number+' · ZestFlow';
      }else if(!ed){
        ed={inv:newInvoice(opts.prefillClient),isNew:true,dirty:false};
        document.title='New invoice · ZestFlow';
      }
      app.innerHTML=editorHTML();
      afterEditor();
    }else if(ui.currentPage==='invoices'){
      ed=null;
      app.innerHTML=invoicesPageHTML();
      renderInvoicesSplit();
      document.title='Invoices · ZestFlow';
    }else if(ui.currentPage==='payment'){
      ed=null;
      app.innerHTML=paymentPageHTML();
      document.title='Payment Center · ZestFlow OS';
    }else if(ui.currentPage==='email'){
      ed=null;
      app.innerHTML=emailPageHTML();
      document.title='Email & Reminders · ZestFlow OS';
    }else if(ui.currentPage==='report'){
      ed=null;
      app.innerHTML=reportsPageHTML();
      document.title='Executive Financial Analytics & Tax Reports · ZestFlow OS';
    }else if(ui.currentPage==='clients'){
      ed=null;
      app.innerHTML=clientsPageHTML();
      document.title='Clients · ZestFlow';
    }else if(ui.currentPage==='settings'){
      ed=null;
      app.innerHTML=settingsHTML();
      fillSig();
      document.title='Settings · ZestFlow';
    }else if(ui.currentPage==='audit-logs'){
      ed=null;
      app.innerHTML=auditLogsPageHTML();
      document.title='Audit Logs Vault (Anti-Fraud) · ZestFlow OS';
    }else if(ui.currentPage==='platform-console'){
      ed=null;
      app.innerHTML=platformConsoleHTML();
      document.title='Platform Control Console (Founder) · ZestFlow OS';
      if (typeof initPlatformConsole === 'function') initPlatformConsole();
    }else if(ui.currentPage==='team'){
      ed=null;
      app.innerHTML=teamConsoleHTML();
      document.title='Team & Access Management · ZestFlow OS';
      if (typeof initTeamConsole === 'function') initTeamConsole();
    }else if(ui.currentPage==='instructions'){
      ed=null;
      app.innerHTML=instructionsPageHTML();
      document.title='User Guide & Instructions · ZestFlow OS';
    }else if(ui.currentPage==='about'){
      ed=null;
      app.innerHTML=aboutPageHTML();
      document.title='About Us & Developer · ZestFlow OS';
    }else{
      ed=null;
      ui.currentPage='dashboard';
      app.innerHTML=dashboardHTML();
      document.title='Dashboard · ZestFlow';
    }
    if (typeof document !== 'undefined' && document.getElementById) {
      const dh = document.getElementById('catalogDrawerHost');
      if (dh) {
        dh.innerHTML = ui.isWidgetCatalogOpen ? renderWidgetCatalogDrawer((S && S.settings && S.settings.layout) || 'invowise') : '';
      }
    }
    origTitle=document.title;
    if (typeof applyRoleAdaptiveUI === 'function') {
      applyRoleAdaptiveUI();
    }
    if (typeof requestAnimationFrame !== 'undefined') {
      requestAnimationFrame(() => {
        if (typeof document !== 'undefined' && document.body && document.body.classList) {
          document.body.classList.remove('zf-booting');
        }
      });
    } else if (typeof document !== 'undefined' && document.body && document.body.classList) {
      document.body.classList.remove('zf-booting');
    }
    if(typeof window !== 'undefined' && window.scrollTo) window.scrollTo(0,0);
  }

  /* ---------- KPI & Multi-Currency Formatting ---------- */
  function totalsBy(list){
    const m={};
    list.forEach(i=>{m[i.currency]=(m[i.currency]||0)+calc(i).total});
    return m;
  }
  function kpiLines(m){
    const keys=Object.keys(m).sort((a,b)=>m[b]-m[a]);
    if(!keys.length)return '<div class="kpi-val">—</div>';
    const first=`<div class="kpi-val">${esc(fmtMoney(m[keys[0]],keys[0]))}</div>`;
    const rest=keys.slice(1,3).map(k=>`<div class="kpi-subval">+ ${esc(fmtMoney(m[k],k))}</div>`).join('');
    const more=keys.length>3?`<div class="kpi-subval">+ ${keys.length-3} more currencies</div>`:'';
    return first+rest+more;
  }
  function inlineCurrencyTotals(m, fallbackCur){
    const baseCur = fallbackCur || (S && S.settings && S.settings.baseCurrency) || 'INR';
    const keys = m ? Object.keys(m).filter(k=>m[k]>0) : [];
    if(!keys.length) return esc(fmtMoney(0, baseCur));
    return keys.map(k=>esc(fmtMoney(m[k],k))).join(' · ');
  }

  function buildKPIsHTML(){
    const inv=S.invoices;
    const now=todayISO(),mon=now.slice(0,7);
    const out=inv.filter(i=>i.status==='sent'&&!isOverdue(i));
    const over=inv.filter(isOverdue);
    const paidM=inv.filter(i=>i.status==='paid'&&(i.paidDate||i.issue).slice(0,7)===mon);
    const drafts=inv.filter(i=>i.status==='draft');
    const monName=new Date().toLocaleDateString('en-GB',{month:'long'});
    return `<div class="bento-kpis">
      <button type="button" class="kpi-card glow-info" data-act="kpi-jump" data-v="sent">
        <div class="kpi-top"><span>Waiting for payment</span><span class="badge sent">${out.length}</span></div>
        <div>${kpiLines(totalsBy(out))}</div>
        <div class="kpi-foot"><span>Sent &amp; within due date</span><span>View →</span></div>
      </button>
      <button type="button" class="kpi-card glow-danger" data-act="kpi-jump" data-v="overdue">
        <div class="kpi-top"><span>Overdue</span><span class="badge overdue">${over.length}</span></div>
        <div>${kpiLines(totalsBy(over))}</div>
        <div class="kpi-foot"><span>Past due date</span><span>View →</span></div>
      </button>
      <button type="button" class="kpi-card glow-ok" data-act="kpi-jump" data-v="paid">
        <div class="kpi-top"><span>Paid in ${esc(monName)}</span><span class="badge paid">${paidM.length}</span></div>
        <div>${kpiLines(totalsBy(paidM))}</div>
        <div class="kpi-foot"><span>Settled this month</span><span>View →</span></div>
      </button>
      <button type="button" class="kpi-card glow-gold" data-act="kpi-jump" data-v="draft">
        <div class="kpi-top"><span>Drafts</span><span class="badge">${drafts.length}</span></div>
        <div>${kpiLines(totalsBy(drafts))}</div>
        <div class="kpi-foot"><span>Not sent yet</span><span>View →</span></div>
      </button>
    </div>`;
  }

  /* ---------- PAGE 1: DASHBOARD (Bento Grid + Real Cashflow SVG Area Chart) ---------- */
  function buildCashflowChartHTML(){
    const inv=S.invoices.filter(i=>i.status!=='draft');
    if(!inv.length){
      return `<div class="chart-wrap" style="align-items:center;justify-content:center;text-align:center">
        <p class="muted" style="margin:0">Mark an invoice as Sent or Paid to see your monthly cashflow chart.</p>
      </div>`;
    }
    const currencies=Array.from(new Set(inv.map(i=>i.currency)));
    if(!ui.chartCurrency||!currencies.includes(ui.chartCurrency))ui.chartCurrency=currencies[0];
    const cur=ui.chartCurrency;

    // Last 6 months buckets
    const months=[];
    const now=new Date();
    for(let i=5;i>=0;i--){
      const d=new Date(now.getFullYear(),now.getMonth()-i,1);
      const key=d.getFullYear()+'-'+p2(d.getMonth()+1);
      const label=d.toLocaleDateString('en-GB',{month:'short'});
      months.push({key,label,issued:0,paid:0});
    }
    inv.filter(i=>i.currency===cur).forEach(i=>{
      const tot=calc(i).total;
      const ik=i.issue.slice(0,7);
      const ib=months.find(m=>m.key===ik);
      if(ib)ib.issued+=tot;
      if(i.status==='paid'){
        const pk=(i.paidDate||i.issue).slice(0,7);
        const pb=months.find(m=>m.key===pk);
        if(pb)pb.paid+=tot;
      }
    });

    const maxVal=Math.max(100,...months.map(m=>Math.max(m.issued,m.paid)));
    const W=600,H=140,padT=14,padB=10,usableH=H-padT-padB;
    const pts=(arr)=>arr.map((v,idx)=>{
      const x=Math.round((idx/(arr.length-1))*W);
      const y=Math.round(padT+usableH-(v/maxVal)*usableH);
      return {x,y};
    });
    function smoothPath(p){
      if(!p.length)return '';
      let d=`M ${p[0].x} ${p[0].y}`;
      for(let i=0;i<p.length-1;i++){
        const cx=Math.round((p[i].x+p[i+1].x)/2);
        d+=` C ${cx} ${p[i].y}, ${cx} ${p[i+1].y}, ${p[i+1].x} ${p[i+1].y}`;
      }
      return d;
    }
    const issuedPts=pts(months.map(m=>m.issued));
    const paidPts=pts(months.map(m=>m.paid));
    const issuedLine=smoothPath(issuedPts);
    const paidLine=smoothPath(paidPts);
    const paidArea=paidLine+` L ${W} ${H} L 0 ${H} Z`;

    const curPills=currencies.length>1?`<div class="seg">${currencies.map(c=>`<button type="button" data-act="chart-cur" data-v="${c}" aria-pressed="${c===cur}">${c}</button>`).join('')}</div>`:'';

    return `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px;flex-wrap:wrap">
      <div class="chart-legend">
        <span><i style="width:10px;height:10px;border-radius:50%;background:var(--green);display:inline-block"></i>Paid (${esc(cur)})</span>
        <span><i style="width:10px;height:10px;border-radius:50%;background:var(--gold);display:inline-block"></i>Issued (${esc(cur)})</span>
      </div>
      ${curPills}
    </div>
    <div class="chart-wrap">
      <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="Monthly cashflow chart in ${esc(cur)}">
        <defs>
          <linearGradient id="paidGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38c786" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="#38c786" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        <path d="${paidArea}" fill="url(#paidGrad)"/>
        <path d="${issuedLine}" fill="none" stroke="var(--gold)" stroke-width="2.2" stroke-dasharray="5 4"/>
        <path d="${paidLine}" fill="none" stroke="#38c786" stroke-width="3"/>
        ${paidPts.map((p,idx)=>`<circle cx="${p.x}" cy="${p.y}" r="4" fill="#38c786"><title>${esc(months[idx].label)}: ${esc(fmtMoney(months[idx].paid,cur))} paid</title></circle>`).join('')}
      </svg>
      <div class="chart-labels">${months.map(m=>`<span>${esc(m.label)}</span>`).join('')}</div>
    </div>`;
  }

  function computeAgeing(){
    const today=todayISO();
    const buckets={current:{},d30:{},d60:{},d90:{}};
    S.invoices.forEach(inv=>{
      if(inv.status==='draft'||inv.status==='void')return;
      const c=calc(inv);
      if(c.balanceMinor<=0)return;
      const late=daysBetween(inv.due,today);
      const cur=inv.currency||(S.settings&&S.settings.defaults&&S.settings.defaults.currency)||'INR';
      if(late<=0)buckets.current[cur]=(buckets.current[cur]||0)+c.balanceMinor;
      else if(late<=30)buckets.d30[cur]=(buckets.d30[cur]||0)+c.balanceMinor;
      else if(late<=60)buckets.d60[cur]=(buckets.d60[cur]||0)+c.balanceMinor;
      else buckets.d90[cur]=(buckets.d90[cur]||0)+c.balanceMinor;
    });
    // Direct currency lookup support: buckets[cur] = { c0, c30, c60, c90 }
    const allCurs = new Set([
      ...Object.keys(buckets.current),
      ...Object.keys(buckets.d30),
      ...Object.keys(buckets.d60),
      ...Object.keys(buckets.d90)
    ]);
    allCurs.forEach(k => {
      buckets[k] = {
        c0: buckets.current[k] || 0,
        c30: buckets.d30[k] || 0,
        c60: buckets.d60[k] || 0,
        c90: buckets.d90[k] || 0
      };
    });
    return buckets;
  }
  function buildAgeingHTML(){
    const b=computeAgeing();
    return `<section class="panel" style="margin-top:20px">
      <div class="panel-h">
        <div><h2>Receivables ageing</h2><p>Unpaid balances grouped by days past due date (per currency)</p></div>
      </div>
      <div class="age-grid">
        <div class="age-box"><span>Current (Not due yet)</span><b>${inlineCurrencyTotals(b.current)}</b></div>
        <div class="age-box"><span>1–30 days overdue</span><b style="color:var(--gold)">${inlineCurrencyTotals(b.d30)}</b></div>
        <div class="age-box"><span>31–60 days overdue</span><b style="color:var(--danger)">${inlineCurrencyTotals(b.d60)}</b></div>
        <div class="age-box"><span>61–90+ days overdue</span><b style="color:var(--danger)">${inlineCurrencyTotals(b.d90)}</b></div>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:14px;padding-top:10px;border-top:1px solid var(--line);font-size:12px;color:var(--muted);flex-wrap:wrap;gap:8px">
        <span>Collection Efficiency: <strong style="color:var(--primary,#0284c7)">${computeTreasuryMetrics().collectionEfficiency}%</strong></span>
        <span>Days Sales Outstanding (DSO): <strong style="color:var(--text)">${computeTreasuryMetrics().dsoDays} Days</strong></span>
      </div>
    </section>`;
  }

