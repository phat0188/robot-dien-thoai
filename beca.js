'use strict';
// BỂ CÁ CỦA TÍ: cá có tính nết riêng, biết đói, nhìn theo mặt người, sợ khi gõ kính. Mọi thứ lưu trong điện thoại.
const beCa = (() => {
  const GIO = 3600e3, TD = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
  const LOAI = {   // dài: chiều dài thân so với chiều cao màn hình; cao: độ dày thân
    vang: { ten: 'cá vàng', dai: .27, cao: .56, duoi: 1.0, lung: '#e8590c', than: '#ff922b', bung: '#fff0d6', vay: '#ffb057', nhanh: .8 },
    xiem: { ten: 'cá xiêm', dai: .24, cao: .4, duoi: 1.35, lung: '#1c3faa', than: '#2f6bff', bung: '#7fd0ff', vay: '#7a4dff', nhanh: .7 },
    neon: { ten: 'cá neon', dai: .15, cao: .34, duoi: .55, lung: '#0b5d7a', than: '#25d0e6', bung: '#eafcff', vay: '#ff5a5f', nhanh: 1.35 },
    koi: { ten: 'cá koi', dai: .31, cao: .38, duoi: .7, lung: '#f3f1ea', than: '#ffffff', bung: '#ffffff', vay: '#f7e9dc', nhanh: .9, dom: '#e8432e' } };
  const TEN = ['Cam', 'Xanh', 'Chớp', 'Bông', 'Mập', 'Sao'];
  const moi = (ten, loai) => ({ ten, loai, no: 70, lon: .75, vui: 70 });
  let nha = doc('robot.beca', null) || { ca: [moi('Cam', 'vang'), moi('Xanh', 'xiem'), moi('Chớp', 'neon')], sach: 100, den: true, luc: Date.now() };
  let mo = false, C, g, W = 0, H = 0, truoc = 0, tg = 0, song = [], thucAn = [], bong = [], cay = [], reu, rg;
  let tay = null, hoang = null, lau = false, lac = 0, lacV = 0, nghieng = 0, matX = .5, nhinGan = 0, luuLuc = 0, noiDoi = 0;
  const luu = () => { nha.luc = Date.now(); ghi('robot.beca', nha); };
  // Thời gian vẫn trôi khi tắt máy: no hết sau khoảng 36 giờ, nước đục sau khoảng 4 ngày. Cá không chết, chỉ ủ rũ.
  function troiQua(gio) {
    for (const c of nha.ca) { c.no = kep(c.no - gio * 2.8, 0, 100); c.vui = kep(c.vui - gio * (c.no < 25 || nha.sach < 35 ? 4 : .8), 5, 100); }
    nha.sach = kep(nha.sach - gio * (.7 + nha.ca.length * .1), 0, 100);
  }
  const tb = k => Math.round(nha.ca.reduce((a, c) => a + c[k], 0) / nha.ca.length);

  // ---------- Dựng cảnh ----------
  function kichCo() {
    const d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    C.width = W * d; C.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    cay = Array.from({ length: 13 }, (_, i) => { const x = i < 7 ? rnd(0, .3) : rnd(.7, 1); return { x, sau: rnd(.1, 1), cao: rnd(.22, .55), mau: ['#1f8a5b', '#2fa66a', '#167a6b', '#5aa83c'][i % 4], pha: rnd(0, TD), la: i % 3 }; }).sort((a, b) => b.sau - a.sau);
    song = nha.ca.map((c, i) => song[i] || conCa(c));
  }
  const conCa = d => ({ d, x: rnd(.2, .8) * W, y: rnd(.35, .7) * H, z: rnd(.15, .85), zd: rnd(.15, .85), vx: rnd(-30, 30), vy: 0, huong: 1, pha: rnd(0, TD), dich: null, doi: 0, so: 0, mieng: 0, nghi: 0 });
  function phuReu() {              // lớp rêu mờ trên kính, lau bằng ngón tay
    reu = document.createElement('canvas'); reu.width = 96; reu.height = 54; rg = reu.getContext('2d');
    const m = (100 - nha.sach) / 100;
    for (let i = 0; i < 150 * m; i++) { const r = rnd(5, 17), x = rnd(0, 96), y = rnd(6, 54), v = rg.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, `rgba(96,122,38,${.2 * m + .05})`); v.addColorStop(1, 'rgba(96,122,38,0)'); rg.fillStyle = v; rg.fillRect(0, 0, 96, 54); }
  }
  const matNuoc = x => H * .17 + (x / W - .5) * (nghieng * .5 + lac) * H * .3 + Math.sin(x * .012 + tg * 1.3) * 2.5 + Math.sin(x * .021 - tg * 1.9) * 1.6;
  const dayCat = H0 => H0 * .9;

  // ---------- Hành vi ----------
  function buocCa(s, dt) {
    const L = LOAI[s.d.loai], uru = s.d.no < 20 || s.d.vui < 25, dem = !nha.den;
    let tx, ty, toc = 38 * L.nhanh, gap = 1.4;
    s.so = Math.max(0, s.so - dt); s.mieng = Math.max(0, s.mieng - dt * 4);
    if (hoang && s.so <= 0) { const dx = s.x - hoang.x, dy = s.y - hoang.y, k = Math.hypot(dx, dy); if (k < H * .55) { s.so = rnd(.7, 1.4); s.dich = { x: s.x + dx / k * W * .5, y: s.y + dy / k * H * .35 }; } }
    let mon = null, gan = 1e9;
    if (s.so <= 0 && s.d.no < 97) for (const f of thucAn) { const k = Math.hypot(f.x - s.x, f.y - s.y); if (k < gan) { gan = k; mon = f; } }
    if (s.so > 0) { tx = s.dich.x; ty = s.dich.y; toc = 300 * L.nhanh; gap = 7; }
    else if (mon) {
      tx = mon.x; ty = mon.y; toc = (s.d.no < 50 ? 190 : 115) * L.nhanh; gap = 4; s.zd = .4;
      const dai = L.dai * H * s.d.lon * .5; if (Math.hypot(mon.x - (s.x + Math.sign(s.huong) * dai), mon.y - s.y) < 16 || gan < 14) {
        thucAn.splice(thucAn.indexOf(mon), 1); s.mieng = 1; s.d.no = kep(s.d.no + 5, 0, 100); s.d.vui = kep(s.d.vui + 2, 0, 100); s.d.lon = Math.min(1.35, s.d.lon + .0035); s.dich = null; }
    } else if (tay && !lau) { const i = song.indexOf(s), a = tg * .8 + i * TD / song.length; tx = tay.x + Math.cos(a) * 62; ty = tay.y + Math.sin(a) * 42; toc = 125 * L.nhanh; gap = 3; s.zd = .2; }
    else {
      s.doi -= dt;
      if (!s.dich || s.doi < 0 || Math.hypot(s.dich.x - s.x, s.dich.y - s.y) < 26) {
        const toMo = nhinGan > .5 && !uru && Math.random() < .7;       // có người ghé sát: cá ra xem
        s.dich = toMo ? { x: matX * W + rnd(-90, 90), y: H * rnd(.38, .58) } : { x: rnd(.08, .92) * W, y: rnd(uru || dem ? .66 : .3, uru || dem ? .82 : .76) * H };
        s.zd = toMo ? rnd(.05, .3) : rnd(.1, .95); s.doi = rnd(3, 8); if (Math.random() < .25) s.nghi = rnd(.6, 2);
      }
      tx = s.dich.x; ty = s.dich.y; s.nghi -= dt;
      if (s.nghi > 0) toc *= .15; if (uru) toc *= .45; if (dem) toc *= .35;
    }
    let dx = tx - s.x, dy = ty - s.y; const k = Math.hypot(dx, dy) || 1, v = Math.min(toc, k * 2.2);
    let ax = dx / k * v - s.vx, ay = dy / k * v * .8 - s.vy;
    for (const o of song) if (o !== s && Math.abs(o.z - s.z) < .35) { const ex = s.x - o.x, ey = s.y - o.y, e = Math.hypot(ex, ey) || 1; if (e < 70) { ax += ex / e * (70 - e) * 1.6; ay += ey / e * (70 - e) * 1.6; } }
    s.vx += ax * Math.min(1, gap * dt); s.vy += ay * Math.min(1, gap * dt);
    s.x += (s.vx - lacV * 60) * dt; s.y += s.vy * dt;
    const le = L.dai * H * s.d.lon * .55; s.x = kep(s.x, le, W - le); s.y = kep(s.y, matNuoc(s.x) + le * .55, dayCat(H) - le * .35);
    s.z += (s.zd - s.z) * Math.min(1, dt * .8);
    const m = Math.abs(s.vx) > 5 ? Math.sign(s.vx) : Math.sign(s.huong) || 1; s.huong += (m - s.huong) * Math.min(1, dt * 5);
    s.pha += dt * (3.5 + Math.hypot(s.vx, s.vy) * .075);
  }

  // ---------- Vẽ ----------
  const toi = z => 1 - z * .38;
  function veVay(x, y, dai, rong, goc, pha, mau, tia) {      // vây mềm: mép ngoài trễ pha nên lượn như vải trong nước
    g.save(); g.translate(x, y); g.rotate(goc); const p = [];
    for (let i = 0; i <= tia; i++) { const t = i / tia * 2 - 1, l = dai * (1 - .22 * (1 - Math.abs(t)) + .05 * Math.sin(i * 2.1)); p.push([-l * (.86 + .14 * Math.cos(pha - 1)), t * rong + Math.sin(pha - 1.1 - Math.abs(t) * .7) * rong * .24]); }
    const v = g.createLinearGradient(0, 0, -dai, 0); v.addColorStop(0, mau); v.addColorStop(1, mau + '66'); g.fillStyle = v;
    g.beginPath(); g.moveTo(0, -rong * .13); g.quadraticCurveTo(-dai * .4, -rong * .5, p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; g.quadraticCurveTo(a[0] - dai * .03, a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
    const c = p[tia]; g.lineTo(c[0], c[1]); g.quadraticCurveTo(-dai * .4, rong * .5, 0, rong * .13); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = .8; g.beginPath(); for (let i = 1; i < tia; i++) { g.moveTo(-dai * .1, 0); g.quadraticCurveTo(-dai * .45, p[i][1] * .5, p[i][0] * .95, p[i][1]); } g.stroke(); g.restore();
  }
  function veCa(s) {
    const L = LOAI[s.d.loai], d = L.dai * H * s.d.lon * (1.12 - s.z * .42), c = d * L.cao, q = Math.sin(s.pha), px = (matX - .5) * (s.z - .35) * 46;
    const goc = Math.atan2(s.vy, Math.abs(s.vx) + 45) * .75, hx = Math.abs(s.huong) < .16 ? .16 * (Math.sign(s.huong) || 1) : s.huong;
    g.save(); g.translate(s.x + px, s.y + Math.sin(tg * 1.1 + s.pha * .05) * 2); g.globalAlpha = toi(s.z) ; g.scale(hx, 1); g.rotate(goc);
    veVay(-d * .4, q * c * .05, d * .62 * L.duoi, c * .95 * Math.sqrt(L.duoi), q * .13, s.pha, L.vay, 7);
    veVay(-d * .02, -c * .4, d * .36 * L.duoi, c * .3, .75, s.pha * .8, L.vay, 5);
    veVay(-d * .14, c * .36, d * .28 * L.duoi, c * .24, -.7, s.pha * .8 + 1, L.vay, 4);
    const than = () => { g.beginPath(); g.moveTo(d * .5, c * .02); g.bezierCurveTo(d * .4, -c * .42, d * .08, -c * .62, -d * .16, -c * .34); g.quadraticCurveTo(-d * .34, -c * .15, -d * .44, -c * .11 + q * c * .05); g.lineTo(-d * .44, c * .11 + q * c * .05); g.quadraticCurveTo(-d * .3, c * .17, -d * .14, c * .34); g.bezierCurveTo(d * .08, c * .6, d * .4, c * .42, d * .5, c * .02); };
    const v = g.createLinearGradient(0, -c * .5, 0, c * .5); v.addColorStop(0, L.lung); v.addColorStop(.42, L.than); v.addColorStop(.95, L.bung); than(); g.fillStyle = v; g.fill();
    g.save(); than(); g.clip();
    if (L.dom) { g.fillStyle = L.dom; for (const [a, b, r] of [[.26, -.32, .3], [-.06, -.3, .34], [-.3, -.05, .2]]) { g.beginPath(); g.ellipse(a * d, b * c, r * c * 1.2, r * c, .3, 0, TD); g.fill(); } }
    if (s.d.loai === 'neon') { g.fillStyle = '#8ffcff'; g.fillRect(-d * .42, -c * .12, d * .8, c * .13); g.fillStyle = '#ff4d55'; g.fillRect(-d * .45, c * .04, d * .5, c * .2); }
    else { g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1; g.beginPath(); for (let i = -4; i < 3; i++) for (let j = -2; j < 3; j++) { const a = (i + (j & 1) * .5) * d * .085 - d * .03, b = j * c * .17; g.moveTo(a, b - c * .08); g.arc(a, b, c * .085, -Math.PI / 2, Math.PI / 2); } g.stroke(); }
    const b = g.createLinearGradient(0, -c * .5, 0, -c * .05); b.addColorStop(0, 'rgba(255,255,255,.38)'); b.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = b; g.beginPath(); g.ellipse(d * .06, -c * .27, d * .3, c * .1, -.06, 0, TD); g.fill(); g.restore();
    g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1.2; g.beginPath(); g.arc(d * .2, 0, c * .27, -1, 1.05); g.stroke();
    veVay(d * .1, c * .16, d * .2 * Math.sqrt(L.duoi), c * .17, -.5 + Math.sin(s.pha * .7) * .38, s.pha, L.vay, 4);
    const r = c * .12, ngu = !nha.den; g.fillStyle = '#fff'; g.beginPath(); g.arc(d * .335, -c * .1, r, 0, TD); g.fill(); g.fillStyle = '#10151a'; g.beginPath(); g.arc(d * .345, -c * .1, r * .66, 0, TD); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(d * .358, -c * .135, r * .24, 0, TD); g.fill();
    if (ngu || s.d.no < 20 || s.d.vui < 25) { g.fillStyle = L.lung; g.beginPath(); g.arc(d * .335, -c * .1, r * 1.06, Math.PI, TD); g.fill(); }
    g.fillStyle = 'rgba(70,20,10,.6)'; g.beginPath(); g.ellipse(d * .487, c * .06, d * .013 + s.mieng * d * .02, c * .02 + s.mieng * c * .075 + Math.max(0, Math.sin(tg * 3 + s.pha * .1)) * c * .02, 0, 0, TD); g.fill();
    g.restore();
    if (s.hien > tg) { g.font = '600 15px system-ui'; g.textAlign = 'center'; const t = `${s.d.ten}: ${tamTrang(s.d)}`, w = g.measureText(t).width + 20, y = Math.max(H * .3, s.y - c * .75 - 14); const x = kep(s.x + px, w / 2 + 6, W - w / 2 - 6); g.fillStyle = 'rgba(4,20,28,.82)'; g.beginPath(); g.roundRect(x - w / 2, y - 19, w, 27, 13); g.fill(); g.fillStyle = '#fff'; g.fillText(t, x, y); }
  }
  const tamTrang = c => c.no < 20 ? 'đói lắm rồi' : c.no < 45 ? 'hơi đói' : nha.sach < 35 ? 'chê nước đục' : c.vui > 80 ? 'rất vui' : c.no > 90 ? 'no căng' : 'bình thường';
  function veCay(c) {
    const x0 = c.x * W + (matX - .5) * (c.sau - .35) * 46, y0 = dayCat(H) + 8, h = c.cao * H, n = 7; g.globalAlpha = toi(c.sau) * .95; g.strokeStyle = g.fillStyle = c.mau; g.lineCap = 'round';
    const d = i => { const t = i / n; return [x0 + Math.sin(tg * .9 + c.pha + t * 2.1) * 17 * t * t + (nghieng * 26 - lac * 90) * t * t, y0 - h * t]; };
    if (c.la === 2) { for (let k = -2; k < 3; k++) { g.beginPath(); g.lineWidth = 7 * (1 - c.sau * .4); g.moveTo(x0 + k * 7, y0); const e = d(n); g.quadraticCurveTo(x0 + k * 22, y0 - h * .5, e[0] + k * 26, e[1] + Math.abs(k) * 20); g.stroke(); } }
    else { g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i <= n; i++) g.lineTo(...d(i)); g.stroke(); for (let i = 1; i <= n; i++) { const [a, b] = d(i), l = (c.la ? 19 : 13) * (1.15 - i / n * .6); for (const m of [-1, 1]) { g.beginPath(); g.ellipse(a + m * l * .8, b - 4, l, l * .34, m * -.5, 0, TD); g.fill(); } } }
    g.globalAlpha = 1;
  }
  function ve() {
    const sang = nha.den, v = g.createLinearGradient(0, 0, 0, H);
    if (sang) { v.addColorStop(0, '#0f8fb0'); v.addColorStop(.5, '#0a6a94'); v.addColorStop(1, '#063e63'); } else { v.addColorStop(0, '#0a2b4a'); v.addColorStop(1, '#04101f'); }
    g.fillStyle = v; g.fillRect(0, 0, W, H);
    if (sang) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = W * (i / 5.2) + Math.sin(tg * .25 + i * 1.7) * 46, r = 34 + Math.sin(tg * .4 + i) * 14, a = .05 + .035 * Math.sin(tg * .6 + i * 2.2), k = g.createLinearGradient(0, 0, 0, H * .9); k.addColorStop(0, `rgba(190,245,255,${a * 1.8})`); k.addColorStop(1, 'rgba(190,245,255,0)'); g.fillStyle = k; g.beginPath(); g.moveTo(x - r, 0); g.lineTo(x + r, 0); g.lineTo(x + r * 3 - 90, H); g.lineTo(x - r * 2.4 - 90, H); g.fill(); } g.restore(); }
    // đáy cát và đá
    const y = dayCat(H), cat = g.createLinearGradient(0, y - 14, 0, H); cat.addColorStop(0, sang ? '#d9bd86' : '#3d4452'); cat.addColorStop(1, sang ? '#9a7a48' : '#22283a'); g.fillStyle = cat; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y); for (let x = 0; x <= W + 24; x += 24) g.lineTo(x, y + Math.sin(x * .013) * 7 + Math.sin(x * .041) * 2); g.lineTo(W, H); g.fill();
    for (const [a, r, m] of [[.14, 44, '#51626b'], [.2, 28, '#6d7f86'], [.83, 50, '#4a5a66'], [.9, 27, '#7a8a8d']]) { const x = a * W + (matX - .5) * 12, k = g.createLinearGradient(0, y - r, 0, y + 10); k.addColorStop(0, sang ? m : '#26313c'); k.addColorStop(1, '#1b262d'); g.fillStyle = k; g.beginPath(); g.ellipse(x, y + 6, r * 1.25, r * .8, 0, Math.PI, TD); g.fill(); }
    const vat = [...cay.map(c => ({ z: c.sau, f: () => veCay(c) })), ...song.map(s => ({ z: s.z, f: () => veCa(s) }))].sort((a, b) => b.z - a.z); for (const o of vat) o.f();
    for (const f of thucAn) { g.fillStyle = f.mau; g.save(); g.translate(f.x, f.y); g.rotate(f.q); g.fillRect(-3.2, -1.8, 6.4, 3.6); g.restore(); }
    g.strokeStyle = 'rgba(225,250,255,.55)'; g.lineWidth = 1.2; for (const b of bong) { g.beginPath(); g.arc(b.x, b.y, b.r, 0, TD); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(b.x - b.r * .4, b.y - b.r * .5, 1.6, 1.6); }
    // mặt nước, phần không khí phía trên
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, matNuoc(0)); for (let x = 0; x <= W + 16; x += 16) g.lineTo(x, matNuoc(x)); g.lineTo(W, 0); g.closePath(); g.fillStyle = sang ? '#062a3c' : '#03101b'; g.fill(); g.strokeStyle = sang ? 'rgba(200,248,255,.75)' : 'rgba(120,170,210,.4)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= W + 16; x += 16) x ? g.lineTo(x, matNuoc(x)) : g.moveTo(0, matNuoc(0)); g.stroke();
    if (nha.sach < 97) { g.imageSmoothingEnabled = true; g.drawImage(reu, 0, H * .15, W, H * .85); }
    if (lau && tay) { g.fillStyle = 'rgba(255,214,92,.95)'; g.beginPath(); g.roundRect(tay.x - 32, tay.y - 20, 64, 40, 10); g.fill(); g.fillStyle = '#3aa35a'; g.fillRect(tay.x - 32, tay.y + 9, 64, 11); }
  }
  function khung(t) {
    if (!mo) return; requestAnimationFrame(khung);
    if (t - truoc < 30) return; const dt = Math.min(.06, (t - truoc) / 1000); truoc = t; tg += dt;
    const m = mucTieu && performance.now() - mucTieu.luc < 1500 ? mucTieu : null;
    matX += ((m ? 1 - m.x - m.w / 2 : .5) - matX) * Math.min(1, dt * 3); nhinGan += ((m && uocCach(m) < .7 ? 1 : 0) - nhinGan) * Math.min(1, dt * 2);
    lacV += (-lac * 26 - lacV * 1.7) * dt; lac += lacV * dt;
    troiQua(dt / 3600); song.forEach(s => buocCa(s, dt)); hoang = null;
    for (const f of thucAn) { f.q += dt * f.xoay; f.x += Math.sin(tg * 2 + f.pha) * 9 * dt; f.y = Math.min(dayCat(H) - 2, f.y + (f.y < matNuoc(f.x) ? 220 : 23) * dt); f.tuoi += dt; }
    thucAn = thucAn.filter(f => { if (f.tuoi < 45) return true; nha.sach = kep(nha.sach - .5, 0, 100); return false; });
    if (Math.random() < dt * 1.6) bong.push({ x: W * .86 + rnd(-5, 5), y: dayCat(H) - 12, r: rnd(1.6, 5) }); if (Math.random() < dt * .25) { const s = song[Math.random() * song.length | 0]; bong.push({ x: s.x, y: s.y, r: 2 }); }
    for (const b of bong) { b.y -= (38 + b.r * 9) * dt; b.x += Math.sin(tg * 4 + b.y * .05) * 14 * dt; } bong = bong.filter(b => b.y > matNuoc(b.x));
    ve(); if (t - luuLuc > 5000) { luuLuc = t; luu(); veChu(); }
  }
  function veChu() { $('btt').textContent = `No ${tb('no')}% · Nước sạch ${Math.round(nha.sach)}%`; $('blau').setAttribute('aria-pressed', lau); $('bden').setAttribute('aria-pressed', nha.den); $('bthem').hidden = nha.ca.length >= 6; }

  // ---------- Chạm, nghiêng, lắc ----------
  let dau = null;
  function xuong(e) { C.setPointerCapture(e.pointerId); tay = { x: e.clientX, y: e.clientY }; dau = { ...tay, t: performance.now(), di: 0 }; }
  function keo(e) {
    if (!tay) return; const x = e.clientX, y = e.clientY, d = Math.hypot(x - tay.x, y - tay.y); dau.di += d; tay = { x, y };
    if (lau) { rg.globalCompositeOperation = 'destination-out'; const a = x / W * 96, b = (y - H * .15) / (H * .85) * 54, r = rg.createRadialGradient(a, b, 1, a, b, 7); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(1, 'rgba(0,0,0,0)'); rg.fillStyle = r; rg.fillRect(a - 7, b - 7, 14, 14); rg.globalCompositeOperation = 'source-over';
      nha.sach = kep(nha.sach + d / (W + H) * 7, 0, 100); if (nha.sach >= 99.5 && dau.di > 60) { lau = false; tay = null; nha.ca.forEach(c => c.vui = kep(c.vui + 12, 0, 100)); luu(); veChu(); noi('Kính sạch bong rồi, cá thích lắm!'); } }
  }
  function len() {
    if (!tay) return; const p = tay; tay = null; if (lau || performance.now() - dau.t > 280 || dau.di > 14) return;
    const s = song.find(s => Math.hypot(s.x - p.x, s.y - p.y) < LOAI[s.d.loai].dai * H * s.d.lon * .55);
    if (s) { s.hien = tg + 3; s.d.vui = kep(s.d.vui + 1, 0, 100); } else if (p.y < matNuoc(p.x) + 24) thaMoi(p.x); else { hoang = p; navigator.vibrate?.(18); }     // chạm cá: xem tên; chạm mặt nước: rắc mồi; gõ kính: cá giật mình
  }
  function thaMoi(x = W * rnd(.3, .7), n = 9) { for (let i = 0; i < n && thucAn.length < 40; i++) thucAn.push({ x: kep(x + rnd(-46, 46), 20, W - 20), y: matNuoc(x) - rnd(6, 34), q: rnd(0, 3), xoay: rnd(-2, 2), pha: rnd(0, 6), tuoi: 0, mau: ['#e2572b', '#f2b134', '#7fb43c'][i % 3] }); }
  addEventListener('devicemotion', e => { if (!mo) return; const a = e.accelerationIncludingGravity, b = e.acceleration; const goc = (screen.orientation?.angle || 0) * Math.PI / 180; if (a?.x != null) nghieng += (kep((a.x * Math.cos(goc) + a.y * Math.sin(goc)) / 9.8, -.6, .6) - nghieng) * .1; if (b?.x != null) { const k = b.x * Math.cos(goc) + b.y * Math.sin(goc); if (Math.abs(k) > .6) lacV = kep(lacV + k * .02, -1.4, 1.4); if (Math.hypot(b.x, b.y, b.z || 0) > 14) hoang = { x: W / 2, y: H / 2 }; } });

  // ---------- Lệnh dùng chung cho nút, giọng nói và AI ----------
  const taBe = () => `Bể có ${nha.ca.length} con: ${nha.ca.map(c => `${c.ten} (${LOAI[c.loai].ten}, ${tamTrang(c)})`).join(', ')}. Nước sạch ${Math.round(nha.sach)}%, đèn ${nha.den ? 'bật' : 'tắt'}.`;
  function moBe() {
    if (mo) return; dungHan(); troiQua(Math.max(0, (Date.now() - nha.luc) / GIO)); mo = true; $('be').hidden = false; document.body.classList.add('xemca'); C = $('bc'); g = C.getContext('2d'); kichCo(); phuReu(); truoc = performance.now(); luuLuc = 0; requestAnimationFrame(khung);
  }
  function dongBe() { if (!mo) return; mo = false; lau = false; tay = null; luu(); $('be').hidden = true; document.body.classList.remove('xemca'); }
  function lenh(viec, ten, tenMoi) {
    if (viec === 'dong') { dongBe(); return 'Đã cất bể cá.'; }
    if (viec === 'hoi') { if (!mo) { troiQua(Math.max(0, (Date.now() - nha.luc) / GIO)); luu(); } return taBe(); }
    moBe();
    if (viec === 'cho_an') { if (tb('no') > 95) return 'Cá đang no căng, cho ăn thêm sẽ làm đục nước. ' + taBe(); thaMoi(); return 'Đã rắc mồi. ' + taBe(); }
    if (viec === 'lau') { if (nha.sach > 96) return 'Kính đang sạch, chưa cần lau.'; lau = true; veChu(); return 'Đã đưa miếng lau. Người chơi dùng ngón tay chà lên kính.'; }
    if (viec === 'den') { nha.den = !nha.den; luu(); veChu(); return nha.den ? 'Đã bật đèn bể.' : 'Đã tắt đèn cho cá ngủ.'; }
    if (viec === 'them') { if (nha.ca.length >= 6) return 'Bể đã đủ 6 con.'; const t = TEN.find(t => !nha.ca.some(c => c.ten === t)) || 'Tí Nị', c = moi(t, ['koi', 'neon', 'vang', 'xiem'][nha.ca.length % 4]); nha.ca.push(c); song.push(conCa(c)); luu(); veChu(); return `Đã thả thêm ${LOAI[c.loai].ten} tên ${t}.`; }
    if (viec === 'dat_ten') { const c = nha.ca.find(c => boDau(c.ten) === boDau(String(ten || ''))); if (!c || !tenMoi) return 'Không tìm thấy con cá đó. ' + taBe(); c.ten = String(tenMoi).slice(0, 16); luu(); return `Đã đổi tên thành ${c.ten}.`; }
    return taBe();
  }
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan();
  function gan() {
    if (gan.xong) return; gan.xong = true; const c = $('bc'); c.onpointerdown = xuong; c.onpointermove = keo; c.onpointerup = len; c.onpointercancel = () => tay = null;
    $('ca').onclick = () => { moBe(); veChu(); if (performance.now() - noiDoi > 60000) { noiDoi = performance.now(); noi(tb('no') < 40 ? 'Mấy bạn cá đói rồi, cho ăn đi!' : nha.sach < 40 ? 'Nước hơi đục, mình lau kính nhé!' : 'Đây là bể cá của mình!'); } };
    for (const [id, v] of [['ban', 'cho_an'], ['blau', 'lau'], ['bden', 'den'], ['bthem', 'them'], ['bdong', 'dong']]) $(id).onclick = () => { if (v === 'lau' && lau) { lau = false; return veChu(); } const k = lenh(v); if (!/^Đã (rắc|cất)/.test(k)) bao(k.replace(/ Bể có.*/, ''), 3500); };
    $('bnoi').onclick = () => $('noi').click();
  }
  addEventListener('resize', () => mo && kichCo()); document.addEventListener('visibilitychange', () => { if (!mo) return; if (document.hidden) luu(); else { troiQua(Math.max(0, (Date.now() - nha.luc) / GIO)); luu(); } });
  return { lenh, get mo() { return mo; }, get thu() { return { nha, song, thucAn }; } };
})();
