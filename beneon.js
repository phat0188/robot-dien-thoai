'use strict';
// BỂ CÁ NÉT NEON: nét vẽ phát sáng trên nền đen. Dùng chung đàn cá, độ no và nước với beca.js, chỉ khác cách vẽ.
const taoBeNeon = ({ nha, tamTrang, troiQua, luu, veChu, xongLau }) => {
  const TD = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), dau = Math.sign;
  // dai: nửa chiều dài thân khi màn hình cao 380 px; mau: màu nét chính và nét phụ
  const KIEU = { vang: { dai: 34, nhanh: .85, mau: ['#ff9a3d', '#ffe07a'] }, xiem: { dai: 33, nhanh: .75, mau: ['#5f8dff', '#ff62d8'] }, neon: { dai: 24, nhanh: 1.4, mau: ['#3df0ff', '#ff5a6a'] }, koi: { dai: 42, nhanh: .95, mau: ['#f4fbff', '#ff6a3d'] } };
  let g, W = 0, H = 0, u = 1, chay = 0, truoc = 0, t = 0, diem = 2, cham = 33, sang = 1, lat = 0, mat = 70, day = 300, xNhin = .5, gan = 0, tay = null, dn = null, lau = false, hoang = null, luuLuc = 0;
  let dan = [], moi = [], bot = [], reu = [], phu = [];
  const cv = () => $('bn');
  function co() {
    W = innerWidth; H = innerHeight; u = Math.min(H / 380, W / 430, 1.8); const d = Math.min(diem, devicePixelRatio || 1), c = cv(); c.width = W * d; c.height = H * d; g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    mat = lat ? H * .13 : Math.max(H * .2, $('bnut').offsetHeight + 24); day = H * .91;
    bot = Array.from({ length: 18 }, () => ({ x: rnd(0, W), y: rnd(mat, day), r: rnd(1.5, 4.2) * u }));
    phu = Array.from({ length: 7 }, (_, i) => ({ x: rnd(0, W), y: rnd(mat + 40 * u, day - 40 * u), h: i % 2 ? 1 : -1, q: 1, s: rnd(9, 13) * u, v: rnd(16, 34) * u, p: rnd(0, 6), m: ['#2fb8cc', '#45c977', '#c9b63a', '#c757a6'][i % 4], ty: rnd(mat + 40 * u, day - 40 * u) }));
    moi = []; datReu();
  }
  // Mỗi nét vẽ ba lần: quầng rộng mờ, quầng hẹp, rồi nét chính
  function net(mau, f, w = 1.8) { w *= Math.max(.8, u * .9); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = mau; g.beginPath(); f(); const a = g.globalAlpha; g.globalAlpha = a * .09; g.lineWidth = w * 7; g.stroke(); g.globalAlpha = a * .24; g.lineWidth = w * 3; g.stroke(); g.globalAlpha = a; g.lineWidth = w; g.stroke(); }

  // ---------- Bốn loài cá, vẽ theo nửa chiều dài s, đầu quay sang phải ----------
  function hinhCa(loai, s, p, q) {
    const [a, b] = KIEU[loai].mau, d = Math.sin(p) * s * .2, e = Math.sin(p - .9) * s * .3, M = (x, y) => g.moveTo(x * s, y * s + (x < 0 ? d * x * x : 0)), L = (x, y) => g.lineTo(x * s, y * s + (x < 0 ? d * x * x : 0)), Q = (x1, y1, x, y) => g.quadraticCurveTo(x1 * s, y1 * s, x * s, y * s + (x < 0 ? d * x * x : 0));
    const mat = (x, y, r) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x * s, y * s, r * s, 0, TD); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc((x + r * .25) * s, y * s, r * s * .55, 0, TD); g.fill(); };
    const vay = (x, y, dx, dy, n) => { for (let i = 0; i < n; i++) { const k = i / (n - 1) - .5; M(x, y); g.quadraticCurveTo((x + dx * .5) * s, (y + dy * .5 + k * .25) * s + d * .6, (x + dx) * s, (y + dy + k * .7) * s + e); } };
    { const al = g.globalAlpha; g.globalAlpha = .92; g.fillStyle = '#000'; g.beginPath(); g.ellipse(.06 * s, 0, .86 * s, (loai === 'vang' ? .47 : .28) * s, 0, 0, TD); if (loai === 'xiem') g.ellipse(-.9 * s, 0, .95 * s, .95 * s, 0, 0, TD); g.fill(); g.globalAlpha = al; }      // thân che nét phía sau cho khỏi rối
    if (loai === 'vang') {
      net(b, () => { for (const y of [-1, 1]) { M(-.72, .05 * y); g.bezierCurveTo(-1.1 * s, y * .3 * s + d, -1.5 * s, y * .75 * s + e, -2.05 * s, y * .8 * s + e); g.bezierCurveTo(-1.7 * s, y * .5 * s + e, -1.65 * s, y * .25 * s + e, -1.5 * s, y * .06 * s + d); } vay(-.75, 0, -.85, .42, 3); vay(-.75, 0, -.85, -.42, 3); }, 1.2);
      net(a, () => { M(1, .02); Q(.55, -.6, -.1, -.5); Q(-.55, -.36, -.78, -.1); M(1, .02); Q(.6, .55, -.05, .52); Q(-.5, .4, -.78, .1); M(.52, -.36); Q(.36, 0, .5, .38); M(.35, -.52); Q(.05, -1.05, -.45, -.95); Q(-.25, -.7, -.4, -.42); M(.2, .5); Q(.05, .95, -.25, 1); Q(-.1, .7, -.1, .5); M(-.35, .42); Q(-.55, .75, -.75, .78); Q(-.6, .5, -.58, .32); });
      net(b, () => { for (const [x, y] of [[.2, -.2], [.2, .12], [-.08, -.25], [-.08, .05], [-.08, .32], [-.35, -.12], [-.35, .16]]) { M(x + .05, y - .12); Q(x - .14, y, x + .05, y + .12); } }, 1); mat(.7, -.1, .12);
    } else if (loai === 'xiem') {
      net(b, () => { M(-.7, 0); for (let i = 0; i <= 10; i++) { const w = -1.25 + i * .25, r = 1.25 + (i % 2) * .12; L(-.7 - Math.cos(w) * r, Math.sin(w) * r * .92); } L(-.7, 0); M(.3, -.24); Q(.1, -.95, -.55, -1.05); L(-.45, -.85); L(-.75, -.82); Q(-.5, -.5, -.55, -.2); M(.35, .2); L(.05, 1.02); L(-.2, .85); L(-.5, 1.1); L(-.62, .85); Q(-.6, .5, -.62, .15); });
      net(a, () => { for (let i = 1; i < 10; i++) { const w = -1.25 + i * .25; M(-.75, 0); L(-.7 - Math.cos(w) * 1.05, Math.sin(w) * .95); } for (const x of [.05, -.2, -.42]) { M(x + .1, -.28); L(x - .15, -.82); M(x + .1, .24); L(x - .1, .8); } }, .9);
      net(a, () => { M(1, 0); Q(.5, -.34, 0, -.3); Q(-.45, -.25, -.72, -.09); M(1, 0); Q(.5, .28, 0, .27); Q(-.45, .22, -.72, .09); M(.56, -.24); Q(.44, 0, .55, .2); }); net('#ff5a6a', () => { M(.48, .2); Q(.5, .6, .28, .95); M(.42, .2); Q(.36, .55, .16, .8); }, 1.4); mat(.74, -.05, .085);
    } else if (loai === 'koi') {
      net(a, () => { M(1, .04); Q(.6, -.36, .05, -.36); Q(-.5, -.3, -.8, -.08); L(-1.3, -.42); Q(-1.12, 0, -1.3, .42); L(-.8, .08); Q(-.4, .3, .1, .32); Q(.65, .3, 1, .04); M(.62, -.24); Q(.48, .02, .6, .24); M(.25, -.36); Q(-.05, -.68, -.4, -.6); L(-.42, -.27); M(.35, .28); L(.18, .62); L(.02, .33); M(-.35, .24); L(-.55, .5); L(-.6, .17); M(.98, .06); Q(1.06, .14, 1.04, .24); });
      net(b, () => { M(.4, -.3); Q(.32, .05, .12, 0); Q(-.05, -.1, .02, -.33); M(-.15, -.32); Q(-.12, .05, -.35, .05); Q(-.5, -.05, -.45, -.25); M(.9, -.05); Q(.82, .02, .76, -.2); M(-.62, -.1); Q(-.66, .02, -.74, -.02); }, 2.2); net(b, () => { for (const y of [-.24, 0, .24]) { M(-.86, y * .3); L(-1.14, y); } }, .9); mat(.76, -.04, .07);
    } else {
      net(a, () => { M(1, 0); Q(.45, -.36, -.1, -.3); Q(-.55, -.2, -.8, -.07); L(-1.22, -.36); L(-1.06, 0); L(-1.22, .36); L(-.8, .07); Q(-.4, .24, .05, .3); Q(.55, .32, 1, 0); M(.12, -.32); L(-.12, -.62); L(-.25, -.27); M(-.05, .29); L(-.32, .54); L(-.42, .2); });
      net('#b8fbff', () => { M(.6, -.08); Q(-.1, -.14, -.75, -.02); }, 2.4); net(b, () => { M(.15, .12); Q(-.3, .12, -.78, .03); }, 2.8); mat(.7, -.05, .11);
    }
  }
  function canh() {
    const lech = (.5 - xNhin) * 26 * u;
    net('#ffc93a', () => { for (let x = 0; x <= W + 12; x += 12) { const y = day + Math.sin(x * .02) * 5 + Math.sin(x * .07) * 2; x ? g.lineTo(x, y) : g.moveTo(x, y); } });
    net('#8a6a1c', () => { for (let x = 14; x < W; x += 34) { const y = day + 12 + (x * 7 % 13); g.moveTo(x, y); g.lineTo(x + 5, y); } }, 1.2);
    for (const [x, h, m] of [[.04, .5, '#4dff91'], [.085, .34, '#b6ff4a'], [.13, .22, '#2fd6a3'], [.86, .3, '#2fd6a3'], [.91, .42, '#4dff91'], [.96, .58, '#b6ff4a']]) net(m, () => { const X = x * W + lech * .6, ds = []; for (let i = 0; i <= 9; i++) { const k = i / 9, a = X + Math.sin(t * 1.2 + k * 4 + x * 9) * k * 12 * u, b = day - k * h * (day - mat); ds.push([a, b]); i ? g.lineTo(a, b) : g.moveTo(a, b); } ds.forEach(([a, b], i) => { if (i && i < 9) { const z = i % 2 ? 1 : -1; g.moveTo(a, b); g.quadraticCurveTo(a + z * 9 * u, b - 1, a + z * 13 * u, b - 10 * u); } }); }, 1.6);
    const o = (x, y, f) => { g.save(); g.translate(x, y); g.scale(u, u); f(); g.restore(); };
    o(W * .22 + lech, day - 1, () => { net('#ff6bd0', () => { g.moveTo(-20, 0); g.quadraticCurveTo(0, -34, 20, 0); for (const k of [-10, 0, 10]) { g.moveTo(0, 0); g.lineTo(k, -15 + Math.abs(k) * .35); } }, 1.8 / u); });
    o(W * .8 + lech, day, () => net('#ff7ab0', () => { for (const [k, h] of [[-14, 30], [0, 42], [13, 26]]) { g.moveTo(0, 0); g.quadraticCurveTo(k * .4, -h * .5, k, -h); g.moveTo(k * .5, -h * .55); g.lineTo(k * .5 + 8, -h * .8); g.moveTo(k + 3, -h - 3); g.arc(k, -h - 3, 3, 0, TD); } }, 1.8 / u));
    o((t * 13) % (W + 200) - 100, mat + 34 * u + Math.sin(t) * 3, () => net('#ffe94a', () => { g.ellipse(0, 0, 36, 14, 0, 0, TD); g.moveTo(-12, -13); g.lineTo(-8, -26); g.lineTo(10, -26); g.lineTo(13, -13); g.moveTo(3, -26); g.lineTo(3, -36); g.lineTo(11, -36); for (const x of [-16, 2, 20]) { g.moveTo(x + 5, 0); g.arc(x, 0, 5, 0, TD); } const q = Math.cos(t * 12) * 9; g.moveTo(-36, 0); g.lineTo(-42, 0); g.moveTo(-42, -q); g.lineTo(-42, q); }, 1.8 / u));
    o(W * .3 + Math.sin(t * .4) * 24 + lech * .4, tr(.62) + Math.sin(t * .9) * 8, () => { const r = 15 + Math.sin(t * 1.3) * 3; net('#b6ff4a', () => { g.arc(0, 0, r, 0, TD); for (let i = 0; i < 14; i++) { const a = i / 14 * TD; g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6)); } for (const [x, y] of [[7, -4], [-7, -4], [0, 6]]) { g.moveTo(x + 2.6, y); g.arc(x, y, 2.6, 0, TD); } }, 1.8 / u); });
    o(W * .68 + lech * .5, tr(.4) + Math.sin(t * 1.1) * 12, () => { const k = Math.sin(t * 2.2) * 3; net('#c79bff', () => { g.moveTo(-17 - k, 4); g.bezierCurveTo(-17 - k, -24, 17 + k, -24, 17 + k, 4); g.quadraticCurveTo(11, 0, 6, 4); g.quadraticCurveTo(0, 0, -6, 4); g.quadraticCurveTo(-11, 0, -17 - k, 4); for (const x of [-11, -4, 4, 11]) { g.moveTo(x, 4); g.bezierCurveTo(x + Math.sin(t * 2 + x) * 5, 14, x - Math.sin(t * 2 + x) * 6, 22, x + Math.sin(t * 1.5 + x) * 4, 34); } }, 1.6 / u); });
    o(W * .7 + Math.sin(t * .5) * 40, day - 9 * u, () => net('#ff5a5a', () => { g.ellipse(0, 0, 14, 8, 0, 0, TD); const k = Math.sin(t * 9) * 2; for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { g.moveTo(s * (8 + i * 2), 4); g.lineTo(s * (16 + i * 4), 9 + (i % 2 ? k : -k)); } g.moveTo(s * 12, -4); g.lineTo(s * 20, -12); g.moveTo(s * 20 + 4, -15); g.arc(s * 20, -15, 4, 0, 5); g.moveTo(s * 4, -8); g.lineTo(s * 5, -14); } }, 1.8 / u));
  }
  const tr = k => mat + (day - mat) * k;
  function veCaPhu(f) { g.save(); g.translate(f.x, f.y); g.scale(f.q, 1); const s = f.s, d = Math.sin(f.p) * s * .25; net(f.m, () => { g.moveTo(s, 0); g.quadraticCurveTo(s * .2, -s * .6, -s * .7, d * .3); g.lineTo(-s * 1.2, d - s * .35); g.lineTo(-s * 1.2, d + s * .35); g.lineTo(-s * .7, d * .3); g.quadraticCurveTo(s * .2, s * .6, s, 0); }, 1.2); g.restore(); }

  // ---------- Hành vi ----------
  const dai = c => KIEU[c.loai].dai * u * (.55 + c.lon * .6);
  function dongBo() { dan = nha.ca.map(c => dan.find(s => s.c === c) || { c, x: rnd(.2, .8) * W, y: rnd(tr(.25), tr(.75)), h: Math.random() < .5 ? 1 : -1, q: 1, n: 0, p: rnd(0, 6), v: 0, tx: rnd(0, W), ty: rnd(tr(.2), tr(.8)), doi: 0, so: 0, nghi: 0, hien: 0 }); }
  function buocCa(s, dt) {
    const c = s.c, K = KIEU[c.loai], L = dai(c), uru = c.no < 20 || c.vui < 25, dem = !nha.den; let v = 38 * u * K.nhanh, tx = s.tx, ty = s.ty; s.so -= dt; s.nghi -= dt;
    if (hoang && Math.hypot(s.x - hoang.x, s.y - hoang.y) < 190 * u) { s.so = rnd(.7, 1.3); s.tx = kep(s.x + (dau(s.x - hoang.x) || 1) * 320 * u, L, W - L); s.ty = kep(s.y + (s.y - hoang.y), tr(.12), tr(.9)); s.doi = 2; tx = s.tx; ty = s.ty; }
    let mon = null, k = 1e9; if (s.so <= 0 && c.no < 97) for (const o of moi) { const q = Math.hypot(o.x - s.x, o.y - s.y); if (o.y > mat + 3 && q < k) { k = q; mon = o; } }
    if (s.so > 0) v *= 5;
    else if (mon) { tx = mon.x; ty = mon.y; v *= c.no < 50 ? 3.4 : 2.4; if (Math.hypot(mon.x - s.x - s.q * L * .9, mon.y - s.y) < L * .35 || k < L * .5) { moi.splice(moi.indexOf(mon), 1); c.no = kep(c.no + 5, 0, 100); c.vui = kep(c.vui + 2, 0, 100); c.lon = Math.min(1.35, c.lon + .0035); s.doi = 0; } }
    else if (tay && !lau && performance.now() - dn.t > 250) { const i = dan.indexOf(s), a = t * .8 + i * TD / dan.length; tx = tay.x + Math.cos(a) * 62 * u; ty = tay.y + Math.sin(a) * 40 * u; v *= 2.4; }
    else {
      if ((s.doi -= dt) < 0 || Math.hypot(s.tx - s.x, s.ty - s.y) < L) { const xem = gan > .5 && !uru && Math.random() < .7; s.tx = xem ? kep(xNhin * W + rnd(-130, 130) * u, L, W - L) : rnd(L, W - L); s.ty = dem || uru ? rnd(tr(.72), tr(.92)) : rnd(tr(.14), tr(.88)); s.doi = rnd(4, 9); if (Math.random() < .25) s.nghi = rnd(.8, 2.2); }
      tx = s.tx; ty = s.ty; if (s.nghi > 0) v *= .2; if (uru) v *= .45; if (dem) v *= .35;
    }
    for (const o of dan) if (o !== s) { const a = s.x - o.x, b = s.y - o.y, m = (L + dai(o.c)) * .95, d = Math.hypot(a, b * 1.6) || 1; if (d < m) { s.y += (b >= 0 ? 1 : -1) * (m - d) * dt * 1.6; } }
    const dx = tx - s.x, dy = ty - s.y; if (Math.abs(dx) > L * .5) s.h = dau(dx); s.q += (s.h - s.q) * Math.min(1, dt * (s.so > 0 || mon ? 9 : 4.5));
    const toi = Math.min(v, Math.abs(dx) * 1.6 + 6 * u); s.v += (toi - s.v) * Math.min(1, dt * (s.so > 0 ? 8 : 2.6)); s.x += s.q * s.v * dt; s.y += kep(dy * (mon ? 2.4 : .7), -v, v) * dt; s.n += (kep(dy * .006, -.5, .5) * (Math.abs(dy) > 12 ? 1 : .2) + (uru ? .15 : 0) - s.n) * Math.min(1, dt * 3);
    s.x = kep(s.x, L * .5, W - L * .5); s.y = kep(s.y, mat + L * .5, day - L * .45); s.p += dt * (3 + s.v / u * .1);
  }

  // ---------- Rêu: những búi nét xanh, lau ngón tay qua là mất ----------
  function datReu() { const n = Math.round((100 - nha.sach) * .55); while (reu.length > n) reu.splice(Math.random() * reu.length | 0, 1); while (reu.length < n) reu.push({ x: Math.random(), y: Math.random(), r: rnd(12, 26), k: rnd(0, 6) }); }
  const veReu = () => reu.forEach(r => net('#5d8a2c', () => { for (let i = 0; i < 40; i++) { const a = i * .5 + r.k, d = r.r * u * (.2 + i / 40 * .65 + Math.sin(i * 1.7 + r.k) * .13), x = r.x * W + Math.cos(a) * d, y = tr(r.y) + Math.sin(a) * d * .8; i ? g.lineTo(x, y) : g.moveTo(x, y); } }, 1.1));

  function ve() {
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.save(); if (lat === 1) { g.translate(0, H); g.scale(1, -1); } if (lat === 2) { g.translate(W, 0); g.scale(-1, 1); }
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .28 + .72 * sang; canh(); phu.forEach(veCaPhu); g.globalAlpha = .4 + .6 * sang;
    net('#39e6ff', () => { for (let x = 0; x <= W + 8; x += 8) { const y = mat + (Math.sin(x * .03 + t * 1.6) + Math.sin(x * .011 - t)) * 3 * u; x ? g.lineTo(x, y) : g.moveTo(x, y); } });
    net('#bfeaff', () => { for (const b of bot) { g.moveTo(b.x + b.r, b.y); g.arc(b.x, b.y, b.r, 0, TD); } }, .9);
    g.globalAlpha = .55 + .45 * sang; for (const s of dan) { g.save(); g.translate(s.x, s.y); const q = Math.abs(s.q) < .16 ? .16 * (dau(s.q) || 1) : s.q; g.scale(q, 1); g.rotate(s.n); g.globalCompositeOperation = 'source-over'; hinhCa(s.c.loai, dai(s.c), s.p); g.restore(); }
    g.globalAlpha = 1; for (const o of moi) { g.fillStyle = o.m; g.beginPath(); g.arc(o.x, o.y, 2.8 * u, 0, TD); g.fill(); }
    veReu(); if (lau && tay) net('#ffe94a', () => g.roundRect(tay.x - 32, tay.y - 21, 64, 42, 10), 2.4); g.restore();
    const s = dan.find(s => s.hien > t), o = $('bten'); o.hidden = !s; if (s) { o.textContent = `${s.c.ten}: ${tamTrang(s.c)}`; const a = o.offsetWidth / 2 + 6, p = doi(s.x, s.y - dai(s.c) - 20); o.style.transform = `translate(${kep(p.x, a, W - a)}px,${kep(p.y, 66, H - 20)}px) translate(-50%,-50%)`; }
  }
  function khung(n) {
    if (!chay) return; chay = requestAnimationFrame(khung); const that = n - truoc; if (that < 30) return; truoc = n; const dt = Math.min(.06, that / 1000); t += dt;
    cham += (Math.min(that, 200) - cham) * .03; if (cham > 48 && diem > .8) { diem = Math.max(.75, Math.min(diem, devicePixelRatio || 1) - .4); cham = 33; const c = cv(), d = Math.min(diem, devicePixelRatio || 1); c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }      // máy đuối thì tự giảm độ nét
    const m = mucTieu && performance.now() - mucTieu.luc < 1500 ? mucTieu : null; xNhin += ((m ? 1 - m.x - m.w / 2 : .5) - xNhin) * Math.min(1, dt * 3); gan += ((m && uocCach(m) < .7 ? 1 : 0) - gan) * Math.min(1, dt * 2); sang += ((nha.den ? 1 : 0) - sang) * Math.min(1, dt * 3);
    troiQua(dt / 3600); dongBo(); dan.forEach(s => buocCa(s, dt)); hoang = null;
    for (const f of phu) { if (Math.random() < dt * .25) f.ty = rnd(tr(.15), tr(.9)); if (f.x > W + 14) f.h = -1; if (f.x < -14) f.h = 1; f.q += (f.h - f.q) * Math.min(1, dt * 5); f.x += f.q * f.v * dt * (nha.den ? 1 : .4); f.y += (f.ty - f.y) * dt * .5; f.p += dt * 8; }
    for (const b of bot) { b.y -= (14 + b.r * 8) * dt; b.x += Math.sin(t * 2 + b.r * 9) * .25; if (b.y < mat + 5) { b.y = day - 4; b.x = rnd(0, W); } }
    for (const o of moi) { o.t += dt; if (o.t > o.noi) o.y = Math.min(day - 3, o.y + 22 * u * dt); o.x += Math.sin(t * 2 + o.noi * 9) * 6 * dt; } moi = moi.filter(o => { if (o.t < 45) return true; nha.sach = kep(nha.sach - .5, 0, 100); return false; });
    ve(); if (n - luuLuc > 5000) { luuLuc = n; if (!lau) datReu(); luu(); veChu(); }
  }

  // ---------- Chạm ----------
  const doi = (x, y) => ({ x: lat === 2 ? W - x : x, y: lat === 1 ? H - y : y });      // đổi giữa màn hình và bể khi đang lật
  let anLuc = 0; function hienNut() { clearTimeout(anLuc); $('be').classList.remove('an'); if (lat) anLuc = setTimeout(() => $('be').classList.add('an'), 5000); }
  function xuong(e) { hienNut(); cv().setPointerCapture(e.pointerId); tay = doi(e.clientX, e.clientY); dn = { t: performance.now(), di: 0 }; }
  function keo(e) {
    if (!tay) return; const p = doi(e.clientX, e.clientY), d = Math.hypot(p.x - tay.x, p.y - tay.y); dn.di += d; tay = p; if (!lau) return; const n = reu.length; reu = reu.filter(r => Math.hypot(r.x * W - p.x, tr(r.y) - p.y) > 34 * u + r.r * u * .5);
    nha.sach = kep(nha.sach + (n - reu.length) / .55 + d / (W + H) * 1.5, 0, 100); if (nha.sach >= 99.5 && dn.di > 60) { reu = []; tay = null; nha.sach = 100; xongLau(); }
  }
  function len() {
    if (!tay) return; const p = tay; tay = null; if (lau || performance.now() - dn.t > 280 || dn.di > 14) return;
    const s = dan.map(s => ({ s, k: Math.hypot(s.x - p.x, s.y - p.y) / Math.max(30, dai(s.c)) })).sort((a, b) => a.k - b.k)[0];
    if (s?.k < 1.05) { s.s.hien = t + 3; s.s.c.vui = kep(s.s.c.vui + 1, 0, 100); } else if (p.y < mat + 36 * u) thaMoi(p.x); else { hoang = p; navigator.vibrate?.(18); }
  }
  function thaMoi(x = rnd(.25, .75) * W) { for (let i = 0; i < 10 && moi.length < 36; i++) moi.push({ x: kep(x + rnd(-40, 40) * u, 8, W - 8), y: mat + rnd(2, 6), t: 0, noi: rnd(.2, 1.1), m: ['#ffb03d', '#ff6a5a', '#b6ff4a'][i % 3] }); }
  function mo() { const c = cv(); c.onpointerdown = xuong; c.onpointermove = keo; c.onpointerup = len; c.onpointercancel = () => tay = null; reu = []; co(); dongBo(); hienNut(); truoc = performance.now(); if (!chay) chay = requestAnimationFrame(khung); }
  function dong() { cancelAnimationFrame(chay); chay = 0; tay = null; clearTimeout(anLuc); $('be').classList.remove('an'); }
  return { mo, dong, co, thaMoi, lac: () => hoang = { x: W / 2, y: H / 2 }, set lau(v) { lau = v; if (!v) datReu(); }, doiLat() { lat = (lat + 1) % 3; co(); hienNut(); return lat; }, get lat() { return lat; }, thu: { get dan() { return dan; }, get moi() { return moi; }, get reu() { return reu.length; }, get chay() { return !!chay; }, get cham() { return cham; } } };
};
