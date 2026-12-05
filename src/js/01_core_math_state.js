  (function(){
  'use strict';



  /* ---------- helpers ---------- */
  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const ESC={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>ESC[c]);
  const clone=o=>JSON.parse(JSON.stringify(o));
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const p2=n=>String(n).padStart(2,'0');
  const STRICT_NUM_RE=/^[+-]?(?:\d+\.?\d*|\.\d+)$/;
  const isStrictNum=v=>{if(typeof v==='number')return Number.isFinite(v);const s=String(v==null?'':v).trim();return s!==''&&STRICT_NUM_RE.test(s)&&Number.isFinite(Number(s))};
  const num=v=>{if(typeof v==='number')return Number.isFinite(v)?v:0;const s=String(v==null?'':v).trim();if(!s||!STRICT_NUM_RE.test(s))return 0;const n=Number(s);return Number.isFinite(n)?n:0};
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const str=(v,max)=>v==null?'':String(v).slice(0,max||2000);
  function zfIcon(name, size = 16, cls = '') {
    const cleanName = (name || '').replace(/^#?i-/, '');
    const sizeNum = typeof size === 'number' ? size : (parseInt(size, 10) || 16);
    const extraClass = cls ? ' ' + cls : '';
    return `<svg class="zf-ic i${extraClass}" width="${sizeNum}" height="${sizeNum}" aria-hidden="true"><use href="#i-${cleanName}"/></svg>`;
  }
  function icon(name, size = 16, cls = '') {
    return zfIcon(name, size, cls);
  }
  function getPath(o,p){return p.split('.').reduce((a,k)=>a==null?a:a[k],o)}
  function setPath(o,p,v){const k=p.split('.');const last=k.pop();const t=k.reduce((a,x)=>a[x],o);t[last]=v}

  /* ---------- dates & integer minor-unit money (Phase 1 P0 Engine) ---------- */
  const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
  function parseISO(s){
    const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||'').trim());
    if(!m)return null;
    const y=+m[1],mo=+m[2],da=+m[3];
    if(mo<1||mo>12||da<1||da>31)return null;
    const d=new Date(y,mo-1,da);
    if(d.getFullYear()!==y||d.getMonth()!==mo-1||d.getDate()!==da)return null;
    return d;
  }
  function addDays(iso,n){const d=parseISO(iso)||new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
  function daysBetween(a,b){const x=parseISO(a),y=parseISO(b);if(!x||!y)return 0;return Math.round((y-x)/86400000)}
  const DLOC={en:'en-GB',ar:'ar-u-nu-latn',ur:'ur-PK-u-nu-latn',te:'te-IN-u-nu-latn'};
  function fmtDate(iso,lang){
    const d=parseISO(iso);if(!d)return '';
    try{return d.toLocaleDateString(DLOC[lang]||'en-GB',{day:'numeric',month:'short',year:'numeric'})}
    catch(e){return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
  }
  const CURRENCIES=['USD','EUR','GBP','INR','AED','SAR','QAR','PKR','BDT','CAD','AUD','SGD'];
  const GEMINI_CONFIG = { key: '' };
  const fmtCache={};
  const CURRENCY_LOCALES = {
    'INR': 'en-IN', 'USD': 'en-US', 'EUR': 'de-DE', 'GBP': 'en-GB',
    'AED': 'en-AE', 'SAR': 'en-SA', 'QAR': 'en-QA', 'CAD': 'en-CA',
    'AUD': 'en-AU', 'SGD': 'en-SG', 'PKR': 'ur-PK', 'BDT': 'bn-BD', 'JPY': 'ja-JP'
  };
  function fmtMoney(minor,cur){
    const loc = CURRENCY_LOCALES[cur] || (cur === 'INR' ? 'en-IN' : 'en-US');
    const k = loc + cur;
    if(!fmtCache[k]){
      try{fmtCache[k]=new Intl.NumberFormat(loc,{style:'currency',currency:cur})}
      catch(e){fmtCache[k]={format:v=>cur+' '+v.toFixed(2)}}
    }
    return fmtCache[k].format((Number(minor)||0)/100);
  }
  const toMinor=x=>Math.round(num(x)*100);
  /* Fix BASE-02: Multiply qty * rate * 100 before rounding so 3-decimal unit rates (e.g. 1000 * 0.125 = $125.00) never suffer early cent rounding */
  const lineAmt=it=>Math.round(Math.max(0,num(it&&it.qty))*Math.max(0,num(it&&it.rate))*100);

  const numWordsOnes = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const numWordsTens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function numWordsTwoDigits(n) {
    if (n < 20) return numWordsOnes[n];
    const t = numWordsTens[Math.floor(n / 10)];
    const o = numWordsOnes[n % 10];
    return o ? t + ' ' + o : t;
  }
  function numWordsThreeDigits(n) {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    let res = '';
    if (h > 0) res += numWordsOnes[h] + ' Hundred';
    if (rem > 0) res += (res ? ' ' : '') + numWordsTwoDigits(rem);
    return res;
  }
  function numWordsConvertIndian(n) {
    if (n === 0) return '';
    if (n < 100) return numWordsTwoDigits(n);
    if (n < 1000) return numWordsThreeDigits(n);
    const cr = Math.floor(n / 10000000);
    const remCr = n % 10000000;
    const lk = Math.floor(remCr / 100000);
    const remLk = remCr % 100000;
    const th = Math.floor(remLk / 1000);
    const remTh = remLk % 1000;
    const parts = [];
    if (cr > 0) parts.push(numWordsConvertIndian(cr) + ' Crore');
    if (lk > 0) parts.push(numWordsTwoDigits(lk) + ' Lakh');
    if (th > 0) parts.push(numWordsTwoDigits(th) + ' Thousand');
    if (remTh > 0) parts.push(numWordsThreeDigits(remTh));
    return parts.join(' ');
  }
  function numWordsConvertInternational(n) {
    if (n === 0) return '';
    if (n < 1000) return numWordsThreeDigits(n);
    const bn = Math.floor(n / 1000000000);
    const remBn = n % 1000000000;
    const mn = Math.floor(remBn / 1000000);
    const remMn = remBn % 1000000;
    const th = Math.floor(remMn / 1000);
    const remTh = remMn % 1000;
    const parts = [];
    if (bn > 0) parts.push(numWordsThreeDigits(bn) + ' Billion');
    if (mn > 0) parts.push(numWordsThreeDigits(mn) + ' Million');
    if (th > 0) parts.push(numWordsThreeDigits(th) + ' Thousand');
    if (remTh > 0) parts.push(numWordsThreeDigits(remTh));
    return parts.join(' ');
  }

  function amountInWords(amt, cur) {
    if (typeof amt === 'object' && amt !== null) {
      amt = amt.grand != null ? amt.grand : amt.total;
    }
    const val = Number(amt) || 0;
    const curU = String(cur || 'INR').toUpperCase();
    const intPart = Math.floor(Math.abs(val));
    const fracPart = Math.round((Math.abs(val) - intPart) * 100);

    const curConfig = {
      INR: { name: 'Indian Rupees', frac: 'Paise', isIndian: true },
      USD: { name: 'US Dollars', frac: 'Cents', isIndian: false },
      EUR: { name: 'Euros', frac: 'Cents', isIndian: false },
      GBP: { name: 'Pounds Sterling', frac: 'Pence', isIndian: false },
      AED: { name: 'UAE Dirhams', frac: 'Fils', isIndian: false },
      SAR: { name: 'Saudi Riyals', frac: 'Halalas', isIndian: false }
    };
    const cfg = curConfig[curU] || { name: curU, frac: 'Cents', isIndian: false };

    let words = '';
    if (intPart === 0) {
      words = 'Zero';
    } else if (cfg.isIndian) {
      words = numWordsConvertIndian(intPart);
    } else {
      words = numWordsConvertInternational(intPart);
    }

    let res = cfg.name + ' ' + words;
    if (fracPart > 0) {
      res += ' and ' + numWordsTwoDigits(fracPart) + ' ' + cfg.frac;
    }
    res += ' Only';
    return res;
  }
  const numToWords = amountInWords;
  if (typeof window !== 'undefined') { window.amountInWords = amountInWords; window.numToWords = numToWords; }

  function calc(inv){
    inv=inv||{};
    const items=Array.isArray(inv.items)?inv.items:[];
    const taxMode=inv.taxMode==='inclusive'?'inclusive':'exclusive';
    const discType=inv.discountType==='fixed'?'fixed':'percent';
    const invTaxRate=clamp(num(inv.taxRate),0,100);
    let sub=0;
    const lineGross=items.map(it=>{const g=lineAmt(it);sub+=g;return g});
    let disc=0;
    if(discType==='fixed'){
      disc=clamp(toMinor(inv.discount),0,sub);
    }else{
      disc=Math.round(sub*clamp(num(inv.discount),0,100)/100);
    }
    const afterDisc=Math.max(0,sub-disc);
    let taxable=0,tax=0;
    if(sub>0&&afterDisc>0){
      let lastPosIdx=-1;
      for(let i=lineGross.length-1;i>=0;i--){if(lineGross[i]>0){lastPosIdx=i;break}}
      let remDisc=disc;
      items.forEach((it,idx)=>{
        const g=lineGross[idx];
        if(g<=0)return;
        const share=idx===lastPosIdx?remDisc:Math.min(remDisc,Math.round(disc*(g/sub)));
        remDisc=Math.max(0,remDisc-share);
        const lineNet=Math.max(0,g-share);
        const exempt=!!(it&&it.taxExempt);
        const r=exempt?0:(it&&it.taxRate!==undefined&&String(it.taxRate).trim()!==''?clamp(num(it.taxRate),0,100):invTaxRate);
        if(taxMode==='inclusive'){
          if(r>0){
            const base=Math.round(lineNet*100/(100+r));
            const tx=lineNet-base;
            taxable+=base;
            tax+=tx;
          }else{
            taxable+=lineNet;
          }
        }else{
          const tx=Math.round(lineNet*r/100);
          taxable+=lineNet;
          tax+=tx;
        }
      });
    }
    const shippingMinor=Math.max(0, toMinor(inv.shipping||0));
    const isRcm = Boolean(inv.rcm);
    /* Under RCM (CGST Act Sec 9(3)/9(4)), recipient pays tax directly to govt; supplier does NOT collect tax from client */
    const payableTax = isRcm ? 0 : tax;
    const grossTotal = (taxMode === 'inclusive' ? (isRcm ? taxable : afterDisc) : (taxable + payableTax)) + shippingMinor;
    let roundingDelta=0,total=grossTotal;
    if(inv.roundingMode==='nearest_unit'&&grossTotal>0){
      const rounded=Math.round(grossTotal/100)*100;
      roundingDelta=rounded-grossTotal;
      total=rounded;
    }
    /* GST Regime Breakdown (Intra-state CGST+SGST vs Inter-state IGST) */
    const safeS=typeof S!=='undefined'?S:null;
    const regime=inv.taxRegime||(safeS&&safeS.settings&&safeS.settings.business&&safeS.settings.business.taxRegime)||'simple';
    const NORM_STATES = { 'ts': 'telangana', 'tg': 'telangana', 'mh': 'maharashtra', 'ka': 'karnataka', 'dl': 'delhi', 'tn': 'tamil nadu', 'ap': 'andhra pradesh', 'up': 'uttar pradesh', 'wb': 'west bengal', 'gj': 'gujarat', 'kl': 'kerala', 'rj': 'rajasthan', 'mp': 'madhya pradesh', 'hr': 'haryana', 'pb': 'punjab' };
    const cleanState = s => { const c = String(s||'').trim().toLowerCase().replace(/state$/i, '').trim(); return NORM_STATES[c] || c; };
    const supState = cleanState(inv.supplierState||(safeS&&safeS.settings&&safeS.settings.business&&safeS.settings.business.state));
    const posState = cleanState(inv.placeOfSupply||(inv.client&&inv.client.state));
    let cgst=0,sgst=0,igst=0,gstMode='none';
    if(regime==='gst_in'&&tax>0){
      const isIntra=!posState||!supState||(supState===posState);
      if(isIntra){
        gstMode='intra';
        cgst=Math.floor(tax/2);
        sgst=tax-cgst;
      }else{
        gstMode='inter';
        igst=tax;
      }
    }
    /* Payments Ledger */
    let paidMinor=0,refundedMinor=0;
    const payments=Array.isArray(inv.payments)?inv.payments:[];
    if(payments.length){
      payments.forEach(p=>{
        const a=Math.max(0,Math.round(Number(p&&p.amountMinor)||0));
        if(p&&p.type==='refund')refundedMinor+=a;
        else paidMinor+=a;
      });
    }else if(inv.status==='paid'){
      paidMinor=total;
    }
    const netPaidMinor=Math.max(0,paidMinor-refundedMinor);
    const balanceMinor=Math.max(0,total-netPaidMinor);
    const overpaidMinor=Math.max(0,netPaidMinor-total);
    return {
      sub, subtotal: sub, disc, taxable, tax, shipping: shippingMinor,
      cgst, sgst, igst, cgstMinor: cgst, sgstMinor: sgst, igstMinor: igst,
      gstMode, taxRegime: regime, isInterState: gstMode === 'inter', rcm: isRcm,
      roundingDelta, total, grand: total,
      paidMinor, paidAmountMinor: netPaidMinor, refundedMinor,
      netPaidMinor, balanceMinor, overpaidMinor
    };
  }
  const isPartial=inv=>{
    if(!inv||inv.status==='void'||inv.status==='draft')return false;
    const c=calc(inv);
    return c.netPaidMinor>0&&c.balanceMinor>0;
  };
  const isOverdue=inv=>{
    if(!inv||inv.status==='void'||inv.status==='draft'||inv.status==='paid')return false;
    const c=calc(inv);
    if(c.total>0&&c.balanceMinor===0)return false;
    return Boolean(inv.due&&inv.due<todayISO());
  };
  const effStatus=inv=>{
    if(!inv)return 'draft';
    if(inv.status==='void')return 'void';
    const c=calc(inv);
    if(c.total>0&&c.balanceMinor===0&&c.netPaidMinor>=c.total)return 'paid';
    if(inv.status==='paid'&&(!Array.isArray(inv.payments)||!inv.payments.length))return 'paid';
    if(c.netPaidMinor>0&&c.balanceMinor>0)return 'partial';
    if(isOverdue(inv))return 'overdue';
    return inv.status||'draft';
  };
  function isNonRevenueDoc(inv){
    const dt=String((inv&&inv.title)||'invoice').toLowerCase();
    return ['quote','estimate','po','challan','receipt','voucher','statement'].includes(dt);
  }
  if(typeof window!=='undefined'){window.isNonRevenueDoc=isNonRevenueDoc;}
  const STATUS_LABEL={draft:'Draft',sent:'Sent',partial:'Partial',paid:'Paid',overdue:'Overdue',void:'Void'};

  /* ---------- translations & languages ---------- */
  const T={
  en:{dir:'ltr',invoice:'Invoice',taxInvoice:'Tax Invoice',quote:'Quotation / Estimate',proforma:'Pro Forma Invoice',credit:'Credit Note',receipt:'Official Receipt',voucher:'Payment Voucher',po:'Purchase Order',statement:'Statement of Account',claim:'Consultant Claim & Timesheet',debit:'Debit Note',bill:'Vendor Bill',challan:'Delivery Challan',number:'Document no.',issued:'Issue date',due:'Due date',billTo:'Bill to',from:'From',desc:'Description',qty:'Qty',rate:'Rate',amount:'Amount',subtotal:'Subtotal',discount:'Discount',tax:'Tax',total:'Total',amountDue:'Amount due',paid:'Paid',notes:'Notes',payment:'Payment details',signature:'Authorised signature',shipping:'Shipping / Freight',taxId:'Tax ID'},
  ar:{dir:'rtl',invoice:'فاتورة',taxInvoice:'فاتورة ضريبية',quote:'عرض سعر',proforma:'فاتورة مبدئية',credit:'إشعار دائن',receipt:'إيصال رسمي',voucher:'سند صرف',po:'أمر شراء',statement:'كشف حساب',claim:'مطالبة استشاري وسجل ساعات',debit:'إشعار مدين',bill:'فاتورة مورد',challan:'سند تسليم',number:'رقم المستند',issued:'تاريخ الإصدار',due:'تاريخ الاستحقاق',billTo:'فاتورة إلى',from:'من',desc:'الوصف',qty:'الكمية',rate:'السعر',amount:'المبلغ',subtotal:'المجموع الفرعي',discount:'الخصم',tax:'الضريبة',total:'الإجمالي',amountDue:'المبلغ المستحق',paid:'مدفوعة',notes:'ملاحظات',payment:'تفاصيل الدفع',signature:'التوقيع المعتمد',shipping:'الشحن والتسليم',taxId:'الرقم الضريبي'},
  ur:{dir:'rtl',invoice:'انوائس',taxInvoice:'ٹیکس انوائس',quote:'تخمینہ / کوٹیشن',proforma:'پروفارما انوائس',credit:'کریڈٹ نوٹ',receipt:'سرکاری رسید',voucher:'ادائیگی واؤچر',po:'پرچیز آرڈر',statement:'اسٹیٹمنٹ آف اکاؤنٹ',claim:'کنسلٹنٹ کلیم و ٹائم شیٹ',debit:'ڈیبٹ نوٹ',bill:'وینڈر بل',challan:'ڈلیوری چالان',number:'دستاویز نمبر',issued:'جاری ہونے کی تاریخ',due:'آخری تاریخِ ادائیگی',billTo:'بنام',from:'از جانب',desc:'تفصیل',qty:'مقدار',rate:'نرخ',amount:'رقم',subtotal:'ذیلی میزان',discount:'رعایت',tax:'ٹیکس',total:'کل میزان',amountDue:'واجب الادا رقم',paid:'ادا شدہ',notes:'نوٹس',payment:'ادائیگی کی تفصیلات',signature:'مجاز دستخط',shipping:'شپنگ و ترسیل',taxId:'ٹیکس نمبر'},
  te:{dir:'ltr',invoice:'ఇన్‌వాయిస్',taxInvoice:'పన్ను ఇన్‌వాయిస్',quote:'కొటేషన్ / అంచనా',proforma:'ప్రోఫార్మా ఇన్‌వాయిస్',credit:'క్రెడిట్ నోట్',receipt:'అధికారిక రశీదు',voucher:'చెల్లింపు వోచర్',po:'కొనుగోలు ఆర్డర్',statement:'ఖాతా వివరాల నివేదిక',claim:'కన్సల్టెంట్ క్లెయిమ్ మరియు టైమ్‌షీట్',debit:'డెబిట్ నోట్',bill:'వెండర్ బిల్లు',challan:'డెలివరీ చలాన్',number:'పత్రం సంఖ్య',issued:'జారీ తేదీ',due:'చెల్లింపు గడువు',billTo:'బిల్ చేయవలసినవారు',from:'పంపినవారు',desc:'వివరణ',qty:'పరిమాణం',rate:'ధర',amount:'మొత్తం',subtotal:'ఉప మొత్తం',discount:'తగ్గింపు',tax:'పన్ను',total:'మొత్తం',amountDue:'చెల్లించాల్సిన మొత్తం',paid:'చెల్లించబడింది',notes:'గమనికలు',payment:'చెల్లింపు వివరాలు',signature:'అధికారిక సంతకం',shipping:'రవాణా ఛార్జీలు',taxId:'పన్ను సంఖ్య'}
  };
  const DOC_TYPES=[
    ['invoice','Invoice'],
    ['tax','Tax Invoice'],
    ['quote','Quotation / Estimate'],
    ['proforma','Pro Forma Invoice'],
    ['credit','Credit Note'],
    ['debit','Debit Note (Purchase Return)'],
    ['receipt','Official Receipt'],
    ['voucher','Payment Voucher'],
    ['po','Purchase Order'],
    ['bill','Vendor Bill / Purchase Bill'],
    ['challan','Delivery Challan / Packing Slip'],
    ['statement','Statement of Account'],
    ['claim','Consultant Claim & Timesheet']
  ];
  const ARABIC_DIGITS=['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function fmtDigits(strVal,numeralsMode){
    const s=String(strVal==null?'':strVal);
    if(numeralsMode==='arabic_indic')return s.replace(/\d/g,d=>ARABIC_DIGITS[+d]);
    return s;
  }
  function isValidE164Digits(rawPhone){
    const digits=String(rawPhone||'').replace(/\D/g,'');
    return digits.length>=8&&digits.length<=15?digits:'';
  }
  function verifyImageMagicBytes(bytes){
    if(!bytes||bytes.length<12)return false;
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if(bytes[0]===0x89&&bytes[1]===0x50&&bytes[2]===0x4E&&bytes[3]===0x47&&bytes[4]===0x0D&&bytes[5]===0x0A&&bytes[6]===0x1A&&bytes[7]===0x0A)return 'image/png';
    // JPEG: FF D8 FF
    if(bytes[0]===0xFF&&bytes[1]===0xD8&&bytes[2]===0xFF)return 'image/jpeg';
    // WEBP: RIFF....WEBP
    if(bytes[0]===0x52&&bytes[1]===0x49&&bytes[2]===0x46&&bytes[3]===0x46&&bytes[8]===0x57&&bytes[9]===0x45&&bytes[10]===0x42&&bytes[11]===0x50)return 'image/webp';
    return false;
  }
  const LANG_NAMES={en:'English',ar:'العربية (Arabic)',ur:'اردو (Urdu)',te:'తెలుగు (Telugu)'};
  const TAX_DEFAULT={en:'Tax',ar:'الضريبة',ur:'ٹیکس',te:'పన్ను'};
  const REMIND={
  en:(c,n,a,d)=>`Hello ${c}, a friendly reminder: invoice ${n} for ${a} (due ${d}) is still unpaid. Please let me know once it is paid. Thank you!`,
  ar:(c,n,a,d)=>`السلام عليكم ${c}، تذكير ودّي: الفاتورة رقم ${n} بمبلغ ${a} (تاريخ الاستحقاق ${d}) لم تُسدَّد بعد. يرجى إبلاغي عند السداد. شكراً لكم.`,
  ur:(c,n,a,d)=>`السلام علیکم ${c}، یاد دہانی: انوائس نمبر ${n} کی رقم ${a} (آخری تاریخ ${d}) ابھی ادا نہیں ہوئی۔ ادائیگی کے بعد مطلع فرما دیجیے۔ شکریہ۔`,
  te:(c,n,a,d)=>`నమస్కారం ${c}, చిన్న గుర్తుచేత: ఇన్‌వాయిస్ ${n} (${a}, గడువు ${d}) ఇంకా చెల్లించబడలేదు. చెల్లించిన తర్వాత తెలియజేయండి. ధన్యవాదాలు.`
  };

  /* ---------- storage, schemaVersion: 3 migration & rollback snapshots ---------- */
  const KEY='zestflow.v2';
  const ENC_KEY='zestflow.v2.enc';
  const SNAP_KEY='zestflow.v2.backupSnapshot';
  const RECOVERY_KEY='zestflow.v2.corrupted_recovery';
  const SCHEMA_VERSION=3;
  let storageOK=true,multiTabConflict=false,recoveryPending=false;
  let rawCorruptedString=null;

  /* ---------- ACCOUNT-SCOPED MULTI-TENANT STORAGE ISOLATION ---------- */
  function getActiveVaultUserId() {
    try {
      if (typeof verifiedAuthUser !== 'undefined' && verifiedAuthUser) {
        const id = verifiedAuthUser.id || verifiedAuthUser.email;
        if (id && id !== 'guest' && !String(id).includes('guest@')) return String(id);
      }
      if (typeof getStoredAuthSession === 'function') {
        const sess = getStoredAuthSession();
        if (sess && sess.user) {
          const id = sess.user.id || sess.user.email;
          if (id && id !== 'guest' && !String(id).includes('guest@')) return String(id);
        }
      }
      if (typeof localStorage !== 'undefined') {
        const authUser = localStorage.getItem('zf_auth_user');
        if (authUser && authUser !== 'guest' && !authUser.includes('guest@')) {
          return String(authUser);
        }
      }
    } catch (_) {}
    return null;
  }

  function getVaultStorageKey(userId) {
    const uId = userId || getActiveVaultUserId();
    if (uId) {
      const safeId = String(uId).replace(/[^a-zA-Z0-9_-]/g, '_');
      return 'zf_vault_u_' + safeId;
    }
    return 'zf_vault_guest';
  }

  if (typeof window !== 'undefined') {
    window.getActiveVaultUserId = getActiveVaultUserId;
    window.getVaultStorageKey = getVaultStorageKey;
  }

  /* ---------- ENTERPRISE WEBCRYPTO AES-256-GCM LOCAL VAULT ENCRYPTION ENGINE ---------- */
  const zfVaultCrypto = (function() {
    let _cachedKey = null;
    const DB_NAME = 'zf_vault_keystore';
    const STORE_NAME = 'keys';
    const KEY_ID = 'master_aes_gcm_256';

    function isSupported() {
      return typeof window !== 'undefined' &&
             typeof window.crypto !== 'undefined' &&
             typeof window.crypto.subtle !== 'undefined' &&
             typeof window.crypto.subtle.encrypt === 'function';
    }

    function bufToB64(buf) {
      const bytes = new Uint8Array(buf);
      let bin = '';
      for (let i = 0; i < bytes.byteLength; i++) {
        bin += String.fromCharCode(bytes[i]);
      }
      return (typeof btoa === 'function') ? btoa(bin) : Buffer.from(bytes).toString('base64');
    }

    function b64ToBuf(b64) {
      const bin = (typeof atob === 'function') ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      return bytes;
    }

    function openDb() {
      return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
        try {
          const req = indexedDB.open(DB_NAME, 1);
          req.onupgradeneeded = e => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
              db.createObjectStore(STORE_NAME);
            }
          };
          req.onsuccess = e => resolve(e.target.result);
          req.onerror = () => reject(req.error || new Error('Failed to open keystore DB'));
        } catch (e) {
          reject(e);
        }
      });
    }

    async function getKeyFromDb(db) {
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readonly');
          const store = tx.objectStore(STORE_NAME);
          const req = store.get(KEY_ID);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
    }

    async function saveKeyToDb(db, key) {
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_NAME, 'readwrite');
          const store = tx.objectStore(STORE_NAME);
          store.put(key, KEY_ID);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) {
          resolve(false);
        }
      });
    }

    async function getOrCreateKey() {
      if (_cachedKey) return _cachedKey;
      if (!isSupported()) return null;

      try {
        const db = await openDb();
        const storedKey = await getKeyFromDb(db);
        if (storedKey && storedKey.algorithm && storedKey.algorithm.name === 'AES-GCM') {
          _cachedKey = storedKey;
          return _cachedKey;
        }
        const newKey = await window.crypto.subtle.generateKey(
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt', 'decrypt']
        );
        await saveKeyToDb(db, newKey);
        _cachedKey = newKey;
        return _cachedKey;
      } catch (_) {
        if (!_cachedKey) {
          try {
            _cachedKey = await window.crypto.subtle.generateKey(
              { name: 'AES-GCM', length: 256 },
              false,
              ['encrypt', 'decrypt']
            );
          } catch (_) {}
        }
        return _cachedKey;
      }
    }

    async function encrypt(dataObj) {
      if (!isSupported()) return null;
      try {
        const key = await getOrCreateKey();
        if (!key) return null;
        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const jsonStr = typeof dataObj === 'string' ? dataObj : JSON.stringify(dataObj);
        const encoded = new TextEncoder().encode(jsonStr);
        const ciphertext = await window.crypto.subtle.encrypt(
          { name: 'AES-GCM', iv: iv },
          key,
          encoded
        );
        return {
          v: 1,
          alg: 'AES-256-GCM',
          iv: bufToB64(iv),
          ct: bufToB64(ciphertext),
          ts: Date.now()
        };
      } catch (err) {
        return null;
      }
    }

    async function decrypt(payload) {
      if (!isSupported() || !payload || !payload.iv || !payload.ct) return null;
      try {
        const key = await getOrCreateKey();
        if (!key) return null;
        const iv = b64ToBuf(payload.iv);
        const ct = b64ToBuf(payload.ct);
        const decrypted = await window.crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: iv },
          key,
          ct
        );
        const jsonStr = new TextDecoder().decode(decrypted);
        return JSON.parse(jsonStr);
      } catch (err) {
        return null;
      }
    }

    async function encryptAndSave(dataObj) {
      try {
        if (!isSupported()) return false;
        const payload = await encrypt(dataObj);
        if (payload && typeof localStorage !== 'undefined') {
          const vKey = getVaultStorageKey();
          localStorage.setItem(vKey + '.enc', JSON.stringify(payload));
          if (vKey === 'zf_vault_guest') {
            localStorage.setItem(ENC_KEY, JSON.stringify(payload));
          }
          return true;
        }
      } catch (_) {}
      return false;
    }

    return {
      isSupported,
      encrypt,
      decrypt,
      encryptAndSave,
      getOrCreateKey,
      get status() {
        return isSupported() ? 'AES-256-GCM Active' : 'Software Fallback';
      }
    };
  })();

  if (typeof window !== 'undefined') {
    window.zfVaultCrypto = zfVaultCrypto;
  }

  /* ---------- authoritative authentication state architecture (Batch 3) ---------- */
  const SUPABASE_CONFIG={
    url:'https://lsfwzuzbbfjeujtrtgen.supabase.co',
    anonKey:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxzZnd6dXpiYmZqZXVqdHJ0Z2VuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTMxMDI3MDUsImV4cCI6MjEwODY3ODcwNX0.IKyovymqrrimssedZ-SYQlAQBJEM7uGvAYZ8TpWD5PM'
  };
  const AUTH_STATES={
    UNAUTHENTICATED:'unauthenticated',
    PENDING:'pending',
    AUTHENTICATED:'authenticated',
    GUEST:'guest'
  };
  let authState=AUTH_STATES.UNAUTHENTICATED;
  let verifiedAuthUser=null;
  let cachedAuthIdentity=null;
  let authNetworkOffline=false;
  let refreshAttemptCount=0;
  let currentAuthCallbackPromise=null;
  let recoveryContext=null;
  let pendingMigrationContext=null;

  function getPersistenceConfig() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem('zf_supabase_staging_override');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.url && parsed.anonKey) {
            return { url: parsed.url, anonKey: parsed.anonKey };
          }
        }
      }
    } catch (_) {}
    return {
      url: SUPABASE_CONFIG.url,
      anonKey: SUPABASE_CONFIG.anonKey
    };
  }

  const SUPABASE_PERSISTENCE_CONFIG = {
    get url() { return getPersistenceConfig().url; },
    get anonKey() { return getPersistenceConfig().anonKey; }
  };

  function getActiveStorageMode(stateObj) {
    try {
      if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('zf_storage_mode') === 'session') {
        return 'session';
      }
      if (typeof localStorage !== 'undefined') {
        const persistedMode = localStorage.getItem('zf_storage_mode_pref');
        if (persistedMode === 'offline' || persistedMode === 'cloud') return persistedMode;
      }
    } catch (_) {}
    const st = stateObj || (typeof S !== 'undefined' ? S : null);
    const m = (st && st.storageMode) || (st && st.settings && st.settings.storageMode);
    return ['session', 'cloud', 'offline'].includes(m) ? m : 'cloud';
  }

  async function zfFetchWithTimeout(url, opts, timeoutMs) {
    timeoutMs = timeoutMs || 12000;
    const controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    const timer = controller ? setTimeout(() => {
      try { controller.abort(); } catch (_) {}
    }, timeoutMs) : null;
    try {
      const finalOpts = Object.assign({}, opts || {});
      if (controller && !finalOpts.signal) finalOpts.signal = controller.signal;
      return await fetch(url, finalOpts);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function openDialogSmooth(dlg) {
    if (!dlg) return;
    if (typeof document !== 'undefined' && document.body && document.body.classList) {
      document.body.classList.add('zf-no-scroll');
    }
    if (dlg._closeTimer) {
      clearTimeout(dlg._closeTimer);
      dlg._closeTimer = null;
    }
    if (dlg.classList && typeof dlg.classList.remove === 'function') dlg.classList.remove('zf-closing');
    if (!dlg.open) {
      try {
        if (typeof dlg.showModal === 'function') dlg.showModal();
        else if (typeof dlg.setAttribute === 'function') dlg.setAttribute('open', '');
        else dlg.open = true;
      } catch (_) {
        if (typeof dlg.setAttribute === 'function') dlg.setAttribute('open', '');
        else dlg.open = true;
      }
    }
  }

  function closeDialogSmooth(dlg, onDone) {
    if (!dlg) {
      if (typeof document !== 'undefined' && document.body && document.body.classList && !document.querySelector('dialog[open]:not(.zf-closing), .catalog-slide-drawer')) {
        document.body.classList.remove('zf-no-scroll');
      }
      if (onDone) onDone();
      return;
    }
    if (dlg._closeTimer) {
      clearTimeout(dlg._closeTimer);
      dlg._closeTimer = null;
    }
    const isOpen = dlg.open || (typeof dlg.hasAttribute === 'function' && dlg.hasAttribute('open'));
    if (!isOpen) {
      if (typeof document !== 'undefined' && document.body && document.body.classList && !document.querySelector('dialog[open]:not(.zf-closing), .catalog-slide-drawer')) {
        document.body.classList.remove('zf-no-scroll');
      }
      if (onDone) onDone();
      return;
    }
    const canAnimate = dlg.classList && typeof dlg.classList.add === 'function' && typeof window !== 'undefined' && (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (canAnimate) {
      dlg.classList.add('zf-closing');
      dlg._closeTimer = setTimeout(() => {
        dlg._closeTimer = null;
        if (dlg.classList && typeof dlg.classList.remove === 'function') dlg.classList.remove('zf-closing');
        try {
          if (typeof dlg.close === 'function') dlg.close();
          else if (typeof dlg.removeAttribute === 'function') dlg.removeAttribute('open');
          else dlg.open = false;
        } catch (_) {
          if (typeof dlg.removeAttribute === 'function') dlg.removeAttribute('open');
          else dlg.open = false;
        }
        if (typeof document !== 'undefined' && document.body && document.body.classList) {
          if (!document.querySelector('dialog[open]:not(.zf-closing), .catalog-slide-drawer')) {
            document.body.classList.remove('zf-no-scroll');
          }
        }
        if (onDone) onDone();
      }, 210);
    } else {
      try {
        if (typeof dlg.close === 'function') dlg.close();
        else if (typeof dlg.removeAttribute === 'function') dlg.removeAttribute('open');
        else dlg.open = false;
      } catch (_) {
        if (typeof dlg.removeAttribute === 'function') dlg.removeAttribute('open');
        else dlg.open = false;
      }
      if (typeof document !== 'undefined' && document.body && document.body.classList) {
        if (!document.querySelector('dialog[open]:not(.zf-closing), .catalog-slide-drawer')) {
          document.body.classList.remove('zf-no-scroll');
        }
      }
      if (onDone) onDone();
    }
  }

  function toSqlProfilePayload(s) {
    const b = (s && s.business) || {};
    const sig = (s && s.signature) || b.signature || '';
    const mode = typeof getActiveStorageMode === 'function' ? getActiveStorageMode(s) : ((s && s.storageMode) || 'cloud');
    return {
      business_name: b.name || '',
      business_address: b.address || '',
      business_state: b.state || '',
      business_email: b.email || '',
      business_phone: b.phone || '',
      tax_id_label: b.taxIdLabel || 'GSTIN',
      tax_id: b.taxId || '',
      tax_regime: ['simple', 'gst_in'].includes(b.taxRegime) ? b.taxRegime : 'simple',
      upi_id: b.upiId || '',
      payment_link: b.paymentLink || '',
      zatca_enabled: !!b.zatcaEnabled,
      email_webhook: b.emailWebhook || '',
      logo_storage_path: b.logo || '',
      signature_storage_path: sig || '',
      logo_url: b.logo || null,
      signature_url: sig || null,
      currency_code: (s && s.defaults && s.defaults.currency) || 'INR',
      defaults: (s && s.defaults) || {},
      catalog: Array.isArray(s && s.catalog) ? s.catalog : [],
      ui_preferences: {
        business: {
          state: b.state || '',
          taxIdLabel: b.taxIdLabel || 'GSTIN',
          taxRegime: ['simple', 'gst_in'].includes(b.taxRegime) ? b.taxRegime : 'simple',
          upiId: b.upiId || '',
          paymentLink: b.paymentLink || '',
          zatcaEnabled: !!b.zatcaEnabled,
          emailWebhook: b.emailWebhook || ''
        },
        defaults: (s && s.defaults) || {},
        catalog: Array.isArray(s && s.catalog) ? s.catalog : [],
        theme: (s && s.theme) || 'dark',
        layout: (s && s.layout) || 'invowise',
        paperColor: (s && s.paperColor) || '#14171f',
        bilingualPrint: !!(s && s.bilingualPrint),
        numerals: (s && s.numerals) || 'western',
        showCredit: s && s.showCredit !== undefined ? !!s.showCredit : true,
        storageMode: mode
      }
    };
  }

  function fromSqlProfilePayload(p, currentSettings) {
    if (!p) return normSettings(currentSettings || {});
    if (p.business && typeof p.business === 'object' && !('business_name' in p)) {
      return normSettings(p);
    }
    const uiPref = (p.ui_preferences && typeof p.ui_preferences === 'object') ? p.ui_preferences : {};
    const bPref = uiPref.business || {};
    const curB = (currentSettings && currentSettings.business) || {};
    const sig = p.signature_storage_path || p.signature_url || (currentSettings && currentSettings.signature) || '';
    const logo = p.logo_storage_path || p.logo_url || curB.logo || '';
    const mergedDefaults = Object.assign({}, (currentSettings && currentSettings.defaults) || {}, uiPref.defaults || {}, (p.defaults && typeof p.defaults === 'object') ? p.defaults : {}, p.currency_code ? { currency: p.currency_code } : {});
    const mergedCatalog = Array.isArray(p.catalog) && p.catalog.length ? p.catalog : (Array.isArray(uiPref.catalog) ? uiPref.catalog : ((currentSettings && currentSettings.catalog) || []));
    return normSettings({
      storageMode: uiPref.storageMode || (currentSettings && currentSettings.storageMode) || 'cloud',
      business: {
        name: p.business_name !== undefined ? p.business_name : (curB.name || ''),
        email: p.business_email !== undefined ? p.business_email : (curB.email || ''),
        phone: p.business_phone !== undefined ? p.business_phone : (curB.phone || ''),
        address: p.business_address !== undefined ? p.business_address : (curB.address || ''),
        state: p.business_state !== undefined ? p.business_state : (bPref.state !== undefined ? bPref.state : (curB.state || '')),
        taxIdLabel: p.tax_id_label || bPref.taxIdLabel || curB.taxIdLabel || 'GSTIN',
        taxId: p.tax_id !== undefined ? p.tax_id : (curB.taxId || ''),
        taxRegime: p.tax_regime || bPref.taxRegime || curB.taxRegime || 'simple',
        upiId: p.upi_id !== undefined ? p.upi_id : (bPref.upiId !== undefined ? bPref.upiId : (curB.upiId || '')),
        paymentLink: p.payment_link !== undefined ? p.payment_link : (bPref.paymentLink !== undefined ? bPref.paymentLink : (curB.paymentLink || '')),
        zatcaEnabled: p.zatca_enabled !== undefined ? !!p.zatca_enabled : (bPref.zatcaEnabled !== undefined ? !!bPref.zatcaEnabled : !!curB.zatcaEnabled),
        emailWebhook: p.email_webhook !== undefined ? p.email_webhook : (bPref.emailWebhook !== undefined ? bPref.emailWebhook : (curB.emailWebhook || '')),
        geminiKey: curB.geminiKey || '',
        logo: logo,
        signature: sig
      },
      defaults: mergedDefaults,
      catalog: mergedCatalog,
      signature: sig,
      theme: uiPref.theme || (currentSettings && currentSettings.theme) || 'dark',
      layout: uiPref.layout || (currentSettings && currentSettings.layout) || 'invowise',
      paperColor: uiPref.paperColor || (currentSettings && currentSettings.paperColor) || '#14171f',
      bilingualPrint: uiPref.bilingualPrint !== undefined ? !!uiPref.bilingualPrint : !!(currentSettings && currentSettings.bilingualPrint),
      numerals: uiPref.numerals || (currentSettings && currentSettings.numerals) || 'western',
      showCredit: uiPref.showCredit !== undefined ? !!uiPref.showCredit : true
    });
  }

  function toSqlInvoicePayload(inv) {
    if (!inv || typeof inv !== 'object') return {};
    const n = normInvoice(inv);
    const sqlTaxMode = n.taxMode === 'inclusive' ? 'inclusive' : 'exclusive';
    const sqlDiscountType = (n.discountType === 'val' || n.discountType === 'fixed' || n.discountType === 'flat') ? 'fixed' : 'percent';
    const docTitle = n.title || n.type || 'invoice';
    const extra = Object.assign({}, n.extra || {}, {
      taxMode: n.taxMode,
      taxRegime: n.taxRegime || (n.supplierState ? 'gst_in' : 'simple'),
      discountType: n.discountType,
      discountValue: n.discountValue !== undefined ? n.discountValue : n.discount,
      shipping: n.shipping || '0',
      po: n.po || '',
      signature: n.signature || '',
      sample: !!n.sample,
      history: Array.isArray(n.history) ? n.history : [],
      upiId: n.upiId || '',
      paymentLink: n.paymentLink || ''
    });
    return {
      number: n.number || '',
      title: ['invoice', 'tax', 'quote', 'proforma', 'credit', 'receipt', 'voucher', 'po', 'statement', 'claim'].includes(docTitle) ? docTitle : 'invoice',
      status: ['draft', 'sent', 'paid', 'void'].includes(n.status) ? n.status : 'draft',
      currency: (n.currency || 'INR').slice(0, 3).toUpperCase(),
      lang: ['en', 'ar', 'ur', 'te'].includes(n.lang) ? n.lang : 'en',
      issue: n.issue && /^\d{4}-\d{2}-\d{2}$/.test(n.issue) ? n.issue : todayISO(),
      due: n.due && /^\d{4}-\d{2}-\d{2}$/.test(n.due) ? n.due : (n.issue && /^\d{4}-\d{2}-\d{2}$/.test(n.issue) ? n.issue : todayISO()),
      paidDate: n.paidDate || null,
      client: {
        name: (n.client && n.client.name) || '',
        email: (n.client && n.client.email) || '',
        phone: (n.client && n.client.phone) || '',
        address: (n.client && n.client.address) || '',
        state: (n.client && n.client.state) || '',
        taxId: (n.client && n.client.taxId) || ''
      },
      supplierState: n.supplierState || '',
      placeOfSupply: n.placeOfSupply || '',
      taxMode: sqlTaxMode,
      taxRegime: n.taxRegime || (n.supplierState ? 'gst_in' : 'simple'),
      taxRate: Number(n.taxRate) || 0,
      taxLabel: n.taxLabel || 'GST',
      discountType: sqlDiscountType,
      discount: Number(n.discount) || 0,
      roundingMode: n.roundingMode || 'none',
      items: Array.isArray(n.items) ? n.items : [],
      payments: Array.isArray(n.payments) ? n.payments : [],
      history: Array.isArray(n.history) ? n.history : [],
      recurring: n.recurring || { enabled: false, freq: 'monthly', nextDate: '' },
      extra: extra,
      notes: n.notes || '',
      payment: n.payment || '',
      upiId: n.upiId || '',
      paymentLink: n.paymentLink || '',
      showSignature: !!n.showSignature || !!n.signature,
      sample: !!n.sample,
      created: Number(n.created || Date.now()),
      updated: Number(n.updated || Date.now())
    };
  }

  function fromSqlInvoicePayload(raw) {
    if (!raw || typeof raw !== 'object') return normInvoice({});
    const extra = (raw.extra && typeof raw.extra === 'object') ? raw.extra : {};
    const hasNestedClient = raw.client && typeof raw.client === 'object';
    const mapped = Object.assign({}, extra, raw, {
      id: raw.id,
      title: raw.title || raw.type || extra.title || 'invoice',
      number: raw.number || '',
      status: raw.status || 'draft',
      issue: raw.issue || raw.issue_date || extra.issue || todayISO(),
      due: raw.due !== undefined ? raw.due : (raw.due_date !== undefined ? raw.due_date : (extra.due || '')),
      paidDate: raw.paidDate !== undefined ? raw.paidDate : (raw.paid_date !== undefined ? raw.paid_date : (extra.paidDate || '')),
      po: raw.po !== undefined ? raw.po : (extra.po || ''),
      currency: raw.currency || 'INR',
      client: hasNestedClient ? raw.client : {
        name: raw.client_name || '',
        email: raw.client_email || '',
        phone: raw.client_phone || '',
        address: raw.client_address || '',
        state: raw.client_state || '',
        taxId: raw.client_tax_id || ''
      },
      items: Array.isArray(raw.items) ? raw.items : [],
      payments: Array.isArray(raw.payments) ? raw.payments : [],
      discountType: extra.discountType || raw.discountType || (raw.discount_type === 'fixed' ? 'val' : (raw.discount_type === 'percent' ? 'pct' : 'pct')),
      discount: raw.discount !== undefined ? String(raw.discount) : (raw.discount_value !== undefined ? String(raw.discount_value) : (raw.discountValue !== undefined ? String(raw.discountValue) : '0')),
      discountValue: extra.discountValue !== undefined ? extra.discountValue : (raw.discountValue !== undefined ? raw.discountValue : (raw.discount_value !== undefined ? raw.discount_value : (raw.discount !== undefined ? String(raw.discount) : '0'))),
      taxMode: extra.taxMode || raw.taxMode || raw.tax_mode || 'exclusive',
      taxRegime: raw.taxRegime || raw.tax_regime || extra.taxRegime || 'simple',
      taxLabel: raw.taxLabel || raw.tax_label || 'GST',
      taxRate: raw.taxRate !== undefined ? String(raw.taxRate) : (raw.tax_rate !== undefined ? String(raw.tax_rate) : '18'),
      shipping: extra.shipping !== undefined ? String(extra.shipping) : (raw.shipping !== undefined ? String(raw.shipping) : '0'),
      notes: raw.notes !== undefined ? raw.notes : '',
      payment: raw.payment !== undefined ? raw.payment : (raw.payment_instructions !== undefined ? raw.payment_instructions : ''),
      signature: raw.signature !== undefined ? raw.signature : (extra.signature || ''),
      sample: extra.sample !== undefined ? !!extra.sample : (raw.is_sample !== undefined ? !!raw.is_sample : !!raw.sample),
      recurring: raw.recurring || extra.recurring || { enabled: false, freq: 'monthly', nextDate: '' },
      history: Array.isArray(extra.history) && extra.history.length ? extra.history : (Array.isArray(raw.history) ? raw.history : []),
      upiId: raw.upiId !== undefined ? raw.upiId : (raw.upi_id !== undefined ? raw.upi_id : (extra.upiId || '')),
      paymentLink: raw.paymentLink !== undefined ? raw.paymentLink : (raw.payment_link !== undefined ? raw.payment_link : (extra.paymentLink || '')),
      extra: extra,
      created: Number(raw.created || raw.created_at_ms || Date.now()),
      updated: Number(raw.updated || raw.updated_at_ms || Date.now())
    });
    const norm = normInvoice(mapped);
    norm._version = Number(raw.version || raw._version || 1);
    return norm;
  }

  const zfIdb = (function() {
    const DB_NAME = 'zestflow_cloud_v1';
    const DB_VERSION = 1;
    let dbInstance = null;
    const memoryStore = {
      sync_queue: new Map(),
      invoice_cache: new Map(),
      profile_cache: new Map(),
      conflict_vault: new Map(),
      sync_meta: new Map()
    };

    function isIdbAvailable() {
      return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
    }

    async function getDb() {
      if (!isIdbAvailable()) return null;
      if (dbInstance) return dbInstance;
      return new Promise((resolve) => {
        try {
          const req = window.indexedDB.open(DB_NAME, DB_VERSION);
          req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('sync_queue')) db.createObjectStore('sync_queue', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('invoice_cache')) db.createObjectStore('invoice_cache', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('profile_cache')) db.createObjectStore('profile_cache', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('conflict_vault')) db.createObjectStore('conflict_vault', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('sync_meta')) db.createObjectStore('sync_meta', { keyPath: 'key' });
          };
          req.onsuccess = (e) => {
            dbInstance = e.target.result;
            resolve(dbInstance);
          };
          req.onerror = () => resolve(null);
        } catch (e) {
          resolve(null);
        }
      });
    }

    return {
      async put(storeName, item) {
        if (!item || (!item.id && !item.key)) return false;
        const key = item.id || item.key;
        if (memoryStore[storeName]) memoryStore[storeName].set(key, item);
        const db = await getDb();
        if (!db) return true;
        return new Promise((resolve) => {
          try {
            const tx = db.transaction(storeName, 'readwrite');
            tx.objectStore(storeName).put(item);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
          } catch (e) {
            resolve(false);
          }
        });
      },
      async get(storeName, key) {
        const db = await getDb();
        if (!db) return (memoryStore[storeName] && memoryStore[storeName].get(key)) || null;
        return new Promise((resolve) => {
          try {
            const tx = db.transaction(storeName, 'readonly');
            const req = tx.objectStore(storeName).get(key);
            req.onsuccess = () => resolve(req.result || (memoryStore[storeName] && memoryStore[storeName].get(key)) || null);
            req.onerror = () => resolve((memoryStore[storeName] && memoryStore[storeName].get(key)) || null);
          } catch (e) {
            resolve((memoryStore[storeName] && memoryStore[storeName].get(key)) || null);
          }
        });
      },
      async delete(storeName, key) {
        if (memoryStore[storeName]) memoryStore[storeName].delete(key);
        const db = await getDb();
        if (!db) return true;
        return new Promise((resolve) => {
          try {
            const tx = db.transaction(storeName, 'readwrite');
            tx.objectStore(storeName).delete(key);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
          } catch (e) {
            resolve(false);
          }
        });
      },
      async getAll(storeName) {
        const db = await getDb();
        if (!db) return memoryStore[storeName] ? Array.from(memoryStore[storeName].values()) : [];
        return new Promise((resolve) => {
          try {
            const tx = db.transaction(storeName, 'readonly');
            const req = tx.objectStore(storeName).getAll();
            req.onsuccess = () => resolve(req.result || []);
            req.onerror = () => resolve(memoryStore[storeName] ? Array.from(memoryStore[storeName].values()) : []);
          } catch (e) {
            resolve(memoryStore[storeName] ? Array.from(memoryStore[storeName].values()) : []);
          }
        });
      },
      async clear(storeName) {
        if (memoryStore[storeName]) memoryStore[storeName].clear();
        const db = await getDb();
        if (!db) return true;
        return new Promise((resolve) => {
          try {
            const tx = db.transaction(storeName, 'readwrite');
            tx.objectStore(storeName).clear();
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
          } catch (e) {
            resolve(false);
          }
        });
      }
    };
  })();

  const syncEngine = {
    userId: null,
    token: null,
    status: 'synced',
    lastSeq: 0,
    queue: [],
    conflicts: [],
    invoiceVersions: {},
    profileVersion: 1,
    drainTimer: null,
    isDraining: false,

    async init(user, token) {
      if (!user || !user.id) return;
      this.userId = user.id;
      this.token = token || '';
      
      const meta = await zfIdb.get('sync_meta', 'sync_state_' + this.userId);
      if (meta && typeof meta.lastSeq === 'number') {
        this.lastSeq = meta.lastSeq;
      } else {
        this.lastSeq = 0;
      }

      const allQueue = await zfIdb.getAll('sync_queue');
      this.queue = allQueue.filter(entry => !entry.userId || entry.userId === this.userId);
      const allConflicts = await zfIdb.getAll('conflict_vault');
      this.conflicts = allConflicts.filter(entry => !entry.userId || entry.userId === this.userId);

      if (this.conflicts.length > 0) {
        this.status = 'conflict';
      } else if (this.queue.length > 0) {
        this.status = 'syncing';
        this.scheduleDrain();
      } else {
        this.status = 'synced';
      }

      const migKey = 'zf_migrated_' + this.userId;
      const alreadyMigrated = typeof localStorage !== 'undefined' && localStorage.getItem(migKey);
      if (!alreadyMigrated) {
        if (S && S.invoices && S.invoices.length > 0) {
          this.checkAndPromptMigration();
        } else {
          try { if (typeof localStorage !== 'undefined') localStorage.setItem(migKey, 'true'); } catch(e){}
          this.pullDeltas();
        }
      } else {
        this.pullDeltas();
      }
      this.updateUI();
    },

    clearUser() {
      this.userId = null;
      this.token = null;
      this.status = 'offline';
      this.queue = [];
      this.conflicts = [];
      this.updateUI();
    },

    checkAndPromptMigration() {
      const email = (verifiedAuthUser && verifiedAuthUser.email) || 'your account';
      const emailEl = $('#migrationUserEmail');
      if (emailEl) emailEl.textContent = email;
      const localCountEl = $('#localInvoiceCountLabel');
      if (localCountEl) localCountEl.textContent = S.invoices.length + ' Invoice' + (S.invoices.length === 1 ? '' : 's');
      
      const dlg = $('#cloudSyncMigrationDlg');
      openDialogSmooth(dlg);
    },

    async executeMigration(mode) {
      const migKey = 'zf_migrated_' + this.userId;
      saveSnapshot('pre_cloud_sync_migration_' + mode);

      if (mode === 'upload') {
        for (const inv of S.invoices) {
          await this.enqueueInvoiceMutation(inv.id, 'create', 0, inv);
        }
        await this.enqueueProfileMutation(0, S.settings);
        try { if (typeof localStorage !== 'undefined') localStorage.setItem(migKey, 'true'); } catch(e){}
        toast('Local workspace queued for cloud upload (' + S.invoices.length + ' invoices).', 'ok');
        this.scheduleDrain();
      } else if (mode === 'download') {
        try { if (typeof localStorage !== 'undefined') localStorage.setItem(migKey, 'true'); } catch(e){}
        await this.executeReconciliation();
        toast('Cloud workspace downloaded successfully.', 'ok');
      } else if (mode === 'merge') {
        try { if (typeof localStorage !== 'undefined') localStorage.setItem(migKey, 'true'); } catch(e){}
        await this.executeReconciliation();
        toast('Workspaces merged successfully.', 'ok');
      }
      const dlg = $('#cloudSyncMigrationDlg');
      closeDialogSmooth(dlg);
      this.updateUI();
      render();
    },

    async enqueueInvoiceMutation(id, action, baseVersion, payload) {
      const mutId = 'mut_' + uid() + '_' + Date.now();
      const idempotencyKey = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : ('idmp_' + uid() + '_' + Date.now());
      const cleanPayload = (payload && action !== 'delete') ? toSqlInvoicePayload(payload) : (payload ? clone(payload) : null);
      const entry = {
        id: mutId,
        userId: this.userId || (verifiedAuthUser && verifiedAuthUser.id) || 'local',
        idempotencyKey: idempotencyKey,
        entity: 'invoice',
        recordId: id,
        action: action,
        baseVersion: baseVersion || 0,
        payload: cleanPayload,
        status: 'queued',
        timestamp: Date.now()
      };
      this.queue.push(entry);
      this.status = 'syncing';
      await zfIdb.put('sync_queue', entry);
      this.updateUI();
      this.scheduleDrain();
      return entry;
    },

    async enqueueProfileMutation(baseVersion, payload) {
      const mutId = 'mut_' + uid() + '_' + Date.now();
      const idempotencyKey = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : ('idmp_' + uid() + '_' + Date.now());
      const clean = clone(payload || {});
      if (clean.business && clean.business.geminiKey) {
        delete clean.business.geminiKey;
      }
      const entry = {
        id: mutId,
        userId: this.userId || (verifiedAuthUser && verifiedAuthUser.id) || 'local',
        idempotencyKey: idempotencyKey,
        entity: 'profile',
        recordId: 'profile',
        action: 'upsert',
        baseVersion: baseVersion || 0,
        payload: toSqlProfilePayload(clean),
        status: 'queued',
        timestamp: Date.now()
      };
      this.queue.push(entry);
      this.status = 'syncing';
      await zfIdb.put('sync_queue', entry);
      this.updateUI();
      this.scheduleDrain();
      return entry;
    },

    scheduleDrain() {
      clearTimeout(this.drainTimer);
      this.drainTimer = setTimeout(() => this.drainQueue(), 250);
    },

    drainMutationQueue() {
      return this.drainQueue();
    },

    async drainQueue() {
      if (!this.userId || !this.token || this.isDraining) return;
      if (typeof navigator !== 'undefined' && navigator.locks && navigator.locks.request) {
        try {
          await navigator.locks.request('zf_sync_lock_' + this.userId, { ifAvailable: true }, async (lock) => {
            if (!lock) return;
            await this._processDrain();
          });
        } catch (e) {
          await this._processDrain();
        }
      } else {
        await this._processDrain();
      }
    },

    async _processDrain() {
      if (this.isDraining) return;
      this.isDraining = true;
      try {
        while (this.queue.length > 0) {
          const item = this.queue[0];
          let endpoint = '';
          let body = null;

          if (item.entity === 'invoice') {
            endpoint = '/rest/v1/rpc/sync_push_invoice_mutation';
            body = {
              p_id: item.recordId,
              p_expected_version: item.baseVersion,
              p_action: item.action,
              p_payload: item.payload,
              p_idempotency_key: item.idempotencyKey
            };
          } else if (item.entity === 'profile') {
            endpoint = '/rest/v1/rpc/sync_push_profile_mutation';
            body = {
              p_expected_version: item.baseVersion,
              p_payload: item.payload,
              p_idempotency_key: item.idempotencyKey
            };
          }

          let res = null;
          try {
            const fetchRes = await zfFetchWithTimeout(SUPABASE_PERSISTENCE_CONFIG.url + endpoint, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_PERSISTENCE_CONFIG.anonKey,
                'Authorization': 'Bearer ' + this.token,
                'Prefer': 'return=representation'
              },
              body: JSON.stringify(body)
            }, 12000);
            if (fetchRes.ok) {
              res = await fetchRes.json();
            } else if (fetchRes.status === 401) {
              const freshSession = (typeof coordinateTokenRefresh === 'function') ? await coordinateTokenRefresh() : null;
              if (freshSession && freshSession.access_token) {
                this.token = freshSession.access_token;
                const retryRes = await zfFetchWithTimeout(SUPABASE_PERSISTENCE_CONFIG.url + endpoint, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'apikey': SUPABASE_PERSISTENCE_CONFIG.anonKey,
                    'Authorization': 'Bearer ' + this.token,
                    'Prefer': 'return=representation'
                  },
                  body: JSON.stringify(body)
                }, 12000);
                if (retryRes.ok) {
                  res = await retryRes.json();
                } else {
                  throw new Error('HTTP ' + retryRes.status);
                }
              } else {
                throw new Error('HTTP 401 Unauthorized');
              }
            } else {
              throw new Error('HTTP ' + fetchRes.status);
            }
          } catch (netErr) {
            this.status = 'offline';
            this.updateUI();
            break;
          }

          if (res) {
            if (res.status === 'success') {
              if (item.entity === 'invoice') {
                this.invoiceVersions[item.recordId] = res.committed_version;
                const inv = S.invoices.find(x => x.id === item.recordId);
                if (inv) inv._version = res.committed_version;
              } else {
                this.profileVersion = res.committed_version;
              }
              this.lastSeq = Math.max(this.lastSeq, res.change_seq || 0);
              await zfIdb.put('sync_meta', { key: 'sync_state_' + this.userId, lastSeq: this.lastSeq });
              await zfIdb.delete('sync_queue', item.id);
              this.queue.shift();
            } else if (res.status === 'conflict') {
              const conflictEntry = {
                id: 'cnf_' + item.recordId + '_' + Date.now(),
                entity: item.entity,
                recordId: item.recordId,
                localDraft: item.payload,
                serverRecord: res.server_record,
                conflictedAt: Date.now()
              };
              this.conflicts.push(conflictEntry);
              await zfIdb.put('conflict_vault', conflictEntry);
              if (item.entity === 'invoice' && res.server_record) {
                const idx = S.invoices.findIndex(x => x.id === item.recordId);
                const srvInv = fromSqlInvoicePayload(res.server_record);
                if (idx >= 0) S.invoices[idx] = srvInv;
                else S.invoices.unshift(srvInv);
                persist();
              }
              this.status = 'conflict';
              await zfIdb.delete('sync_queue', item.id);
              this.queue.shift();
              toast('Sync conflict detected and archived safely. Review in Settings.', 'err');
            } else if (res.status === 'already_deleted' || res.status === 'not_found') {
              if (item.entity === 'invoice') {
                S.invoices = S.invoices.filter(x => x.id !== item.recordId);
                persist();
              }
              await zfIdb.delete('sync_queue', item.id);
              this.queue.shift();
            } else if (res.status === 'reconciliation_required') {
              await this.executeReconciliation();
              break;
            } else {
              item.retries = (item.retries || 0) + 1;
              if (item.retries >= 5) {
                const qEntry = {
                  id: 'quar_' + item.id,
                  userId: this.userId || 'local',
                  entity: item.entity,
                  recordId: item.recordId,
                  localDraft: item.payload,
                  reason: 'Unknown server response: ' + (res && res.status),
                  timestamp: Date.now()
                };
                await zfIdb.put('conflict_vault', qEntry);
                this.conflicts.push(qEntry);
                await zfIdb.delete('sync_queue', item.id);
                this.queue.shift();
              } else {
                await zfIdb.put('sync_queue', item);
                break;
              }
            }
          }
        }
      } finally {
        this.isDraining = false;
        if (this.conflicts.length > 0) this.status = 'conflict';
        else if (this.queue.length === 0) this.status = 'synced';
        this.updateUI();
      }
    },

    async pullDeltas() {
      if (!this.userId || !this.token) return;
      try {
        let pagesCount = 0;
        let hasChanges = false;
        while (pagesCount < 20) {
          pagesCount++;
          const fetchRes = await zfFetchWithTimeout(SUPABASE_PERSISTENCE_CONFIG.url + '/rest/v1/rpc/sync_pull_changes', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': SUPABASE_PERSISTENCE_CONFIG.anonKey,
              'Authorization': 'Bearer ' + this.token
            },
            body: JSON.stringify({ p_since_seq: this.lastSeq, p_limit: 100 })
          }, 12000);
          if (!fetchRes.ok) throw new Error('HTTP ' + fetchRes.status);
          const res = await fetchRes.json();
          if (res.status === 'reconciliation_required') {
            return await this.executeReconciliation();
          }
          if (res.status === 'success' && Array.isArray(res.changes)) {
            if (res.changes.length === 0) {
              if (typeof res.head_seq === 'number') {
                this.lastSeq = res.head_seq;
                await zfIdb.put('sync_meta', { key: 'sync_state_' + this.userId, lastSeq: this.lastSeq });
              }
              break;
            }
            for (const ch of res.changes) {
              if (ch.entity_type === 'invoice') {
                const pendingEdit = this.queue.some(q => q.recordId === ch.record_id);
                if (!pendingEdit) {
                  if (ch.operation === 'delete') {
                    S.invoices = S.invoices.filter(x => x.id !== ch.record_id);
                    hasChanges = true;
                  } else if (ch.payload) {
                    const inv = fromSqlInvoicePayload(ch.payload);
                    inv._version = ch.record_version;
                    const idx = S.invoices.findIndex(x => x.id === ch.record_id);
                    if (idx >= 0) S.invoices[idx] = inv;
                    else S.invoices.unshift(inv);
                    hasChanges = true;
                  }
                }
              } else if (ch.entity_type === 'user_profile' && ch.payload) {
                const pendingProfile = this.queue.some(q => q.entity === 'profile');
                if (!pendingProfile) {
                  S.settings = fromSqlProfilePayload(ch.payload, S.settings);
                  hasChanges = true;
                }
              }
              if (typeof ch.change_seq === 'number') {
                this.lastSeq = ch.change_seq;
              }
            }
            await zfIdb.put('sync_meta', { key: 'sync_state_' + this.userId, lastSeq: this.lastSeq });
            if (res.changes.length < 100 || this.lastSeq >= (res.head_seq || 0)) {
              break;
            }
          } else {
            break;
          }
        }
        if (hasChanges) {
          persist();
          render();
        }
      } catch (e) {
        this.status = 'offline';
        this.updateUI();
      }
    },

    async executeReconciliation() {
      if (!this.userId || !this.token) return;
      try {
        const fetchRes = await zfFetchWithTimeout(SUPABASE_PERSISTENCE_CONFIG.url + '/rest/v1/rpc/export_user_workspace', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': SUPABASE_PERSISTENCE_CONFIG.anonKey,
            'Authorization': 'Bearer ' + this.token
          },
          body: JSON.stringify({})
        }, 12000);
        if (!fetchRes.ok) throw new Error('HTTP ' + fetchRes.status);
        const data = await fetchRes.json();
        if (data) {
          saveSnapshot('pre_reconciliation');
          const serverMap = new Map((data.invoices || []).map(i => [i.id, i]));
          for (const localInv of S.invoices) {
            if (!serverMap.has(localInv.id)) {
              await this.enqueueInvoiceMutation(localInv.id, 'create', 0, localInv);
            }
          }
          for (const sInv of (data.invoices || [])) {
            const localIdx = S.invoices.findIndex(x => x.id === sInv.id);
            const normSInv = fromSqlInvoicePayload(sInv);
            if (localIdx >= 0) {
              S.invoices[localIdx] = normSInv;
            } else {
              S.invoices.push(normSInv);
            }
          }
          if (data.profile) {
            S.settings = fromSqlProfilePayload(data.profile, S.settings);
          }
          this.lastSeq = data.head_seq || 0;
          await zfIdb.put('sync_meta', { key: 'sync_state_' + this.userId, lastSeq: this.lastSeq });
          persist();
          render();
        }
      } catch (e) {
        console.warn('[ZestFlow Sync] Full reconciliation failed:', e.message);
      }
    },

    async resolveConflict(conflictId, choice) {
      const idx = this.conflicts.findIndex(c => c.id === conflictId);
      if (idx < 0) return;
      const c = this.conflicts[idx];

      if (choice === 'keep_local') {
        const serverVer = (c.serverRecord && c.serverRecord.version) || 1;
        if (c.entity === 'profile') {
          await this.enqueueProfileMutation(serverVer, c.localDraft);
          S.settings = normSettings(c.localDraft);
          persist();
        } else {
          await this.enqueueInvoiceMutation(c.recordId, 'update', serverVer, c.localDraft);
          const localIdx = S.invoices.findIndex(x => x.id === c.recordId);
          if (localIdx >= 0) S.invoices[localIdx] = normInvoice(c.localDraft);
          persist();
        }
      } else if (choice === 'keep_both') {
        if (c.entity === 'profile') {
          const serverVer = (c.serverRecord && c.serverRecord.version) || 1;
          await this.enqueueProfileMutation(serverVer, c.localDraft);
          S.settings = normSettings(c.localDraft);
          persist();
        } else {
          const copy = clone(c.localDraft);
          copy.id = uid();
          copy.number = makeNumber();
          S.invoices.unshift(normInvoice(copy));
          await this.enqueueInvoiceMutation(copy.id, 'create', 0, copy);
          persist();
        }
      }
      await zfIdb.delete('conflict_vault', conflictId);
      this.conflicts.splice(idx, 1);
      if (this.conflicts.length === 0) {
        this.status = this.queue.length > 0 ? 'syncing' : 'synced';
      }
      this.updateUI();
      render();
    },

    async syncNow() {
      if (authState !== AUTH_STATES.AUTHENTICATED) {
        return { message: 'Signed in as guest. Cloud sync requires Supabase account sign-in.' };
      }
      this.status = 'syncing';
      this.updateUI();
      await this.pullDeltas();
      await this.drainQueue();
      return { message: this.status === 'offline' ? 'Server paused/offline; queued locally.' : 'Sync completed successfully.', status: this.status, queued: this.queue.length };
    },

    updateUI() {
      if (typeof document === 'undefined') return;
      const badges = document.querySelectorAll('.sync-badge-host');
      badges.forEach(b => {
        b.innerHTML = renderSyncStatusBadge();
      });
      const card = document.getElementById('sideSyncCard');
      if (card) {
        const curMode = getActiveStorageMode();
        if (curMode === 'session') {
          card.innerHTML = '<b>Temporary Browser Session</b><p>Data stays in this tab\'s memory and wipes automatically on logout or close.</p>';
        } else if (curMode === 'offline') {
          card.innerHTML = '<b>Full Offline Device Vault</b><p>Stored permanently on this device with zero cloud transmissions.</p>';
        } else if (authState === AUTH_STATES.AUTHENTICATED) {
          card.innerHTML = '<b>Cloud Persistence Active</b><p>Invoices and settings synchronize securely across your devices with offline backup.</p>';
        } else {
          card.innerHTML = '<b>Browser-only storage</b><p>Invoices stay on this device. Sign in to sync across devices automatically.</p>';
        }
      }
    }
  };

  function renderSyncStatusBadge() {
    const curMode = getActiveStorageMode();
    if (curMode === 'session') {
      return '<span class="sync-badge" style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:99px;background:rgba(100,116,139,0.12);border:1px solid rgba(100,116,139,0.3);color:#64748b;font-size:11px;font-weight:700;cursor:pointer" data-act="open-workspace-setup" title="Temporary Browser Session (Memory Only)"><svg class="i" style="width:11px;height:11px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> <span>Session Only</span></span>';
    }
    if (curMode === 'offline') {
      return '<span class="sync-badge" style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:99px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.3);color:#d97706;font-size:11px;font-weight:700;cursor:pointer" data-act="open-workspace-setup" title="Full Offline Device Vault (Local Only)"><svg class="i" style="width:11px;height:11px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> <span>Offline Vault</span></span>';
    }
    if (authState !== AUTH_STATES.AUTHENTICATED) {
      return '<span class="sync-badge" style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:99px;background:rgba(2,132,199,0.08);border:1px solid rgba(2,132,199,0.2);color:#0284c7;font-size:11px;font-weight:600;cursor:pointer" data-act="open-sync-status" title="Local Storage Mode"><svg class="i" style="width:11px;height:11px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> <span>Offline Local</span></span>';
    }
    if (syncEngine.status === 'conflict') {
      const cCount = (syncEngine.conflicts && syncEngine.conflicts.length) || 1;
      return '<span class="sync-badge" style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:99px;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);color:#ef4444;font-size:11px;font-weight:700;cursor:pointer" data-act="open-conflict-dlg" title="' + cCount + ' Unresolved Conflict(s)"><svg class="i" style="width:11px;height:11px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> <span>Conflict (' + cCount + ')</span></span>';
    }
    if (syncEngine.status === 'syncing') {
      return '<span class="sync-badge" style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:99px;background:rgba(2,132,199,0.1);border:1px solid rgba(2,132,199,0.3);color:#0284c7;font-size:11px;font-weight:600;cursor:pointer" data-act="open-sync-status" title="Syncing with Cloud..."><span style="font-size:10px">◌</span> <span>Syncing...</span></span>';
    }
    if (syncEngine.status === 'offline') {
      const qCount = (syncEngine.queue && syncEngine.queue.length) || 0;
      return '<span class="sync-badge" style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:99px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.3);color:#d97706;font-size:11px;font-weight:600;cursor:pointer" data-act="open-sync-status" title="Offline Mode: ' + qCount + ' changes queued"><svg class="i" style="width:11px;height:11px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> <span>Offline' + (qCount ? ' (' + qCount + ')' : '') + '</span></span>';
    }
    return '<span class="sync-badge" style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:99px;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);color:#10b981;font-size:11px;font-weight:600;cursor:pointer" data-act="open-sync-status" title="Multi-device Cloud Synced"><span style="font-size:8px">●</span> <span>Synced</span></span>';
  }

  function openConflictDialog() {
    const dlg = $('#syncConflictDlg');
    const container = $('#conflictComparisonContainer');
    if (!dlg || !container) return;
    if (!syncEngine.conflicts || syncEngine.conflicts.length === 0) {
      toast('No active conflicts to resolve.', 'info');
      return;
    }
    const c = syncEngine.conflicts[0];
    const loc = c.localDraft || {};
    const srv = c.entity === 'invoice' ? fromSqlInvoicePayload(c.serverRecord || {}) : (c.serverRecord || {});
    container.innerHTML = '<div style="background:var(--surface-2);padding:14px;border-radius:12px;border:1px solid var(--line)">' +
      '<span style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;display:block;margin-bottom:8px">Your Local Draft</span>' +
      '<div style="font-size:12px;line-height:1.6">' +
        '<strong>Number:</strong> ' + esc(loc.number || '—') + '<br>' +
        '<strong>Client:</strong> ' + esc((loc.client && loc.client.name) || '—') + '<br>' +
        '<strong>Status:</strong> ' + esc(loc.status || '—') + '<br>' +
        '<strong>Items:</strong> ' + ((loc.items && loc.items.length) || 0) + ' item(s)<br>' +
        '<strong>Updated:</strong> ' + (loc.updated ? new Date(loc.updated).toLocaleTimeString() : '—') +
      '</div>' +
    '</div>' +
    '<div style="background:var(--surface-2);padding:14px;border-radius:12px;border:1px solid #0284c7">' +
      '<span style="font-size:11px;font-weight:700;color:#0284c7;text-transform:uppercase;display:block;margin-bottom:8px">Cloud Authoritative Version</span>' +
      '<div style="font-size:12px;line-height:1.6">' +
        '<strong>Number:</strong> ' + esc(srv.number || '—') + '<br>' +
        '<strong>Client:</strong> ' + esc((srv.client && srv.client.name) || '—') + '<br>' +
        '<strong>Status:</strong> ' + esc(srv.status || '—') + '<br>' +
        '<strong>Items:</strong> ' + ((srv.items && srv.items.length) || 0) + ' item(s)<br>' +
        '<strong>Version:</strong> v' + (srv.version || 1) +
      '</div>' +
    '</div>';
    openDialogSmooth(dlg);
  }


  try{localStorage.setItem('__zf','1');localStorage.removeItem('__zf')}catch(e){storageOK=false}

  const img=v=>(typeof v==='string'&&v.length<700000&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v))?v:'';
  function normSettings(s){
    s=s||{};const b=s.business||{},d=s.defaults||{};
    const defaultPay = 'Bank: HDFC Bank · A/C: 123456789000 · IFSC: HDFC0001234\nUPI ID: business@upi\nInstant settlement supported via GPay, PhonePe & BHIM UPI.';
    let cleanPay = str(d.payment != null ? d.payment : defaultPay, 1200);
    if (cleanPay.includes('fcalipc786-1@okicici')) {
      cleanPay = defaultPay;
    }
    let cleanUpi = str(b.upiId, 100);
    if (cleanUpi === 'fcalipc786-1@okicici') {
      cleanUpi = '';
    }
    return {
      business:{
        name:str(b.name,200),
        address:str(b.address,600),
        state:str(b.state||'Telangana',80),
        email:str(b.email,200),
        phone:str(b.phone,60),
        taxIdLabel:str(b.taxIdLabel||'GSTIN',40),
        taxId:str(b.taxId,60),
        taxRegime:['simple','gst_in'].includes(b.taxRegime)?b.taxRegime:'simple',
        upiId:cleanUpi,
        paymentLink:str(b.paymentLink,500),
        geminiKey:str(b.geminiKey||GEMINI_CONFIG.key,200),
        zatcaEnabled:Boolean(b.zatcaEnabled),
        emailWebhook:str(b.emailWebhook,500),
        logo:img(b.logo),
        upiQrImage:img(b.upiQrImage)
      },
      defaults:{
        currency:CURRENCIES.includes(d.currency)?d.currency:'INR',
        lang:T[d.lang]?d.lang:'en',
        taxRate:clamp(num(d.taxRate),0,100),
        taxLabel:str(d.taxLabel||'Tax',40),
        taxMode:d.taxMode==='inclusive'?'inclusive':'exclusive',
        roundingMode:d.roundingMode==='nearest_unit'?'nearest_unit':'none',
        dueDays:clamp(Math.round(num(d.dueDays==null?14:d.dueDays)),0,365),
        prefix:str(d.prefix==null?'INV-':d.prefix,12),
        next:Math.max(1,Math.round(num(d.next||1))),
        payment:cleanPay,notes:str(d.notes != null ? d.notes : 'Thank you for your business.',1200)
      },
      rbac: {
        activeTier: [1, 2, 3].includes(s.rbac && s.rbac.activeTier) ? s.rbac.activeTier : 1,
        activeBranchId: str((s.rbac && s.rbac.activeBranchId) || 'all', 40),
        assignedBranchId: str((s.rbac && s.rbac.assignedBranchId) || 'HO-HYD', 40)
      },
      branches: Array.isArray(s.branches) && s.branches.length ? s.branches : [
        { id: 'HO-HYD', code: 'HO', name: 'Head Office (Hyderabad)', state: 'Telangana', gstin: '36AAAAZ0000A1Z5', currency: 'INR' },
        { id: 'BR-BLR', code: 'BLR', name: 'Southern Tech Hub (Bangalore)', state: 'Karnataka', gstin: '29AAAAZ0000A1Z5', currency: 'INR' },
        { id: 'BR-DXB', code: 'DXB', name: 'Cross-Border Hub (Dubai)', state: 'Dubai', gstin: '', currency: 'AED' }
      ],
      theme:s.theme==='light'?'light':'dark',layout:['invowise','cashfund'].includes(s.layout)?s.layout:'invowise',
      defaultTemplate:['modern','minimal','corporate','creative','claim','compact','classic'].includes(s.defaultTemplate)?s.defaultTemplate:'classic',
      paperColor:['#14171f','#b88628','#0284c7','#047857','#ea580c'].includes(s.paperColor)?s.paperColor:(str(s.paperColor,20)||'#14171f'),
      bilingualPrint:Boolean(s.bilingualPrint),
      numerals:s.numerals==='arabic_indic'?'arabic_indic':'western',
      catalog:(Array.isArray(s.catalog)?s.catalog:[]).slice(0,200).map(c=>({
        id:str(c&&c.id||uid(),40),
        desc:str(c&&c.desc,300),
        hsn:str(c&&c.hsn,30),
        rate:str(c&&c.rate!=null?c.rate:0,20),
        taxRate:c&&c.taxRate!==undefined&&String(c.taxRate).trim()!==''?str(c.taxRate,10):''
      })).filter(c=>c.desc.trim()),
      signature:img(s.signature),
      showCredit:s.showCredit!==false,
      storageMode: ['session', 'cloud', 'offline'].includes(s && s.storageMode) ? s.storageMode : 'cloud',
  sync:{
        enabled:Boolean(s.sync&&s.sync.enabled),
        endpoint:str(s.sync&&s.sync.endpoint,500),
        apiKey:str(s.sync&&s.sync.apiKey,300),
        lastSync:num(s.sync&&s.sync.lastSync)||0,
        autoSync:Boolean(s.sync&&s.sync.autoSync)
      },
    };
  }
  function normPayment(p){
    p=p||{};
    return {
      id:str(p.id||uid(),40),
      date:parseISO(p.date)?p.date:todayISO(),
      amountMinor:Math.max(0,Math.round(Number(p.amountMinor)||0)),
      method:str(p.method||'Bank Transfer',60),
      note:str(p.note,200),
      type:p.type==='refund'?'refund':'payment'
    };
  }
  function normInvoice(x){
    x=x||{};const c=x.client||{};
    const items=(Array.isArray(x.items)?x.items:[]).slice(0,200).map(it=>({
      desc:str(it&&it.desc,500),
      hsn:str(it&&it.hsn,30),
      qty:str(it&&it.qty!=null?it.qty:1,20),
      rate:str(it&&it.rate!=null?it.rate:0,20),
      taxRate:it&&it.taxRate!==undefined&&String(it.taxRate).trim()!==''?str(it.taxRate,10):'',
      taxExempt:Boolean(it&&it.taxExempt)
    }));
    const hasExplicitIssue = Boolean(x.issue && parseISO(x.issue));
    const hasExplicitDue = Boolean(x.due && parseISO(x.due));
    let issueValid = hasExplicitIssue ? x.issue : todayISO();
    let dueValid = hasExplicitDue ? x.due : issueValid;
    if (hasExplicitIssue && hasExplicitDue) {
      if (dueValid < issueValid) dueValid = issueValid;
    } else if (hasExplicitDue && !hasExplicitIssue) {
      if (issueValid > dueValid) issueValid = dueValid;
    }
    const rawHist = (Array.isArray(x.history) && x.history.length > 0) ? x.history : [
      { ts: Number(x.created) || Date.now(), at: Number(x.created) || Date.now(), action: 'created', note: 'Document created' }
    ];
    const hist = rawHist.slice(0, 150).map(h => ({
      ts: num(h && (h.ts || h.at)) || Date.now(),
      at: num(h && (h.at || h.ts)) || Date.now(),
      action: str(h && h.action, 200),
      note: str(h && (h.note || h.action), 300)
    }));
    const out={
      id:str(x.id||uid(),40),
      number:str(x.number,40),
      status:['draft','sent','paid','void'].includes(x.status)?x.status:'draft',
      client:{name:str(c.name,200),email:str(c.email,200),phone:str(c.phone,60),address:str(c.address,600),state:str(c.state,80),taxId:str(c.taxId,60)},
      issue:issueValid,
      due:dueValid,
      paidDate:parseISO(x.paidDate)?x.paidDate:'',
      currency:CURRENCIES.includes(x.currency)?x.currency:((S && S.settings && S.settings.defaults && S.settings.defaults.currency) || 'INR'),
      lang:T[x.lang]?x.lang:'en',
      title:['invoice','tax','quote','proforma','credit','debit','receipt','voucher','po','bill','challan','statement','claim'].includes(x.title)?x.title:'invoice',
      template:['modern','minimal','corporate','creative','claim','compact','classic'].includes(x.template)?x.template:'classic',
      watermark:str(x.watermark||'',40),
      history:hist,
      branchId:str(x.branchId||'HO-HYD',40),
      showSeal:Boolean(x.showSeal),
      rcm:Boolean(x.rcm),
      design:(typeof x.design==='object'&&x.design!==null)?{
        accentColor:str(x.design.accentColor||'',20),
        fontFamily:str(x.design.fontFamily||'',60),
        headerStyle:str(x.design.headerStyle||'',20),
        tableDensity:str(x.design.tableDensity||'',20),
        signatureStyle:str(x.design.signatureStyle||'',20)
      }:{
        accentColor:str(x.accentColor||'',20),
        fontFamily:str(x.fontFamily||'',60),
        headerStyle:str(x.headerStyle||'',20),
        tableDensity:str(x.tableDensity||'',20),
        signatureStyle:str(x.signatureStyle||'',20)
      },
      taxMode:x.taxMode==='inclusive'?'inclusive':'exclusive',
      taxRegime:['simple','gst_in'].includes(x.taxRegime)?x.taxRegime:'',
      supplierState:str(x.supplierState,80),
      placeOfSupply:str(x.placeOfSupply||c.state,80),
      taxRate:str(x.taxRate==null?0:x.taxRate,10),
      taxLabel:str(x.taxLabel||'Tax',40),
      discountType:x.discountType==='fixed'?'fixed':'percent',
      discount:str(x.discount==null?0:x.discount,20),
      roundingMode:x.roundingMode==='nearest_unit'?'nearest_unit':'none',
      shipping:str(x.shipping==null?0:x.shipping,20),
      secondaryCurrency:str(x.secondaryCurrency||'',10),
      exchangeRate:str(x.exchangeRate||'',20),
      items:items.length?items:[{desc:'',hsn:'',qty:'1',rate:'0',taxRate:'',taxExempt:false}],
      payments:Array.isArray(x.payments)?x.payments.slice(0,200).map(normPayment):[],
      payment:(function(p){
        let val=str(p,1200);
        if(val.includes('fcalipc786-1@okicici')){
          val=val.replace(/fcalipc786-1@okicici(\s*\([^)]*\))?/g,'business@upi')
                 .replace(/ICICI Bank · A\/C: 000000000000 · IFSC: ICIC0000000/g,'HDFC Bank · A/C: 123456789000 · IFSC: HDFC0001234');
        }
        return val;
      })(x.payment),
      upiId:(function(u){
        let val=str(u,100);
        return val==='fcalipc786-1@okicici'?'':val;
      })(x.upiId),
      paymentLink:str(x.paymentLink,500),
      recurring: (function(r, issueDate) {
        r = r || {};
        const enabled = Boolean(r.enabled);
        const frequency = ['weekly','monthly','quarterly','yearly'].includes(r.frequency) ? r.frequency : 'monthly';
        const nextIssue = parseISO(r.nextIssue) ? r.nextIssue : (enabled ? addRecurringDate(issueDate, frequency) : '');
        const status = ['active','paused'].includes(r.status) ? r.status : 'active';
        return { enabled, frequency, nextIssue, status, autoSend: Boolean(r.autoSend) };
      })(x.recurring, issueValid),
      notes:str(x.notes,1200),
      po:str(x.po||(x.extra&&x.extra.po)||'',60),
      signature:str(x.signature||(x.extra&&x.extra.signature)||'',500000),
      showSignature:!!x.showSignature,
      sample:!!x.sample,
      extra:(typeof x.extra==='object'&&x.extra!==null)?Object.assign({},x.extra):{},
      created:num(x.created)||Date.now(),
      updated:num(x.updated)||Date.now(),
      _version: Number(x._version) || 1
    };
    /* Migrate v2 paid invoice without payments[] ledger into a synthesized settlement entry */
    if(out.status==='paid'&&out.payments.length===0){
      const tot=calc(Object.assign({},out,{status:'sent',payments:[]})).total;
      if(tot>0){
        out.payments=[normPayment({id:'mig_'+out.id,date:out.paidDate||out.issue,amountMinor:tot,method:'Settled',note:'Migrated from v2 paid status',type:'payment'})];
      }
    }
    return out;
  }
  function migratePayload(d){
    d=d||{};
    const mode = ['session', 'cloud', 'offline'].includes(d.storageMode || (d.settings && d.settings.storageMode)) ? (d.storageMode || d.settings.storageMode) : 'cloud';
    const settings = normSettings(d.settings);
    settings.storageMode = mode;
    return {
      schemaVersion:SCHEMA_VERSION,
      storageMode: mode,
      settings: settings,
      auditLogs: Array.isArray(d.auditLogs) ? d.auditLogs : [],
      invoices:(Array.isArray(d.invoices)?d.invoices:[]).map(normInvoice)
    };
  }
  function loadState(targetUserId){
    let raw = null;
    try {
      if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('zf_storage_mode') === 'session') {
        raw = sessionStorage.getItem('zf_session_vault');
        if (raw) {
          const state = migratePayload(JSON.parse(raw));
          state.storageMode = 'session';
          if (!state.settings) state.settings = {};
          state.settings.storageMode = 'session';
          return state;
        }
      }
      const pref = (typeof localStorage !== 'undefined' && localStorage.getItem('zf_storage_mode_pref')) || 'cloud';
      const key = getVaultStorageKey(targetUserId);
      raw = localStorage.getItem(key);
      if (!raw && key === 'zf_vault_guest') {
        raw = localStorage.getItem(KEY);
      }
      if (raw) {
        const state = migratePayload(JSON.parse(raw));
        state.storageMode = pref;
        if (!state.settings) state.settings = {};
        state.settings.storageMode = pref;
        return state;
      }
    } catch(e) {
      if (raw !== null && typeof raw === 'string') {
        recoveryPending = true;
        rawCorruptedString = raw;
        if (typeof window !== 'undefined') window.__zf_corrupted_raw = raw;
        try { localStorage.setItem(RECOVERY_KEY, raw); } catch(storageErr) { console.warn('[ZestFlow Recovery] Emergency quarantine write failed:', storageErr.message); }
        console.error('[ZestFlow Recovery Lock] Corrupted data detected in localStorage. Automatic saving locked.');
      }
    }
    const defaultState = migratePayload({});
    const pref = (typeof localStorage !== 'undefined' && localStorage.getItem('zf_storage_mode_pref')) || 'cloud';
    defaultState.storageMode = pref;
    if (!defaultState.settings) defaultState.settings = {};
    defaultState.settings.storageMode = pref;
    return defaultState;
  }
  if (typeof window !== 'undefined') window.loadState = loadState;
  let S={schemaVersion:SCHEMA_VERSION,settings:normSettings({}),invoices:[]};
  S=loadState();
  const recCount = recoveryPending ? 0 : processRecurringInvoices();if(recCount>0)toast(recCount+" recurring invoice(s) generated!","info");
  initAuthState();
  let saveTimer=null;
  function saveSnapshot(reason){
    if(!storageOK)return false;
    try{
      const snap={reason:str(reason||'manual',80),timestamp:Date.now(),state:clone(S)};
      const snapKey = (typeof getVaultStorageKey === 'function' ? getVaultStorageKey() : KEY) + '.backupSnapshot';
      localStorage.setItem(snapKey,JSON.stringify(snap));
      localStorage.setItem(SNAP_KEY,JSON.stringify(snap));
      return true;
    }catch(e){return false}
  }
  function getSnapshot(){
    try{
      const snapKey = (typeof getVaultStorageKey === 'function' ? getVaultStorageKey() : KEY) + '.backupSnapshot';
      let raw = localStorage.getItem(snapKey);
      if(!raw) raw = localStorage.getItem(SNAP_KEY);
      if(!raw)return null;
      const d=JSON.parse(raw);
      return d&&d.state?d:null;
    }catch(e){return null}
  }
  function restoreSnapshot(){
    const snap=getSnapshot();
    if(!snap||!snap.state)return false;
    const m=migratePayload(snap.state);
    S.schemaVersion=SCHEMA_VERSION;
    S.settings=m.settings;
    S.invoices=m.invoices;
    persist();
    return true;
  }
  function restoreRecoverySnapshot(){
    const snap=getSnapshot();
    if(!snap||!snap.state){toast('No emergency backup snapshot available.','err');return false;}
    try{
      const m=migratePayload(snap.state);
      if(!m||!Array.isArray(m.invoices)){toast('Invalid snapshot data.','err');return false;}
      S.schemaVersion=SCHEMA_VERSION;
      S.settings=m.settings;
      S.invoices=m.invoices;
      recoveryPending=false;
      rawCorruptedString=null;
      persist();
      showBanner();
      toast('Restored database from last known good snapshot.','ok');
      return true;
    }catch(err){toast('Restore failed: '+err.message,'err');return false;}
  }
  function downloadCorruptedBackup(){
    const raw = rawCorruptedString || (typeof window!=='undefined'&&window.__zf_corrupted_raw) || localStorage.getItem(RECOVERY_KEY);
    if(!raw){toast('No corrupted raw data found in memory.','err');return;}
    try{
      const blob=new Blob([raw],{type:'application/json;charset=utf-8'});
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url;
      a.download='zestflow-corrupted-database-'+todayISO()+'.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      toast('Corrupted database downloaded. Keep this file safe.','ok');
    }catch(err){toast('Download failed: '+err.message,'err');}
  }
  
