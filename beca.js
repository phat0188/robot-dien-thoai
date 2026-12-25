'use strict';
// ĐẠI DƯƠNG CỦA TÍ: thế giới nét neon rộng hơn màn hình, nối vòng hai đầu. Kéo để đi, chạm để xem tên, có trò câu cá.
// 1 Dữ liệu | 2 Nét vẽ | 3 Cảnh | 4 Sinh vật | 5 Câu cá | 6 Khung hình | 7 Chạm | 8 Lệnh
const beCa = (() => {
  // ---------- 1. Dữ liệu ----------
  const GIO = 3600e3, TD = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), bat = ds => ds[Math.random() * ds.length | 0], tron = (a, b, t) => a + (b - a) * t;
  const TEN = ['Cam', 'Xanh', 'Chớp', 'Bông', 'Mập', 'Sao', 'Bống', 'Mực', 'Kem', 'Tép', 'Mây', 'Sóng'], LOAI_NUOI = { vang: 'he', xiem: 'mao', neon: 'tang', koi: 'mu', he: 'he', mao: 'mao', tang: 'tang', mu: 'mu', buom: 'buom' };
  const moiCa = (ten, loai) => ({ ten, loai, no: 70, lon: .75, vui: 70 });
  const nha = doc('robot.beca', null) || { ca: [moiCa('Cam', 'he'), moiCa('Xanh', 'mao'), moiCa('Chớp', 'tang')], sach: 100, den: true, luc: Date.now() };
  delete nha.kieu; for (const c of nha.ca) c.loai = LOAI_NUOI[c.loai] || 'he';       // cá nước ngọt của bản cũ đổi sang loài biển, giữ tên
  const soCau = { ky: 0, loai: {}, rac: 0, ...doc('robot.cauca', {}) };
  const luu = () => { nha.luc = Date.now(); ghi('robot.beca', nha); };
  function troiQua(gio) { for (const c of nha.ca) { c.no = kep(c.no - gio * 2.8, 0, 100); c.vui = kep(c.vui - gio * (c.no < 25 || nha.sach < 35 ? 4 : .8), 5, 100); } nha.sach = kep(nha.sach - gio * (.7 + nha.ca.length * .1), 0, 100); }
  const buGio = () => troiQua(Math.max(0, (Date.now() - nha.luc) / GIO)), tb = k => Math.round(nha.ca.reduce((a, c) => a + c[k], 0) / nha.ca.length);
  const tamTrang = c => c.no < 20 ? 'đói lắm rồi' : c.no < 45 ? 'hơi đói' : nha.sach < 35 ? 'chê biển bẩn' : c.vui > 80 ? 'rất vui' : c.no > 90 ? 'no căng' : 'bình thường';

  let mo = false, raf = 0, g, W = 0, H = 0, u = 1, dpr = 1, diem = 2, cham = 33, truoc = 0, t = 0, luuLuc = 0, noiDoi = 0, sang = 1, lat = 0, donRac = false;
  let WW = 3000, mat = 130, day = 800, CC = 900;                                      // bề rộng thế giới, mặt nước, đáy, chiều cao thế giới
  let cx = 0, cy = 0, vx = 0, vy = 0, nghiTay = 0, xNhin = .5, gan = 0;                // máy quay
  let vat = [], nuoi = [], moi = [], bot = [], rac = [], chu = [], hoang = null, chamVao = null, cau = null;
  const tr = k => mat + (day - mat) * k, vong = x => ((x % WW) + WW) % WW, lech = (a, b) => { let d = (a - b) % WW; if (d > WW / 2) d -= WW; if (d < -WW / 2) d += WW; return d; };
  const mx = x => W / 2 + lech(x, cx), my = y => y - cy;                              // từ thế giới ra màn hình

  // ---------- 2. Nét vẽ ----------
  function net(G, mau, f, w = 1.8, q = 1) { w *= q; G.lineCap = G.lineJoin = 'round'; G.strokeStyle = mau; G.beginPath(); f(); const a = G.globalAlpha; G.globalAlpha = a * .09; G.lineWidth = w * 7; G.stroke(); G.globalAlpha = a * .24; G.lineWidth = w * 3; G.stroke(); G.globalAlpha = a; G.lineWidth = w; G.stroke(); }
  const THANG = new Set(['bach', 'noc', 'ngua', 'sua', 'chai', 'tui', 'lon', 'giay']);
  function veHinh(G, k, s, p) {
    const d = Math.sin(p) * .13, cong = THANG.has(k) ? 0 : k === 'voi' ? .5 : 1.5, Y = (x, y) => (y + (x < 0 ? d * cong * x * x : 0)) * s, w = kep(s / 20, .75, 1.35);
    const q = { M: (x, y) => G.moveTo(x * s, Y(x, y)), L: (x, y) => G.lineTo(x * s, Y(x, y)), Q: (a, b, x, y) => G.quadraticCurveTo(a * s, Y(a, b), x * s, Y(x, y)), B: (a, b, c, e, x, y) => G.bezierCurveTo(a * s, Y(a, b), c * s, Y(c, e), x * s, Y(x, y)), E: (x, y, a, b) => { G.moveTo((x + a) * s, y * s); G.ellipse(x * s, y * s, a * s, b * s, 0, 0, TD); }, O: (x, y, r) => { G.moveTo((x + r) * s, y * s); G.arc(x * s, y * s, r * s, 0, TD); } };
    HINH_BIEN[k]({ d, p, n: (m, f, day = 1.8) => net(G, m, () => f(q), day, w), b: f => { const a = G.globalAlpha; G.globalAlpha = a * .9; G.fillStyle = '#000'; G.beginPath(); f(q); G.fill(); G.globalAlpha = a; }, m: (x, y, r) => { r = Math.max(r * s, 1.3); G.fillStyle = '#fff'; G.beginPath(); G.arc(x * s, y * s, r, 0, TD); G.fill(); G.fillStyle = '#000'; G.beginPath(); G.arc(x * s + r * .25, y * s, r * .55, 0, TD); G.fill(); } });
  }
  // Mỗi loài vẽ sẵn 8 dáng ra ảnh nhỏ rồi dùng lại, nên biển đông cá vẫn nhẹ máy
  let kho = new Map(), nang = 0; const DANG = 8, TOI_DA = 14e6;      // tối đa 14 triệu điểm ảnh, khoảng 56 MB
  function xoaKho() { for (const o of kho.values()) o.a.width = 0; kho.clear(); nang = 0; }
  function anhSan(k, s, p) {
    s = Math.max(5, Math.round(s / 2) * 2); const i = ((Math.round(p / TD * DANG) % DANG) + DANG) % DANG, ma = k + s + '|' + i; let c = kho.get(ma);
    if (c) { kho.delete(ma); kho.set(ma, c); return c; }
    const r = s * 1.75 + 12, z = s > 90 * u ? Math.min(dpr, 1.2) : dpr, a = document.createElement('canvas'); a.width = a.height = Math.ceil(r * 2 * z); const G = a.getContext('2d'); G.setTransform(z, 0, 0, z, r * z, r * z); veHinh(G, k, s, i / DANG * TD); c = { a, r }; nang += a.width * a.width; kho.set(ma, c);
    for (const [m, o] of kho) { if (nang < TOI_DA) break; nang -= o.a.width ** 2; o.a.width = 0; kho.delete(m); }      // bỏ ảnh lâu không dùng
    return c;
  }
  function dan(k, x, y, s, q, xoay, p, mo = 1) { if (x < -s * 2 || x > W + s * 2 || y < -s * 2 || y > H + s * 2) return; const c = anhSan(k, s, p); g.save(); g.translate(x, y); g.scale(Math.abs(q) < .15 ? .15 * (Math.sign(q) || 1) : q, 1); if (xoay) g.rotate(xoay); g.globalAlpha *= mo; g.drawImage(c.a, -c.r, -c.r, c.r * 2, c.r * 2); g.restore(); }
  const dat = (x, y, f, s = u) => { const X = mx(x), Y = my(y); if (X < -170 * s || X > W + 170 * s || Y < -150 * s || Y > H + 150 * s) return; g.save(); g.translate(X, Y); g.scale(s, s); f(); g.restore(); }, N = (m, f, w = 1.8) => net(g, m, f, w, 1 / u * Math.max(.8, u * .9));

  // ---------- 3. Cảnh ----------
  function co() {
    W = innerWidth; H = innerHeight; u = Math.min(H / 380, W / 430, 1.8); dpr = Math.min(diem, devicePixelRatio || 1); const c = $('bn'); c.width = W * dpr; c.height = H * dpr; g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); xoaKho();
    WW = Math.max(W * 3.4, 2600 * u); const k = CC > 900 && vat.length ? cy / Math.max(1, CC - H) : 0; mat = Math.max(H * .38, 128 * u); day = mat + Math.max(H * 1.75, 620 * u); CC = day + H * .1; cy = k * (CC - H); thaVat();
  }
  function thaVat() {
    vat = []; for (const [k, L] of Object.entries(LOAI_BIEN)) { let dau = null; for (let i = 0; i < L.so; i++) { if (!L.dan || i % L.dan === 0) dau = null; const v = { k, L, x: rnd(0, WW), y: rnd(tr(L.sau[0]), tr(L.sau[1])), h: Math.random() < .5 ? 1 : -1, q: 1, s: L.co * u * bat([.87, 1, 1.13]), v: 30 * u * L.nhanh * rnd(.8, 1.2), p: rnd(0, 6), ty: 0, doi: 0, so: 0, n: 0, nhay: 0, hien: 0 }; v.q = v.h; v.ty = v.y; if (L.dan) { if (dau) { v.dau = dau; v.ox = rnd(-70, 70) * u; v.oy = rnd(-26, 26) * u; v.x = vong(dau.x + v.ox); v.y = dau.y + v.oy; } else dau = v; } vat.push(v); } }
    bot = Array.from({ length: 40 }, () => ({ x: rnd(0, WW), y: rnd(mat, day), r: rnd(1.4, 4) * u })); moi = []; nuoi = []; dongBo(); rac = []; datRac();
  }
  const VUI = [.02, .09, .17, .24, .33, .41, .47, .58, .66, .73, .82, .91];
  function canh() {
    // Trời: trăng sao hoặc mây, hải âu, tàu thuyền
    if (cy < mat) {
      g.fillStyle = '#fff'; if (sang < .6) for (let i = 0; i < 40; i++) { const x = (Math.sin(i * 12.9898) * 43758.5 % 1 + 1) * W - cx * .12, y = (Math.sin(i * 78.233) * 12543.1 % 1 + 1) % 1 * mat * .85; g.globalAlpha = (1 - sang) * (.4 + .5 * Math.sin(t * 2 + i) ** 2); g.fillRect(((x % W) + W) % W, y - cy, 1.8, 1.8); } g.globalAlpha = 1;
      g.save(); g.translate(W * .87, mat * .5 - cy); g.scale(u, u); if (sang > .5) N('#ffd84a', () => { g.arc(0, 0, 13, 0, TD); for (let i = 0; i < 10; i++) { const a = i / 10 * TD + t * .15; g.moveTo(Math.cos(a) * 18, Math.sin(a) * 18); g.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); } }); else N('#fff3b8', () => { g.arc(0, 0, 14, .6, 5.1); g.quadraticCurveTo(-3, -2, 11.5, 8); }); g.restore();
      for (let i = 0; i < 5; i++) dat(vong(i * WW / 5 + t * 5), mat * (.42 + (i % 3) * .1), () => N('#4c6a78', () => { g.moveTo(-26, 6); g.quadraticCurveTo(-32, -6, -16, -6); g.quadraticCurveTo(-8, -18, 6, -9); g.quadraticCurveTo(24, -12, 26, 6); g.closePath(); }, 1.3));
      for (let i = 0; i < 6; i++) { const w = Math.sin(t * 5 + i * 2) * 4; dat(vong(i * WW / 6 + 90 - t * 16), mat * (.5 + (i % 2) * .16) + Math.sin(t + i) * 6, () => N('#e8f6ff', () => { g.moveTo(-9, -w); g.quadraticCurveTo(-4, -5, 0, 0); g.quadraticCurveTo(4, -5, 9, -w); }, 1.4)); }
      tauThuy(WW * .12 + t * 9); buom(WW * .5 - t * 6); buom(WW * .86 + t * 5, '#5dff9b'); den(WW * .7);
    }
    // Mặt nước, tia nắng, đáy biển
    const song = x => (Math.sin(x * TD * 14 / WW + t * 1.5) * 3 + Math.sin(x * TD * 37 / WW - t * 1.1) * 2) * u, goc = cx - W / 2;
    if (cy < mat + 10) { g.fillStyle = '#000'; g.fillRect(0, mat - cy + 6 * u, W, 5 * u); net(g, '#39e6ff', () => { for (let x = 0; x <= W + 8; x += 8) { const y = my(mat + song(x + goc)); x ? g.lineTo(x, y) : g.moveTo(x, y); } }, 2, Math.max(.8, u)); }
    if (sang > .1 && my(mat) < H) for (let i = 0; i < 6; i++) { const R = W * 1.6, x = (((i * R / 6 + (i % 3) * 40 - cx * .6) % R) + R) % R - W * .2, a = my(mat) + 6, h = (day - mat) * .5, w = (18 + (i * 37) % 30) * u, G = g.createLinearGradient(0, a, 0, a + h); G.addColorStop(0, `rgba(57,230,255,${(.1 + .04 * Math.sin(t * .6 + i)) * sang})`); G.addColorStop(1, 'rgba(57,230,255,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(x, a); g.lineTo(x + w, a); g.lineTo(x + w * 1.4 - 60 * u, a + h); g.lineTo(x - w * .6 - 60 * u, a + h); g.fill(); }
    if (my(day) < H + 160 * u) {
      const cat = x => (Math.sin(x * TD * 7 / WW) * 7 + Math.sin(x * TD * 23 / WW) * 3) * u;
      for (let i = 0; i < 4; i++) dat(vong(i * WW / 4 + 200), day, () => { g.globalAlpha = .55; N('#345a80', () => { g.moveTo(-160, 0); g.lineTo(-96, -62 - i * 8); g.lineTo(-60, -40); g.lineTo(-6, -104 + i * 9); g.lineTo(52, -44); g.lineTo(88, -66); g.lineTo(160, 0); }, 1.4); }, u * 1.2);
      net(g, '#ffc93a', () => { for (let x = 0; x <= W + 10; x += 10) { const y = my(day + cat(x + goc)); x ? g.lineTo(x, y) : g.moveTo(x, y); } }, 2, Math.max(.8, u));
      VUI.forEach((k, i) => { const x = k * WW, y = day + cat(x) + 2; [rong, sanHo, haiQuy, rong, voSo, sanHo, rong, haiQuy, cua, rong, sanHo, haiQuy][i](x, y, i); }); tauDam(WW * .29, day + cat(WW * .29)); ruong(WW * .53, day + cat(WW * .53)); cua(WW * .38, day + cat(WW * .38), 3); rong(WW * .5, day + cat(WW * .5), 5); rong(WW * .96, day + cat(WW * .96), 6);
    }
  }
  const tauThuy = x => dat(vong(x), mat - 2 * u + Math.sin(t * .9) * 1.5, () => {
    g.fillStyle = '#000'; g.fillRect(-104, -26, 206, 24); N('#f2fbff', () => { g.moveTo(-108, -26); g.lineTo(112, -26); g.lineTo(92, 6); g.lineTo(-92, 6); g.closePath(); g.moveTo(-100, -12); g.lineTo(104, -12); }, 2);
    N('#ff5a5a', () => { g.moveTo(-94, 0); g.lineTo(96, 0); }, 2.4); N('#ffd84a', () => { for (let i = 0; i < 9; i++) { g.moveTo(-76 + i * 18, -6); g.arc(-79 + i * 18, -6, 3, 0, TD); } }, 1.3);
    N('#39e6ff', () => { g.rect(-86, -48, 78, 22); g.rect(-78, -66, 60, 18); for (let i = 0; i < 6; i++) g.rect(-80 + i * 12, -42, 6, 8); for (let i = 0; i < 4; i++) g.rect(-72 + i * 13, -61, 7, 7); }, 1.6);
    N('#ff9a3d', () => { g.rect(-66, -86, 14, 20); g.rect(-44, -86, 14, 20); g.moveTo(-66, -79); g.lineTo(-52, -79); g.moveTo(-44, -79); g.lineTo(-30, -79); }, 1.8);
    [['#5dff9b', 4], ['#ff62d8', 28], ['#5f8dff', 52]].forEach(([m, a], i) => N(m, () => { g.rect(a, -42, 22, 16); g.moveTo(a + 7, -42); g.lineTo(a + 7, -26); g.moveTo(a + 15, -42); g.lineTo(a + 15, -26); if (i < 2) g.rect(a + 10, -58, 22, 16); }, 1.5)); N('#f2fbff', () => { g.moveTo(96, -26); g.lineTo(96, -52); g.lineTo(82, -46); g.lineTo(96, -41); }, 1.4);
    g.globalAlpha = .5; N('#8fa7b8', () => { for (let i = 0; i < 5; i++) { const k = (t * .35 + i / 5) % 1, a = -60 - k * 44, b = -90 - k * 26, r = 3 + k * 9; g.moveTo(a + r, b); g.arc(a, b, r, 0, TD); } }, 1.2); g.globalAlpha = 1;
  }, u * .82);
  const buom = (x, m = '#ff62d8') => dat(vong(x), mat - 2 * u + Math.sin(t * 1.3 + x) * 1.5, () => { g.rotate(Math.sin(t * 1.1) * .04); N('#ffd84a', () => { g.moveTo(-34, -10); g.lineTo(36, -10); g.quadraticCurveTo(28, 6, 14, 6); g.lineTo(-20, 6); g.closePath(); g.moveTo(0, -10); g.lineTo(0, -78); }); N(m, () => { g.moveTo(4, -74); g.quadraticCurveTo(34, -44, 32, -16); g.lineTo(4, -16); g.closePath(); g.moveTo(-4, -66); g.quadraticCurveTo(-26, -40, -26, -16); g.lineTo(-4, -16); g.closePath(); }); });
  const den = x => dat(x, mat + 6 * u, () => { N('#8a7a68', () => { g.moveTo(-46, 0); g.quadraticCurveTo(-30, -24, -8, -22); g.lineTo(12, -24); g.quadraticCurveTo(36, -18, 46, 0); }); N('#f2fbff', () => { g.moveTo(-9, -23); g.lineTo(-6, -72); g.lineTo(6, -72); g.lineTo(9, -23); g.rect(-8, -84, 16, 12); g.moveTo(-10, -84); g.lineTo(0, -94); g.lineTo(10, -84); }); N('#ff5a5a', () => { for (const y of [-34, -46, -58]) { g.moveTo(-8, y); g.lineTo(8, y - 5); } }); const a = Math.sin(t * .8); g.globalAlpha = .25 + .4 * (1 - sang); N('#ffef9a', () => { g.moveTo(0, -78); g.lineTo(a * 110, -92); g.moveTo(0, -78); g.lineTo(a * 110, -62); }, 1.2); g.globalAlpha = 1; });
  const rong = (x, y, i) => { for (let j = 0; j < 3; j++) dat(x + (j * 15 - 15) * u, y, () => N(['#4dff91', '#b6ff4a', '#2fd6a3'][(i + j) % 3], () => { const h = 60 + (i * 7 + j * 23) % 46, ds = []; for (let n = 0; n <= 8; n++) { const k = n / 8, a = Math.sin(t * 1.2 + k * 4 + i + j) * k * 10, b = -k * h; ds.push([a, b]); n ? g.lineTo(a, b) : g.moveTo(a, b); } ds.forEach(([a, b], n) => { if (n && n < 8) { const z = n % 2 ? 1 : -1; g.moveTo(a, b); g.quadraticCurveTo(a + z * 8, b, a + z * 11, b - 9); } }); }, 1.6)); };
  const sanHo = (x, y, i) => dat(x, y, () => N(['#ff7ab0', '#ff9a3d', '#c79bff'][i % 3], () => { for (const [k, h] of [[-24, 38], [-9, 58], [9, 50], [25, 34]]) { g.moveTo(0, 0); g.quadraticCurveTo(k * .4, -h * .5, k, -h); g.moveTo(k * .5, -h * .55); g.lineTo(k * .5 + 9, -h * .82); g.moveTo(k * .62, -h * .68); g.lineTo(k * .62 - 8, -h * .95); g.moveTo(k + 3, -h - 3); g.arc(k, -h - 3, 3, 0, TD); } }));
  const haiQuy = (x, y) => dat(x, y, () => { N('#ff62d8', () => { g.moveTo(-18, 0); g.lineTo(-14, -15); g.lineTo(14, -15); g.lineTo(18, 0); for (let i = 0; i < 9; i++) { const a = -14 + i * 3.5, d = Math.sin(t * 1.8 + i) * 4 + (i - 4) * 2.4; g.moveTo(a, -15); g.quadraticCurveTo(a + d * .3, -26, a + d, -34); g.moveTo(a + d + 2, -35.5); g.arc(a + d, -35.5, 2, 0, TD); } }, 1.6); });
  const voSo = (x, y) => dat(x, y, () => { const h = 4 + 8 * Math.max(0, Math.sin(t * .8)); N('#ffb0de', () => { g.moveTo(-18, 0); g.quadraticCurveTo(0, 14, 18, 0); g.moveTo(-18, -h * .2); g.quadraticCurveTo(-14, -26 - h, 0, -26 - h); g.quadraticCurveTo(14, -26 - h, 18, -h * .2); for (const k of [-9, 0, 9]) { g.moveTo(k * .3, -h * .3); g.lineTo(k, -22 - h); } g.moveTo(-18, -h * .2); g.lineTo(18, -h * .2); }); N('#fff', () => { g.moveTo(3.5, -2); g.arc(0, -2, 3.5, 0, TD); }, 1.4); });
  const cua = (x, y, i) => dat(x + Math.sin(t * .5 + i) * 46 * u, y - 9 * u, () => N('#ff5a5a', () => { g.ellipse(0, 0, 14, 8, 0, 0, TD); const k = Math.sin(t * 9) * 2; for (const s of [-1, 1]) { for (let n = 0; n < 3; n++) { g.moveTo(s * (8 + n * 2), 4); g.lineTo(s * (16 + n * 4), 9 + (n % 2 ? k : -k)); } g.moveTo(s * 12, -4); g.lineTo(s * 20, -12); g.moveTo(s * 20 + 4, -15); g.arc(s * 20, -15, 4, 0, 5); g.moveTo(s * 4, -8); g.lineTo(s * 5, -14); } }));
  const tauDam = (x, y) => dat(x, y + 4 * u, () => { g.rotate(-.2); N('#a57a4c', () => { g.moveTo(-86, -10); g.lineTo(-78, -48); g.lineTo(-44, -48); g.lineTo(-40, -32); g.lineTo(42, -32); g.lineTo(76, -44); g.quadraticCurveTo(66, -8, 40, 0); g.lineTo(-70, 0); g.closePath(); for (const k of [-60, -20, 20]) { g.moveTo(k, -30); g.lineTo(k - 4, 0); } g.moveTo(-10, -32); g.lineTo(-6, -92); g.lineTo(18, -86); g.moveTo(-30, -74); g.lineTo(20, -70); g.moveTo(32, -32); g.lineTo(36, -62); }, 1.7); N('#6b86a0', () => { for (const k of [-46, -8, 28]) { g.moveTo(k + 5, -18); g.arc(k, -18, 5, 0, TD); } }, 1.3); });
  const ruong = (x, y) => dat(x, y, () => { if (cau?.ruong) return; N('#ffc93a', () => { g.rect(-18, -16, 36, 16); g.moveTo(-18, -16); g.quadraticCurveTo(-16, -32, 0, -32); g.quadraticCurveTo(16, -32, 18, -16); g.rect(-4, -19, 8, 8); }); if (Math.sin(t * 2) > .3) N('#fff', () => { g.moveTo(22, -34); g.lineTo(22, -42); g.moveTo(18, -38); g.lineTo(26, -38); }, 1.2); });

  // ---------- 4. Sinh vật ----------
  const daiNuoi = c => LOAI_BIEN[c.loai].co * 1.25 * u * (.6 + c.lon * .55);
  function dongBo() { nuoi = nha.ca.map(c => nuoi.find(s => s.c === c) || { c, x: vong(cx + rnd(-.35, .35) * W), y: kep(cy + H * rnd(.5, .85), mat + 40 * u, day - 40 * u), h: 1, q: 1, n: 0, p: rnd(0, 6), v: 0, dx: 0, dy: 0, doi: 0, so: 0, hien: 0 }); }
  function datRac() { const n = Math.round((100 - nha.sach) / 5); while (rac.length > n) rac.splice(Math.random() * rac.length | 0, 1); while (rac.length < n) rac.push({ k: bat(Object.keys(RAC_BIEN)), x: rnd(0, WW), y: rnd(tr(.04), tr(.95)), p: rnd(0, 6), s: rnd(11, 14) * u }); }
  function buocVat(v, dt, map) {
    const L = v.L; v.p += dt * (3 + v.v / u * .07 * (L.co > 40 ? .5 : 1)) * (v.so > 0 ? 2.2 : 1); v.so -= dt; let y1 = tr(L.sau[0]), y2 = tr(L.sau[1]), toc = v.v * (sang < .5 ? .7 : 1);
    if (hoang && Math.hypot(lech(v.x, hoang.x), v.y - hoang.y) < 170 * u && L.co < 60) { v.so = rnd(.7, 1.4); v.h = Math.sign(lech(v.x, hoang.x)) || 1; v.ty = kep(v.y + (v.y - hoang.y), y1, y2); }
    if (map && map !== v && L.co < 40 && Math.hypot(lech(v.x, map.x), v.y - map.y) < 110 * u) { v.so = .5; v.h = Math.sign(lech(v.x, map.x)) || 1; }       // thấy cá mập thì chạy
    if (v.so > 0) toc *= 4.5;
    if (v.dau) { const a = lech(v.dau.x + v.ox, v.x); if (v.so <= 0) { v.h = Math.abs(a) > 30 * u ? Math.sign(a) : v.dau.h; toc = Math.min(toc * 3, Math.abs(v.dau.v) + Math.abs(a) * 1.2); } v.ty = v.dau.y + v.oy + Math.sin(t * 1.4 + v.ox) * 5; }
    else if ((v.doi -= dt) < 0) { v.doi = rnd(3, 9); v.ty = rnd(y1, y2); if (Math.random() < .3) v.h *= -1; }
    if ((v.k === 'heo' || v.k === 'chuon') && v.nhay <= 0 && v.y < mat + 60 * u && Math.random() < dt * (v.k === 'heo' ? .22 : .3)) { v.nhay = 1; v.vy = -(v.k === 'heo' ? 215 : 165) * u; }
    if (v.nhay > 0) { v.vy += 230 * u * dt; v.y += v.vy * dt; v.n = kep(v.vy / (260 * u), -.8, .8); toc = v.v * 2.2; if (v.vy > 0 && v.y > mat + 34 * u) { v.nhay = 0; v.ty = rnd(y1, y2); toe(v.x, mat); } }
    else { const dy = v.ty - v.y; v.y += dy * dt * (L.co > 40 ? .25 : .6); v.n += (THANG.has(v.k) ? 0 : kep(dy * .004, -.4, .4) - v.n) * Math.min(1, dt * 3); }
    if (v.k === 'sua') { v.y += Math.sin(v.p * .8) * 9 * u * dt; v.h = 1; toc = 6 * u; }
    v.q += (v.h - v.q) * Math.min(1, dt * (L.co > 60 ? 1.6 : 4)); v.x = vong(v.x + v.q * toc * dt); if (v.nhay <= 0) v.y = kep(v.y, mat + v.s * .35, day - v.s * .3);
  }
  function buocNuoi(s, dt) {
    const c = s.c, L = LOAI_BIEN[c.loai], S = daiNuoi(c), uru = c.no < 20 || c.vui < 25; let v = 44 * u, k = 1e9, mon = null; s.so -= dt;
    if (hoang && Math.hypot(lech(s.x, hoang.x), s.y - hoang.y) < 170 * u) { s.so = rnd(.6, 1.2); s.dx = (Math.sign(lech(s.x, hoang.x)) || 1) * W * .4; s.dy = rnd(-.2, .2) * H; s.doi = 2; }
    if (s.so <= 0 && c.no < 97) for (const o of moi) { const q = Math.hypot(lech(o.x, s.x), o.y - s.y); if (o.y > mat + 3 && q < k) { k = q; mon = o; } }
    let ax, ay; if ((s.doi -= dt) < 0) { s.doi = rnd(4, 9); const xem = gan > .5 && Math.random() < .7; s.dx = xem ? (xNhin - .5) * W + rnd(-80, 80) : rnd(-.42, .42) * W; s.dy = rnd(-.25, .36) * H; }
    if (mon) { ax = lech(mon.x, s.x); ay = mon.y - s.y; v *= c.no < 50 ? 3.4 : 2.4; if (Math.hypot(ax - s.q * S * .7, ay) < S * .4 || k < S * .5) { moi.splice(moi.indexOf(mon), 1); c.no = kep(c.no + 5, 0, 100); c.vui = kep(c.vui + 2, 0, 100); c.lon = Math.min(1.35, c.lon + .0035); } }
    else if (dn && !dn.di2 && tay && performance.now() - dn.t > 280 && !cau) { const i = nuoi.indexOf(s), a = t * .8 + i * TD / nuoi.length; ax = lech(tay.x + cx - W / 2 + Math.cos(a) * 66 * u, s.x); ay = tay.y + cy + Math.sin(a) * 42 * u - s.y; v *= 3; }
    else { ax = lech(cx + s.dx, s.x); ay = kep(cy + H / 2 + s.dy, mat + S, day - S * .8) - s.y; const xa = Math.hypot(ax, ay); if (xa > W * .6) v *= 5; if (uru) v *= .5; if (sang < .4) v *= .5; }      // cá nuôi luôn bơi theo chỗ đang xem
    if (s.so > 0) v *= 3.5; if (Math.abs(ax) > S * .5) s.h = Math.sign(ax); s.q += (s.h - s.q) * Math.min(1, dt * (mon ? 9 : 5)); const toi = Math.min(v, Math.abs(ax) * 1.8 + 5 * u); s.v += (toi - s.v) * Math.min(1, dt * 3);
    for (const o of nuoi) if (o !== s) { const a = lech(s.x, o.x), b = s.y - o.y, m = S + daiNuoi(o.c) * .8; if (Math.hypot(a, b * 1.5) < m) s.y += (b >= 0 ? 1 : -1) * 60 * u * dt; }
    s.x = vong(s.x + s.q * s.v * dt); s.y += kep(ay * (mon ? 2.4 : .9), -v, v) * dt; s.n += (kep(ay * .006, -.5, .5) + (uru ? .15 : 0) - s.n) * Math.min(1, dt * 3); s.y = kep(s.y, mat + S * .5, day - S * .4); s.p += dt * (3 + s.v / u * .1);
  }
  const toe = (x, y) => { for (let i = 0; i < 7; i++) chu.push({ x: vong(x + rnd(-10, 10) * u), y, vx: rnd(-40, 40) * u, vy: rnd(-110, -50) * u, t: 0, giot: true }); };
  const bayChu = (x, y, c, m = '#ffe07a') => chu.push({ x, y, c, m, t: 0 });

  // ---------- 5. Câu cá ----------
  // Giữ ngón tay: thả câu. Nhả ra: cuốn lên. Kéo ngang: chèo thuyền. Mỗi lần câu một con.
  function vaoCau() {
    moBe(); datLau(false); if (lat) { lat = 0; hienNut(); } const x = cx; cau = { luc: 75, diem: 0, x, dich: x, mx: x, my: mat + 30 * u, vm: 0, ca: null, choang: 0, ds: {}, rac: 0, het: false, ruong: false, ha: false }; moi = []; chamVao = null;
    $('be').classList.add('cau'); $('bket').hidden = true; bao('Giữ ngón tay để thả câu, nhả ra để cuốn lên. Kéo ngang để chèo thuyền.', 7000); veCauDom();
  }
  function thoiCau() { if (!cau) return; cau = null; $('be').classList.remove('cau'); $('bket').hidden = true; nghiTay = t; thaVat(); veChu(); }
  function veCauDom() { if (cau) $('bdiem').textContent = `Còn ${Math.ceil(cau.luc)} giây · ${cau.diem} điểm`; }
  function ketCau() {
    cau.het = true; const moiKy = cau.diem > soCau.ky; soCau.ky = Math.max(soCau.ky, cau.diem); soCau.rac += cau.rac; ghi('robot.cauca', soCau); nha.sach = kep(nha.sach + cau.rac * 5, 0, 100); luu(); bieuCam('vui', 2500);
    const ds = Object.entries(cau.ds).map(([k, n]) => `${n} ${LOAI_BIEN[k].ten}`), so = Object.keys(LOAI_BIEN).filter(k => LOAI_BIEN[k].diem > 0);
    $('bkq').textContent = `${cau.diem} điểm`; $('bkq2').textContent = [ds.length ? `Câu được: ${ds.join(', ')}.` : 'Chưa câu được con nào.', cau.rac ? `Vớt ${cau.rac} món rác, biển sạch hơn rồi.` : '', cau.ruong ? 'Tìm thấy rương kho báu!' : '', moiKy ? 'Kỷ lục mới!' : `Kỷ lục: ${soCau.ky} điểm.`, `Bộ sưu tập: ${so.filter(k => soCau.loai[k]).length}/${so.length} loài.`].filter(Boolean).join('\n'); $('bket').hidden = false;
  }
  function buocCau(dt) {
    const c = cau; if (c.het) return; const cu = Math.ceil(c.luc); c.luc -= dt; if (Math.ceil(c.luc) !== cu) veCauDom(); if (c.luc <= 0 && c.my < mat + 60 * u || c.luc < -6) return ketCau();
    const d = lech(c.dich, c.x), vt = kep(d * 3, -170 * u, 170 * u); c.x = vong(c.x + vt * dt); c.choang -= dt; const day2 = day - 8 * u, dinh = mat + 26 * u, can = c.x + 40 * u;
    const len = c.ca || !c.ha || c.luc <= 0; const v = c.choang > 0 ? 0 : len ? -(c.ca ? kep(330 - c.ca.nang * 2, 150, 330) : 380) * u : 215 * u; c.my = kep(c.my + v * dt, dinh, day2);
    const keo = lech(can, c.mx); c.vm += (keo * 22 - c.vm * 5) * dt; c.mx = vong(c.mx + c.vm * dt); if (c.my <= dinh + 2) { c.mx = vong(can); c.vm = 0; }
    if (c.ca) {
      if (c.ca.v) { c.ca.v.x = c.mx; c.ca.v.y = c.my + c.ca.v.s * .5; }
      if (c.my <= dinh + 1) { const a = c.ca; c.ca = null; c.ha = false; c.diem += a.diem; bayChu(c.mx, mat - 26 * u, `+${a.diem} ${a.ten}`, a.rac ? '#9fffc4' : '#ffe07a'); navigator.vibrate?.(30); if (a.k) { c.ds[a.k] = (c.ds[a.k] || 0) + 1; soCau.loai[a.k] = (soCau.loai[a.k] || 0) + 1; ghi('robot.cauca', soCau); a.v.x = vong(c.x + WW / 2 + rnd(-W, W) * .5); a.v.y = rnd(tr(a.v.L.sau[0]), tr(a.v.L.sau[1])); a.v.giu = false; } if (a.rac) c.rac++; if (a.ruong) c.ruong = true; veCauDom(); }
      return;
    }
    if (c.my < mat + 34 * u || c.choang > 0) return;
    for (let i = 0; i < rac.length; i++) if (Math.hypot(lech(rac[i].x, c.mx), rac[i].y - c.my) < rac[i].s + 9 * u) { const r = rac.splice(i, 1)[0]; c.ca = { ten: RAC_BIEN[r.k], diem: 5, nang: 20, rac: true, hinh: r }; return; }
    if (!c.ruong && Math.hypot(lech(WW * .53, c.mx), day - 14 * u - c.my) < 26 * u) { c.ca = { ten: 'kho báu', diem: 30, nang: 80, ruong: true }; return; }
    for (const v of vat) {
      if (v.giu || v.k === 'voi' && Math.abs(v.y - c.my) > v.s * .25) continue; const r = v.s * (v.L.co > 40 ? .55 : .6) + 7 * u; if (Math.abs(lech(v.x, c.mx)) > r || Math.abs(v.y - c.my) > r * .75) continue;
      const L = v.L; if (v.cham > t) continue; v.cham = t + 2.5;
      if (L.can) { c.my = dinh; c.choang = 1.5; c.ha = false; bayChu(c.mx, v.y, 'Cá mập cắn đứt dây!', '#ff8a8a'); navigator.vibrate?.([60, 40, 60]); return; }
      if (L.chich) { c.choang = 1.2; bayChu(c.mx, v.y - 20, 'Sứa chích!', '#ff9ae6'); return; }
      if (L.bao || L.doc) { v.so = 1; v.h = Math.sign(lech(v.x, c.mx)) || 1; bayChu(c.mx, v.y - v.s * .5, L.doc ? 'Cá nóc có độc, thả ra' : `Bảo vệ ${L.ten}, thả ra`, '#9fffc4'); c.choang = .4; continue; }
      v.giu = true; c.ca = { k: v.k, v, ten: L.ten, diem: L.diem, nang: L.co }; navigator.vibrate?.(20); return;
    }
  }
  function veCau() {
    const c = cau, X = mx(c.x), Y = my(mat) - 3 * u + Math.sin(t * 1.6) * 2, dn2 = X + 40 * u, dm = mx(c.mx), my2 = my(c.my);
    net(g, '#dfe9f2', () => { g.moveTo(dn2, Y - 46 * u); g.quadraticCurveTo(tron(dn2, dm, .3), (Y + my2) / 2, dm, my2 - 8 * u); }, 1);
    g.save(); g.translate(X, Y); g.scale(u, u); g.rotate(kep(lech(c.dich, c.x) * .002, -.12, .12)); g.fillStyle = '#000'; g.beginPath(); g.moveTo(-42, -12); g.lineTo(40, -12); g.lineTo(26, 8); g.lineTo(-30, 8); g.fill();
    // Chú cún Tí ngồi câu
    N('#f3dfc0', () => { g.moveTo(-16, -12); g.quadraticCurveTo(-20, -30, -8, -32); g.lineTo(4, -32); g.quadraticCurveTo(12, -26, 10, -12); g.rect(-15, -60, 28, 27); g.moveTo(-15, -58); g.quadraticCurveTo(-28, -58, -25, -38); g.quadraticCurveTo(-18, -36, -15, -44); g.moveTo(13, -58); g.quadraticCurveTo(24, -56, 21, -40); g.quadraticCurveTo(15, -38, 13, -44); g.moveTo(6, -24); g.lineTo(18, -22); }, 1.7);
    N('#4fe3c1', () => { for (const x of [-7, 5]) { g.moveTo(x, -51); g.lineTo(x, -45); } }, 3); N('#f3dfc0', () => { g.moveTo(-2, -41); g.arc(-3.5, -41, 1.5, 0, TD); }, 1.6); N('#ff5a5a', () => { g.moveTo(-10, -32); g.lineTo(8, -32); }, 2.4);
    N('#ff9a3d', () => { g.moveTo(-42, -12); g.lineTo(40, -12); g.lineTo(26, 8); g.lineTo(-30, 8); g.closePath(); g.moveTo(-36, -3); g.lineTo(34, -3); }); N('#c9a26a', () => { g.moveTo(14, -20); g.lineTo(40, -46); }, 2); g.restore();
    g.save(); g.translate(dm, my2); g.scale(u, u); if (c.choang > 0) g.rotate(Math.sin(t * 40) * .3); N('#f2fbff', () => { g.moveTo(0, -8); g.lineTo(0, 3); g.arc(-5, 3, 5, 0, Math.PI * .95); g.lineTo(-7, 0); }, 2);
    if (c.ca?.ruong) { g.translate(0, 34); N('#ffc93a', () => { g.rect(-18, -16, 36, 16); g.moveTo(-18, -16); g.quadraticCurveTo(-16, -32, 0, -32); g.quadraticCurveTo(16, -32, 18, -16); g.rect(-4, -19, 8, 8); }); } g.restore(); if (c.ca?.rac) dan(c.ca.hinh.k, dm, my2 + 14 * u, c.ca.hinh.s, 1, Math.sin(t * 6) * .3, 0); if (c.ca?.v) dan(c.ca.k, dm, my2 + c.ca.v.s * .8, c.ca.v.s, 1, -Math.PI / 2 + Math.sin(t * 9) * .12, t * 12);
  }

  // ---------- 6. Khung hình ----------
  function nhan(x, y, ds) { g.font = `600 ${Math.max(13, 14 * u)}px system-ui,Roboto,sans-serif`; g.textAlign = 'center'; const r = Math.min(W - 16, Math.max(...ds.map(s => g.measureText(s).width)) + 22), h = 20 * Math.max(1, u), X = kep(x, r / 2 + 8, W - r / 2 - 8), Y = kep(y, 66 + h, H - h * ds.length - 6); g.globalAlpha = .86; g.fillStyle = '#02161c'; g.beginPath(); g.roundRect(X - r / 2, Y - h * .85, r, h * ds.length + 10, 10); g.fill(); g.globalAlpha = 1; ds.forEach((s, i) => { g.fillStyle = i ? '#c9e9f0' : '#fff'; g.fillText(s, X, Y + 4 + i * h, r - 14); }); }
  function xuongDong(s, n) { const o = ['']; for (const w of s.split(' ')) { if ((o.at(-1) + w).length > n) o.push(''); o[o.length - 1] += w + ' '; } return o.map(x => x.trim()); }
  function ve() {
    g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.save(); if (lat === 1) { g.translate(0, H); g.scale(1, -1); } if (lat === 2) { g.translate(W, 0); g.scale(-1, 1); }
    g.globalAlpha = 1; $('bn').style.opacity = 1; canh(); const toi = .5 + .5 * sang;
    net(g, '#8fd3e8', () => { for (const b of bot) { const x = mx(b.x), y = my(b.y); if (x > 0 && x < W && y > 0 && y < H) { g.moveTo(x + b.r, y); g.arc(x, y, b.r, 0, TD); } } }, .9);
    for (const v of vat) if (!v.giu) { const x = mx(v.x), y = my(v.y); dan(v.k, x, y, v.s * (v.k === 'noc' && v.so > 0 ? 1.35 : 1), v.q, v.n, v.p, v.k === 'den' || v.k === 'sua' ? 1 : toi); }
    for (const r of rac) dan(r.k, mx(r.x), my(r.y) + Math.sin(t + r.p) * 4, r.s, 1, Math.sin(t * .7 + r.p) * .5, 0); if (donRac) for (const r of rac) { const x = mx(r.x), y = my(r.y); if (x > -20 && x < W + 20) { g.globalAlpha = .6 + .4 * Math.sin(t * 5); net(g, '#ffe94a', () => g.arc(x, y, r.s * 1.5, 0, TD), 1.2); g.globalAlpha = 1; } }
    if (!cau) for (const s of nuoi) { const S = daiNuoi(s.c), x = mx(s.x), y = my(s.y); dan(s.c.loai, x, y, S, s.q, s.n, s.p); if (x > 0 && x < W) { g.font = `600 ${Math.max(11, 11 * u)}px system-ui,Roboto,sans-serif`; g.textAlign = 'center'; g.fillStyle = '#ffe07a'; if (!lat) g.fillText(s.c.ten, x, y - S * .95); } }
    for (const o of moi) { g.fillStyle = o.m; g.beginPath(); g.arc(mx(o.x), my(o.y), 2.8 * u, 0, TD); g.fill(); }
    if (cau) veCau(); for (const c of chu) { const x = mx(c.x), y = my(c.y); if (c.giot) { g.fillStyle = '#bfeaff'; g.fillRect(x, y, 2.4 * u, 2.4 * u); } else { g.globalAlpha = kep(3 - c.t * 1.5, 0, 1); g.font = `700 ${16 * Math.max(1, u)}px system-ui,Roboto,sans-serif`; g.textAlign = 'center'; g.fillStyle = c.m; const r = g.measureText(c.c).width / 2 + 8; g.fillText(c.c, kep(x, r, W - r), Math.max(84, y - c.t * 26)); g.globalAlpha = 1; } }
    g.restore();
    if (cau && !cau.het) { const x = W - 14 * u, a = 74 * u, b = H - 20 * u; net(g, '#2b6b7c', () => { g.moveTo(x, a); g.lineTo(x, b); }, 1.4); g.fillStyle = '#ffe94a'; g.beginPath(); g.arc(x, a + (b - a) * kep((cau.my - mat) / (day - mat), 0, 1), 4 * u, 0, TD); g.fill(); }
    if (chamVao && t < chamVao.het) { const s = chamVao.s, p = doi(mx(s.x), my(s.y) - (s.s || daiNuoi(s.c)) - 26 * u); nhan(p.x, p.y, chamVao.ds()); }
  }
  function khung(n) {
    if (!mo) return; raf = requestAnimationFrame(khung); const that = n - truoc; if (that < 30) return; truoc = n; const dt = Math.min(.06, that / 1000); t += dt;
    cham += (Math.min(that, 200) - cham) * .03; if (cham > 48 && diem > .8) { diem = Math.max(.75, dpr - .4); cham = 33; dpr = Math.min(diem, devicePixelRatio || 1); const c = $('bn'); c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); xoaKho(); }     // máy đuối thì tự giảm độ nét
    const m = mucTieu && performance.now() - mucTieu.luc < 1500 ? mucTieu : null, e = k => Math.min(1, dt * k); xNhin += ((m ? 1 - m.x - m.w / 2 : .5) - xNhin) * e(3); gan += ((m && uocCach(m) < .7 ? 1 : 0) - gan) * e(2); sang += ((nha.den ? 1 : 0) - sang) * e(2);
    // Máy quay: theo lưỡi câu, theo ngón tay, hoặc tự đi dạo khi không ai chạm
    if (cau) { cx = vong(cx + lech(tron(0, lech(cau.mx, cau.x), .5) + cau.x, cx) * e(5)); cy += (kep(cau.my - H * (cau.my < mat + 60 * u ? .52 : .55), 0, CC - H) - cy) * e(6); }
    else if (!tay) { cx = vong(cx + vx * dt); cy = kep(cy + vy * dt, 0, CC - H); vx *= Math.exp(-dt * 3); vy *= Math.exp(-dt * 3); if (t - nghiTay > 12 && !donRac) { cx = vong(cx + 16 * u * dt); cy += ((CC - H) * (.5 - .5 * Math.cos((t - nghiTay - 12) * TD / 110)) - cy) * e(.25); } }
    troiQua(dt / 3600); dongBo(); const map = vat.find(v => v.k === 'map'); for (const v of vat) if (!v.giu) buocVat(v, dt, map); if (!cau) nuoi.forEach(s => buocNuoi(s, dt)); hoang = null; if (cau) buocCau(dt);
    for (const b of bot) { b.y -= (14 + b.r * 8) * dt; if (b.y < mat + 5) { b.y = day - 4; b.x = rnd(0, WW); } }
    for (const o of moi) { o.t += dt; if (o.t > o.noi) o.y = Math.min(day - 3, o.y + 26 * u * dt); } moi = moi.filter(o => { if (o.t < 45) return true; nha.sach = kep(nha.sach - .5, 0, 100); return false; });
    for (const c of chu) { c.t += dt; if (c.giot) { c.vy += 260 * u * dt; c.x = vong(c.x + c.vx * dt); c.y += c.vy * dt; } } chu = chu.filter(c => c.giot ? c.y < mat + 4 : c.t < 2);
    ve(); if (n - luuLuc > 5000) { luuLuc = n; if (!cau) datRac(); luu(); veChu(); }
  }
  function veChu() { $('btt').textContent = cau ? '' : `No ${tb('no')}% · Biển sạch ${Math.round(nha.sach)}%`; $('btt').hidden = !!cau; $('blau').setAttribute('aria-pressed', donRac); $('bden').textContent = nha.den ? 'Ban đêm' : 'Ban ngày'; $('bthem').hidden = nha.ca.length >= 12; $('blat').textContent = ['Lật hình', 'Lật dọc', 'Lật ngang'][lat]; }

  // ---------- 7. Chạm ----------
  let tay = null, dn = null, anLuc = 0; const doi = (x, y) => ({ x: lat === 2 ? W - x : x, y: lat === 1 ? H - y : y });
  function hienNut() { clearTimeout(anLuc); $('be').classList.remove('an'); if (lat) anLuc = setTimeout(() => $('be').classList.add('an'), 5000); }
  function xuong(e) { hienNut(); $('bn').setPointerCapture(e.pointerId); tay = doi(e.clientX, e.clientY); dn = { t: performance.now(), di: 0, di2: false }; vx = vy = 0; nghiTay = t; if (cau) { cau.ha = true; dn.x = tay.x; } }
  function keo(e) {
    if (!tay) return; const p = doi(e.clientX, e.clientY), a = p.x - tay.x, b = p.y - tay.y; dn.di += Math.hypot(a, b); tay = p; nghiTay = t; if (cau) { cau.dich = vong(cau.dich + a * 1.3); return; }
    if (dn.di > 12) dn.di2 = true; if (!dn.di2) return; cx = vong(cx - a); cy = kep(cy - b, 0, CC - H); const n = performance.now(), dt = Math.max(8, n - (dn.n || n - 16)) / 1000; dn.n = n; vx = vx * .6 - a / dt * .4; vy = vy * .6 - b / dt * .4; vx = kep(vx, -1600, 1600); vy = kep(vy, -1600, 1600);
  }
  function len() {
    if (!tay) return; const p = tay, d = dn; tay = null; nghiTay = t; if (cau) { cau.ha = false; return; } if (performance.now() - (d.n || 0) > 90) vx = vy = 0; if (d.di2 || performance.now() - d.t > 280) return;
    const X = vong(p.x + cx - W / 2), Y = p.y + cy, i = rac.findIndex(r => Math.hypot(lech(r.x, X), r.y - Y) < Math.max(26, r.s * 1.8));
    if (i >= 0) { const r = rac.splice(i, 1)[0]; nha.sach = kep(nha.sach + 5, 0, 100); nha.ca.forEach(c => c.vui = kep(c.vui + 2, 0, 100)); bayChu(r.x, r.y, `Nhặt ${RAC_BIEN[r.k]}`, '#9fffc4'); if (donRac && !rac.length) { nha.sach = 100; datLau(false); noi('Biển sạch bong rồi, cá thích lắm!'); } luu(); return veChu(); }
    const s = nuoi.map(s => ({ s, k: Math.hypot(lech(s.x, X), s.y - Y) / Math.max(26, daiNuoi(s.c)) })).sort((a, b) => a.k - b.k)[0]; if (s?.k < 1.05) { s.s.c.vui = kep(s.s.c.vui + 1, 0, 100); chamVao = { s: s.s, het: t + 3, ds: () => [`${s.s.c.ten}, ${LOAI_BIEN[s.s.c.loai].ten}: ${tamTrang(s.s.c)}`] }; return; }
    const v = vat.map(v => ({ v, k: Math.max(Math.abs(lech(v.x, X)) / Math.max(24, v.s), Math.abs(v.y - Y) / Math.max(24, v.s * (v.k === 'voi' ? .4 : .7))) })).sort((a, b) => a.k - b.k)[0]; if (v?.k < 1.05) { const L = v.v.L, ds = [L.ten[0].toUpperCase() + L.ten.slice(1), ...xuongDong(L.biet, 42)]; chamVao = { s: v.v, het: t + 5.5, ds: () => ds }; return; }
    if (Y < mat + 40 * u) thaMoi(X); else { hoang = { x: X, y: Y }; navigator.vibrate?.(18); }        // chạm mặt nước: rắc mồi; chỗ trống: cá giật mình
  }
  function thaMoi(X = vong(cx + rnd(-.2, .2) * W)) { const y = Math.max(mat + 4, cy + 70 * u); for (let i = 0; i < 12 && moi.length < 40; i++) moi.push({ x: vong(X + rnd(-46, 46) * u), y: y + rnd(0, 6), t: 0, noi: rnd(.1, .9), m: ['#ffb03d', '#ff6a5a', '#b6ff4a'][i % 3] }); }
  const datLau = v => { donRac = v; };
  addEventListener('devicemotion', e => { const b = e.acceleration; if (mo && !cau && b?.x != null && Math.hypot(b.x, b.y, b.z || 0) > 14) hoang = { x: cx, y: cy + H / 2 }; });

  // ---------- 8. Lệnh dùng chung cho nút, giọng nói và AI ----------
  const taBe = () => `Đang nuôi ${nha.ca.length} con giữa đại dương: ${nha.ca.map(c => `${c.ten} (${LOAI_BIEN[c.loai].ten}, ${tamTrang(c)})`).join(', ')}. Biển sạch ${Math.round(nha.sach)}%, đang là ban ${nha.den ? 'ngày' : 'đêm'}. Kỷ lục câu cá: ${soCau.ky} điểm.`;
  function moBe() {
    if (mo) return; dungHan(); buGio(); mo = true; $('be').hidden = false; document.body.classList.add('xemca'); vat = []; cy = 0; co(); cy = 0; cx = vong(WW * .12 + 60 * u); nuoi = []; dongBo(); nghiTay = t; truoc = performance.now(); luuLuc = 0; veChu(); hienNut(); raf = requestAnimationFrame(khung);
  }
  function dongBe() { if (!mo) return; thoiCau(); mo = false; cancelAnimationFrame(raf); datLau(false); tay = null; clearTimeout(anLuc); luu(); $('be').hidden = true; document.body.classList.remove('xemca'); }
  function lenh(viec, ten, tenMoi) {
    if (viec === 'dong') { dongBe(); return 'Đã đóng đại dương.'; } if (viec === 'hoi') { if (!mo) { buGio(); luu(); } return taBe(); }
    moBe(); if (viec === 'cau') { vaoCau(); return 'Đã vào trò câu cá. Người chơi giữ ngón tay để thả câu, nhả ra để cuốn lên.'; } if (cau && viec !== 'mo') thoiCau();
    if (viec === 'cho_an') { if (tb('no') > 95) return 'Cá đang no căng, cho ăn thêm sẽ làm bẩn nước. ' + taBe(); thaMoi(); return 'Đã rắc mồi. ' + taBe(); }
    if (viec === 'lau') { datRac(); if (!rac.length) return 'Biển đang sạch, chưa có rác.'; datLau(true); veChu(); return `Có ${rac.length} món rác trôi trong biển. Người chơi kéo màn hình để tìm và chạm vào rác để nhặt.`; }
    if (viec === 'den') { nha.den = !nha.den; luu(); veChu(); return nha.den ? 'Trời sáng rồi.' : 'Đã chuyển sang ban đêm.'; }
    if (viec === 'them') { if (nha.ca.length >= 12) return 'Đã nuôi đủ 12 con.'; const n = TEN.find(n => !nha.ca.some(c => c.ten === n)) || 'Tí Nị', loai = ['buom', 'mu', 'tang', 'he', 'mao'].sort((a, b) => nha.ca.filter(c => c.loai === a).length - nha.ca.filter(c => c.loai === b).length)[0]; nha.ca.push(moiCa(n, loai)); luu(); veChu(); return `Đã thả thêm ${LOAI_BIEN[loai].ten} tên ${n}.`; }
    if (viec === 'dat_ten') { const c = nha.ca.find(c => boDau(c.ten) === boDau(String(ten || ''))); if (!c || !tenMoi) return 'Không tìm thấy con cá đó. ' + taBe(); c.ten = String(tenMoi).slice(0, 16); luu(); return `Đã đổi tên thành ${c.ten}.`; }
    return taBe();
  }
  function ganNut() {
    if (ganNut.xong) return; ganNut.xong = true; const c = $('bn'); c.onpointerdown = xuong; c.onpointermove = keo; c.onpointerup = len; c.onpointercancel = () => { tay = null; if (cau) cau.ha = false; }; c.oncontextmenu = e => e.preventDefault();
    $('ca').onclick = () => { moBe(); if (performance.now() - noiDoi > 60000) { noiDoi = performance.now(); noi(tb('no') < 40 ? 'Mấy bạn cá đói rồi, cho ăn đi!' : nha.sach < 40 ? 'Biển nhiều rác quá, mình dọn nhé!' : 'Kéo màn hình để khám phá đại dương nhé!'); } };
    for (const [id, v] of [['ban', 'cho_an'], ['blau', 'lau'], ['bden', 'den'], ['bthem', 'them'], ['bdong', 'dong'], ['bcau', 'cau']]) $(id).onclick = () => { if (v === 'lau' && donRac) { datLau(false); return veChu(); } const k = lenh(v); if (!/^Đã (rắc|đóng|vào)/.test(k)) bao(k.replace(/ Đang nuôi.*/, '').replace('Người chơi kéo', 'Kéo'), 4500); };
    $('blat').onclick = () => { lat = (lat + 1) % 3; hienNut(); veChu(); bao(['Hình bình thường.', 'Lật trên dưới: dùng khi máy nằm ngửa dưới tấm mica nghiêng 45 độ. Chạm màn hình để hiện lại nút.', 'Lật trái phải: dùng khi soi qua gương hoặc lăng kính.'][lat], 5000); };
    $('bnoi').onclick = () => $('noi').click(); $('bthoicau').onclick = $('bvebien').onclick = thoiCau; $('blai').onclick = vaoCau;
  }
  addEventListener('DOMContentLoaded', ganNut); if (document.readyState !== 'loading') ganNut();
  addEventListener('resize', () => { if (!mo) return; const c = cau; if (c) thoiCau(); co(); }); document.addEventListener('visibilitychange', () => { if (!mo) return; if (document.hidden) luu(); else { buGio(); luu(); truoc = performance.now(); } });
  return { lenh, get mo() { return mo; }, get thu() { return { nha, vat, nuoi, moi, rac, cau, soCau, cham, WW, mat, day, get cy() { return cy; }, may(x, y) { cx = vong(x * WW); cy = y * (CC - H); vx = vy = 0; nghiTay = t; }, ra: s => ({ x: mx(s.x), y: my(s.y) }), kho: kho.size, nang }; } };
})();
