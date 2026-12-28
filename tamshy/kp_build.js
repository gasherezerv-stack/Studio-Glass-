/* StudioGlass — КП на 2 страницы (white-label).
   Бренд, цвета и реквизиты берутся из brands.js:
   там определены BRANDS, ACTIVE_BRAND и brandInfo(). */
function kpT(s){ return (typeof tr === 'function') ? tr(String(s == null ? '' : s)) : String(s == null ? '' : s); }
function kpLower(s){ var v = String(s == null ? '' : s).toLowerCase(); return (typeof tr === 'function') ? tr(v) : v; }
function fmtMoney(n){ return Math.round(n).toLocaleString('ru-RU').replace(/,/g,' ') + ' ₸'; }
function kpDateStr(){
  const d = new Date();
  const pad = n => String(n).padStart(2,'0');
  return `${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function kpPanels(){
  const s = state;
  if(s.type === 'penta'){
    return [{w:+s.pe.a||0},{w:+s.pe.door||0},{w:+s.pe.b||0}].filter(p=>p.w>0);
  }
  let panels = (sideData('A').panels || []).slice();
  if(s.type === 'corner') panels = panels.concat(sideData('B').panels || []);
  return panels.filter(p=>p.w>0);
}

function kpData(){
  const s = state, H = +s.H || 0;
  const panels = kpPanels();
  const area = panels.reduce((a,p)=>a + p.w * H, 0) / 1e6;
  const price = +s.f.pricePerM2 || 0;
  const hw = +s.f.hardwareCost || 0;
  const work = +s.f.workCost || 0;
  return { area, panels, price, hw, work, total: area*price + hw + work };
}

function updateKP(){
  const el = $('kpCalc');
  if(!el) return;
  const d = kpData();
  el.innerHTML = kpT('Площадь стекла:') + ' <b>' + d.area.toFixed(2) + '</b> м² · ' +
    kpT('Закалённое стекло:') + ' <b>' + fmtMoney(d.area * d.price) + '</b> · ' +
    kpT('Фурнитура:') + ' <b>' + fmtMoney(d.hw) + '</b> · ' +
    kpT('Работа:') + ' <b>' + fmtMoney(d.work) + '</b><br>' +
    kpT('Итого:') + ' <b>' + fmtMoney(d.total) + '</b>';
}
function makeKPDoc(){
  const s = state, d = kpData(), B = brandInfo();

  if(!(d.area > 0) || !d.panels.length) throw new Error(kpT('Введите размеры кабины.'));
  if(!(d.price > 0)) throw new Error(kpT('Укажите цену стекла за м².'));

  const ns = window.jspdf;
  if(!ns || !ns.jsPDF) throw new Error(kpT('Не загрузилась библиотека jsPDF.'));
  const doc = new ns.jsPDF({ unit:'pt', format:'a4' });

  doc.addFileToVFS('DejaVuSans.ttf', PDF_FONTS.DejaVuSans);
  doc.addFont('DejaVuSans.ttf', 'DejaVuSans', 'normal');
  doc.addFileToVFS('DejaVuSans-Bold.ttf', PDF_FONTS.DejaVuSansBold);
  doc.addFont('DejaVuSans-Bold.ttf', 'DejaVuSans', 'bold');
  doc.addFileToVFS('DejaVuSerif-Bold.ttf', PDF_FONTS.DejaVuSerifBold);
  doc.addFont('DejaVuSerif-Bold.ttf', 'DejaVuSerifBold', 'bold');

  const FONT_SANS = 'DejaVuSans';
  const FONT_SERIF = 'DejaVuSerifBold';
  const gold = B.gold, cream = B.cream, muted = B.muted, border = B.border;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  const BANDS = 90;
  for(let i = 0; i < BANDS; i++){
    const t = i / (BANDS - 1);
    doc.setFillColor(
      Math.round(B.bgTop[0] + (B.bgBottom[0] - B.bgTop[0]) * t),
      Math.round(B.bgTop[1] + (B.bgBottom[1] - B.bgTop[1]) * t),
      Math.round(B.bgTop[2] + (B.bgBottom[2] - B.bgTop[2]) * t));
    doc.rect(0, i * pageH / BANDS, pageW, pageH / BANDS + 1, 'F');
  }
  doc.setFillColor(gold[0], gold[1], gold[2]);
  doc.rect(0, 0, pageW, 6, 'F');

  const marginX = 50;
  const tableX = marginX;
  const tableW = pageW - marginX * 2;
  const footerY = pageH - 82;
  const footerLineY = footerY - 20;

  let y = 70;
  doc.setTextColor(gold[0], gold[1], gold[2]);
  doc.setFont(FONT_SANS, 'bold');
  doc.setFontSize(20);
  doc.text(B.name.split('').join(' '), marginX, y);

  y += 34;
  doc.setTextColor(cream[0], cream[1], cream[2]);
  doc.setFont(FONT_SERIF, 'bold');
  doc.setFontSize(26);
  doc.text(kpT('Коммерческое предложение'), marginX, y);

  const headerBottom = y;

  const sizesTxt = d.panels.map(p=>Math.round(p.w) + '×' + Math.round(+s.H) + ' мм').join(' · ');
  const addr = String(s.f.address || '').trim();
  const notes = String(s.f.notes || '').trim();
  const rows = [
    [kpT('Клиент'), (String(s.f.client || '').trim() || '—')],
    ...(addr ? [[kpT('Адрес'), addr]] : []),
    [kpT('Тип кабины'), kpT(TYPE_N[s.type]) + ', ' + kpT(SYS_N[s.system])],
    [kpT('Размеры стёкол'), sizesTxt],
    [kpT('Закалённое стекло'), s.f.thick + ' мм, ' + kpLower(s.f.gcolor)],
    [kpT('Фурнитура'), kpLower(s.f.hcolor) + (s.f.handle && s.f.handle !== 'Без ручки' ? ', ' + kpT('ручка') + ' ' + kpLower(s.f.handle) : '')],
    [kpT('Система'), s.system === 'g' ? kpT('Система G') : kpT('Осевая')],
    ...(notes ? [[kpT('Заметки'), notes, true]] : [])
  ];

  const rowH = 38;
  const cardH = 150;
  const noteH = 28;
  doc.setFont(FONT_SANS, 'bold');
  doc.setFontSize(12.5);
  const rowLines = rows.map(r => {
    if(!r[2]) return null;
    let ls = doc.splitTextToSize(String(r[1]), tableW - 140);
    if(ls.length > 4){ ls = ls.slice(0, 4); ls[3] = ls[3].replace(/\s+$/,'') + '…'; }
    return ls;
  });
  const rowHs = rows.map((r,i) => r[2] ? Math.max(rowH, rowLines[i].length * 16 + 18) : rowH);
  const tableHeight = rowHs.reduce((a,b)=>a+b,0);
  const minGapA = 30, minGapB = 30, minGapC = 26;
  const fixedContent = tableHeight + cardH + noteH;
  const available = footerLineY - headerBottom - minGapA - minGapB - minGapC;
  const extra = Math.max(0, available - fixedContent);
  const gapA = minGapA + extra * 0.18;
  const gapB = minGapB + extra * 0.52;
  const gapC = minGapC + extra * 0.30;

  y = headerBottom + gapA;
  const tableStartY = y;

  doc.setDrawColor(border[0], border[1], border[2]);
  doc.setLineWidth(0.75);
  doc.setFontSize(12.5);
  let ty = tableStartY;
  rows.forEach((r, i) => {
    const rh = rowHs[i];
    doc.line(tableX, ty + rh, tableX + tableW, ty + rh);
    doc.setFont(FONT_SANS, 'normal');
    doc.setTextColor(muted[0], muted[1], muted[2]);
    doc.text(r[0], tableX, ty + rh - 13);
    doc.setFont(FONT_SANS, 'bold');
    doc.setTextColor(cream[0], cream[1], cream[2]);
    if(r[2]){
      const ls = rowLines[i];
      const blockH = (ls.length - 1) * 16 + 12;
      const baseY = ty + (rh - blockH) / 2 + 12;
      ls.forEach((ln, li) => doc.text(ln, tableX + tableW, baseY + li * 16, { align:'right' }));
    } else {
      doc.text(String(r[1]), tableX + tableW, ty + rh - 13, { align:'right' });
    }
    ty += rh;
  });

  y = tableStartY + tableHeight + gapB;
  const cardY = y;

  doc.setDrawColor(gold[0], gold[1], gold[2]);
  doc.setLineWidth(2.5);
  doc.roundedRect(tableX, cardY, tableW, cardH, 16, 16);
  doc.setLineWidth(0.75);
  doc.setFont(FONT_SANS, 'bold');
  doc.setFontSize(12);
  doc.setTextColor(muted[0], muted[1], muted[2]);
  doc.text(kpT('О Б Щ А Я   С Т О И М О С Т Ь'), tableX + tableW / 2, cardY + 46, { align:'center' });
  doc.setFont(FONT_SERIF, 'bold');
  doc.setFontSize(40);
  doc.setTextColor(gold[0], gold[1], gold[2]);
  doc.text(fmtMoney(d.total), tableX + tableW / 2, cardY + 104, { align:'center' });

  y = cardY + cardH + gapC;
  doc.setFont(FONT_SANS, 'normal');
  doc.setFontSize(11);
  doc.setTextColor(cream[0], cream[1], cream[2]);
  doc.text(kpT('✓ Замер и монтаж входят в стоимость. Гарантия 2 года · срок 4–5 рабочих дней.'), tableX, y);

  doc.setDrawColor(border[0], border[1], border[2]);
  doc.line(tableX, footerLineY, tableX + tableW, footerLineY);
  const footerLeft = [B.name];
  if (B.phone) footerLeft.push('Тел.: ' + B.phone);
  if (B.whatsapp) footerLeft.push('WhatsApp: ' + B.whatsapp);
  if (B.instagram) footerLeft.push('Instagram: ' + B.instagram);

  doc.setFont(FONT_SANS, 'bold');
  doc.setFontSize(15);
  doc.setTextColor(gold[0], gold[1], gold[2]);
  doc.text(footerLeft[0] || '', tableX, footerY);
  doc.setFontSize(12);
  doc.setTextColor(cream[0], cream[1], cream[2]);
  for (let i = 1; i < footerLeft.length; i++) doc.text(footerLeft[i], tableX, footerY + i * 19);

  doc.setFont(FONT_SANS, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(muted[0], muted[1], muted[2]);
  doc.text(kpDateStr(), tableX + tableW, footerY, { align:'right' });
  doc.text(kpT('Стр. 1 из 2'), tableX + tableW, footerY + 19, { align:'right' });
  doc.text('by gashe', tableX + tableW, footerY + 37, { align:'right' });

  /* ---------- Страница 2: технический чертёж ---------- */
  doc.addPage();
  const cv = $('cv');
  let img = null;
  try { img = cv.toDataURL('image/jpeg', 0.92); } catch(e) {}
  if(img){
    const iw = cv.width, ih = cv.height;
    const mg = 24;
    const availW = pageW - 2 * mg;
    const availH = pageH - 2 * mg - 18;
    const sc = Math.min(availW / iw, availH / ih);
    const w = iw * sc, h = ih * sc;
    const x = (pageW - w) / 2;
    const y2 = mg;
    doc.addImage(img, 'JPEG', x, y2, w, h);
  }
  doc.setFont(FONT_SANS, 'normal');
  doc.setFontSize(9);
  doc.setTextColor(120, 120, 120);
  doc.text(kpT('Стр. 2 из 2'), pageW / 2, pageH - 12, { align:'center' });

  return doc;
}

async function buildKP(){
  let doc;
  try {
    doc = makeKPDoc();
  } catch (e) {
    alert(e && e.message ? e.message : String(e));
    return;
  }
  const B = brandInfo();
  const fileName = 'KP_' + B.name.replace(/[^A-Za-z0-9]+/g, '_') + '_' + Date.now() + '.pdf';
  const blob = doc.output('blob');
  try {
    const file = new File([blob], fileName, { type:'application/pdf' });
    if(navigator.canShare && navigator.canShare({ files:[file] })){
      await navigator.share({ files:[file], title:kpT('Коммерческое предложение') + ' — ' + B.name });
      const st = document.getElementById('statusMsg');
      if(st) st.textContent = kpT('PDF готов. В меню «Поделиться» выберите WhatsApp и чат/номер.');
      return;
    }
  } catch (err) {
    if(err && err.name === 'AbortError') return;
  }
  doc.save(fileName);
  const st2 = document.getElementById('statusMsg');
  if(st2) st2.textContent = kpT('PDF сохранён в «Загрузки». Откройте WhatsApp и прикрепите файл.');
}

function syncBrandUi(){
  const B = brandInfo();
  const el = $('eyebrow');
  if(el) el.textContent = B.name;
  const root = document.documentElement;
  if(B.form){
    Object.keys(B.form).forEach(k => root.style.setProperty('--' + k, B.form[k]));
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if(meta && B.form && B.form.bg) meta.setAttribute('content', B.form.bg);
  document.title = B.name + ' — ' + kpT(B.title || 'Замер и КП');
}

window.addEventListener('load', () => {
  const btn = $('makeKP');
  if(btn) btn.addEventListener('click', buildKP);
  syncBrandUi();

  if(/[?&]test=kp/.test(location.search)){
    setTimeout(() => {
      try {
        const pm = location.search.match(/[?&]preset=(\d+)/);
        if(pm && typeof PRESETS !== 'undefined'){
          PRESETS[+pm[1]].set(state);
          if(typeof applyHardwarePrice === 'function') applyHardwarePrice(true);
          if(typeof render === 'function') render();
          if(typeof draw === 'function') draw();
        }
        if(!String(state.f.client || '').trim()) state.f.client = 'Иван';
        if(!String(state.f.address || '').trim()) state.f.address = 'Алматы, ул. Абая, 10';
        const doc = makeKPDoc();
        const meta = document.createElement('pre');
        meta.id = 'pdfmeta';
        meta.textContent = 'PAGES=' + doc.internal.getNumberOfPages();
        document.body.appendChild(meta);
        const b64 = doc.output('datauristring').split(',')[1];
        const pre = document.createElement('pre');
        pre.id = 'pdfb64';
        pre.textContent = 'BEGIN' + b64 + 'END';
        document.body.appendChild(pre);
      } catch (e) {
        const err = document.createElement('pre');
        err.id = 'pderr';
        err.textContent = 'ERR: ' + (e && e.stack ? e.stack : e);
        document.body.appendChild(err);
      }
    }, 800);
  }
});
