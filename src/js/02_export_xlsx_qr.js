  // =========================================================================
  // 👑 PURE JAVASCRIPT NATIVE BINARY OPENXML (.XLSX) & MULTI-FORMAT EXPORT ENGINE
  // =========================================================================
  const CRC_TABLE = (function() {
    let c;
    const table = [];
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[n] = c >>> 0;
    }
    return table;
  })();

  function crc32(buf) {
    let crc = 0 ^ (-1);
    for (let i = 0; i < buf.length; i++) {
      crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ buf[i]) & 0xFF];
    }
    return (crc ^ (-1)) >>> 0;
  }

  function strToUtf8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    const utf8 = [];
    for (let i = 0; i < str.length; i++) {
      let charcode = str.charCodeAt(i);
      if (charcode < 0x80) utf8.push(charcode);
      else if (charcode < 0x800) {
        utf8.push(0xc0 | (charcode >> 6), 0x80 | (charcode & 0x3f));
      } else if (charcode < 0xd800 || charcode >= 0xe000) {
        utf8.push(0xe0 | (charcode >> 12), 0x80 | ((charcode >> 6) & 0x3f), 0x80 | (charcode & 0x3f));
      } else {
        i++;
        charcode = 0x10000 + (((charcode & 0x3ff) << 10) | (str.charCodeAt(i) & 0x3ff));
        utf8.push(0xf0 | (charcode >> 18), 0x80 | ((charcode >> 12) & 0x3f), 0x80 | ((charcode >> 6) & 0x3f), 0x80 | (charcode & 0x3f));
      }
    }
    return new Uint8Array(utf8);
  }

  function createZip(files) {
    let totalLocalSize = 0;
    let totalCentralSize = 0;
    const fileEntries = [];

    for (const f of files) {
      const data = typeof f.data === 'string' ? strToUtf8(f.data) : f.data;
      const nameBytes = strToUtf8(f.name);
      const crc = crc32(data);
      const entry = {
        name: f.name,
        nameBytes: nameBytes,
        data: data,
        crc: crc,
        size: data.length,
        offset: totalLocalSize
      };
      fileEntries.push(entry);
      totalLocalSize += 30 + nameBytes.length + data.length;
      totalCentralSize += 46 + nameBytes.length;
    }

    const endRecordSize = 22;
    const totalZipSize = totalLocalSize + totalCentralSize + endRecordSize;
    const out = new Uint8Array(totalZipSize);
    const view = new DataView(out.buffer);

    let p = 0;
    for (const f of fileEntries) {
      f.offset = p;
      view.setUint32(p, 0x04034b50, true); p += 4;
      view.setUint16(p, 20, true); p += 2;
      view.setUint16(p, 0, true); p += 2;
      view.setUint16(p, 0, true); p += 2;
      view.setUint16(p, 0x5465, true); p += 2;
      view.setUint16(p, 0x5cd0, true); p += 2;
      view.setUint32(p, f.crc, true); p += 4;
      view.setUint32(p, f.size, true); p += 4;
      view.setUint32(p, f.size, true); p += 4;
      view.setUint16(p, f.nameBytes.length, true); p += 2;
      view.setUint16(p, 0, true); p += 2;
      out.set(f.nameBytes, p); p += f.nameBytes.length;
      out.set(f.data, p); p += f.size;
    }

    const centralDirStart = p;
    for (const f of fileEntries) {
      view.setUint32(p, 0x02014b50, true); p += 4;
      view.setUint16(p, 20, true); p += 2;
      view.setUint16(p, 20, true); p += 2;
      view.setUint16(p, 0, true); p += 2;
      view.setUint16(p, 0, true); p += 2;
      view.setUint16(p, 0x5465, true); p += 2;
      view.setUint16(p, 0x5cd0, true); p += 2;
      view.setUint32(p, f.crc, true); p += 4;
      view.setUint32(p, f.size, true); p += 4;
      view.setUint32(p, f.size, true); p += 4;
      view.setUint16(p, f.nameBytes.length, true); p += 2;
      view.setUint16(p, 0, true); p += 2;
      view.setUint16(p, 0, true); p += 2;
      view.setUint16(p, 0, true); p += 2;
      view.setUint16(p, 0, true); p += 2;
      view.setUint32(p, 0, true); p += 4;
      view.setUint32(p, f.offset, true); p += 4;
      out.set(f.nameBytes, p); p += f.nameBytes.length;
    }
    const centralDirEnd = p;

    view.setUint32(p, 0x06054b50, true); p += 4;
    view.setUint16(p, 0, true); p += 2;
    view.setUint16(p, 0, true); p += 2;
    view.setUint16(p, fileEntries.length, true); p += 2;
    view.setUint16(p, fileEntries.length, true); p += 2;
    view.setUint32(p, centralDirEnd - centralDirStart, true); p += 4;
    view.setUint32(p, centralDirStart, true); p += 4;
    view.setUint16(p, 0, true); p += 2;

    return out;
  }

  function toColName(colIdx) {
    let s = '';
    while (colIdx >= 0) {
      s = String.fromCharCode((colIdx % 26) + 65) + s;
      colIdx = Math.floor(colIdx / 26) - 1;
    }
    return s;
  }

  function escapeXmlForSpreadsheet(s) {
    return String(s != null ? s : '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function buildNativeXlsx(sheetName, headers, rows) {
    const safeSheet = (sheetName || 'Sheet1').replace(/[^a-zA-Z0-9_\- ]/g, '_').substring(0, 31) || 'Sheet1';

    let sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">\r\n' +
      '  <sheetData>\r\n';

    sheetXml += '    <row r="1">\r\n';
    headers.forEach((h, colIdx) => {
      const cellRef = toColName(colIdx) + '1';
      sheetXml += '      <c r="' + cellRef + '" t="inlineStr"><is><t>' + escapeXmlForSpreadsheet(h) + '</t></is></c>\r\n';
    });
    sheetXml += '    </row>\r\n';

    rows.forEach((row, rowIdx) => {
      const rNum = rowIdx + 2;
      sheetXml += '    <row r="' + rNum + '">\r\n';
      row.forEach((cell, colIdx) => {
        const cellRef = toColName(colIdx) + rNum;
        if (typeof cell === 'number' && !isNaN(cell)) {
          sheetXml += '      <c r="' + cellRef + '"><v>' + cell + '</v></c>\r\n';
        } else {
          let strVal = String(cell != null ? cell : '');
          if (/^\s*[=+\-@\t\r]/.test(strVal)) strVal = "'" + strVal;
          sheetXml += '      <c r="' + cellRef + '" t="inlineStr"><is><t>' + escapeXmlForSpreadsheet(strVal) + '</t></is></c>\r\n';
        }
      });
      sheetXml += '    </row>\r\n';
    });

    sheetXml += '  </sheetData>\r\n</worksheet>';

    const contentTypesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\r\n' +
      '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\r\n' +
      '  <Default Extension="xml" ContentType="application/xml"/>\r\n' +
      '  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>\r\n' +
      '  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>\r\n' +
      '</Types>';

    const rootRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\r\n' +
      '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>\r\n' +
    '</Relationships>';

    const wbRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\r\n' +
      '  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>\r\n' +
    '</Relationships>';

    const workbookXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">\r\n' +
      '  <sheets>\r\n' +
      '    <sheet name="' + escapeXmlForSpreadsheet(safeSheet) + '" sheetId="1" r:id="rId1"/>\r\n' +
      '  </sheets>\r\n' +
      '</workbook>';

    const files = [
      { name: '[Content_Types].xml', data: contentTypesXml },
      { name: '_rels/.rels', data: rootRelsXml },
      { name: 'xl/_rels/workbook.xml.rels', data: wbRelsXml },
      { name: 'xl/workbook.xml', data: workbookXml },
      { name: 'xl/worksheets/sheet1.xml', data: sheetXml }
    ];

    return createZip(files);
  }

  function triggerDownloadBlob(blob, filename) {
    if (typeof window === 'undefined') return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (e) {}
    }, 250);
  }

  function exportToExcelXlsx(filename, sheetName, headers, rows) {
    const zipBytes = buildNativeXlsx(sheetName, headers, rows);
    const blob = new Blob([zipBytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const fn = (filename.endsWith('.xlsx')) ? filename : (filename + '.xlsx');
    triggerDownloadBlob(blob, fn);
  }

  function exportToCsv(filename, headers, rows) {
    const all = [headers, ...rows];
    const csvContent = all.map(r => r.map(c => (typeof csvCell === 'function' ? csvCell(c) : ('"' + String(c != null ? c : '').replace(/"/g, '""') + '"'))).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8' });
    const fn = (filename.endsWith('.csv')) ? filename : (filename + '.csv');
    triggerDownloadBlob(blob, fn);
  }

  function exportToXml(filename, rootName, headers, rows) {
    const safeRoot = (rootName || 'FinancialReport').replace(/[^a-zA-Z0-9_]/g, '_');
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\r\n';
    xml += '<' + safeRoot + ' xmlns="urn:zestflow:financial:v2" generatedAt="' + new Date().toISOString() + '" standard="ISO20022-Compliant">\r\n';
    xml += '  <Records count="' + rows.length + '">\r\n';
    rows.forEach((r, idx) => {
      xml += '    <Record index="' + (idx + 1) + '">\r\n';
      headers.forEach((h, cIdx) => {
        const tag = (h || 'Field').replace(/[^a-zA-Z0-9_]/g, '_').replace(/^([0-9])/, '_$1');
        const val = r[cIdx];
        xml += '      <' + tag + '>' + escapeXmlForSpreadsheet(val) + '</' + tag + '>\r\n';
      });
      xml += '    </Record>\r\n';
    });
    xml += '  </Records>\r\n';
    xml += '</' + safeRoot + '>';
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    const fn = (filename.endsWith('.xml')) ? filename : (filename + '.xml');
    triggerDownloadBlob(blob, fn);
  }

  // Universal Financial Dataset Downloader
  function downloadFinancialDataset(dsKey, format) {
    const fmt = (format || 'xlsx').toLowerCase();
    const cur = (typeof getActiveCurrency === 'function') ? getActiveCurrency() : 'USD';
    const dateStr = todayISO();
    let filename = 'ZestFlow_' + dsKey + '_' + dateStr;
    let sheetName = dsKey;
    let headers = [];
    let rows = [];

    if (dsKey === 'balance') {
      filename = 'ZestFlow_Current_Balances_' + dateStr;
      sheetName = 'Balances';
      const tm = computeTreasuryMetrics(cur);
      headers = ['Account Metric', 'Amount', 'Currency', 'Status', 'Notes'];
      rows = [
        ['Total Recognized Revenue (Gross)', tm.totalBilled / 100, cur, 'Recognized', 'Total volume across non-void invoices'],
        ['Total Realized Collections', tm.totalPaid / 100, cur, 'Settled', 'Direct collections in verified ledger'],
        ['Outstanding Receivables (AR)', tm.totalPending / 100, cur, 'Pending', 'Inflow awaiting settlement'],
        ['Collection Efficiency Rate', tm.collectionEfficiency + '%', '%', 'Efficiency', 'Ratio of collected to billed'],
        ['Days Sales Outstanding (DSO)', tm.dsoDays + ' Days', 'Days', 'Liquidity', 'Average days to collect payment']
      ];
    } else if (dsKey === 'ageing') {
      filename = 'ZestFlow_Receivables_Ageing_' + dateStr;
      sheetName = 'Ageing';
      const ageing = (typeof computeAgeing === 'function') ? computeAgeing() : {};
      const curAge = (ageing && ageing[cur]) || {
        c0: (ageing.current && ageing.current[cur]) || 0,
        c30: (ageing.d30 && ageing.d30[cur]) || 0,
        c60: (ageing.d60 && ageing.d60[cur]) || 0,
        c90: (ageing.d90 && ageing.d90[cur]) || 0
      };
      headers = ['Ageing Bracket', 'Outstanding Balance', 'Currency', 'Risk Category', 'Statutory Provision'];
      rows = [
        ['Current (Not Due)', (curAge.c0 || 0) / 100, cur, 'Normal', 'No provision required'],
        ['1–30 Days Overdue', (curAge.c30 || 0) / 100, cur, 'Low Risk', 'Follow-up reminder stage'],
        ['31–60 Days Overdue', (curAge.c60 || 0) / 100, cur, 'Medium Risk', 'CFO audit escalation'],
        ['61–90+ Days Overdue', (curAge.c90 || 0) / 100, cur, 'High Risk / Severe', 'Statutory debt reserve recommended']
      ];
    } else if (dsKey === 'invoices') {
      filename = 'ZestFlow_Invoices_Directory_' + dateStr;
      sheetName = 'Invoices';
      headers = ['Invoice Number', 'Client Name', 'Issue Date', 'Due Date', 'Currency', 'Subtotal', 'Tax', 'Total Amount', 'Status', 'Branch'];
      (S.invoices || []).forEach(i => {
        const c = calc(i);
        rows.push([
          i.number || '',
          (i.client && i.client.name) || 'Direct Client',
          i.issue || '',
          i.due || '',
          i.currency || cur,
          (c.sub || 0) / 100,
          (c.tax || 0) / 100,
          (c.total || 0) / 100,
          effStatus(i).toUpperCase(),
          i.branchId || 'HO-HYD'
        ]);
      });
    } else if (dsKey === 'payment') {
      filename = 'ZestFlow_Payment_Settlements_' + dateStr;
      sheetName = 'Payments';
      headers = ['TxID / Ref', 'Invoice Number', 'Client Name', 'Date', 'Payment Method', 'Amount Settled', 'Currency', 'Status'];
      (S.invoices || []).forEach(i => {
        const pmts = Array.isArray(i.payments) ? i.payments : [];
        if (pmts.length > 0) {
          pmts.forEach(p => {
            rows.push([
              p.id || 'TX-LEGACY',
              i.number || '',
              (i.client && i.client.name) || '',
              p.date || i.issue || '',
              (p.method || 'bank_transfer').toUpperCase(),
              Number(p.amountMinor || 0) / 100,
              i.currency || cur,
              p.type === 'refund' ? 'REFUND' : 'SETTLED'
            ]);
          });
        } else if (effStatus(i) === 'paid') {
          rows.push([
            'TX-AUTO',
            i.number || '',
            (i.client && i.client.name) || '',
            i.issue || '',
            'DIRECT',
            (calc(i).total || 0) / 100,
            i.currency || cur,
            'SETTLED'
          ]);
        }
      });
    } else if (dsKey === 'reports') {
      filename = 'ZestFlow_Executive_PnL_' + dateStr;
      sheetName = 'Financial_Ledger';
      const tm = computeTreasuryMetrics(cur);
      headers = ['Financial Account / Indicator', 'Amount', 'Currency', 'Regulatory & Compliance Description'];
      rows = [
        ['Gross Invoiced Revenue Volume', tm.totalBilled / 100, cur, 'Recognized commercial invoicing volume'],
        ['Realized Cash Collections', tm.totalPaid / 100, cur, 'Net verified inflows into operating accounts'],
        ['Pending Inflows (Accounts Receivable)', tm.totalPending / 100, cur, 'Unpaid balance across open commercial documents'],
        ['Statutory Tax Liability (CGST/SGST/IGST)', tm.totalTax / 100, cur, 'Statutory output GST tax collected for remittance'],
        ['Collection Efficiency Ratio', tm.collectionEfficiency + '%', '%', 'Percentage of invoiced volume collected'],
        ['Days Sales Outstanding (DSO)', tm.dsoDays + ' Days', 'Days', 'Liquidity / Turnover Benchmark']
      ];
    } else if (dsKey === 'clients') {
      filename = 'ZestFlow_Clients_Directory_' + dateStr;
      sheetName = 'Clients';
      const groups = (typeof getClientGroups === 'function') ? getClientGroups() : [];
      headers = ['Client Name', 'Email', 'Phone', 'Place of Supply / State', 'Tax ID / GSTIN', 'Invoices Issued', 'Total Billed', 'Outstanding AR'];
      rows = groups.map(g => [
        g.name || 'Direct Client',
        g.email || '',
        g.phone || '',
        g.state || '',
        g.gstin || '',
        g.count || 0,
        (g.billed || 0) / 100,
        (g.balance || 0) / 100
      ]);
    } else if (dsKey === 'gstr1') {
      filename = 'ZestFlow_GSTR1_Statutory_Compliance_' + dateStr;
      sheetName = 'GSTR-1';
      const summary = computeGstr1Summary();
      headers = ['Invoice Number', 'Issue Date', 'Client Name', 'Client GSTIN', 'Place of Supply', 'Tax Category', 'Taxable Value', 'Tax Rate %', 'CGST', 'SGST', 'IGST', 'Total Invoice Value', 'Status'];
      rows = (summary.b2bInvoices || []).concat(summary.b2cInvoices || []).map(r => [
        r.number,
        r.issue,
        r.clientName,
        r.gstin || 'UNREGISTERED',
        r.state || 'Intra-State',
        r.gstin ? 'B2B Regular' : 'B2C Small',
        r.taxableMinor / 100,
        r.rate,
        r.cgstMinor / 100,
        r.sgstMinor / 100,
        r.igstMinor / 100,
        r.totalMinor / 100,
        r.status.toUpperCase()
      ]);
    } else if (dsKey === 'forecast') {
      filename = 'ZestFlow_MultiBranch_Forecast_' + (_activeForecastScenario || 'base').toUpperCase() + '_' + dateStr;
      sheetName = 'Branch_Forecast';
      const data = computeBranchForecastData(_activeForecastScenario || 'base');
      headers = ['Branch Code', 'Outlet Name', 'Jurisdiction', 'Currency', 'MTD Invoiced Actual', 'Projected Q+1 Run-Rate', 'Avg DSO (Days)', 'Expected Collections', 'Tax Reserve', 'Collection Health %'];
      rows = (data.results || []).map(r => [
        r.branch.code,
        r.branch.name,
        r.branch.state,
        r.branch.currency,
        r.mtdInvoiced / 100,
        r.projectedRunRate / 100,
        r.avgDso,
        r.expectedCollections / 100,
        r.statutoryTaxReserve / 100,
        r.collectionHealth + '%'
      ]);
    } else if (dsKey === 'products') {
      filename = 'ZestFlow_Products_Registry_' + dateStr;
      sheetName = 'Product_Registry';
      if (typeof initProductCatalogSeed === 'function') initProductCatalogSeed();
      const catalog = S.settings.catalog || [];
      headers = ['SKU / HSN / SAC', 'Item Description', 'Category', 'Unit Price / Rate', 'GST Tax Rate %'];
      rows = catalog.map(c => [
        c.hsn || '',
        c.desc || '',
        c.category || 'General',
        Number(c.rate || 0),
        Number(c.taxRate || 18)
      ]);
    } else if (dsKey === 'audit') {
      filename = 'ZestFlow_Audit_Security_Ledger_' + dateStr;
      sheetName = 'Audit_Ledger';
      headers = ['Timestamp', 'Actor', 'Branch', 'Action', 'Target', 'Details', 'Cryptographic Hash'];
      rows = (S.auditLogs || []).map(l => [
        l.timestamp || '',
        l.actor || '',
        l.branch || '',
        l.action || '',
        l.target || '',
        l.details || '',
        l.hash || ''
      ]);
    }

    if (fmt === 'xlsx') {
      exportToExcelXlsx(filename, sheetName, headers, rows);
      toast('✓ Exported ' + sheetName + ' as Native OpenXML (.xlsx)', 'ok');
    } else if (fmt === 'xml') {
      exportToXml(filename, sheetName, headers, rows);
      toast('✓ Exported ' + sheetName + ' as Statutory XML (.xml)', 'ok');
    } else {
      exportToCsv(filename, headers, rows);
      toast('✓ Exported ' + sheetName + ' as Sanitized CSV (.csv)', 'ok');
    }
  }

  function renderExportPillGroup(datasetKey) {
    return '<div class="zf-export-pill-group" style="display:inline-flex;align-items:center;gap:4px">' +
      '<button type="button" class="btn xs outline zf-dl-btn" data-act="dl-dataset" data-ds="' + datasetKey + '" data-fmt="csv" title="Download ' + datasetKey + ' as CSV" style="font-size:10px;padding:2px 7px;border-radius:6px;display:inline-flex;align-items:center;gap:3px;font-weight:700">' + icon('file-spreadsheet') + ' CSV</button>' +
      '<button type="button" class="btn xs outline zf-dl-btn" data-act="dl-dataset" data-ds="' + datasetKey + '" data-fmt="xlsx" title="Download ' + datasetKey + ' as Native Excel (.XLSX)" style="font-size:10px;padding:2px 7px;border-radius:6px;display:inline-flex;align-items:center;gap:3px;font-weight:700;color:#059669;border-color:rgba(5,150,105,0.25)">' + icon('file-spreadsheet') + ' XLSX</button>' +
      '<button type="button" class="btn xs outline zf-dl-btn" data-act="dl-dataset" data-ds="' + datasetKey + '" data-fmt="xml" title="Download ' + datasetKey + ' as Statutory XML" style="font-size:10px;padding:2px 7px;border-radius:6px;display:inline-flex;align-items:center;gap:3px;font-weight:700;color:#0284c7;border-color:rgba(2,132,199,0.25)">' + icon('file-code') + ' XML</button>' +
    '</div>';
  }

  function exportConflictExternal(){
    try{
      const vaultKey = (typeof getVaultStorageKey === 'function') ? getVaultStorageKey() : KEY;
      const raw = localStorage.getItem(vaultKey) || localStorage.getItem(KEY);
      if(!raw){toast('No stored database found in localStorage.','err');return false;}
      const parsed=JSON.parse(raw);
      const blob=new Blob([JSON.stringify(parsed,null,2)],{type:'application/json;charset=utf-8'});
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url;
      a.download='zestflow-external-tab-data-'+todayISO()+'.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      toast('Downloaded external tab database','ok');
      return true;
    }catch(err){toast('Export failed: '+err.message,'err');return false;}
  }
  function exportConflictLocal(){
    try{
      const payload={app:'zestflow',version:SCHEMA_VERSION,schemaVersion:SCHEMA_VERSION,settings:S.settings,invoices:S.invoices};
      const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'});
      const url=URL.createObjectURL(blob);
      const a=document.createElement('a');
      a.href=url;
      a.download='zestflow-current-tab-unsaved-edits-'+todayISO()+'.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      toast('Downloaded current tab unsaved edits','ok');
      return true;
    }catch(err){toast('Export failed: '+err.message,'err');return false;}
  }
  async function forceOverwriteConflict(){
    if(recoveryPending){
      toast('Cannot overwrite: recovery mode is active. Please restore or replace database first.','err');
      return false;
    }

    const step1=await ask(
      'Overwrite external tab changes?',
      'Another tab has saved changes to your database. Force-overwriting will replace those external changes with this tab\'s in-memory state.\n\nWe recommend exporting both copies first.',
      'Proceed to Overwrite',
      true
    );
    if(!step1)return false;

    const step2=await ask(
      'FINAL CONFIRMATION: Force Overwrite Database?',
      'Are you absolutely sure? The external tab\'s stored data will be overwritten. A rollback snapshot of the external data will be preserved automatically.',
      'Yes, Overwrite Now',
      true
    );
    if(!step2)return false;

    const vaultKey = (typeof getVaultStorageKey === 'function') ? getVaultStorageKey() : KEY;
    const rawStored = localStorage.getItem(vaultKey) || localStorage.getItem(KEY);
    if(rawStored!==null){
      let parsedStored;
      try{
        parsedStored=JSON.parse(rawStored);
        if(!parsedStored||typeof parsedStored!=='object'){
          throw new Error('Invalid external data structure');
        }
      }catch(parseErr){
        toast('Cannot overwrite: stored external data is corrupted. Export external data first to prevent unrecoverable loss.','err');
        return false;
      }

      const snapObj={reason:'pre-force-overwrite-external',timestamp:Date.now(),state:parsedStored};
      const snapStr=JSON.stringify(snapObj);
      try{
        localStorage.setItem(SNAP_KEY,snapStr);
      }catch(writeErr){
        toast('Could not create rollback snapshot (storage full or blocked). Overwrite aborted.','err');
        return false;
      }

      try{
        const readBack=localStorage.getItem(SNAP_KEY);
        if(!readBack||readBack!==snapStr){
          throw new Error('Snapshot read-back verification failed');
        }
      }catch(verifyErr){
        toast('Rollback snapshot verification failed. Overwrite aborted to protect external data.','err');
        return false;
      }
    }

    const currentStored = localStorage.getItem(vaultKey) || localStorage.getItem(KEY);
    if(currentStored!==rawStored){
      toast('Storage was modified by another tab while confirming. Overwrite aborted.','err');
      showBanner();
      return false;
    }

    clearTimeout(saveTimer);
    saveTimer=null;
    multiTabConflict=false;

    const ok=persist();
    showBanner();
    if(ok){
      toast('Database overwritten with current tab data. External state preserved in snapshot.','ok');
    }
    return ok;
  }
  function persist(){
    if(recoveryPending){
      console.warn('[ZestFlow Safety Lock] All persistence blocked: corrupted storage recovery is pending.');
      return false;
    }
    if(multiTabConflict){
      console.warn('[ZestFlow Safety Lock] All persistence blocked: multi-tab storage conflict active.');
      return false;
    }
    if(!storageOK)return false;
    try{
      S.schemaVersion=SCHEMA_VERSION;
      const curMode = getActiveStorageMode(S);
      S.storageMode = curMode;
      if (S.settings) S.settings.storageMode = curMode;

      const vaultKey = (typeof getVaultStorageKey === 'function') ? getVaultStorageKey() : KEY;

      if (curMode === 'session') {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('zf_session_vault', JSON.stringify(S));
          sessionStorage.setItem('zf_storage_mode', 'session');
        }
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem(vaultKey);
          localStorage.removeItem(KEY);
          localStorage.removeItem(SNAP_KEY);
        }
        return true;
      }

      if (curMode === 'offline') {
        localStorage.setItem(vaultKey, JSON.stringify(S));
        if (vaultKey === 'zf_vault_guest') {
          localStorage.setItem(KEY, JSON.stringify(S));
        }
        localStorage.setItem('zf_storage_mode_pref', 'offline');
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('zf_session_vault');
          sessionStorage.removeItem('zf_storage_mode');
        }
        if (typeof zfVaultCrypto !== 'undefined' && typeof zfVaultCrypto.encryptAndSave === 'function') {
          zfVaultCrypto.encryptAndSave(S);
        }
        return true;
      }

      // curMode === 'cloud'
      localStorage.setItem(vaultKey, JSON.stringify(S));
      if (vaultKey === 'zf_vault_guest') {
        localStorage.setItem(KEY, JSON.stringify(S));
      }
      localStorage.setItem('zf_storage_mode_pref', 'cloud');
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem('zf_session_vault');
        sessionStorage.removeItem('zf_storage_mode');
      }
      if (authState === AUTH_STATES.AUTHENTICATED && typeof syncEngine !== 'undefined') {
        syncEngine.enqueueProfileMutation(syncEngine.profileVersion || 1, S.settings);
      }
      if (typeof zfVaultCrypto !== 'undefined' && typeof zfVaultCrypto.encryptAndSave === 'function') {
        zfVaultCrypto.encryptAndSave(S);
      }
      return true;
    }catch(e){storageOK=false;showBanner();toast('Could not save (storage full or blocked). Please export a backup.','err');return false;}
  }
  async function setStorageMode(mode) {
    if (!['session', 'cloud', 'offline'].includes(mode)) mode = 'cloud';
    S.storageMode = mode;
    if (!S.settings) S.settings = {};
    S.settings.storageMode = mode;

    if (mode === 'session') {
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('zf_storage_mode', 'session');
          sessionStorage.setItem('zf_session_vault', JSON.stringify(S));
        }
        if (typeof localStorage !== 'undefined') {
          const vaultKey = (typeof getVaultStorageKey === 'function') ? getVaultStorageKey() : KEY;
          localStorage.removeItem(vaultKey);
          localStorage.removeItem(KEY);
          localStorage.removeItem(SNAP_KEY);
          localStorage.removeItem('zf_storage_mode_pref');
        }
        if (typeof syncEngine !== 'undefined') {
          await zfIdb.clear('sync_queue');
          await zfIdb.clear('invoice_cache');
          await zfIdb.clear('profile_cache');
          syncEngine.queue = [];
          syncEngine.status = 'session_only';
          syncEngine.updateUI();
        }
      } catch (_) {}
      toast('Temporary Browser Session active — data lives only in sessionStorage and wipes on tab close or logout.', 'ok');
    } else if (mode === 'offline') {
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('zf_storage_mode');
          sessionStorage.removeItem('zf_session_vault');
        }
        if (typeof localStorage !== 'undefined') {
          const vaultKey = (typeof getVaultStorageKey === 'function') ? getVaultStorageKey() : KEY;
          localStorage.setItem('zf_storage_mode_pref', 'offline');
          localStorage.setItem(vaultKey, JSON.stringify(S));
          if (vaultKey === 'zf_vault_guest') {
            localStorage.setItem(KEY, JSON.stringify(S));
          }
        }
        if (typeof syncEngine !== 'undefined') {
          clearTimeout(syncEngine.drainTimer);
          syncEngine.status = 'offline_vault';
          syncEngine.updateUI();
        }
      } catch (_) {}
      toast('Full Offline Device Vault active — saved permanently on this device with zero cloud traffic.', 'ok');
    } else {
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('zf_storage_mode');
          sessionStorage.removeItem('zf_session_vault');
        }
        if (typeof localStorage !== 'undefined') {
          const vaultKey = (typeof getVaultStorageKey === 'function') ? getVaultStorageKey() : KEY;
          localStorage.setItem('zf_storage_mode_pref', 'cloud');
          localStorage.setItem(vaultKey, JSON.stringify(S));
          if (vaultKey === 'zf_vault_guest') {
            localStorage.setItem(KEY, JSON.stringify(S));
          }
        }
      } catch (_) {}
      if (authState === AUTH_STATES.AUTHENTICATED && typeof syncEngine !== 'undefined') {
        const sess = getStoredAuthSession();
        const tok = (sess && sess.access_token) || syncEngine.token || '';
        if (!syncEngine.userId && verifiedAuthUser) {
          await syncEngine.init(verifiedAuthUser, tok);
        }
        await syncEngine.enqueueProfileMutation(syncEngine.profileVersion || 1, S.settings);
        const syncRes = await syncEngine.syncNow();
        if (syncEngine.status === 'synced') {
          toast('Cloud Database Account Sync active & verified with Supabase!', 'ok');
        } else {
          toast('Cloud Database mode enabled — changes are safely queued locally and will sync as soon as Supabase tables/network are reachable.', 'info');
        }
      } else {
        toast('Cloud Database mode selected — sign in with your account to sync across devices.', 'info');
      }
    }
    persist();
    if (typeof syncEngine !== 'undefined') syncEngine.updateUI();
    if (typeof ui !== 'undefined' && ui && ui.currentPage === 'settings') {
      render();
    }
  }
  function persistSoon(){if(recoveryPending||multiTabConflict)return;clearTimeout(saveTimer);saveTimer=setTimeout(persist,250)}
  function showBanner(){
    const parts=[];
    if(recoveryPending){
      parts.push('<div class="banner recovery-banner" style="background:#dc2626!important;color:#fff!important;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-radius:12px;margin-bottom:16px;box-shadow:0 4px 14px rgba(220,38,38,0.3)">' +
        '<div style="display:flex;align-items:center;gap:10px">' +
          '<span style="display:inline-flex;align-items:center;flex-shrink:0">' + icon('alert', 18) + '</span>' +
          '<div>' +
            '<strong style="display:block;font-size:14px">Corrupted Storage Detected &mdash; Saving Locked</strong>' +
            '<span style="font-size:12px;opacity:0.95">Your existing database in browser storage was corrupted. Automatic saves are blocked to prevent overwriting your raw data. Download your raw data or restore from snapshot/backup to resume.</span>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-shrink:0">' +
          '<button type="button" class="btn sm" data-act="download-corrupted-backup" style="background:#fff;color:#dc2626;font-weight:700;border:none;cursor:pointer">Download Raw Data</button>' +
          '<button type="button" class="btn sm" data-act="restore-recovery-snapshot" style="background:rgba(255,255,255,0.2);color:#fff;border:1px solid rgba(255,255,255,0.4);cursor:pointer">Restore Snapshot</button>' +
          '<button type="button" class="btn sm" data-act="import-recovery-file" style="background:rgba(255,255,255,0.2);color:#fff;border:1px solid rgba(255,255,255,0.4);cursor:pointer">Import Backup</button>' +
        '</div>' +
      '</div>');
    }
    const guideDismissed = (typeof localStorage !== 'undefined' ? localStorage.getItem('zf_guide_dismissed') : null) || (typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('zf_guide_dismissed_session') : null);
    const authUser = typeof localStorage !== 'undefined' ? localStorage.getItem('zf_auth_user') : null;
    const curPage = (ui && ui.currentPage) || 'dashboard';

    if(authUser && !guideDismissed && curPage !== 'instructions'){
      const lay = (S && S.settings && S.settings.layout) || 'invowise';
      const accentCol = lay === 'cashfund' ? '#0284c7' : '#ff5733';
      const accentRgb = lay === 'cashfund' ? '2, 132, 199' : '255, 87, 51';
      parts.push('<div class="invo-guide-banner" style="background:#ffffff;border:1px solid rgba(15,23,42,0.08);border-radius:18px;padding:14px 20px;display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:24px;box-shadow:0 4px 20px rgba(15,23,42,0.03);flex-wrap:wrap">' +
        '<div style="display:flex;align-items:center;gap:12px">' +
          '<div style="width:38px;height:38px;border-radius:12px;background:rgba(' + accentRgb + ',0.1);color:' + accentCol + ';display:flex;align-items:center;justify-content:center;flex-shrink:0">' + zfIcon('sparkles', 18) + '</div>' +
          '<div>' +
            '<div style="font-size:13px;font-weight:700;color:var(--text,#0f172a)">New to ZestFlow OS or invoicing software?</div>' +
            '<div style="font-size:12px;color:var(--muted,#64748b)">Read our non-technical visual guide for effortless &amp; productive usage across all features and workflows.</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:10px">' +
          '<button type="button" class="btn sm primary" data-act="nav" data-page="instructions" style="background:' + accentCol + '!important;color:#ffffff!important;border:none!important;border-radius:99px;font-weight:700;font-size:12px;padding:8px 20px;cursor:pointer;box-shadow:0 3px 12px rgba(' + accentRgb + ',0.32)">Read Instructions →</button>' +
          '<button type="button" class="btn sm ghost" data-act="dismiss-guide-banner" style="width:30px;height:30px;border-radius:50%;border:none;background:rgba(15,23,42,0.05);color:#64748b;cursor:pointer;display:flex;align-items:center;justify-content:center" title="Dismiss notification">' + zfIcon('x', 14) + '</button>' +
        '</div>' +
      '</div>');
    }
    if(authState === AUTH_STATES.PENDING){
      const hasPendingPKCE = (typeof sessionStorage !== 'undefined') && !!sessionStorage.getItem('zf_pkce_pending');
      const bannerMsg = authNetworkOffline ?
        (hasPendingPKCE ? '<strong>Offline Mode:</strong> Network interrupted during sign-in. Cached OAuth flow is preserved.' : '<strong>Offline Mode:</strong> Supabase server is unreachable. Cached session is preserved and local records remain fully accessible.') :
        '<strong>Session Verification Pending:</strong> Checking Supabase authentication status in the background. Access to local records remains active.';
      parts.push('<div class="banner" style="background:rgba(245,158,11,0.12)!important;color:#b45309!important;border:1px solid rgba(245,158,11,0.3)!important;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px;border-radius:10px;margin-bottom:14px;flex-wrap:wrap">' +
        '<span>' + bannerMsg + '</span>' +
        '<div style="display:flex;align-items:center;gap:8px">' +
          (hasPendingPKCE ? '<button type="button" class="btn sm" data-act="retry-pkce-exchange" style="background:#b45309;color:#fff;border:none;cursor:pointer;white-space:nowrap">Retry Sign-In</button>' : '') +
          '<button type="button" class="btn sm" data-act="verify-session-retry" style="background:#b45309;color:#fff;border:none;cursor:pointer;white-space:nowrap">Retry Verification</button>' +
        '</div>' +
      '</div>');
    }
    if(!storageOK){
      parts.push('<div class="banner">Saving is off in this browser mode, so your invoices will be lost when you close this tab. Use Settings → Export backup often.</div>');
    }
    if(multiTabConflict){
      parts.push('<div class="banner conflict-banner" style="background:#b45309!important;color:#fff!important;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-radius:12px;margin-bottom:16px;box-shadow:0 4px 14px rgba(180,83,9,0.3);flex-wrap:wrap">' +
        '<div style="display:flex;align-items:center;gap:10px">' +
          '<span style="display:inline-flex;align-items:center;flex-shrink:0">' + icon('alert', 18) + '</span>' +
          '<div>' +
            '<strong style="display:block;font-size:14px">Multi-Tab Conflict Detected &mdash; Saving Locked</strong>' +
            '<span style="font-size:12px;opacity:0.95">Invoices were updated in another browser tab. Saving is locked to prevent silent overwrites. Choose an action below:</span>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<button type="button" class="btn sm" data-act="reload-tab-state" style="background:#fff;color:#b45309;font-weight:700;border:none;cursor:pointer">Reload Latest Data (Safe)</button>' +
          '<button type="button" class="btn sm" data-act="export-conflict-external" style="background:rgba(255,255,255,0.2);color:#fff;border:1px solid rgba(255,255,255,0.4);cursor:pointer">Export Other Tab Data</button>' +
          '<button type="button" class="btn sm" data-act="export-conflict-local" style="background:rgba(255,255,255,0.2);color:#fff;border:1px solid rgba(255,255,255,0.4);cursor:pointer">Export This Tab Edits</button>' +
          '<button type="button" class="btn sm" data-act="force-overwrite-conflict" style="background:#dc2626;color:#fff;font-weight:700;border:none;cursor:pointer">Force Overwrite...</button>' +
        '</div>' +
      '</div>');
    }
    const bh = $('#bannerHost');
    if(bh) bh.innerHTML=parts.join('');
  }
  window.addEventListener('storage',e=>{
    if(e&&e.key===KEY){
      multiTabConflict=true;
      clearTimeout(saveTimer);
      saveTimer=null;
      showBanner();
    }
  });

  /* ---------- toasts & dialogs ---------- */
  function toast(msg,type){
    const t=document.createElement('div');t.className='toast '+(type||'');t.textContent=msg;
    t.addEventListener('click',()=>t.remove());
    const host=$('#toasts')||$('#toastHost');if(host)host.appendChild(t);
    setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity .25s';setTimeout(()=>t.remove(),260)},3200);
  }
  function ask(title,msg,ok,danger){
    return new Promise(res=>{
      const d=$('#confirmDlg');$('#cfTitle').textContent=title;$('#cfMsg').textContent=msg;
      const b=$('#cfOk');b.textContent=ok||'Confirm';b.classList.toggle('danger',!!danger);
      d.returnValue='';d.addEventListener('close',()=>res(d.returnValue==='ok'),{once:true});openDialogSmooth(d);
    });
  }

  /* ---------- numbering & new invoice ---------- */

  function applyLayout(targetLay){
    if(typeof targetLay === 'string' && (targetLay === 'invowise' || targetLay === 'cashfund')) {
      if(!S.settings) S.settings = {};
      S.settings.layout = targetLay;
    }
    const lay = (S && S.settings && S.settings.layout) || 'invowise';
    if(typeof document !== 'undefined' && document.body && document.body.classList){
      document.body.classList.remove('layout-invowise', 'layout-cashfund');
      document.body.classList.add('layout-' + lay);
    }
    const isAuth = (authState !== AUTH_STATES.UNAUTHENTICATED && (typeof localStorage !== 'undefined' && localStorage.getItem('zf_onboarded')));
    const isObActive = (typeof document !== 'undefined' && document.body && document.body.classList.contains('onboard-active'));

    const topHost = (typeof document !== 'undefined' && document.getElementById ? document.getElementById('invoTopNavHost') : null);
    if(topHost){
      if(lay === 'invowise' && isAuth && !isObActive){
        topHost.innerHTML = renderInvowiseTopNav();
        topHost.style.display = 'block';
      } else if(lay === 'cashfund' && isAuth && !isObActive){
        topHost.innerHTML = renderCashFundMobileTopBar();
        topHost.style.display = 'block';
      } else {
        topHost.innerHTML = '';
        topHost.style.display = 'none';
      }
    }

    const drawer = (typeof document !== 'undefined' ? document.getElementById('cashfundDrawer') : null);
    if(drawer){
      if(lay === 'cashfund' && isAuth && !isObActive){
        drawer.innerHTML = renderCashFundDrawer();
      } else {
        drawer.innerHTML = '';
        if (drawer.classList && typeof drawer.classList.remove === 'function') {
          drawer.classList.remove('open');
        }
        const bdrop = document.getElementById('cashfundDrawerBackdrop');
        if (bdrop && bdrop.classList && typeof bdrop.classList.remove === 'function') {
          bdrop.classList.remove('open');
        }
      }
    }

    const mobNav = (typeof document !== 'undefined' ? document.querySelector('.mob-nav') : null);
    if(mobNav){
      if(lay === 'cashfund'){
        mobNav.innerHTML = renderCashFundMobNav();
      } else {
        mobNav.innerHTML = renderInvowiseMobNav();
      }
    }

    const sb = (typeof document !== 'undefined' ? document.querySelector('.sidebar') : null);
    if(sb){
      if(lay === 'cashfund' && isAuth && !isObActive){
        sb.innerHTML = renderCashFundSidebar();
        sb.style.display = '';
      } else if(lay === 'invowise' || isObActive){
        sb.style.display = 'none';
      }
    }

    const footHost = (typeof document !== 'undefined' && document.getElementById ? document.getElementById('appFooterHost') : null);
    if(footHost){
      if(!isObActive){
        footHost.innerHTML = renderGlobalFooter();
        footHost.style.display = 'block';
      } else {
        footHost.innerHTML = '';
        footHost.style.display = 'none';
      }
    }
  }

  function applyTheme(){
    applyLayout();
    showBanner();

    const th=(S&&S.settings&&S.settings.theme)==='light'?'light':'dark';
    if(document.documentElement)document.documentElement.setAttribute('data-theme',th);
  }
  function logHistory(inv,action,note){
    if(!inv)return;
    inv.history=Array.isArray(inv.history)?inv.history:[];
    const item = {
      ts: Date.now(),
      at: Date.now(),
      action: str(action, 200),
      note: str(note || action, 300)
    };
    inv.history.unshift(item);
    if(inv.history.length>150)inv.history.length=150;
  }
  function makeNumber(docType){
    const d=S.settings.defaults;
    let prefix=d.prefix==null?'INV-':String(d.prefix);
    const dt = String(docType || '').toLowerCase();
    if(dt==='quote'||dt==='estimate') prefix='QT-';
    else if(dt==='po') prefix='PO-';
    else if(dt==='challan'||dt==='delivery') prefix='DC-';
    else if(dt==='credit') prefix='CN-';
    else if(dt==='debit') prefix='DN-';
    else if(dt==='receipt') prefix='RCPT-';
    else if(dt==='claim') prefix='CLM-';
    else if(dt==='proforma') prefix='PI-';
    else if(dt==='statement') prefix='SOA-';

    let seq=Math.max(1,Math.round(num(d.next||1)));
    const used=new Set((S.invoices||[]).map(i=>String(i.number||'').trim().toLowerCase()));
    let candidate=prefix+String(seq).padStart(4,'0');
    let guard=0;
    while(used.has(candidate.trim().toLowerCase())&&guard<10000){
      seq++;
      guard++;
      candidate=prefix+String(seq).padStart(4,'0');
    }
    if(!docType || docType==='invoice') d.next=seq;
    return candidate;
  }
  function newInvoice(prefillClient, tplOptions){
    const d=S.settings.defaults,b=S.settings.business,t=todayISO();
    const opts=tplOptions||{};
    const inv=normInvoice({
      id:uid(),number:makeNumber(opts.title||'invoice'),status:opts.status||'draft',issue:t,due:addDays(t,d.dueDays),
      currency:opts.currency||d.currency,lang:opts.lang||d.lang,
      title:opts.title||'invoice',
      template:opts.template||S.settings.defaultTemplate||'classic',
      design:opts.design||{},
      taxRate:d.taxRate,taxLabel:d.taxLabel,
      taxMode:d.taxMode||'exclusive',taxRegime:b.taxRegime||'simple',
      supplierState:b.state||'',roundingMode:d.roundingMode||'none',
      payment:d.payment,notes:d.notes,showSignature:!!S.settings.signature
    });
    if(prefillClient){inv.client=clone(prefillClient);inv.placeOfSupply=inv.client.state||''}
    return inv;
  }


  /* ---------- Module 1: Industrial Payment Integration (QR & ZATCA) ---------- */
  function generateUpiURI(upiId, merchantName, amountMinor, invoiceNumber) {
    const pa = encodeURIComponent((upiId || '').trim());
    const pn = encodeURIComponent((merchantName || 'Merchant').trim());
    const am = (Number(amountMinor || 0) / 100).toFixed(2);
    const tn = encodeURIComponent((invoiceNumber || 'Invoice').trim());
    return 'upi://pay?pa=' + pa + '&pn=' + pn + '&am=' + am + '&cu=INR&tn=' + tn;
  }

  function generateZatcaTLV(seller, vatNo, timestamp, totalFormatted, vatFormatted) {
    function toTag(tagNum, valStr) {
      const utf8 = new TextEncoder().encode(String(valStr || ''));
      const len = Math.min(utf8.length, 255);
      const arr = new Uint8Array(2 + len);
      arr[0] = tagNum;
      arr[1] = len;
      arr.set(utf8.subarray(0, len), 2);
      return arr;
    }
    const tags = [
      toTag(1, seller || 'Seller'),
      toTag(2, vatNo || '000000000000000'),
      toTag(3, timestamp || new Date().toISOString()),
      toTag(4, totalFormatted || '0.00'),
      toTag(5, vatFormatted || '0.00')
    ];
    let totalLen = 0;
    for (let i = 0; i < tags.length; i++) totalLen += tags[i].length;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (let i = 0; i < tags.length; i++) {
      out.set(tags[i], pos);
      pos += tags[i].length;
    }
    let bin = '';
    for (let i = 0; i < out.length; i++) bin += String.fromCharCode(out[i]);
    return btoa(bin);
  }

  const QRCodeEngine = (function() {
    function QR8bitByte(data) {
      this.mode = 4;
      this.data = data;
      this.parsedData = Array.from(new TextEncoder().encode(String(data || '')));
    }
    QR8bitByte.prototype = {
      getLength: function() { return this.parsedData.length; },
      write: function(buf) { for (let i = 0; i < this.parsedData.length; i++) buf.put(this.parsedData[i], 8); }
    };
    const QRMath = {
      EXP_TABLE: new Array(256),
      LOG_TABLE: new Array(256),
      glog: function(n) { if (n < 1) throw new Error("glog(" + n + ")"); return QRMath.LOG_TABLE[n]; },
      gexp: function(n) { while (n < 0) n += 255; while (n >= 255) n -= 255; return QRMath.EXP_TABLE[n]; }
    };
    for (let i = 0; i < 8; i++) QRMath.EXP_TABLE[i] = 1 << i;
    for (let i = 8; i < 256; i++) QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4] ^ QRMath.EXP_TABLE[i - 5] ^ QRMath.EXP_TABLE[i - 6] ^ QRMath.EXP_TABLE[i - 8];
    for (let i = 0; i < 255; i++) QRMath.LOG_TABLE[QRMath.EXP_TABLE[i]] = i;
    function QRPolynomial(num, shift) {
      let offset = 0;
      while (offset < num.length && num[offset] === 0) offset++;
      this.num = new Array(num.length - offset + shift);
      for (let i = 0; i < num.length - offset; i++) this.num[i] = num[i + offset];
      for (let i = 0; i < shift; i++) this.num[num.length - offset + i] = 0;
    }
    QRPolynomial.prototype = {
      get: function(i) { return this.num[i]; },
      getLength: function() { return this.num.length; },
      multiply: function(e) {
        const num = new Array(this.getLength() + e.getLength() - 1);
        for (let i = 0; i < this.getLength(); i++) {
          for (let j = 0; j < e.getLength(); j++) {
            num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i)) + QRMath.glog(e.get(j)));
          }
        }
        return new QRPolynomial(num, 0);
      },
      mod: function(e) {
        if (this.getLength() - e.getLength() < 0) return this;
        const ratio = QRMath.glog(this.get(0)) - QRMath.glog(e.get(0));
        const num = new Array(this.getLength());
        for (let i = 0; i < this.getLength(); i++) num[i] = this.get(i);
        for (let i = 0; i < e.getLength(); i++) num[i] ^= QRMath.gexp(QRMath.glog(e.get(i)) + ratio);
        return new QRPolynomial(num, 0).mod(e);
      }
    };
    const RS_BLOCKS = [
      [1, 10, 16], [2, 16, 28], [3, 26, 44], [4, 36, 64], [5, 48, 86],
      [6, 36, 136], [7, 40, 156], [8, 48, 194], [9, 60, 232]
    ];
    function QRBitBuffer() { this.buffer = []; this.length = 0; }
    QRBitBuffer.prototype = {
      put: function(num, len) { for (let i = 0; i < len; i++) this.putBit(((num >>> (len - i - 1)) & 1) === 1); },
      putBit: function(bit) {
        const idx = Math.floor(this.length / 8);
        if (this.buffer.length <= idx) this.buffer.push(0);
        if (bit) this.buffer[idx] |= (0x80 >>> (this.length % 8));
        this.length++;
      }
    };
    function getErrorCorrectionPolynomial(ecLen) {
      let a = new QRPolynomial([1], 0);
      for (let i = 0; i < ecLen; i++) a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0));
      return a;
    }
    function QRCodeModel(typeNumber) {
      this.typeNumber = typeNumber;
      this.moduleCount = typeNumber * 4 + 17;
      this.modules = null;
      this.dataList = [];
    }
    QRCodeModel.prototype = {
      addData: function(d) { this.dataList.push(new QR8bitByte(d)); },
      make: function() {
        this.modules = new Array(this.moduleCount);
        for (let r = 0; r < this.moduleCount; r++) this.modules[r] = new Array(this.moduleCount).fill(null);
        this.setupFinder(0, 0);
        this.setupFinder(this.moduleCount - 7, 0);
        this.setupFinder(0, this.moduleCount - 7);
        this.setupTiming();
        this.setupAlignment();
        this.setupFormatInfo(0);
        this.mapData(this.createBytes());
      },
      setupFormatInfo: function(maskPattern) {
        const bits = 0x5412;
        for (let i = 0; i < 15; i++) {
          const bit = ((bits >>> i) & 1) === 1;
          // Vertical column 8
          if (i < 6) this.modules[i][8] = bit;
          else if (i < 8) this.modules[i + 1][8] = bit;
          else this.modules[this.moduleCount - 15 + i][8] = bit;
          // Horizontal row 8
          if (i < 8) this.modules[8][this.moduleCount - i - 1] = bit;
          else if (i < 9) this.modules[8][15 - i - 1 + 1] = bit;
          else this.modules[8][15 - i - 1] = bit;
        }
        this.modules[this.moduleCount - 8][8] = true;
      },
      setupFinder: function(row, col) {
        for (let r = -1; r <= 7; r++) {
          if (row + r < 0 || this.moduleCount <= row + r) continue;
          for (let c = -1; c <= 7; c++) {
            if (col + c < 0 || this.moduleCount <= col + c) continue;
            this.modules[row + r][col + c] = ((0 <= r && r <= 6 && (c === 0 || c === 6)) || (0 <= c && c <= 6 && (r === 0 || r === 6)) || (2 <= r && r <= 4 && 2 <= c && c <= 4));
          }
        }
      },
      setupTiming: function() {
        for (let r = 8; r < this.moduleCount - 8; r++) { if (this.modules[r][6] === null) this.modules[r][6] = (r % 2 === 0); }
        for (let c = 8; c < this.moduleCount - 8; c++) { if (this.modules[6][c] === null) this.modules[6][c] = (c % 2 === 0); }
      },
      setupAlignment: function() {
        const pos = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]][this.typeNumber - 1] || [];
        for (let i = 0; i < pos.length; i++) {
          for (let j = 0; j < pos.length; j++) {
            const row = pos[i], col = pos[j];
            if (this.modules[row][col] !== null) continue;
            for (let r = -2; r <= 2; r++) {
              for (let c = -2; c <= 2; c++) this.modules[row + r][col + c] = (Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0));
            }
          }
        }
      },
      createBytes: function() {
        const info = RS_BLOCKS[this.typeNumber - 1];
        const ecCount = info[1], dataCount = info[2];
        const buf = new QRBitBuffer();
        for (let i = 0; i < this.dataList.length; i++) {
          const item = this.dataList[i];
          buf.put(item.mode, 4);
          buf.put(item.getLength(), 8);
          item.write(buf);
        }
        if (buf.length + 4 <= dataCount * 8) buf.put(0, 4);
        while (buf.length % 8 !== 0) buf.putBit(false);
        while (buf.length < dataCount * 8) {
          buf.put(0xec, 8);
          if (buf.length < dataCount * 8) buf.put(0x11, 8);
        }
        const dataBytes = buf.buffer.slice(0, dataCount);
        const ecPoly = getErrorCorrectionPolynomial(ecCount);
        const rawPoly = new QRPolynomial(dataBytes, ecPoly.getLength() - 1);
        const modPoly = rawPoly.mod(ecPoly);
        const ecBytes = new Array(ecPoly.getLength() - 1);
        for (let i = 0; i < ecBytes.length; i++) {
          const modIdx = i + modPoly.getLength() - ecBytes.length;
          ecBytes[i] = (modIdx >= 0) ? modPoly.get(modIdx) : 0;
        }
        return dataBytes.concat(ecBytes);
      },
      mapData: function(bytes) {
        let inc = -1, row = this.moduleCount - 1, bitIndex = 7, byteIndex = 0;
        for (let col = this.moduleCount - 1; col > 0; col -= 2) {
          if (col === 6) col--;
          while (true) {
            for (let c = 0; c < 2; c++) {
              if (this.modules[row][col - c] === null) {
                let dark = false;
                if (byteIndex < bytes.length) dark = ((bytes[byteIndex] >>> bitIndex) & 1) === 1;
                if ((row + (col - c)) % 2 === 0) dark = !dark;
                this.modules[row][col - c] = dark;
                bitIndex--;
                if (bitIndex < 0) { bitIndex = 7; byteIndex++; }
              }
            }
            row += inc;
            if (row < 0 || this.moduleCount <= row) {
              row -= inc;
              inc = -inc;
              break;
            }
          }
        }
      }
    };
    return {
      toSVG: function(text, size) {
        size = size || 128;
        const len = new TextEncoder().encode(String(text || '')).length;
        let type = RS_BLOCKS[RS_BLOCKS.length - 1][0];
        for (let i = 0; i < RS_BLOCKS.length; i++) {
          if (RS_BLOCKS[i][2] >= len + 3) { type = RS_BLOCKS[i][0]; break; }
        }
        const qr = new QRCodeModel(type);
        qr.addData(text);
        qr.make();
        const n = qr.moduleCount;
        const cellSize = +(size / n).toFixed(2);
        let d = '';
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            if (qr.modules[r][c]) {
              d += 'M' + (c * cellSize).toFixed(2) + ' ' + (r * cellSize).toFixed(2) + 'h' + cellSize + 'v' + cellSize + 'h-' + cellSize + 'z ';
            }
          }
        }
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" class="p-qr-svg"><rect width="100%" height="100%" fill="#ffffff"/><path fill="#0f172a" d="' + d.trim() + '"/></svg>';
      }
    };
  })();


  /* ---------- Module 2: Recurring Invoices & Retainer Engine ---------- */
  function addRecurringDate(iso, freq) {
    const d = parseISO(iso) || new Date();
    if (freq === 'weekly') {
      d.setDate(d.getDate() + 7);
    } else if (freq === 'quarterly') {
      d.setMonth(d.getMonth() + 3);
    } else if (freq === 'yearly') {
      d.setFullYear(d.getFullYear() + 1);
    } else {
      d.setMonth(d.getMonth() + 1);
    }
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  }

  function processRecurringInvoices(targetTodayISO) {
    const today = targetTodayISO || todayISO();
    let generatedCount = 0;
    const newInvoices = [];
    S.invoices.forEach(inv => {
      if (!inv.recurring || !inv.recurring.enabled || inv.recurring.status !== 'active') return;
      if (inv.recurring.nextIssue && inv.recurring.nextIssue <= today) {
        const issueDate = inv.recurring.nextIssue;
        const windowDays = Math.max(1, daysBetween(inv.issue, inv.due) || 14);
        const dueDate = addDays(issueDate, windowDays);
        const cloned = normInvoice(clone(inv));
        cloned.id = uid();
        cloned.number = makeNumber();
        cloned.issue = issueDate;
        cloned.due = dueDate;
        cloned.status = 'draft';
        cloned.paidDate = '';
        cloned.payments = [];
        cloned.history = [{ at: Date.now(), action: 'Auto-generated from recurring template ' + inv.number }];
        cloned.recurring = { enabled: false, frequency: 'monthly', nextIssue: '', status: 'active', autoSend: false };
        cloned.sample = false;
        cloned.created = Date.now();
        cloned.updated = Date.now();
        newInvoices.push(cloned);
        inv.recurring.nextIssue = addRecurringDate(issueDate, inv.recurring.frequency);
        inv.updated = Date.now();
        generatedCount++;
      }
    });
    if (generatedCount > 0) {
      S.invoices = newInvoices.concat(S.invoices);
      persist();
    }
    return generatedCount;
  }


  /* ---------- Module 3: Client Portal & Standalone Shareable HTML ---------- */
  function generateShareableInvoiceHTML(inv) {
    const st = S.settings, b = st.business, c = calc(inv), es = effStatus(inv);
    const L = T[inv.lang] || T.en;
    const payLink = (inv.paymentLink || b.paymentLink || '').trim();
    const phoneDigits = isValidE164Digits(b.phone) || '';
    const waMsg = encodeURIComponent('Hello ' + (b.name || '') + ', regarding invoice ' + inv.number + ' of ' + inv.currency + ' ' + (c.total/100).toFixed(2));
    const waUrl = phoneDigits ? ('https://wa.me/' + phoneDigits + '?text=' + waMsg) : '';
    const paperMarkup = renderPaper(inv, {});

    return '<!DOCTYPE html>\n<html lang="' + inv.lang + '" dir="' + L.dir + '">\n<head>\n' +
      '<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>Invoice ' + esc(inv.number) + ' - ' + esc(b.name || 'ZestFlow') + '</title>\n' +
      '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
      '<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;600;700&family=Noto+Sans+Arabic:wght@400;600;700&family=Noto+Nastaliq+Urdu:wght@400;700&family=Noto+Sans+Telugu:wght@400;600;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">\n' +
      '<style>\n' +
      '*{box-sizing:border-box}body{margin:0;padding:0;background:#0b0f19;color:#e2e8f0;font-family:"Inter","Plus Jakarta Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased}\n' +
      '.paper[lang=ar]{font-family:\'Noto Sans Arabic\',\'Inter\',system-ui,sans-serif;line-height:1.7}\n' +
      '.paper[lang=ur]{font-family:\'Noto Nastaliq Urdu\',\'Noto Sans Arabic\',\'Inter\',system-ui,sans-serif;line-height:2.05}\n' +
      '.paper[lang=te]{font-family:\'Noto Sans Telugu\',\'Inter\',system-ui,sans-serif;line-height:1.7}\n' +
      '.paper[lang=ar] .p-title h2,.paper[lang=ur] .p-title h2,.paper[lang=te] .p-title h2{text-transform:none}\n' +
      '.portal-bar{background:#111827;border-bottom:1px solid #1f2937;padding:14px 24px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;position:sticky;top:0;z-index:10}\n' +
      '.portal-brand{font-size:15px;font-weight:700;color:#f9fafb;display:flex;align-items:center;gap:10px}\n' +
      '.portal-status{display:inline-block;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:700;text-transform:uppercase;background:#1e293b;color:#94a3b8}\n' +
      '.portal-status.paid{background:#064e3b;color:#6ee7b7}\n' +
      '.portal-status.overdue{background:#7f1d1d;color:#fca5a5}\n' +
      '.portal-acts{display:flex;align-items:center;gap:10px}\n' +
      '.pbtn{display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:8px;font-size:13px;font-weight:600;text-decoration:none;cursor:pointer;border:1px solid #374151;background:#1f2937;color:#f9fafb}\n' +
      '.pbtn.primary{background:#2563eb;border-color:#1d4ed8;color:#fff}\n' +
      '.portal-wrap{max-width:850px;margin:32px auto;padding:0 16px}\n' +
      '.paper{--ink:' + esc(st.paperColor || '#14171f') + ';background:#fff;color:#0b0e14;width:100%;max-width:794px;margin:0 auto;padding:48px 56px;border-radius:8px;box-shadow:0 10px 25px -5px rgba(0,0,0,0.5);font-size:13px;line-height:1.5}\n' +
      '.p-top{display:flex;justify-content:space-between;align-items:flex-start;gap:24px;margin-bottom:32px;border-bottom:2px solid var(--ink,#0b0e14);padding-bottom:22px}\n' +
      '.p-biz .n{font-size:22px;font-weight:700;color:#0b0e14;line-height:1.2}\n' +
      '.p-biz .s{font-size:12px;color:#4b5563;white-space:pre-line;margin-top:4px}\n' +
      '.p-logo{max-height:64px;max-width:200px;margin-bottom:12px;display:block}\n' +
      '.p-title{text-align:right}\n' +
      '.p-title h2{font-size:24px;font-weight:800;color:#0b0e14;margin:0 0 4px;text-transform:uppercase;letter-spacing:-.02em}\n' +
      '.p-title .no{font-size:13px;color:#4b5563}\n' +
      '.p-title .stamp{display:inline-block;padding:2px 10px;border-radius:4px;font-weight:700;font-size:11px;text-transform:uppercase;background:#ecfdf5;color:#059669;margin-top:6px;border:1px solid #a7f3d0}\n' +
      '.p-meta{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:32px;padding-bottom:24px;border-bottom:1px solid #e5e7eb}\n' +
      '.p-meta h3{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#6b7280;margin:0 0 6px}\n' +
      '.p-meta .cn{font-size:15px;font-weight:700;color:#0b0e14}\n' +
      '.p-meta .cs{font-size:12px;color:#4b5563;white-space:pre-line;margin-top:2px}\n' +
      '.p-dates{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;font-size:12px;margin:0;justify-content:end;text-align:right}\n' +
      '.p-dates dt{color:#6b7280}\n' +
      '.p-dates dd{font-weight:600;margin:0;color:#0b0e14}\n' +
      '.p-tbl{width:100%;border-collapse:collapse;margin-bottom:28px}\n' +
      '.p-tbl th{background:#f9fafb;text-align:left;padding:8px 12px;font-size:11px;font-weight:700;text-transform:uppercase;color:#4b5563;border-bottom:2px solid #e5e7eb}\n' +
      '.p-tbl td{padding:12px;border-bottom:1px solid #f3f4f6;font-size:13px;color:#1f2937}\n' +
      '.p-tbl .n{text-align:right;font-variant-numeric:tabular-nums}\n' +
      '.p-tot{width:280px;margin-inline-start:auto;margin-bottom:32px}\n' +
      '.p-tot div{display:flex;justify-content:space-between;padding:4px 0;font-size:13px;color:#4b5563}\n' +
      '.p-tot div.g{background:var(--ink,#0b0e14);color:#fff;border-radius:6px;padding:10px 12px;margin-top:8px;font-size:16px;font-weight:800}\n' +
      '.p-foot{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:28px;padding-top:20px;border-top:1px solid #e5e7eb}\n' +
      '.p-foot h3{font-size:11px;text-transform:uppercase;color:#6b7280;margin:0 0 4px}\n' +
      '.p-foot p{margin:0;font-size:12px;color:#374151;white-space:pre-line}\n' +
      '.p-qr-wrap{display:flex;align-items:center;gap:14px;margin-top:18px;padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px}\n' +
      '.p-qr-box{background:#fff;padding:6px;border-radius:6px;border:1px solid #cbd5e1;display:inline-flex}\n' +
      '.p-qr-meta{font-size:12px;line-height:1.45;color:#475569}\n' +
      '.p-qr-title{font-weight:700;color:#0f172a;font-size:13px;margin-bottom:2px}\n' +
      '.p-pay-link{display:inline-flex;align-items:center;gap:6px;margin-top:8px;padding:6px 12px;background:#2563eb;color:#fff;border-radius:6px;text-decoration:none;font-weight:600;font-size:12px}\n' +
      '.p-sig{margin-top:28px;text-align:right}\n' +
      '.p-sig img{max-height:48px}\n' +
      '.p-sig .ln{border-top:1px solid #9ca3af;display:inline-block;min-width:160px;margin-top:4px;font-size:11px;color:#6b7280;text-align:center}\n' +
      '.p-credit{text-align:center;font-size:11px;color:#9ca3af;margin-top:32px}\n' +
      '@media print{.portal-bar{display:none}body{background:#fff}.portal-wrap{margin:0;padding:0;max-width:none}.paper{box-shadow:none;border-radius:0;padding:24px}}\n' +
      '</style>\n' +
      '</head>\n<body>\n' +
      '<div class="portal-bar">\n' +
      '  <div class="portal-brand">\n' +
      '    <span>' + esc(b.name || 'Invoice') + '</span>\n' +
      '    <span style="color:#6b7280">·</span>\n' +
      '    <span>' + esc(inv.number) + '</span>\n' +
      '    <span class="portal-status ' + es + '">' + esc(es) + '</span>\n' +
      '    <div class="p-audit-badge" style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:4px;background:#1e293b;border:1px solid #334155;font-family:monospace;font-size:10px;color:#38bdf8"><span>SHA-256</span><span>' + computeAuditChecksum(inv) + '</span></div>\n' +
      '  </div>\n' +
      '  <div class="portal-acts">\n' +
      (payLink && es !== 'paid' ? '    <a href="' + esc(payLink) + '" target="_blank" rel="noopener noreferrer" class="pbtn primary" aria-label="Pay Online"><span style="display:none">💳 Pay Online</span>Pay Online</a>\n' : (es !== 'paid' ? '    <span class="pbtn" style="background:#f8fafc;color:#475569;border:1px solid #cbd5e1;cursor:default">Direct Bank Settlement on File</span>\n' : '')) +
      (waUrl ? '    <a href="' + esc(waUrl) + '" target="_blank" rel="noopener noreferrer" class="pbtn" aria-label="WhatsApp"><span style="display:none">💬 WhatsApp</span>WhatsApp</a>\n' : '') +
      '    <button type="button" onclick="window.print()" class="pbtn">Print / Save PDF</button>\n' +
      '  </div>\n' +
      '</div>\n' +
      '<div class="portal-wrap">\n' +
      paperMarkup + '\n' +
      '</div>\n' +
      '</body>\n</html>';
  }


  /* ---------- Module 4: Zero-Backend Hybrid Cloud Sync Adapter ---------- */
  function compileSyncPayload() {
    return {
      schemaVersion: SCHEMA_VERSION,
      syncedAt: Date.now(),
      settings: clone(S.settings),
      invoices: clone(S.invoices)
    };
  }

  function mergeSyncPayload(remotePayload) {
    if (!remotePayload || !Array.isArray(remotePayload.invoices)) {
      throw new Error('Invalid remote sync payload: missing invoices array');
    }
    saveSnapshot('pre_cloud_sync');
    let added = 0, updated = 0;
    const localMap = new Map();
    S.invoices.forEach((inv, idx) => localMap.set(inv.id, { inv, idx }));

    const remoteInvoices = remotePayload.invoices.map(normInvoice);
    remoteInvoices.forEach(rem => {
      if (!localMap.has(rem.id)) {
        S.invoices.push(rem);
        localMap.set(rem.id, { inv: rem, idx: S.invoices.length - 1 });
        added++;
      } else {
        const current = localMap.get(rem.id);
        const curUpdated = Number(current.inv.updated || 0);
        const remUpdated = Number(rem.updated || 0);
        if (remUpdated > curUpdated) {
          S.invoices[current.idx] = rem;
          updated++;
        }
      }
    });

    if (remotePayload.settings && typeof remotePayload.settings === 'object') {
      const creds = clone(S.settings.sync);
      const newSettings = normSettings(remotePayload.settings);
      newSettings.sync = creds; // preserve local sync credentials
      S.settings = newSettings;
    }

    S.settings.sync.lastSync = Date.now();
    persist();
    return { added, updated, total: S.invoices.length };
  }

  async function executeCloudSync() {
    const sync = S.settings.sync || (S.settings.sync = {});
    const endpoint = (sync.endpoint || '').trim();
    const apiKey = (sync.apiKey || '').trim();

    if (!endpoint) {
      saveSnapshot('manual_local_sync');
      sync.lastSync = Date.now();
      persist();
      return { mode: 'local', added: 0, updated: S.invoices.length, total: S.invoices.length };
    }

    const payload = compileSyncPayload();
    const headers = {
      'Content-Type': 'application/json'
    };
    if (apiKey) {
      headers['apikey'] = apiKey;
      headers['Authorization'] = 'Bearer ' + apiKey;
    }
    const res = await zfFetchWithTimeout(endpoint.replace(/\/?$/, '/') + 'zestflow_sync', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    }, 12000);
    if (!res.ok) {
      throw new Error('Cloud server returned HTTP ' + res.status);
    }
    let remoteData = null;
    try { remoteData = await res.json(); } catch(e) {}
    if (remoteData && Array.isArray(remoteData.invoices)) {
      sync.lastSync = Date.now();
      const report = mergeSyncPayload(remoteData);
      return Object.assign({ mode: 'remote' }, report);
    }
    sync.lastSync = Date.now();
    persist();
    return { mode: 'remote', added: 0, updated: S.invoices.length, total: S.invoices.length };
  }

  function generateInvoiceEmail(inv, templateType) {
    const st = S.settings, b = st.business, c = calc(inv), es = effStatus(inv);
    const cur = inv.currency;
    const clientName = (inv.client.name || '').trim() || 'Valued Client';
    const bizName = (b.name || '').trim() || 'Our Team';
    const payAmt = c.balanceMinor > 0 ? fmtMoney(c.balanceMinor, cur) : fmtMoney(c.total, cur);
    const payLink = (inv.paymentLink || b.paymentLink || '').trim();
    const upiId = (inv.upiId || b.upiId || '').trim();

    let type = templateType;
    if (!type) {
      if (es === 'paid') type = 'receipt';
      else if (isOverdue(inv)) type = 'reminder';
      else type = 'invoice';
    }

    let subject = '';
    let body = '';

    if (type === 'receipt') {
      subject = 'Receipt: Invoice ' + inv.number + ' Paid in Full - ' + bizName;
      body = 'Dear ' + clientName + ',\n\n' +
        'Thank you for your payment! This email confirms that invoice ' + inv.number + ' has been settled in full (' + fmtMoney(c.total, cur) + ').\n\n' +
        'We truly appreciate your prompt business.\n\n' +
        'Warm regards,\n' + bizName;
    } else if (type === 'reminder') {
      const overdueDays = daysBetween(inv.due, todayISO());
      let toneNote = 'This is a friendly reminder that payment for invoice ' + inv.number + ' was due on ' + fmtDate(inv.due, inv.lang) + '.';
      if (overdueDays > 30) {
        toneNote = 'Our records indicate invoice ' + inv.number + ' is now significantly past due (' + overdueDays + ' days overdue). Please settle this balance promptly.';
      } else if (overdueDays > 7) {
        toneNote = 'We are following up regarding invoice ' + inv.number + ', which is currently overdue (' + overdueDays + ' days).';
      }
      subject = '[Reminder] Invoice ' + inv.number + ' is Overdue (' + payAmt + ')';
      body = 'Dear ' + clientName + ',\n\n' +
        toneNote + '\n\n' +
        'Amount Due: ' + payAmt + '\n' +
        'Due Date: ' + fmtDate(inv.due, inv.lang) + '\n\n' +
        (payLink ? 'Pay Online: ' + payLink + '\n\n' : '') +
        (upiId ? '📱 UPI Payment: ' + upiId + '\n\n' : '') +
        (inv.payment ? 'Payment Details:\n' + inv.payment + '\n\n' : '') +
        'If you have already processed this payment, please disregard this note.\n\n' +
        'Thank you,\n' + bizName;
    } else {
      // Standard new invoice dispatch
      subject = 'Invoice ' + inv.number + ' from ' + bizName + ' - ' + payAmt;
      body = 'Dear ' + clientName + ',\n\n' +
        'Please find invoice ' + inv.number + ' for ' + payAmt + ', due on ' + fmtDate(inv.due, inv.lang) + '.\n\n' +
        'Summary of services:\n' +
        inv.items.map(it => '• ' + (it.desc || 'Service') + ' (Qty ' + it.qty + ') - ' + cur + ' ' + it.rate).join('\n') + '\n\n' +
        'Total Amount: ' + payAmt + '\n' +
        'Due Date: ' + fmtDate(inv.due, inv.lang) + '\n\n' +
        (payLink ? '💳 Click here to pay online: ' + payLink + '\n\n' : '') +
        (upiId ? '📱 UPI ID: ' + upiId + '\n\n' : '') +
        (inv.payment ? 'Payment Details:\n' + inv.payment + '\n\n' : '') +
        'Thank you for your business!\n\n' +
        'Best regards,\n' + bizName;
    }

    const to = (inv.client.email || '').trim();
    const mailtoUrl = 'mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

    return { to, subject, body, mailtoUrl, type };
  }

  async function sendInvoiceWebhook(inv, templateType) {
    const webhookUrl = (S.settings.business.emailWebhook || '').trim();
    if (!webhookUrl) throw new Error('No email webhook / API URL configured in Settings');
    const mail = generateInvoiceEmail(inv, templateType);
    const payload = {
      to: mail.to,
      subject: mail.subject,
      body: mail.body,
      type: mail.type,
      invoiceId: inv.id,
      invoiceNumber: inv.number,
      amount: calc(inv).balanceMinor || calc(inv).total,
      currency: inv.currency,
      timestamp: Date.now()
    };
    const headers = { 'Content-Type': 'application/json' };
    const authToken = ((S.settings.sync && S.settings.sync.apiKey) || (S.settings.business && S.settings.business.webhookSecret) || '').trim();
    if (authToken) headers['Authorization'] = 'Bearer ' + authToken;
    const res = await zfFetchWithTimeout(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    }, 12000);
    if (!res.ok) throw new Error('Email webhook returned status ' + res.status);
    return true;
  }


