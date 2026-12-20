/* Draws the sample documents (PDF, Word, pictures) from the text in demo-data/files.js when they are opened. */
(function(){
  const C = window.DEMO_COMPANY, memo = new Map(), loading = {};
  const load = (src, ok) => ok() ? Promise.resolve() : loading[src] || (loading[src] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete loading[src]; rej(new Error('Could not load ' + src)); }; document.head.append(s); }));
  const toBlob = c => new Promise(r => c.toBlob(r, 'image/png'));
  const us = f => f.by === 'us' ? [C.ORG, C.ADDRESS + '  ·  ' + C.PHONE] : f.by || ['', ''];

  function signature(name){
    const c = document.createElement('canvas'); c.width = 600; c.height = 200; const g = c.getContext('2d');
    g.font = '92px "Snell Roundhand","Segoe Script","Brush Script MT",cursive'; g.fillStyle = '#1c2a5e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(300, 95); g.rotate(-0.05); g.fillText(name, 0, 0, 540); g.restore();
    g.strokeStyle = '#1c2a5e'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(110, 158); g.bezierCurveTo(240, 138, 380, 176, 505, 140); g.stroke(); return c.toDataURL('image/png');
  }

  async function pdf(f){
    await load('app/vendor/jspdf.umd.min.js', () => window.jspdf); const d = new window.jspdf.jsPDF({unit: 'pt', format: 'a4'}), W = 595.3, H = 841.9, L = 62, R = W - 62; let y = 0;
    const green = [31, 61, 37], ink = [30, 30, 30], grey = [110, 110, 110], own = f.by === 'us', tone = own ? green : [38, 62, 92];
    const head = () => { const [a, b] = us(f); d.setFont('times', 'bold'); d.setFontSize(17); d.setTextColor(...tone); d.text(a.toUpperCase(), W / 2, 58, {align: 'center'}); d.setFont('helvetica', 'normal'); d.setFontSize(8.5); d.setTextColor(...grey); d.text(b || '', W / 2, 73, {align: 'center'}); d.setDrawColor(...tone); d.setLineWidth(1.2); d.line(L, 84, R, 84); y = 118; };
    const room = n => { if (y + n > H - 70){ d.addPage(); head(); } };
    const body = (t, o) => { d.setFont(own ? 'times' : 'helvetica', (o && o.b) ? 'bold' : 'normal'); d.setFontSize(own ? 12 : 10.5); d.setTextColor(...ink); d.splitTextToSize(String(t), (o && o.w) || R - L).forEach(x => { room(16); d.text(x, (o && o.x) || L, y); y += 16; }); };
    head(); if (f.title){ d.setFont('helvetica', 'bold'); d.setFontSize(15); d.setTextColor(...ink); d.splitTextToSize(f.title, R - L).forEach(x => { d.text(x, W / 2, y, {align: 'center'}); y += 20; }); y += 12; }
    for (const [k, a, b, o] of f.blocks){
      if (k === 'h'){ room(40); y += 8; body(a, {b: 1}); y += 2; }
      else if (k === 'p'){ body(a, {b: /^Subject:/.test(a)}); y += 9; }
      else if (k === 'list'){ a.forEach(x => { room(18); d.text('•', L + 8, y); body(x, {x: L + 22, w: R - L - 22}); }); y += 8; }
      else if (k === 'kv'){ a.forEach(([x, v]) => { room(18); d.setFont('helvetica', 'bold'); d.setFontSize(10); d.setTextColor(...grey); d.text(x, L, y); d.setFont('helvetica', 'normal'); d.setTextColor(...ink); const q = d.splitTextToSize(String(v), R - L - 150); q.forEach((z, i) => d.text(z, L + 150, y + i * 14)); y += Math.max(1, q.length) * 14 + 5; }); y += 10; }
      else if (k === 'table'){ const n = a.length, wide = a.map((h, i) => Math.max(String(h).length, ...b.map(r => String(r[i] == null ? '' : r[i]).length), 4)), sum = wide.reduce((p, q) => p + Math.min(q, 46), 0), xs = []; let x = L; wide.forEach(q => { xs.push(x); x += (R - L) * Math.min(q, 46) / sum; }); xs.push(R); const money = i => i === n - 1 && n > 1 && /amount|price|free/i.test(a[i]);
        const row = (r, bold) => { const cells = r.map((c, i) => d.splitTextToSize(String(c), xs[i + 1] - xs[i] - 10)); const h = Math.max(...cells.map(c => c.length)) * 13 + 9; room(h); if (bold){ d.setFillColor(own ? 232 : 230, own ? 240 : 236, own ? 230 : 243); d.rect(L, y - 12, R - L, h, 'F'); } d.setFont('helvetica', bold ? 'bold' : 'normal'); d.setFontSize(10); d.setTextColor(...ink); cells.forEach((c, i) => c.forEach((z, j) => d.text(z, money(i) ? R - 6 : xs[i] + 5, y + 2 + j * 13, money(i) ? {align: 'right'} : undefined))); y += h; d.setDrawColor(215, 215, 215); d.setLineWidth(.5); d.line(L, y - 12, R, y - 12); };
        row(a, 1); b.forEach(r => row(r)); if (o && o.total) row([o.total[0]].concat(Array(Math.max(0, n - 2)).fill(''), o.total[1]), 1); y += 14; }
      else if (k === 'sign'){ room(95); y += 8; d.addImage(signature(a[0]), 'PNG', L - 6, y, 132, 44); y += 52; d.setDrawColor(...ink); d.line(L, y - 4, L + 170, y - 4); d.setFont('helvetica', 'bold'); d.setFontSize(10.5); d.setTextColor(...ink); d.text(a[0].toUpperCase(), L, y + 9); d.setFont('helvetica', 'normal'); a.slice(1).forEach((x, i) => d.text(x, L, y + 23 + i * 13)); y += 50; }
      else if (k === 'stamp'){ d.setDrawColor(150, 50, 50); d.setTextColor(150, 50, 50); d.setLineWidth(2); d.setFont('helvetica', 'bold'); d.setFontSize(19); const w = d.getTextWidth(a) + 28; d.roundedRect(R - w, y - 6, w, 32, 4, 4); d.text(a, R - w / 2, y + 17, {align: 'center'}); y += 44; }
      else if (k === 'plan'){ const bx = L, by = y, bw = R - L, bh = 330; d.setDrawColor(...ink); d.setLineWidth(2); d.rect(bx, by, bw, bh); d.setFont('helvetica', 'bold'); d.setFontSize(10); d.setTextColor(...ink); d.setFillColor(228, 234, 240); d.rect(bx + bw / 2 - 90, by + 14, 180, 46, 'F'); d.text('STAGE', bx + bw / 2, by + 41, {align: 'center'});
        a.forEach(([no, who], i) => { const left = i < 4, px = left ? bx + 18 : bx + bw - 118, py = by + 80 + (i % 4) * 58; d.setLineWidth(1); d.rect(px, py, 100, 46); d.setFont('helvetica', 'bold'); d.setFontSize(12); d.text('Booth ' + no, px + 50, py + 19, {align: 'center'}); d.setFont('helvetica', 'normal'); d.setFontSize(9); d.text(who, px + 50, py + 34, {align: 'center'}); });
        d.setFontSize(10); d.setTextColor(...grey); d.text('Seating for 220', bx + bw / 2, by + 180, {align: 'center'}); d.setTextColor(160, 40, 40); d.setFont('helvetica', 'bold'); d.text('EXIT', bx + 8, by + bh + 14); d.text('EXIT', bx + bw - 32, by + bh + 14); d.setTextColor(...ink); d.text('ENTRANCE', bx + bw / 2, by + bh + 14, {align: 'center'}); y += bh + 34; }
    }
    d.setFont('helvetica', 'normal'); d.setFontSize(7.5); d.setTextColor(150, 150, 150); const N = d.getNumberOfPages(); for (let i = 1; i <= N; i++){ d.setPage(i); d.text('Sample document. All names and amounts are made up.   Page ' + i + ' of ' + N, W / 2, H - 30, {align: 'center'}); }
    return d.output('blob');
  }

  async function word(f){
    await load('app/vendor/jszip.min.js', () => window.JSZip); const x = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const run = (t, o) => '<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>' + (o.b ? '<w:b/>' : '') + (o.c ? '<w:color w:val="' + o.c + '"/>' : '') + '<w:sz w:val="' + (o.s || 24) + '"/></w:rPr>' + String(t).split('\n').map(q => '<w:t xml:space="preserve">' + x(q) + '</w:t>').join('<w:br/>') + '</w:r>';
    const p = (t, o = {}) => '<w:p><w:pPr>' + (o.j ? '<w:jc w:val="' + o.j + '"/>' : '') + '<w:spacing w:after="' + (o.a == null ? 140 : o.a) + '"/></w:pPr>' + run(t, o) + '</w:p>';
    const [a, b] = us(f); let out = p(a.toUpperCase(), {j: 'center', b: 1, s: 32, c: '1F3D25', a: 40}) + p(b || '', {j: 'center', s: 17, c: '777777', a: 300}) + (f.title ? p(f.title, {j: 'center', b: 1, s: 30, a: 240}) : '');
    const edge = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(e => '<w:' + e + ' w:val="single" w:sz="4" w:color="BBBBBB"/>').join('');
    f.blocks.forEach(([k, v, rows]) => { if (k === 'h') out += p(v, {b: 1, s: 26}); else if (k === 'p') out += p(v); else if (k === 'list') v.forEach(i => { out += p('•  ' + i, {a: 60}); });
      else if (k === 'kv') v.forEach(([l, t]) => { out += p(l + ': ' + t, {a: 60}); });
      else if (k === 'table'){ const n = v.length, w = n === 3 ? [1700, 4200, 3100] : v.map(() => Math.floor(9000 / n)); const tr = (r, bold) => '<w:tr>' + r.map((c, i) => '<w:tc><w:tcPr><w:tcW w:w="' + w[i] + '" w:type="dxa"/></w:tcPr>' + p(c, {b: bold, s: 22, a: 50}) + '</w:tc>').join('') + '</w:tr>'; out += '<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:tblBorders>' + edge + '</w:tblBorders></w:tblPr><w:tblGrid>' + w.map(q => '<w:gridCol w:w="' + q + '"/>').join('') + '</w:tblGrid>' + tr(v, 1) + rows.map(r => tr(r)).join('') + '</w:tbl>' + p(''); } });
    const z = new window.JSZip(); z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    z.file('word/document.xml', '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + out + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1200" w:right="1440" w:bottom="1200" w:left="1440"/></w:sectPr></w:body></w:document>');
    return z.generateAsync({type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  }

  // Simple drawn pictures stand in for photos
  function slip(g, c, lines, title){ c.width = 760; c.height = 220 + lines.length * 62; g.fillStyle = '#8b8f86'; g.fillRect(0, 0, c.width, c.height); g.save(); g.translate(c.width / 2, c.height / 2); g.rotate(-0.012); g.translate(-c.width / 2, -c.height / 2); g.fillStyle = '#fbfaf4'; g.fillRect(70, 40, 620, c.height - 80); g.fillStyle = '#222'; let y = 110; lines.forEach(([a, b], i) => { g.font = (i < 2 || /total|amount/i.test(a) ? 'bold ' : '') + '27px "Courier New",monospace'; if (!b){ g.textAlign = 'center'; g.fillText(a, 380, y); } else { g.textAlign = 'left'; g.fillText(a, 105, y, 340); g.textAlign = 'right'; g.fillText(b, 655, y, 400 - Math.min(160, a.length * 8)); } y += 62; }); g.restore(); }
  async function photo(f){
    const c = document.createElement('canvas'), g = c.getContext('2d'); if (f.draw === 'slip'){ slip(g, c, f.lines); return toBlob(c); }
    c.width = 1200; c.height = 800; const box = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
    const man = (x, y, s, k) => { g.fillStyle = '#d9a77f'; g.beginPath(); g.arc(x, y, 20 * s, 0, 7); g.fill(); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(x, y - 4 * s, 22 * s, Math.PI, 0); g.fill(); box(x - 26 * s, y + 20 * s, 52 * s, 82 * s, k); box(x - 22 * s, y + 102 * s, 18 * s, 70 * s, '#2b3440'); box(x + 4 * s, y + 102 * s, 18 * s, 70 * s, '#2b3440'); };
    if (f.draw === 'warehouse' || f.draw === 'crowd'){ const s = g.createLinearGradient(0, 0, 0, 560); s.addColorStop(0, '#5d6b74'); s.addColorStop(1, '#aab5b8'); g.fillStyle = s; g.fillRect(0, 0, 1200, 560); box(0, 560, 1200, 240, '#8d8a80');
      for (let i = 0; i < 5; i++) box(120 + i * 220, 40, 120, 14, '#fff6d8'); [0, 1].forEach(q => { const X = q ? 830 : 40; for (let r = 0; r < 4; r++){ box(X, 170 + r * 105, 330, 10, '#c8541f'); for (let b = 0; b < 5; b++) box(X + 10 + b * 64, 108 + r * 105, 54, 60, ['#c49a6c', '#b58653', '#d0ab80'][(b + r + q) % 3]); } box(X, 100, 10, 470, '#2f5d8a'); box(X + 320, 100, 10, 470, '#2f5d8a'); });
      if (f.draw === 'warehouse'){ box(470, 480, 190, 110, '#e0a21b'); box(500, 380, 110, 104, '#33393d'); box(512, 392, 86, 80, '#9fb9c4'); box(664, 330, 14, 260, '#33393d'); box(676, 578, 120, 10, '#33393d'); box(690, 500, 96, 76, '#c49a6c'); [510, 620].forEach(x => { g.fillStyle = '#1d1f21'; g.beginPath(); g.arc(x, 600, 34, 0, 7); g.fill(); }); man(400, 440, 1.2, '#e8711c'); }
      else { for (let i = 0; i < 7; i++) man(210 + i * 130, 440 + (i % 2) * 40, 1.15, ['#e8711c', '#2f6b4f', '#3a5f8a'][i % 3]); } }
    else { const s = g.createLinearGradient(0, 0, 0, 480); s.addColorStop(0, '#7fb2d6'); s.addColorStop(1, '#f3d9b1'); g.fillStyle = s; g.fillRect(0, 0, 1200, 480); box(0, 480, 1200, 320, '#2f6d86'); for (let i = 0; i < 26; i++) box((i * 173) % 1200, 500 + (i * 61) % 280, 90, 4, '#5b97ac'); box(140, 420, 760, 110, '#8c2f2a'); box(170, 390, 700, 30, '#e8e4da'); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) box(190 + i * 62, 300 + r * 30, 58, 27, ['#c8541f', '#2f6b4f', '#2f5d8a', '#d9a12b'][(i * 2 + r) % 4]); box(760, 270, 96, 120, '#f1efe8'); for (let i = 0; i < 4; i++) box(776 + i * 19, 290, 12, 12, '#44606e'); box(980, 120, 26, 420, '#b5482b'); box(760, 130, 360, 18, '#b5482b'); box(0, 690, 1200, 110, '#77736a'); for (let i = 0; i < 5; i++) man(160 + i * 90, 590, 1, ['#3a5f8a', '#7a3b52', '#2f6b4f'][i % 3]); }
    box(0, 752, 1200, 48, 'rgba(0,0,0,.6)'); g.fillStyle = '#fff'; g.font = '24px Helvetica,Arial,sans-serif'; g.fillText((f.caption || '') + '  (drawn sample picture)', 24, 784); return toBlob(c);
  }

  async function sheet(f){ await load('app/vendor/xlsx.full.min.js', () => window.XLSX); const b = window.XLSX.utils.book_new(); window.XLSX.utils.book_append_sheet(b, window.XLSX.utils.aoa_to_sheet([f.blocks[0][1]].concat(f.blocks[0][2])), 'Sheet1'); return new Blob([window.XLSX.write(b, {bookType: 'xlsx', type: 'array'})], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}); }
  const make = {pdf, word, photo, sheet};
  window.DEMO_DOCS = {
    signature,
    blob: f => { if (!memo.has(f.name)) memo.set(f.name, make[f.kind](f).catch(e => { memo.delete(f.name); throw e; })); return memo.get(f.name); },
    text: f => [f.title].concat((f.blocks || []).map(([k, a, b]) => k === 'kv' ? a.map(x => x.join(': ')).join('\n') : k === 'table' ? [a].concat(b).map(r => r.join(' | ')).join('\n') : Array.isArray(a) ? a.map(x => [].concat(x).join(' ')).join('\n') : a), (f.lines || []).map(x => x.join(' '))).filter(Boolean).join('\n'),
    // pictures for the “Try a sample” buttons
    receipt: async r => { const c = document.createElement('canvas'); slip(c.getContext('2d'), c, [[r.store.toUpperCase(), ''], ['RECEIPT ' + r.receipt_no, ''], ['Date', r.date]].concat(r.items.map(i => [i.qty + ' x ' + i.particulars, C.CUR + i.price.toFixed(2)]), [['TOTAL', C.CUR + r.total.toFixed(2)]])); return new File([await toBlob(c)], 'Receipt_' + r.receipt_no + '.png', {type: 'image/png'}); },
    sheetPhoto: async names => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 900; c.height = 1150; g.fillStyle = '#8b8f86'; g.fillRect(0, 0, 900, 1150); g.fillStyle = '#fdfdf9'; g.fillRect(40, 40, 820, 1070); g.fillStyle = '#222'; g.font = 'bold 34px Helvetica'; g.textAlign = 'center'; g.fillText('ATTENDANCE SHEET', 450, 120); g.textAlign = 'left'; names.forEach((n, i) => { const y = 220 + i * 74; g.strokeStyle = '#aaa'; g.strokeRect(80, y - 48, 740, 74); g.font = '24px Helvetica'; g.fillStyle = '#222'; g.fillText((i + 1) + '.', 95, y); g.font = '30px "Snell Roundhand","Segoe Script","Brush Script MT",cursive'; g.fillStyle = '#1c2a5e'; g.fillText(n.name, 140, y, 330); g.fillText(n.name.split(' ').pop(), 560, y, 240); }); return new File([await toBlob(c)], 'Signed_attendance_sheet.png', {type: 'image/png'}); }
  };
})();
