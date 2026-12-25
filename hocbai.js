'use strict';
// GIỜ HỌC: nhắc đến giờ theo lịch, đếm ngược giờ học và giờ nghỉ, ghi lại số phút đã học. Chạy trong máy, không cần khóa AI.
// 1 Dữ liệu | 2 Chuông và lời nhắc | 3 Buổi học | 4 Lịch nhắc | 5 Nhịp đếm | 6 Màn hình | 7 Lệnh
const hocBai = (() => {
  // ---------- 1. Dữ liệu ----------
  const PHUT = 6e4, MON = ['Toán', 'Ngữ văn', 'Tiếng Anh', 'KHTN', 'Tin học', 'Công nghệ', 'Lịch sử', 'Địa lí', 'Đọc sách', 'Bài tập về nhà'], THU = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], TT = [1, 2, 3, 4, 5, 6, 0];
  const S = { lich: [], nk: {}, dang: null, hoan: null, xong: {}, truoc: { mon: 'Toán', hoc: 25, nghi: 5, luot: 2 }, ...doc('robot.hocbai', {}) }; if (S.dang) S.dang.luc = 0;
  const luu = () => ghi('robot.hocbai', S), hai = x => String(x).padStart(2, '0'), ngay = (d = new Date()) => `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`, lui = i => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - i); return d; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), so = (v, a, b, m) => { const n = Math.round(Number(v)); return v == null || v === '' || !Number.isFinite(n) ? m : kep(n, a, b); };
  const chuan = o => ({ mon: String(o.mon || '').trim().slice(0, 20) || 'Học bài', hoc: so(o.hoc, 1, 60, 25), nghi: so(o.nghi, 0, 20, 5), luot: so(o.luot, 1, 6, 1) }), homNay = () => Math.floor((S.nk[ngay()] || 0) + .05);
  const chuoi = () => { let i = (S.nk[ngay()] || 0) >= 10 ? 0 : 1, n = 0; while ((S.nk[ngay(lui(i))] || 0) >= 10) { n++; i++; } return n; };      // số ngày liền học từ 10 phút
  const tenNgay = a => a.length === 7 ? 'Mỗi ngày' : [1, 2, 3, 4, 5].every(x => a.includes(x)) && a.length === 5 ? 'Thứ 2 đến thứ 6' : TT.filter(x => a.includes(x)).map(x => THU[x]).join(', '), kieu = o => `${o.hoc} phút${o.luot > 1 ? ` × ${o.luot} lượt${o.nghi ? `, nghỉ ${o.nghi} phút` : ''}` : ''}`;

  // ---------- 2. Chuông và lời nhắc ----------
  let am = null, tieng = 0; addEventListener('pointerdown', () => { try { am ??= new AudioContext(); am.resume(); } catch {} }, true);
  function reo(not = [659, 784, 1047, 784, 1047]) { tieng++; navigator.vibrate?.([200, 120, 200]); if (!am) return; am.resume?.(); not.forEach((f, i) => { const t = am.currentTime + .05 + i * .24, v = am.createGain(); v.connect(am.destination); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.35, t + .02); v.gain.exponentialRampToValueAtTime(.001, t + .7); for (const [k, a] of [[1, 1], [2, .25]]) { const o = am.createOscillator(), g = am.createGain(); g.gain.value = a; o.frequency.value = f * k; o.connect(g); g.connect(v); o.start(t); o.stop(t + .75); } }); }
  function noiRa(chu, not) { reo(not); setTimeout(() => live.san ? nhanLiveRang(`Hệ thống giờ học báo: "${chu}" Hãy nói lại đúng ý này bằng một hai câu ngắn, vui vẻ.`) : noi(chu), not === false ? 0 : 1300); }

  // ---------- 3. Buổi học ----------
  let chuong = null, kq = null;
  const khoa = () => !!S.dang && S.dang.pha === 'hoc' && !S.dang.dung, conLai = () => { const d = S.dang; return d ? Math.max(0, d.het - (d.dung || Date.now())) : 0; };
  function batDau(o) { const c = chuan(o); chuong = null; S.hoan = null; S.truoc = c; S.dang = { ...c, i: 1, pha: 'hoc', het: Date.now() + c.hoc * PHUT, luc: Date.now(), dung: 0, da: 0 }; luu(); moGh('chay'); noiRa(`Bắt đầu học ${c.mon} ${c.hoc} phút nhé. Mình canh giờ cho bạn.`, [523, 784]); }
  function sangPha() {
    const d = S.dang, cuoi = d.i >= d.luot; if (d.pha === 'hoc' && cuoi) return ketThuc(true);
    if (d.pha === 'hoc' && d.nghi) { d.pha = 'nghi'; d.het = Date.now() + d.nghi * PHUT; noiRa(`Hết lượt ${d.i} rồi, bạn giỏi lắm! Nghỉ ${d.nghi} phút, đứng dậy uống nước và nhìn ra xa nhé.`, [1047, 784, 659]); }
    else { d.i++; d.pha = 'hoc'; d.het = Date.now() + d.hoc * PHUT; noiRa(`Vào lượt ${d.i} thôi, học tiếp ${d.hoc} phút nào.`); } d.luc = Date.now(); luu(); moGh('chay');
  }
  function ketThuc(du) {
    const d = S.dang; if (!d) return; const p = Math.floor(d.da + .05); S.dang = null; kq = { mon: d.mon, phut: p, du }; luu(); if (p >= 5) thuAo.thuong(p); moGh('xong'); bieuCam('vui', 3000);
    noiRa(du ? `Hoan hô! Bạn đã học xong ${d.mon}, tổng cộng ${p} phút. Hôm nay bạn học được ${homNay()} phút rồi.` : `Mình dừng buổi học ở đây. Bạn đã học được ${p} phút.`, du ? [523, 659, 784, 1047, 784, 1047] : [784, 523]);
  }
  function tamDung(b) { const d = S.dang; if (!d || !!d.dung === b) return; if (b) d.dung = Date.now(); else { d.het += Date.now() - d.dung; d.dung = 0; d.luc = Date.now(); d.nhac = 0; } luu(); if (mo && man === 'chay') ve(); }

  // ---------- 4. Lịch nhắc ----------
  function henLuc(l) { const d = new Date(), [g, p] = l.gio.split(':'); d.setHours(+g, +p, 0, 0); return +d; }
  function xemLich(n) {
    if (S.hoan && n >= S.hoan.luc) { const o = S.hoan; S.hoan = null; luu(); if (n - o.luc < 30 * PHUT) return reoChuong(o); }
    const k = ngay(), t = new Date().getDay(); for (const l of S.lich) {
      if (!l.bat || !l.ngay.includes(t)) continue; const m = henLuc(l), a = S.xong[l.id] || '';
      if (n >= m && n < m + 30 * PHUT && a !== k) { S.xong[l.id] = k; luu(); return reoChuong(l); }
      if (n < m && m - n <= 5 * PHUT && m - n > 2 * PHUT && a !== k && a !== k + 's') { S.xong[l.id] = k + 's'; luu(); noiRa(`Còn ${Math.ceil((m - n) / PHUT)} phút nữa đến giờ học ${l.mon}. Bạn chuẩn bị sách vở nhé.`, [784, 988]); }
    }
  }
  function reoChuong(o) { chuong = { ...chuan(o), lan: 0, sau: 0, tu: Date.now() }; }
  function nhacLai(p) { if (!chuong) return; S.hoan = { ...chuan(chuong), luc: Date.now() + p * PHUT }; chuong = null; luu(); dong(); bao(`${p} phút nữa mình nhắc lại.`); }
  function themLich(o) {
    const l = { id: o.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ...chuan(o), gio: o.gio, ngay: o.ngay?.length ? [...o.ngay] : [0, 1, 2, 3, 4, 5, 6], bat: true }, i = S.lich.findIndex(x => x.id === l.id); if (i < 0) S.lich.push(l); else S.lich[i] = l;
    S.lich.sort((a, b) => a.gio < b.gio ? -1 : 1); S.xong[l.id] = Date.now() - henLuc(l) >= PHUT ? ngay() : ''; luu(); return l;                 // giờ đã qua trong hôm nay thì chờ lần sau
  }
  const xoaLich = id => { S.lich = S.lich.filter(l => l.id !== id); delete S.xong[id]; luu(); };

  // ---------- 5. Nhịp đếm: tính theo đồng hồ thật nên không lệch ----------
  let luuSau = 0;
  function nhip() {
    if (!$('mo').hidden) return; const n = Date.now(), d = S.dang;
    if (d) {
      if (d.dung) { if (!d.nhac && n - d.dung > 5 * PHUT) { d.nhac = 1; noiRa('Mình tạm dừng 5 phút rồi. Học tiếp nhé?', [784, 988]); } }
      else {
        const a = d.luc || n; if (d.pha === 'hoc') { const p = kep(Math.min(n, d.het) - a, 0, 65e3) / PHUT; if (p) { d.da += p; S.nk[ngay()] = (S.nk[ngay()] || 0) + p; } } d.luc = n;
        if (n - d.het > 10 * PHUT) { S.dang = null; luu(); bao('Buổi học trước đã hết giờ lúc mình đang tắt.', 7000); if (mo) moGh('nha'); }      // app bị tắt quá lâu
        else if (n >= d.het) sangPha(); else if (n > luuSau) { luuSau = n + 10000; luu(); }
      }
    } else if (chuong) {
      if (n - chuong.tu > 30 * PHUT) { chuong = null; if (man === 'chuong') dong(); } else if (n >= chuong.sau && chuong.lan < 8) { chuong.lan++; chuong.sau = n + 40000; if (!mo || man !== 'chuong') moGh('chuong'); noiRa(chuong.lan === 1 ? `Đến giờ học ${chuong.mon} rồi! Mình cùng học ${chuong.hoc} phút nhé.` : `Bạn ơi, đến giờ học ${chuong.mon} rồi. Bấm Bắt đầu học nhé.`); }
    } else xemLich(n);
    if (mo && man === 'chay') veGiay();
  }

  // ---------- 6. Màn hình ----------
  let mo = false, man = 'nha', sua = null, hoiDung = false, giayCu = '';
  const nutSo = (ten, k, v, dv) => `<div class="ghso"><span>${ten}</span><button data-so="${k}" data-d="-1" aria-label="Bớt ${ten}">−</button><b data-v="${k}">${v}</b><small>${dv}</small><button data-so="${k}" data-d="1" aria-label="Thêm ${ten}">+</button></div>`;
  const chonMon = v => `<label class="ghmon">Môn<input type="text" id="ghmon" maxlength="20" autocomplete="off" value="${esc(v)}"></label><div class="ghchip">${MON.map(m => `<button data-mon="${m}" aria-pressed="${m === v}">${m}</button>`).join('')}</div>`;
  const boSo = o => nutSo('Học', 'hoc', o.hoc, 'phút') + nutSo('Nghỉ', 'nghi', o.nghi, 'phút') + nutSo('Số lượt', 'luot', o.luot, 'lượt');
  function ve() {
    const V = $('ghm'); $('gh').dataset.man = man; giayCu = ''; if (man === 'nha') {
      const ds = [6, 5, 4, 3, 2, 1, 0].map(i => { const d = lui(i); return [i ? THU[d.getDay()] : 'Nay', Math.floor((S.nk[ngay(d)] || 0) + .05)]; }), max = Math.max(30, ...ds.map(x => x[1])), c = chuoi();
      V.innerHTML = `<header><h2>Giờ học</h2><button data-v2="dong">Thoát</button></header><div class="ghcot"><section class="gho"><div class="ghdau"><h3>Học ngay</h3><button class="chinh" data-v2="hocngay">Bắt đầu học</button></div>${boSo(S.truoc)}${chonMon(S.truoc.mon)}</section>
        <div class="ghcot2"><section class="gho"><h3>Lịch nhắc học</h3>${S.lich.length ? '' : '<p>Chưa có lịch. Thêm giờ học để Tí tự nhắc bé mỗi ngày.</p>'}<div class="ghds">${S.lich.map(l => `<div class="${l.bat ? '' : 'tat'}"><button data-sua="${l.id}"><b>${l.gio}</b><span>${esc(l.mon)}<small>${tenNgay(l.ngay)} · ${kieu(l)}</small></span></button><input type="checkbox" data-bat="${l.id}" ${l.bat ? 'checked' : ''} aria-label="Bật nhắc ${esc(l.mon)} lúc ${l.gio}"></div>`).join('')}</div><button data-v2="them">Thêm giờ học</button></section>
        <section class="gho"><h3>7 ngày qua</h3><div class="ghbd">${ds.map(([t, p]) => `<div><b>${p || ''}</b><i style="height:${Math.round(p / max * 64) + 2}px"></i><span>${t}</span></div>`).join('')}</div><p>Hôm nay ${homNay()} phút.${c > 1 ? ` Đã học ${c} ngày liền!` : ''}</p></section></div></div>`;
    } else if (man === 'sua') V.innerHTML = `<header><h2>${sua.id ? 'Sửa giờ học' : 'Thêm giờ học'}</h2><button data-v2="nha">Quay lại</button></header><div class="ghcot"><section class="gho"><label class="ghmon">Giờ nhắc<input type="time" id="ghgio" value="${sua.gio}"></label><div class="ghchip ghngay" role="group" aria-label="Các ngày nhắc">${TT.map(x => `<button data-ngay="${x}" aria-pressed="${sua.ngay.includes(x)}">${THU[x]}</button>`).join('')}</div>${boSo(sua)}</section><section class="gho">${chonMon(sua.mon)}<p id="ghloi" aria-live="polite"></p><div class="hang"><button class="chinh" data-v2="luu">Lưu</button>${sua.id ? '<button data-v2="xoa">Xóa lịch này</button>' : ''}</div></section></div>`;
    else if (man === 'chuong') V.innerHTML = `<div class="ghgiua"><div class="ghmat reo"><i></i><i></i></div><h1>Đến giờ học ${esc(chuong?.mon || '')} rồi!</h1><p>${chuong ? kieu(chuong) : ''}</p><div class="hang"><button class="chinh to" data-v2="hocchuong">Bắt đầu học</button><button data-v2="lai5">Nhắc lại sau 5 phút</button><button data-v2="boqua">Hôm nay nghỉ</button></div></div>`;
    else if (man === 'xong') V.innerHTML = `<div class="ghgiua"><div class="ghmat vui"><i></i><i></i></div><h1>${kq.du ? 'Hoan hô, xong rồi!' : 'Đã dừng buổi học'}</h1><p>${esc(kq.mon)}: ${kq.phut} phút. Hôm nay: ${homNay()} phút.${kq.phut >= 5 && thuAo.coThu ? ' Thú ảo cũng được thưởng nè!' : ''}</p><div class="hang"><button class="chinh to" data-v2="dong">Xong</button><button data-v2="nha">Xem giờ học</button>${thuAo.coThu ? '<button data-v2="thu">Chơi với thú</button>' : ''}</div></div>`;
    else {
      const d = S.dang; if (!d) { man = 'nha'; return ve(); } const hoc = d.pha === 'hoc';
      V.innerHTML = `<div class="ghnut">${hoiDung ? '<span>Dừng buổi học luôn?</span><button data-v2="dungthat">Dừng luôn</button><button class="chinh" data-v2="thoi">Học tiếp</button>' : `<button data-v2="dung">${d.dung ? 'Học tiếp' : 'Tạm dừng'}</button>${hoc ? '' : `<button data-v2="vao">Học luôn</button>${thuAo.coThu ? '<button data-v2="thu">Chơi với thú</button>' : ''}`}<button data-v2="noi">${live.bat ? 'Kết thúc nói' : 'Nói'}</button><button data-v2="cung">Tí ngồi cùng</button><button data-v2="hoidung">Kết thúc sớm</button>`}</div>
        <div class="ghtrai ${d.dung ? 'dung' : d.pha}"><div class="ghmat ${hoc && !d.dung ? 'chu' : 'vui'}"><i></i><i></i></div><b>${esc(d.mon)}</b><span>${d.dung ? 'Đang tạm dừng' : hoc ? 'Đang học' : 'Giờ nghỉ'}</span><small>Lượt ${d.i}/${d.luot}</small></div><div class="ghphai"><canvas id="ghled" role="timer"></canvas><div class="ghvach"><i></i></div></div>`; veGiay();
    }
  }
  function veGiay() {
    const d = S.dang, c = $('ghled'); if (!d || !c) return; const s = Math.ceil(conLai() / 1000), W = c.clientWidth, H = c.clientHeight, k = [s, W, H, d.dung].join(); if (k === giayCu || !W) return; giayCu = k;
    const r = Math.min(3, devicePixelRatio || 1), g = c.getContext('2d'), mau = d.dung ? '#ffb31a' : d.pha === 'hoc' ? '#36b4ff' : '#35ff5a', q = .56, h = Math.min(H * .94, W * .96 / (q * 4.94 + .08)), w = h * q, a = w * .22, ho = w * .5; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); g.translate((W - 4 * w - 2 * a - ho) / 2, (H - h) / 2); g.transform(1, 0, -.08, 1, h * .04, 0);
    let x = 0; [s / 600 | 0, (s / 60 | 0) % 10, -1, s % 60 / 10 | 0, s % 10].forEach((n, i) => { if (n < 0) { g.fillStyle = g.shadowColor = mau; g.shadowBlur = w * .15; for (const y of [.3, .7]) { g.beginPath(); g.arc(x + ho / 2, h * y, w * .095, 0, 7); g.fill(); } g.shadowBlur = 0; x += ho; } else { dongHo.veSo(g, x, 0, w, h, n, mau); x += w + (i % 3 ? 0 : a); } });
    c.setAttribute('aria-label', `Còn ${s / 60 | 0} phút ${s % 60} giây`); const v = document.querySelector('.ghvach i'); v.style.width = 100 * (1 - conLai() / PHUT / (d.pha === 'hoc' ? d.hoc : d.nghi)) + '%'; v.style.background = mau;
  }
  function moGh(m) { if (!mo) { if (beCa.mo) beCa.lenh('dong'); dongHo.dong(); thuAo.dong(); dungHan(); mo = true; $('bang').hidden = true; $('gh').hidden = false; document.body.classList.add('xemca'); } hoiDung = false; man = m || (S.dang ? 'chay' : chuong ? 'chuong' : 'nha'); ve(); $('ghm').scrollTop = 0; }
  function dong() { if (!mo) return; mo = false; $('gh').hidden = true; document.body.classList.remove('xemca'); }
  function bam(e) {
    const b = e.target.closest('button,input[type=checkbox]'); if (!b) return; const D = b.dataset, o = man === 'sua' ? sua : S.truoc;
    if (D.so) { const buoc = D.so === 'luot' ? 1 : 5, [a, z] = { hoc: [5, 60], nghi: [0, 20], luot: [1, 6] }[D.so]; o[D.so] = kep((Math.round(o[D.so] / buoc) + +D.d) * buoc, a, z); $('ghm').querySelector(`[data-v="${D.so}"]`).textContent = o[D.so]; return; }
    if (D.mon) { o.mon = $('ghmon').value = D.mon; for (const x of $('ghm').querySelectorAll('[data-mon]')) x.setAttribute('aria-pressed', x === b); return; }
    if (D.ngay) { const x = +D.ngay; sua.ngay = sua.ngay.includes(x) ? sua.ngay.filter(y => y !== x) : [...sua.ngay, x]; b.setAttribute('aria-pressed', sua.ngay.includes(x)); return; }
    if (D.bat) { const l = S.lich.find(x => x.id === D.bat); l.bat = b.checked; if (l.bat && Date.now() - henLuc(l) >= PHUT) S.xong[l.id] = ngay(); luu(); return ve(); }
    if (D.sua) { const l = S.lich.find(x => x.id === D.sua); sua = { ...l, ngay: [...l.ngay] }; return moGh('sua'); }
    ({ dong, nha: () => moGh('nha'), them: () => { sua = { ...S.truoc, gio: '19:00', ngay: [1, 2, 3, 4, 5] }; moGh('sua'); }, hocngay: () => batDau({ ...S.truoc, mon: $('ghmon').value }), hocchuong: () => chuong && batDau(chuong), lai5: () => nhacLai(5), boqua: () => { chuong = null; dong(); bao('Hôm nay nghỉ nhé, hẹn bạn lần sau.'); },
      luu: () => { const g = $('ghgio').value; if (!g || !sua.ngay.length) return $('ghloi').textContent = !g ? 'Chọn giờ nhắc trước nhé.' : 'Chọn ít nhất một ngày nhé.'; themLich({ ...sua, gio: g, mon: $('ghmon').value }); moGh('nha'); }, xoa: () => { xoaLich(sua.id); moGh('nha'); },
      dung: () => tamDung(!S.dang?.dung), vao: () => { if (S.dang) { tamDung(false); sangPha(); } }, noi: () => { $('noi').click(); setTimeout(() => mo && man === 'chay' && ve(), 300); }, cung: () => canhDien.lamViec(), hoidung: () => { hoiDung = true; ve(); }, thoi: () => { hoiDung = false; ve(); }, dungthat: () => ketThuc(false), thu: () => thuAo.lenh('mo') })[D.v2]?.();
  }

  // ---------- 7. Lệnh cho giọng nói và AI ----------
  const chan = () => `Đang giờ học ${S.dang.mon}, còn ${Math.ceil(conLai() / PHUT)} phút nữa. Học xong mình chơi nhé!`;
  function ke() {
    const d = S.dang; return (d ? `${d.dung ? 'Buổi học đang tạm dừng' : d.pha === 'hoc' ? 'Đang trong giờ học' : 'Đang trong giờ nghỉ'}: môn ${d.mon}, lượt ${d.i}/${d.luot}, còn ${Math.ceil(conLai() / PHUT)} phút.${khoa() ? ' Lúc này chỉ giúp việc học, gợi ý từng bước chứ không đọc luôn đáp án, không rủ chơi.' : ''}` : chuong ? `Đang reo chuông nhắc giờ học ${chuong.mon}.` : 'Hiện không có buổi học nào.')
      + ` Hôm nay đã học ${homNay()} phút.${S.hoan ? ` Sẽ nhắc lại ${S.hoan.mon} sau ${Math.max(1, Math.ceil((S.hoan.luc - Date.now()) / PHUT))} phút.` : ''} Lịch nhắc: ${S.lich.map(l => `${l.gio} ${l.mon} (${tenNgay(l.ngay)}, ${kieu(l)}${l.bat ? '' : ', đang tắt'})`).join('; ') || 'chưa có'}.`;
  }
  const docNgay = s => { const q = boDau(String(s || '')), r = new Set(); if (/cn|chu nhat/.test(q)) r.add(0); for (const m of q.matchAll(/[2-7]/g)) r.add(m[0] - 1); return [...r]; }, docGio = s => { const m = String(s || '').match(/^\s*(\d{1,2})\s*[:hg]\s*(\d{1,2})?/i); return m && m[1] < 24 && (m[2] || 0) < 60 ? `${hai(m[1])}:${hai(m[2] || 0)}` : ''; };
  function lenh(v, a = {}) {
    if (v === 'hoi') return ke(); if (v === 'dong') { dong(); return 'Đã đóng màn hình giờ học.' + (S.dang ? ' Đồng hồ vẫn đang đếm.' : ''); } if (v === 'mo') { moGh(); return ke(); }
    if (v === 'bat_dau') { if (S.dang) { moGh('chay'); return 'Đang có buổi học rồi. ' + ke(); } batDau({ mon: a.mon || chuong?.mon || S.truoc.mon, hoc: a.hoc ?? chuong?.hoc ?? S.truoc.hoc, nghi: a.nghi ?? S.truoc.nghi, luot: a.luot ?? (a.hoc ? 1 : chuong?.luot ?? S.truoc.luot) }); return 'Đã bắt đầu. ' + ke(); }
    if (v === 'them_lich') { const g = docGio(a.gio); if (!g) return 'Chưa rõ giờ nhắc, hãy hỏi lại giờ.'; const l = themLich({ ...a, gio: g, ngay: docNgay(a.ngay) }); if (!S.dang && !chuong) moGh('nha'); return `Đã đặt lịch ${l.mon} lúc ${l.gio}, ${tenNgay(l.ngay)}, ${kieu(l)}.`; }
    if (v === 'xoa_lich') { const g = docGio(a.gio), m = boDau(String(a.mon || '')), ds = S.lich.filter(l => (g || m) && (!g || l.gio === g) && (!m || boDau(l.mon) === m)); if (ds.length !== 1) return ds.length ? 'Có nhiều lịch giống vậy, hãy hỏi rõ giờ nào.' : 'Không thấy lịch này. ' + ke(); xoaLich(ds[0].id); if (mo && man === 'nha') ve(); return `Đã xóa lịch ${ds[0].mon} lúc ${ds[0].gio}.`; }
    if (v === 'nhac_lai') { if (!chuong) return 'Hiện không có chuông nào đang reo.'; const p = so(a.hoc, 1, 30, 5); nhacLai(p); return `Sẽ nhắc lại sau ${p} phút.`; }
    if (!S.dang) return 'Hiện không có buổi học nào.'; if (v === 'tam_dung' || v === 'tiep_tuc') { tamDung(v === 'tam_dung'); moGh('chay'); return ke(); }
    if (v === 'ket_thuc') { moGh('chay'); hoiDung = true; ve(); return 'Đã hiện câu hỏi trên màn hình. Người học phải bấm Dừng luôn thì buổi học mới kết thúc.'; } return ke();
  }
  // Câu nói khi không dùng AI trực tiếp. Trả về lời đáp, hoặc null nếu câu không liên quan
  function nghe2(cau) {
    const c = cau.toLowerCase().normalize('NFC'), co = (...t) => t.some(x => coTu(cau, x)), mon = MON.find(m => coTu(cau, m)) || (co('văn') ? 'Ngữ văn' : co('anh văn') ? 'Tiếng Anh' : ''), ph = c.match(/(\d+)\s*phút/), gio = c.match(/(\d{1,2})\s*(?:giờ|h|:)\s*(\d{1,2}|rưỡi)?(?!\s*phút nữa)/);
    if (S.dang) { if (co('tạm dừng', 'tạm nghỉ')) { lenh('tam_dung'); return 'Mình tạm dừng đồng hồ rồi.'; } if (co('học tiếp', 'tiếp tục')) { lenh('tiep_tuc'); return 'Mình học tiếp nào!'; } if (co('kết thúc', 'thôi học', 'nghỉ học')) { lenh('ket_thuc'); return 'Bạn bấm Dừng luôn nếu muốn nghỉ nhé.'; } if (co('còn bao lâu', 'còn mấy phút', 'bao nhiêu phút')) return `Còn ${Math.ceil(conLai() / PHUT)} phút nữa.`; if (khoa() && co('thú ảo', 'nuôi thú', 'thú cưng', 'chọn thú', 'bể cá', 'hồ cá', 'nuôi cá', 'câu cá', 'xem cá', 'đại dương')) return chan(); }
    if (chuong && co('nhắc lại', 'lát nữa', 'chút nữa')) { nhacLai(5); return 'Năm phút nữa mình nhắc lại nhé.'; } if (chuong && co('bắt đầu', 'học thôi', 'học luôn')) { lenh('bat_dau'); return ''; }
    if (!co('giờ học', 'học bài', 'hẹn giờ', 'lịch học', 'nhắc học', 'bắt đầu học', 'nhắc mình học', 'nhắc em học', 'nhắc con học') && !(ph && /(?<!khoa )học/.test(c))) return null;
    if (gio && co('nhắc', 'hẹn giờ', 'lịch học', 'đặt lịch')) { let g = +gio[1]; if (g < 12 && co('tối', 'chiều')) g += 12; if (g < 24) { lenh('them_lich', { gio: `${g}:${gio[2] === 'rưỡi' ? 30 : gio[2] || 0}`, mon, hoc: ph?.[1] }); return `Mình sẽ nhắc bạn học ${mon || 'bài'} lúc ${g} giờ${gio[2] ? ` ${gio[2] === 'rưỡi' ? 30 : gio[2]}` : ''} mỗi ngày.`; } }
    if (ph) { if (S.dang) { moGh('chay'); return `Mình đang canh giờ môn ${S.dang.mon} rồi.`; } lenh('bat_dau', { mon: mon || 'Học bài', hoc: ph[1] }); return ''; } moGh(); return S.dang ? ke().split('. ')[0] + '.' : 'Bạn chọn môn rồi bấm Bắt đầu học nhé.';
  }
  function gan() { if (gan.xong) return; gan.xong = true; $('hocb').onclick = () => moGh(); $('ghm').addEventListener('click', bam); $('ghm').addEventListener('input', e => { if (e.target.id === 'ghmon') { (man === 'sua' ? sua : S.truoc).mon = e.target.value; for (const x of $('ghm').querySelectorAll('[data-mon]')) x.setAttribute('aria-pressed', x.dataset.mon === e.target.value); } if (e.target.id === 'ghgio') sua.gio = e.target.value; }); setInterval(nhip, 500); }
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan(); addEventListener('resize', () => { if (mo && man === 'chay') veGiay(); }); addEventListener('pagehide', luu); document.addEventListener('visibilitychange', () => { if (document.hidden) luu(); else nhip(); });
  const con = () => S.dang && { mon: S.dang.mon, pha: S.dang.pha, dung: !!S.dang.dung, giay: Math.ceil(conLai() / 1000) };
  return { con, lenh, ke, dong, khoa, chan, nghe: nghe2, get mo() { return mo; }, thu: { S, nhip, get tieng() { return tieng; }, get man() { return man; }, get chuong() { return chuong; } } };
})();
