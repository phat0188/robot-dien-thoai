'use strict';
// MẶT TÍ: vẽ đôi mắt trên canvas, đổi mượt giữa các biểu cảm.
// 1 Bảng biểu cảm | 2 Nét vẽ | 3 Khung hình | 4 Vuốt, giữ, lắc | 5 Tự đổi khi rảnh | 6 Lệnh và bảng chọn
const matTi = (() => {
  // ---------- 1. Bảng biểu cảm ----------
  // w,h: rộng, cao (vmin) | cong: + hai đầu nhếch lên, - thành vòm cười | mi: mí trên che (0..1) | xeo: + mày chau phía mũi, - mày rủ | day: mí dưới | y, nga: dời, nghiêng | p: khác biệt của mắt bên phải màn hình
  const GOC = { w: 22, h: 36, n: 3, cong: 0, mi: 0, xeo: 0, day: 0, y: 0, nga: 0, may: 0, mayY: 0, ma: 0, dom: 1, k: 1 };
  const B = {
    thuong: ['Bình thường', {}],
    vui: ['Vui vẻ', { h: 9, w: 25, n: 14, cong: -13, y: 2, ma: .8, dom: 0 }],
    cuoi: ['Cười lớn', { h: 10, w: 27, n: 14, cong: -17, y: 1, ma: 1, dom: 0 }, 'cuoi'],
    yeu: ['Yêu thích', { w: 26, h: 28, ma: 1 }, 'tim', '#ff5f8f'],
    sao: ['Phấn khích', { w: 28, h: 28, may: 1, mayY: -2 }, 'sao', '#ffd23e'],
    la: ['Ngạc nhiên', { w: 27, h: 37, n: 2.2, may: 1, mayY: -3 }, 'la'],
    nhay: ['Nháy mắt', { ma: .7, p: { h: 7, w: 24, n: 14, cong: -9, y: 3, dom: 0 } }, 'nhay'],
    nguong: ['Ngượng ngùng', { h: 7, w: 21, n: 14, cong: 9, y: 4, ma: 1.6, dom: 0 }, 'nguong'],
    hat: ['Ca hát', { h: 8, w: 24, n: 14, cong: -11, y: 1, ma: .7, dom: 0 }, 'hat'],
    ngau: ['Ngầu', { w: 20, h: 14, y: -1 }, 'kinh'],
    tomo: ['Tò mò', { w: 21, h: 27, y: 4, mi: .1, may: 1, p: { w: 24, h: 38, y: -2, mi: 0, mayY: -3 } }, 'hoi'],
    buon: ['Buồn', { h: 31, mi: .2, xeo: -.26, y: 5, may: 1, dom: 1.2 }, 'buon', '#63a9ff'],
    khoc: ['Khóc', { h: 25, w: 24, mi: .16, xeo: -.24, y: 3, may: 1, dom: 1.5 }, 'khoc', '#5cb4ff'],
    gian: ['Giận dỗi', { h: 31, mi: .26, xeo: .3, y: 3, may: 1, mayY: 3 }, 'gian', '#ff6248'],
    so: ['Sợ', { w: 15, h: 22, n: 2.2, may: 1, xeo: -.05, mayY: -1 }, 'so', '#b99cff'],
    chong: ['Chóng mặt', { w: 28, h: 28 }, 'xoay', '#b6ec5a'],
    buonngu: ['Buồn ngủ', { h: 32, mi: .56, y: 3, dom: 0 }, 'gat'],
    ngu: ['Ngủ', { h: 5, w: 23, n: 14, cong: 6, y: 7, dom: 0, k: .6 }, 'ngu'],
    nghi: ['Suy nghĩ', { h: 26, mi: .22, y: 2, may: 1, p: { h: 34, mi: 0, y: -2, mayY: -3 } }, 'nghi'],
    nghe: ['Lắng nghe', { w: 24, h: 38 }, 'nghe'], noi: ['Đang nói', {}, 'noi'] };
  const CHON = ['vui', 'cuoi', 'yeu', 'sao', 'la', 'nhay', 'nguong', 'hat', 'ngau', 'tomo', 'buon', 'khoc', 'gian', 'so', 'chong', 'buonngu', 'ngu', 'nghi'], HINH = ['tim', 'sao', 'xoay', 'kinh'], NEN = ['thuong', 'nghe', 'noi', 'nghi', 'ngu'], TD = Math.PI * 2;
  const doSo = o => { const r = { ...GOC, ...o }, p = { ...r, ...(o.p || {}) }; delete r.p; delete p.p; return [r, p]; }, rgb = m => { const v = parseInt(m.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; }, chu = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;

  // ---------- 2. Nét vẽ, gốc ở tâm mắt, đơn vị vmin ----------
  let g;
  // Viền mắt tính theo từng cột nên mí, độ cong nào cũng nối mượt
  function vien(e, phia) {
    const a = [], b = [], w = e.w / 2, h = e.h / 2; for (let i = 0; i <= 36; i++) { const s = Math.sin((i / 36 - .5) * Math.PI), x = s * w, H = h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), e.n)), 1 / e.n), cg = e.cong * (.5 - s * s), i2 = -phia * s, tren = Math.max(-H, -h + e.h * (e.mi + e.xeo * i2)), duoi = Math.min(H, h - e.h * e.day * (1 - s * s)); a.push([x, tren + cg]); b.push([x, Math.max(tren, duoi) + cg]); }
    g.beginPath(); a.concat(b.reverse()).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
  }
  const HV = {
    tim: r => { g.moveTo(0, r * .92); g.bezierCurveTo(-r * 1.5, -r * .05, -r * .95, -r * 1.15, 0, -r * .42); g.bezierCurveTo(r * .95, -r * 1.15, r * 1.5, -r * .05, 0, r * .92); }, sao: r => { for (let i = 0; i < 10; i++) { const a = i / 10 * TD - Math.PI / 2, R = i % 2 ? r * .52 : r * 1.05; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } g.closePath(); },
    not: r => { g.ellipse(-r * .35, r * .6, r * .42, r * .32, -.3, 0, TD); g.rect(-r * .02, -r, r * .16, r * 1.6); g.moveTo(r * .1, -r); g.quadraticCurveTo(r * .85, -r * .7, r * .6, 0); g.quadraticCurveTo(r * .6, -r * .5, r * .1, -r * .55); }, giot: r => { g.moveTo(0, -r); g.bezierCurveTo(r * .9, r * .1, r * .7, r, 0, r); g.bezierCurveTo(-r * .7, r, -r * .9, r * .1, 0, -r); } };
  function hinh(k, x, y, r, m, a = 1, q = 0) { if (a <= 0 || r <= 0) return; g.save(); g.translate(x, y); g.rotate(q); g.globalAlpha *= a; g.fillStyle = g.strokeStyle = m; g.lineJoin = 'round'; g.lineWidth = r * .16; g.beginPath(); HV[k](r); g.fill(); if (k !== 'not') g.stroke(); g.restore(); }
  function kyTu(c, x, y, r, m, a = 1, q = 0) { g.save(); g.translate(x, y); g.rotate(q); g.globalAlpha *= kep(a, 0, 1); g.fillStyle = m; g.font = `800 ${r}px system-ui,Roboto,sans-serif`; g.textAlign = 'center'; g.fillText(c, 0, 0); g.restore(); }
  function motMat(e, phia, mau, t, h, hk, nx, ny) {                                                      // h: tên hình thay mắt, hk: 0..1 độ hiện của hình
    const r = Math.max(e.w, 14) * .95 + e.h * .25, q = g.createRadialGradient(0, 0, r * .2, 0, 0, r * 1.25); q.addColorStop(0, chu(mau, .34 * e.k)); q.addColorStop(1, chu(mau, 0)); g.fillStyle = q; g.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6); g.save(); g.rotate(e.nga * -phia); const ro = Math.min(1, hk * 1.6 - .3);
    if (hk < .6) { const k = 1 - hk; g.save(); g.scale(k, k); vien(e, phia); const n = g.createLinearGradient(0, -e.h / 2, 0, e.h / 2); n.addColorStop(0, chu(mau.map(v => (v + (255 - v) * .22) * e.k))); n.addColorStop(1, chu(mau.map(v => v * .86 * e.k))); g.fillStyle = n; g.strokeStyle = n; g.lineJoin = 'round'; g.lineWidth = e.h < 13 ? 3.4 : 1.6; g.fill(); g.stroke();
      if (e.dom > .05) { g.clip(); g.fillStyle = '#fff'; g.globalAlpha = .85; g.beginPath(); g.ellipse(-e.w * .2 + nx * 1.5, -e.h * .24 + ny + e.mi * e.h * .5, 3 * e.dom, 3.4 * e.dom, 0, 0, TD); g.fill(); g.globalAlpha = .5; g.beginPath(); g.ellipse(e.w * .16 + nx * 1.5, e.h * .2 + ny, 1.7 * e.dom, 1.7 * e.dom, 0, 0, TD); g.fill(); } g.restore(); }
    if (hk > .2 && h === 'tim') { const s = 15 * ro * (1 + .1 * Math.pow(Math.max(0, Math.sin(t * 7)), 3)); hinh('tim', 0, 0, s, chu(mau)); hinh('tim', -s * .42, -s * .38, s * .2, '#fff', .75, -.4); }
    if (hk > .2 && h === 'sao') { const s = 16 * ro * (1 + .07 * Math.sin(t * 9)); hinh('sao', 0, 0, s, chu(mau), 1, Math.sin(t * 3) * .18); hinh('sao', -s * .16, -s * .2, s * .24, '#fff', .8); }
    if (hk > .2 && h === 'xoay') { g.save(); g.rotate(t * 5 * phia); g.strokeStyle = chu(mau); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TD * 2.6, R = 1 + i / 90 * 14 * ro; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } g.stroke(); g.restore(); }
    g.restore();
  }

  // ---------- 3. Khung hình ----------
  let cx = '', het = 0, nay = doSo({}), mauNay = null, hk = 0, hinhNay = '', nhin = { x: 0, y: 0 }, chop = 2, nham = 0, t = 0, truoc = 0, vaoLuc = 0, tenCu = '', noiK = 0, vuotX = 0;
  const dang = () => cx || (camXuc === 'nghi' ? '' : canhDien.matMac()) || (B[camXuc] ? camXuc : 'thuong');
  function canh(ten, W, H, dt, song) {                                                                  // vẽ một mặt, tâm ở giữa khung W x H (vmin)
    const [, so, dong = '', mau] = B[ten], dich = doSo(so), n = song ? 1 - Math.exp(-dt * 13) : 1, dm = rgb(mau || (/^#[0-9a-f]{6}$/i.test(cd.mau) ? cd.mau : '#4fe3c1')), D = song ? { e: nay, m: mauNay ||= dm, hk } : { e: dich, m: dm, hk: HINH.includes(dong) && dong !== 'kinh' ? 1 : 0 }, tt = song ? t - vaoLuc : 1.1, T = song ? t : 1.1;
    if (song) { for (const i of [0, 1]) for (const k in GOC) D.e[i][k] += (dich[i][k] - D.e[i][k]) * n; for (const i of [0, 1, 2]) D.m[i] += (dm[i] - D.m[i]) * n; const co = HINH.includes(dong) && dong !== 'kinh'; if (co && hinhNay !== dong) { hinhNay = dong; hk = 0; } hk += ((co ? 1 : 0) - hk) * n; D.hk = hk; }
    const s = Math.sin, nay2 = Math.exp(-tt * 5) * s(tt * 22); let x = 0, y = 0, q = 0, k = 1 + nay2 * .09;                          // vào biểu cảm mới thì nảy nhẹ
    if (dong === 'cuoi') y = -Math.abs(s(T * 11)) * 3; if (dong === 'sao') y = -Math.abs(s(T * 7)) * 4; if (dong === 'yeu' || dong === 'tim') q = s(T * 3) * .04; if (dong === 'hat') { x = s(T * 4) * 4; q = s(T * 4) * .09; } if (dong === 'nguong') { x = s(T * 5) * 1.4; q = .05; } if (dong === 'gian') { x = s(T * 42) * .5; } if (dong === 'so') { x = s(T * 47) * .9; y = s(T * 39) * .5; } if (dong === 'xoay') { x = s(T * 3) * 3; y = s(T * 6) * 1.5; q = s(T * 3) * .1; } if (dong === 'hoi') q = .12 * Math.min(1, tt * 4); if (dong === 'nghi') { x = s(T * 1.6) * 3; y = -3; } if (dong === 'gat') y = Math.max(0, s(T * 1.5)) * 6; if (dong === 'ngu') y = s(T * 1.5) * 1.4; if (dong === 'khoc') y = s(T * 16) * .7; if (dong === 'buon') y = s(T * 1.4) * 1; if (dong === 'nghe') k *= 1 + s(T * 5) * .02;
    const nx = song ? nhin.x : 0, ny = song ? nhin.y : 0, m = D.m, M = chu(m); g.save(); g.translate(W / 2 + x + nx * 13, H / 2 + y + ny * 9); g.rotate(q); g.scale(k, k);
    for (const i of [0, 1]) {
      const phia = i ? 1 : -1, e = { ...D.e[i] }, kep2 = nham > 0 && e.h > 12 && ten !== 'ngu' ? .08 : 1; e.h *= kep2 * (1 - .24 * noiK * Math.abs(s(T * 9.5))); if (kep2 < 1) e.dom = 0; g.save(); g.translate(phia * 25, e.y);
      motMat(e, phia, m, T, hinhNay && song ? hinhNay : dong, D.hk, nx, ny);
      if (e.may > .05) { const l = -D.e[i].h / 2 - 4.5 + e.mayY, d = kep(e.xeo * 16, -5, 5) * -phia; g.globalAlpha = e.may * .9; g.strokeStyle = M; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-9, l - d); g.quadraticCurveTo(0, l - 2.4, 9, l + d); g.stroke(); g.globalAlpha = 1; }
      if (e.ma > .05) { g.globalAlpha = Math.min(1, e.ma) * .75; g.fillStyle = '#ff7fa2'; g.beginPath(); g.ellipse(phia * 13, 19, 6.2, 3.1, 0, 0, TD); g.fill(); g.globalAlpha = 1; }
      if (dong === 'khoc') for (const a of [0, .5]) { const p = (T * 1.1 + a + i * .27) % 1; hinh('giot', phia * 5, 13 + p * 24, 3.2, '#9fdcff', Math.min(1, (1 - p) * 2.2)); }
      if (dong === 'buon' && i) { const p = (T * .4) % 1; hinh('giot', 5, 13 + p * 16, 2.7, '#9fdcff', p > .75 ? (1 - p) * 4 : Math.min(1, p * 5)); }
      g.restore();
    }
    if (dong === 'kinh') { const r = song ? Math.min(1, tt * 3.2) : 1, Y = -46 * (1 - r) * (1 - r); g.save(); g.translate(0, Y); g.fillStyle = '#0a1013'; g.strokeStyle = M; g.lineWidth = 1.8; g.lineJoin = 'round'; for (const p of [-1, 1]) { g.beginPath(); g.moveTo(p * 6, -11); g.lineTo(p * 45, -13); g.quadraticCurveTo(p * 46, 13, p * 29, 14); g.quadraticCurveTo(p * 10, 14, p * 6, -11); g.closePath(); g.fill(); g.stroke(); g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; const z = ((T * .5) % 1.6) * 60 - 25; g.beginPath(); g.moveTo(p * 25 - 25 + z, 20); g.lineTo(p * 25 - 10 + z, -20); g.moveTo(p * 25 - 18 + z, 20); g.lineTo(p * 25 - 3 + z, -20); g.stroke(); g.restore(); } g.beginPath(); g.moveTo(-7, -9); g.quadraticCurveTo(0, -13, 7, -9); g.lineWidth = 3; g.stroke(); g.restore(); }
    g.restore(); const bay = (f, n2, v) => { for (let i = 0; i < n2; i++) { const p = (T * v + i / n2) % 1; f(p, i, Math.min(1, p * 5, (1 - p) * 2.5)); } }, C = W / 2, G = H / 2; // các hình bay quanh mặt
    if (dong === 'tim') bay((p, i, a) => hinh('tim', C + (i % 2 ? 1 : -1) * (43 + i * 2.5) + s(T * 2 + i) * 2, G + 20 - p * 46, 2.4 + i % 3, '#ff7fa8', a, s(T + i) * .3), 6, .32);
    if (dong === 'sao') bay((p, i, a) => hinh('sao', C + Math.cos(i * 2.4) * (44 + p * 8), G + s(i * 2.4) * 27, 1.2 + a * 2.6, '#fff0a8', a, T + i), 7, .5);
    if (dong === 'hat') bay((p, i, a) => hinh('not', C + (i % 2 ? 1 : -1) * (42 + p * 10), G + 16 - p * 40, 4.6, ['#ffd23e', '#ff8fb3', '#7fc8ff', '#a6f08a'][i], a, s(T * 3 + i) * .25), 4, .38);
    if (dong === 'ngu' || dong === 'gat') bay((p, i, a) => kyTu('z', C + 38 + p * 16 + s(T * 2 + i) * 2, G - 4 - p * 28, 5 + p * 7, M, a * .9, .15), 3, .28);
    if (dong === 'hoi') kyTu('?', C + 52, G - 6 + s(T * 4) * 1.5, 24, M, tt * 5, .16); if (dong === 'nghi') bay((p, i, a) => { g.globalAlpha = .3 + .7 * Math.max(0, s(T * 5 - i)); g.fillStyle = M; g.beginPath(); g.arc(C + 44 + i * 7, G - 18, 2, 0, TD); g.fill(); g.globalAlpha = 1; }, 3, 0);
    if (dong === 'la') for (const p of [-1, 1]) kyTu('!', C + p * 50, G + 5 + nay2 * 6, 26, M, tt * 6, p * .2); if (dong === 'so') hinh('giot', C + 45, G - 13 + (T * .6 % 1) * 9, 4, '#9fdcff', 1 - (T * .6 % 1) * .6);
    if (dong === 'gian') { const r = 1 + .14 * s(T * 9); g.save(); g.translate(C + 47, G - 19); g.scale(r, r); g.strokeStyle = M; g.lineWidth = 2; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(1.8, 7); g.quadraticCurveTo(1.8, 1.8, 7, 1.8); g.stroke(); } g.restore(); }
    if (dong === 'nhay') hinh('sao', C + 46, G - 13, 5 * Math.min(1, tt * 4) * (1 + .1 * s(T * 8)), '#ffe78a', Math.max(.0, 1 - Math.max(0, tt - 1.6)), T); if (dong === 'xoay') bay((p, i) => { const a = p * TD; hinh('sao', C + Math.cos(a) * 46, G - 25 + s(a) * 4, 2.8, '#ffe78a', .55 + .45 * s(a), T * 2); }, 4, .35);
  }
  let diem = 2, cham = 33;
  function khung(n) {
    requestAnimationFrame(khung); if (n - truoc < 30) return; if (!$('mo').hidden || document.hidden || document.body.classList.contains('xemca')) { truoc = n; return; } const that = n - truoc, dt = Math.min(.1, that / 1000); truoc = n; t += dt; if (cx && n > het) cx = '';
    cham += (Math.min(that, 200) - cham) * .03; if (cham > 50 && diem > .8) { diem = Math.max(.75, Math.min(diem, devicePixelRatio || 1) - .4); cham = 33; }                       // máy yếu thì vẽ thưa điểm hơn
    const c = $('matcv'), W = innerWidth, H = innerHeight, d = Math.min(diem, devicePixelRatio || 1), v = Math.min(W, H) / 100, ten = dang(); if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
    if (ten !== tenCu) { tenCu = ten; vaoLuc = t; $('mat').dataset.mat = ten; } const lx = canhDien.nhinXuong() || liec; nhin.x += (lx.x + vuotX - nhin.x) * Math.min(1, dt * 9); nhin.y += (lx.y - nhin.y) * Math.min(1, dt * 9); noiK += ((dangNoi ? 1 : 0) - noiK) * Math.min(1, dt * 12); if ((chop -= dt) < 0) { nham = .13; chop = Math.random() < .18 ? .3 : 2.2 + Math.random() * 3.6; } nham -= dt;
    g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); const co = Math.min(1, W / v / 128); g.setTransform(d * v * co, 0, 0, d * v * co, 0, 0); { const w = W / v / co, h = H / v / co, C = canhDien.matCho(); g.save(); g.translate(w / 2, h / 2 + C.y); g.scale(C.k, C.k); g.translate(-w / 2, -h / 2); canh(ten, w, h + 4, dt, true); g.restore(); g.globalAlpha = 1; canhDien.sau(g, w, h, dt, v * co); } ranh(n);
  }
  function anh(ten, w = 132, h = 84) { const c = document.createElement('canvas'), cu = g; c.width = w * 2; c.height = h * 2; g = c.getContext('2d'); const k = w * 2 / 122; g.setTransform(k, 0, 0, k, 0, 0); const n0 = noiK, m0 = nham; noiK = 0; nham = 0; canh(ten, 122, 122 * h / w, 0, false); noiK = n0; nham = m0; g = cu; return c; }
  const co = ten => !!B[ten] && !NEN.includes(ten); function dat(ten, ms = 3500) { if (!B[ten]) return; if (dien && !dien.dangDat) dien = null; cx = ten; het = performance.now() + ms; ranhSau = performance.now() + ms + 15000; }

  // ---------- 4. Vuốt mặt, giữ lâu, lắc máy ----------
  let nhan = null, chan = false, lac = [];
  function gan() {
    if (gan.xong) return; gan.xong = true; const m = $('mat');
    m.addEventListener('pointerdown', e => { chan = false; nhan = { x: e.clientX, y: e.clientY, di: 0 }; m.setPointerCapture?.(e.pointerId); clearTimeout(gan.giu); gan.giu = setTimeout(() => { if (nhan && nhan.di < 20) { chan = true; navigator.vibrate?.(30); dat('cuoi', 3000); if (!live.bat && !dangNoi) bao('Hihi, nhột quá!', 2500); } }, 750); });
    m.addEventListener('pointermove', e => { if (!nhan) return; nhan.di += Math.hypot(e.clientX - nhan.x, e.clientY - nhan.y); nhan.x = e.clientX; nhan.y = e.clientY; vuotX = kep((e.clientX / innerWidth - .5) * 1.2, -.6, .6); if (nhan.di > 24) chan = true; if (nhan.di > 700) dat('yeu', 3500); else if (nhan.di > 160 && cx !== 'yeu') dat('nguong', 2500); });
    const tha = () => { nhan = null; vuotX = 0; clearTimeout(gan.giu); }; m.addEventListener('pointerup', tha); m.addEventListener('pointercancel', tha); m.addEventListener('contextmenu', e => e.preventDefault()); m.addEventListener('click', e => { if (chan) { chan = false; e.stopImmediatePropagation(); } }, true);
    addEventListener('devicemotion', e => { const a = e.acceleration; if (!a || Math.hypot(a.x || 0, a.y || 0, a.z || 0) < 17) return; const n = performance.now(); lac = lac.filter(x => n - x < 1200); if (!lac.length || n - lac.at(-1) > 90) lac.push(n); if (lac.length >= 4) { lac = []; dat('chong', 4000); } });
    $('bcds').append(...CHON.map(ten => { const b = document.createElement('button'), s = document.createElement('span'); s.textContent = B[ten][0]; b.dataset.bc = ten; b.append(anh(ten), s); b.onclick = () => { $('dong').click(); dat(ten, 6000); }; return b; }));
    $('bcdien').onclick = () => { $('dong').click(); dienHet(); }; $('c-tubieucam').onchange = e => { cd.tubieucam = e.target.checked; luuCd(); }; $('c-tubieucam').checked = cd.tubieucam !== false; requestAnimationFrame(khung);
  }

  // ---------- 5. Tự đổi khi rảnh ----------
  let ranhSau = 15000, dien = null;
  function ranh(n) {
    if (cd.tubieucam === false || cx || n < ranhSau || camXuc !== 'thuong' || dangNoi || dangNghe || live.bat || dienDang() || nhan || canhDien.mo) return; ranhSau = n + 14000 + Math.random() * 16000; const vang = n - thayLan > 20000, ds = vang ? ['buonngu', 'tomo', 'buon', 'hat'] : ['vui', 'nhay', 'tomo', 'hat', 'ngau', 'vui', 'yeu']; dat(ds[Math.random() * ds.length | 0], 2600); ranhSau = n + 16000 + Math.random() * 16000;
  }
  const dienDang = () => !!dien; async function dienHet() { const toi = dien = { dangDat: false }; for (const ten of CHON) { if (dien !== toi) return; toi.dangDat = true; dat(ten, 2600); toi.dangDat = false; if (!live.bat) bao(B[ten][0], 2200); await nghiMs(2300); } if (dien === toi) dien = null; }

  // ---------- 6. Lệnh ----------
  const TU = [['ngau', 'ngầu', 'kính râm'], ['cuoi', 'cười lớn', 'cười to', 'haha'], ['vui', 'vui', 'cười'], ['yeu', 'yêu', 'thương', 'thích'], ['sao', 'phấn khích', 'hào hứng'], ['la', 'ngạc nhiên', 'bất ngờ'], ['nhay', 'nháy mắt'], ['nguong', 'ngượng', 'mắc cỡ', 'xấu hổ', 'ngại'], ['hat', 'hát', 'ca hát'], ['tomo', 'tò mò'], ['khoc', 'khóc'], ['buonngu', 'buồn ngủ'], ['buon', 'buồn'], ['gian', 'giận', 'tức'], ['so', 'sợ'], ['chong', 'chóng mặt'], ['ngu', 'ngủ'], ['nghi', 'suy nghĩ']];
  const LOI = { vui: 'Mình vui nè!', cuoi: 'Ha ha ha!', yeu: 'Mình thương bạn lắm!', khoc: 'Hu hu, đùa thôi!', buon: 'Mặt mình buồn nè.', gian: 'Hứ, mình giận rồi đó!', nhay: 'Nháy mắt nè!', ngau: 'Thấy mình ngầu chưa?', so: 'Ôi, sợ quá!', la: 'Ồ, thật hả?', chong: 'Ôi, quay mòng mòng!', nguong: 'Bạn làm mình ngại quá.' };
  // Câu nói khi không dùng AI trực tiếp. Trả về lời đáp hoặc null
  function nghe2(cau) {
    const co2 = (...d) => d.some(x => coTu(cau, x)), tim = () => TU.find(([, ...d]) => co2(...d))?.[0];
    if (co2('biểu cảm', 'làm mặt', 'làm bộ mặt') || co2('cười lên', 'cười đi', 'nháy mắt', 'khóc đi', 'hát đi', 'giận đi', 'buồn đi')) { const x = tim(); if (x) { dat(x, 6000); return LOI[x] || `${B[x][0]} nè!`; } if (co2('biểu cảm')) { dienHet(); return ''; } return null; }
    if (coTu(cau, `yêu ${cd.tenrobot}`) || coTu(cau, `thương ${cd.tenrobot}`)) { dat('yeu', 5000); return LOI.yeu; } if (co2('dễ thương quá', 'đẹp quá', 'giỏi quá')) { dat('nguong', 5000); return LOI.nguong; } return null;
  }
  const NHAN = CHON.filter(x => x !== 'ngu'), DAN = ` Mở đầu câu trả lời bằng đúng một nhãn cảm xúc trong ngoặc vuông, chọn trong: ${NHAN.map(x => `[${x}]`).join(' ')}.`;
  const tach = chu2 => { const m = chu2.match(/^\s*\[([a-z]+)\]\s*/i), k = m?.[1].toLowerCase(); if (k && co(k)) dat(k, 5000); return m ? chu2.slice(m[0].length) || chu2 : chu2; };
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan();
  return { dat, co, anh, tach, nghe: nghe2, DAN, NHAN, get dang() { return dang(); }, thu: { B, CHON, dienHet } };
})();
