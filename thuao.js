'use strict';
// THÚ ẢO nét neon: 8 con để chọn, nở từ trứng, đói và bẩn theo giờ thật, lớn dần theo công chăm sóc, không bao giờ chết.
// 1 Dữ liệu | 2 Nét vẽ | 3 Con thú | 4 Phòng | 5 Hoạt động | 6 Khung hình | 7 Chạm | 8 Màn hình và lệnh
const thuAo = (() => {
  // ---------- 1. Dữ liệu ----------
  // [tên loài, màu nét, màu phụ, tên gọi sẵn, món ăn]
  const LOAI = { cun: ['Cún', '#ffb45e', '#ffe0b0', 'Bống', 'xương'], meo: ['Mèo', '#ff8fd6', '#ffd0ee', 'Mun', 'cá'], tho: ['Thỏ', '#a9d8ff', '#ffb3d9', 'Bông', 'cà rốt'], rong: ['Khủng long', '#6dff9a', '#e6ff7a', 'Rexi', 'trái cây'],
    gau: ['Gấu trúc', '#f2fbff', '#8fa7c9', 'Trúc', 'cây tre'], heo: ['Heo con', '#ff9fb8', '#ffd3de', 'Ủn', 'bắp'], canh: ['Chim cánh cụt', '#6aa8ff', '#f2fbff', 'Pinpin', 'cá'], ga: ['Gà con', '#ffe14a', '#ff9a3d', 'Chíp', 'hạt thóc'] };
  const TD = Math.PI * 2, GIO = 36e5, rnd = (a, b) => a + Math.random() * (b - a), GD = ['bé', 'thiếu niên', 'trưởng thành'];
  const kho = { dang: '', con: {}, ky: 0, ...doc('robot.thuao', {}) }, cap = c => Math.floor(Math.sqrt(c.xp / 10)) + 1, gd = c => cap(c) >= 8 ? 2 : cap(c) >= 4 ? 1 : 0, con = () => kho.con[kho.dang];
  const luu = () => { ghi('robot.thuao', kho); }, them = (c, n) => { const a = cap(c), b = gd(c); c.xp += n; if (gd(c) > b) { noiThu(gd(c) === 2 ? 'Mình trưởng thành rồi, có vương miện nè!' : 'Mình lớn rồi, có khăn quàng nè!', 5); hieu('s', 14); bieuCam('vui', 2000); } else if (cap(c) > a) { noiThu(`Lên cấp ${cap(c)}!`); hieu('s', 7); } };
  // Thời gian trôi thật, tính cả lúc tắt máy. Thấp nhất là 5 nên thú chỉ buồn thôi
  function troi(c, gio) {
    if (c.nut < 6) return; if (c.ngu) { const can = Math.max(0, (100 - c.khoe) / 20), n = Math.min(gio, can); c.khoe = Math.min(100, c.khoe + n * 20); c.no = Math.max(5, c.no - n * 2.5); c.sach = Math.max(5, c.sach - n * .8); gio -= n; if (c.khoe >= 99.9) c.ngu = false; if (gio <= 0) return; }
    c.no = Math.max(5, c.no - gio * 5); c.sach = Math.max(5, c.sach - gio * 3); c.khoe = Math.max(5, c.khoe - gio * 3); c.vui = Math.max(5, c.vui - gio * (c.no < 25 || c.sach < 25 ? 6 : 3));
  }
  function bu() { const n = Date.now(); for (const c of Object.values(kho.con)) { troi(c, Math.max(0, (n - c.luc) / GIO)); c.luc = n; } }
  const taTrang = c => c.nut < 6 ? 'còn trong trứng' : c.ngu ? 'đang ngủ' : c.no < 25 ? 'đói lắm rồi' : c.sach < 25 ? 'bẩn quá, muốn đi tắm' : c.khoe < 20 ? 'buồn ngủ' : c.vui < 30 ? 'buồn, muốn chơi' : c.no < 50 ? 'hơi đói' : c.vui > 75 ? 'rất vui' : 'bình thường';

  // ---------- 2. Nét vẽ ----------
  let g, W = 0, H = 0, u = 1, dpr = 1, diem = 2, cham = 33, t = 0, lat = 0;
  function N(m, f, w = 2) { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = m; g.beginPath(); f(); const a = g.globalAlpha; for (const [k, o] of [[7, .09], [3, .24], [1, 1]]) { g.globalAlpha = a * o; g.lineWidth = w * k; g.stroke(); } g.globalAlpha = a; }
  const F = (f, m = '#000') => { g.fillStyle = m; g.beginPath(); f(); g.fill(); }, FN = (m, f, w, nen) => { F(f, nen); N(m, f, w); }, M = (x, y) => g.moveTo(x, y), L = (x, y) => g.lineTo(x, y), Q = (a, b, x, y) => g.quadraticCurveTo(a, b, x, y), B = (a, b, d, e, x, y) => g.bezierCurveTo(a, b, d, e, x, y), E = (x, y, a, b = a, r = 0) => { g.moveTo(x + a * Math.cos(r), y + a * Math.sin(r)); g.ellipse(x, y, a, b, r, 0, TD); }, hai = f => { f(); g.save(); g.scale(-1, 1); f(); g.restore(); }, o = (x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r); f(); g.restore(); };

  // ---------- 3. Con thú: gốc ở ngực, đầu phía trên, chân ở y = 65 ----------
  function thu(loai, s) {                                  // s: {gd, ngu, vui, di, an, cuoi, buon, ban, kin, mx, my}
    const [, m, n] = LOAI[loai], v = Math.sin(t * (s.vui ? 13 : 3)) * (s.vui ? .35 : .12), tho = Math.sin(t * (s.ngu ? 1.6 : 2.6)) * 1.6, dau = [0, -4, -9][s.gd], bk = [1, 1.12, 1.25][s.gd], buoc = s.di ? Math.sin(t * 14) * 5 : 0, chim = loai === 'ga' || loai === 'canh';
    g.save();
    if (loai === 'cun') o(24, 44, v, () => N(m, () => { M(0, 0); B(20, 2, 34, -14, 30, -34); B(24, -42, 16, -30, 20, -20); Q(20, -10, 0, -10); }));
    if (loai === 'meo') o(24, 52, v * .7, () => N(m, () => { M(0, 0); B(34, 6, 46, -18, 34, -34); B(26, -46, 40, -60, 50, -50); }, 3.2));
    if (loai === 'tho') N('#fff', () => { for (let i = 0; i < 8; i++) { const a = i / 8 * TD; E(33 + Math.cos(a) * 6, 50 + Math.sin(a) * 6, 5); } }, 1.4);
    if (loai === 'gau') N(m, () => E(31, 52, 8), 2);
    if (loai === 'heo') o(28, 44, v, () => N(m, () => { M(0, 4); B(16, 8, 20, -10, 10, -8); B(2, -6, 12, 6, 22, -6); }, 2.2));
    if (loai === 'ga') o(24, 46, v * .5, () => N(m, () => { M(0, 6); L(20, -8); L(13, 2); L(24, 4); L(4, 14); }));
    if (loai === 'rong') o(20, 50, v * .4, () => N(m, () => { M(0, -16); Q(34, -6, 54, -26); Q(48, 10, 4, 16); M(20, -9); L(27, -20); L(33, -11); M(35, -14); L(44, -25); L(46, -19); }));
    if (chim) for (const k of [-1, 1]) { const y = 66 - Math.max(0, k * buoc); N('#ff9a3d', () => { M(k * 12 * bk, y - 6); L(k * 12 * bk, y); M(k * 12 * bk - 9, y + 4); L(k * 12 * bk, y - 1); L(k * 12 * bk + 9, y + 4); M(k * 12 * bk, y - 1); L(k * 12 * bk, y + 5); }, 2.4); }
    FN(m, () => E(0, 36, 29 * bk, 30 + tho)); N(n, () => { E(0, 40, 17 * bk, 19 + tho); if (loai === 'rong') for (const y of [30, 40, 50]) { M(-13 * bk, y); L(13 * bk, y); } }, 1.3);
    if (!chim) for (const k of [-1, 1]) { const y = 65 - Math.max(0, k * buoc), f = () => E(k * 17 * bk, y, 14, 8); FN(loai === 'gau' ? n : m, f, 2, loai === 'gau' ? '#1a2636' : '#000'); N(n, () => { for (const a of [-4, 2]) { M(k * 17 * bk + a, y - 2); L(k * 17 * bk + a, y + 4); } }, 1.1); }
    const gio = s.vui ? -26 : 0; for (const k of [-1, 1]) { const vay = Math.sin(t * 9 + k) * (s.vui ? 4 : 0), f = chim ? () => { M(k * 25 * bk, 16); Q(k * 52 * bk, 24 + gio * .8, k * 45 * bk, 48 + gio * 1.4 + vay); Q(k * 34 * bk, 46 + gio * .5, k * 26 * bk, 38); } : () => { M(k * 24 * bk, 17); B(k * 38 * bk, 18 + gio * .4, k * 46 * bk, 36 + gio, k * 38 * bk, 44 + gio + vay); B(k * 33 * bk, 50 + gio + vay, k * 28 * bk, 44 + gio * .6, k * 23 * bk, 34); }; FN(loai === 'gau' ? n : m, f, 2, loai === 'gau' ? '#1a2636' : '#000'); }
    if (s.gd > 0) N('#ff5a6a', () => { M(-24, 7 + dau * .3); Q(0, 20, 24, 7 + dau * .3); M(8, 14); L(14, 32); L(22, 28); L(16, 12); }, 2.6);
    g.translate(0, dau + (s.an ? Math.sin(t * 16) * 1.5 : 0) + tho * .5); g.rotate(Math.sin(t * 1.1) * .03 + (s.ngu ? .1 : 0) + s.mx * .05);
    if (loai === 'tho') for (const k of [-1, 1]) o(k * 19, -56, k * (.16 + (k > 0 ? .25 : 0)) + v * .35 * k, () => { FN(m, () => E(0, -28, 12, 34)); N(n, () => E(0, -26, 5.5, 23), 1.5); });
    if (loai === 'meo') hai(() => { FN(m, () => { M(-42, -40); L(-44, -80); Q(-28, -72, -14, -62); }); N(n, () => { M(-37, -48); L(-38, -69); L(-24, -61); }, 1.4); });
    if (loai === 'gau') hai(() => FN(n, () => E(-35, -59, 14), 2.2, '#1a2636'));
    if (loai === 'heo') hai(() => { FN(m, () => { M(-42, -38); Q(-54, -72, -40, -76); Q(-24, -74, -16, -62); }); N(n, () => { M(-40, -56); Q(-42, -68, -34, -68); L(-27, -62); }, 1.4); });
    if (loai === 'ga') N(n, () => { for (const [a, b] of [[-9, -80], [0, -86], [9, -80]]) { M(0, -63); Q(a, -70, a, b); } }, 2.4);
    if (loai === 'rong') N('#ff9a4a', () => { for (let i = 0; i < 5; i++) { const a = -2.25 + i * .34, b = a + .17, d = a + .34; M(Math.cos(a) * 47, -26 + Math.sin(a) * 39); L(Math.cos(b) * 62, -26 + Math.sin(b) * 55); L(Math.cos(d) * 47, -26 + Math.sin(d) * 39); } });
    FN(m, () => E(0, -26, 47, 39), 2.4);
    if (loai === 'cun') { hai(() => FN(m, () => { M(-30, -57); B(-56, -66, -72, -34 + v * 8, -60, -8); B(-52, 4, -42, -10, -43, -34); Q(-42, -48, -30, -57); })); N(n, () => E(19, -28, 17, 18, .2), 1.3); }
    if (loai === 'meo') N(n, () => { for (const k of [-9, 0, 9]) { M(k, -62 + Math.abs(k) * .2); L(k * .8, -50); } hai(() => { M(-34, -14); L(-58, -19); M(-34, -9); L(-58, -7); }); }, 1.4);
    if (loai === 'gau') for (const k of [-1, 1]) FN(n, () => E(k * 20, -26, 14, 17, k * .35), 1.4, '#1a2636');
    if (loai === 'canh') N(n, () => { M(0, -44); B(-14, -62, -42, -50, -37, -24); Q(-33, -2, 0, 6); Q(33, -2, 37, -24); B(42, -50, 14, -62, 0, -44); }, 1.5);
    const kin = s.kin, ex = s.mx * 4, ey = s.my * 3; for (const k of [-1, 1]) { const x = k * 19, y = -28; if (kin) N('#fff', () => { M(x - 9, y + (s.ngu ? 0 : 3)); Q(x, y + (s.ngu ? 8 : -8), x + 9, y + (s.ngu ? 0 : 3)); }, 2.4); else { F(() => E(x, y, 9.5, 12), '#fff'); F(() => E(x + ex, y + 1 + ey, 6.6, 8.6), '#101820'); F(() => E(x + ex - 2, y - 3 + ey, 2.6, 3), '#fff'); if (s.buon) N(m, () => { M(x - k * 11, y - 13); L(x + k * 9, y - 18); }); } }
    g.globalAlpha *= .8; N('#ff7a9c', () => hai(() => { for (const a of [-37, -32, -27]) { M(a, -11); L(a - 2, -6); } }), 1.4); g.globalAlpha /= .8;
    const no = s.an ? Math.abs(Math.sin(t * 14)) : s.vui ? .7 : 0;
    if (chim) { const h = 3 + no * 8; FN('#ff9a3d', () => { M(-9, -15); Q(0, -22, 9, -15); L(0, -8 - no * 2); L(-9, -15); }, 2, '#3a1c00'); if (no > .1) FN('#ff9a3d', () => { M(-7, -11); L(0, -11 + h); L(7, -11); }, 2, '#5a1020'); }
    else {
      const yy = loai === 'rong' || loai === 'heo' ? -7 : -11; if (loai === 'rong') F(() => { E(-5, -16, 1.8, 2.4); E(5, -16, 1.8, 2.4); }, m); else if (loai === 'heo') { FN(m, () => E(0, -15, 12, 8), 2, '#3a1420'); F(() => { E(-4, -15, 2, 3); E(4, -15, 2, 3); }, n); } else F(() => { M(-6, -17); Q(0, -21, 6, -17); Q(4, -10, 0, -10); Q(-4, -10, -6, -17); }, loai === 'cun' ? n : loai === 'gau' ? '#cfe0f2' : '#ff9ac2');
      if (no > .15) { const f = () => { M(-9, yy + 2); Q(0, yy + 5, 9, yy + 2); Q(8, yy + 8 + no * 9, 0, yy + 8 + no * 9); Q(-8, yy + 8 + no * 9, -9, yy + 2); }; FN('#ff6a80', f, 1.8, '#5a1020'); if (s.vui && loai === 'cun' && !s.an) F(() => E(3, yy + 13, 4, 6), '#ff8fa3'); } else if (s.buon && !s.ngu) N('#fff', () => { M(-8, yy + 8); Q(0, yy, 8, yy + 8); }); else N('#fff', () => { M(-10, yy + 1); Q(-5, yy + 8, 0, yy + 1); Q(5, yy + 8, 10, yy + 1); });
      if (loai === 'tho' && no <= .15) F(() => { g.rect(-4, yy + 3, 3.6, 6); g.rect(.4, yy + 3, 3.6, 6); }, '#fff');
    }
    if (s.gd === 2) FN('#ffd84a', () => { M(-17, -66); L(-21, -86); L(-9, -76); L(0, -92); L(9, -76); L(21, -86); L(17, -66); Q(0, -62, -17, -66); }, 2.2);
    if (s.ban) N('#a07a4a', () => { for (const [x, y] of [[-30, -44], [26, -6], [-12, 48]]) { M(x - 6, y); Q(x - 2, y - 6, x + 1, y); Q(x + 4, y + 5, x + 8, y - 1); } });
    g.restore();
  }
  function trung(loai, nut, lac) {                          // trứng có đốm màu của con bên trong, chạm 6 lần thì nở
    const m = LOAI[loai][1]; g.save(); g.translate(0, 64); g.rotate(lac); g.translate(0, -64); FN(m, () => { M(0, -44); B(34, -44, 48, 20, 42, 38); B(36, 70, -36, 70, -42, 38); B(-48, 20, -34, -44, 0, -44); }, 2.6); N(LOAI[loai][2], () => { E(-16, -2, 8, 10); E(18, 14, 10, 12); E(-14, 36, 9, 8); E(8, -24, 5, 6); }, 1.6);
    if (nut > 0) N('#fff', () => { M(-30, 6); for (let i = 1; i <= nut * 2; i++) L(-30 + i * 6, 6 + (i % 2 ? -8 : 5)); }, 2.2); g.restore();
  }
  function monAn(loai) {
    if (loai === 'cun') N('#fff3dc', () => { for (const [a, b] of [[-13, -5], [-13, 5], [13, -5], [13, 5]]) E(a, b, 5); M(-9, -3); L(9, -3); M(-9, 3); L(9, 3); });
    else if (loai === 'meo' || loai === 'canh') N('#5fc8ff', () => { M(14, 0); Q(0, -12, -12, 0); L(-20, -8); L(-20, 8); L(-12, 0); Q(0, 12, 14, 0); E(7, -2, 1); });
    else if (loai === 'tho') { N('#ff9a3d', () => { M(-14, 8); L(12, -10); Q(18, -2, 10, 4); L(-14, 8); }); N('#5dff9b', () => { M(13, -8); L(22, -16); M(14, -6); L(25, -8); }); }
    else if (loai === 'gau') N('#7dff7a', () => { M(-4, 16); L(-4, -14); M(2, 16); L(2, -14); for (const y of [-14, -4, 6, 16]) { M(-6, y); L(4, y); } M(2, -6); Q(14, -16, 20, -8); Q(12, -4, 2, -6); });
    else if (loai === 'heo') { N('#ffd84a', () => { E(0, -2, 7, 14); M(-6, -6); L(6, -6); M(-7, 1); L(7, 1); M(0, -15); L(0, 11); }); N('#5dff9b', () => { M(-7, 2); Q(-14, 14, 0, 18); Q(14, 14, 7, 2); }); }
    else if (loai === 'ga') N('#ffe07a', () => { for (const [a, b] of [[-10, 2], [0, -6], [9, 3], [-2, 8]]) E(a, b, 3.4, 5, .5); });
    else { N('#ff5a6a', () => { E(0, 2, 11, 10); M(0, -8); Q(2, -16, 9, -16); }); N('#5dff9b', () => { M(2, -12); Q(-8, -18, -12, -10); Q(-4, -6, 2, -12); }, 1.5); }
  }

  // ---------- 4. Phòng ----------
  let san = 0, nha = 0, k = 1;                               // y của sàn, x chỗ đứng, độ phóng của thú
  function co() { W = innerWidth; H = innerHeight; dpr = Math.min(diem, devicePixelRatio || 1); const c = $('tcv'); c.width = W * dpr; c.height = H * dpr; g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); u = Math.min(H / 390, W / 420, 1.9); san = H * (H > W ? .74 : .78); nha = W * (H > W ? .5 : .6); }
  function phong(ngu) {
    const doc2 = H > W; N('#3a6f9a', () => { M(0, san); L(W, san); }); N('#2b4f70', () => { for (let x = -40; x < W + 90; x += 70 * u) { M(x + 30, san); L(x - 20, H); } }, 1.1);
    // Cửa sổ nhìn ra thời tiết thật của đồng hồ
    const d = dongHo.thu.luu, moiDL = d.dl && Date.now() - d.luc < 3 * GIO, h = new Date().getHours(), ma = moiDL ? d.dl.current.weather_code : 1, dem = moiDL ? !d.dl.current.is_day : h < 6 || h >= 18, mua = ma >= 51, may = ma >= 2;
    g.save(); g.translate(doc2 ? W * .74 : W * .31, doc2 ? H * .3 : 104 * u); g.scale(u, u); g.save(); g.beginPath(); g.rect(-52, -44, 104, 88); g.clip();
    if (dem) { if (!mua) { N('#fff3b8', () => { g.arc(-24, -18, 12, .7, 5); Q(-28, -18, -14.8, -10.3); }, 1.8); F(() => { for (const [a, b] of [[20, -28], [34, -10], [10, 20], [36, 28], [-34, 24], [-8, -34]]) E(a, b, 1.5); }, '#fff'); } } else if (!mua) N('#ffd84a', () => { E(26, -20, 8); for (let i = 0; i < 8; i++) { const a = i / 8 * TD + t * .3; M(26 + Math.cos(a) * 12, -20 + Math.sin(a) * 12); L(26 + Math.cos(a) * 16, -20 + Math.sin(a) * 16); } }, 1.6);
    if (may) for (const [a, b] of [[-14, -14], [22, 2]]) N(mua ? '#7f98ad' : '#dfeaf2', () => { const x = a + Math.sin(t * .2 + a) * 6; M(x - 20, b + 6); Q(x - 24, b - 5, x - 12, b - 5); Q(x - 4, b - 16, x + 6, b - 6); Q(x + 20, b - 7, x + 19, b + 6); g.closePath(); }, 1.5);
    if (mua) N('#39a8ff', () => { for (let i = 0; i < 14; i++) { const x = -50 + i * 8, y = (t * 130 + i * 37) % 100 - 46; M(x, y); L(x - 2, y + 9); } }, 1.3); if (ma >= 95 && Math.sin(t * 1.7) > .97) F(() => g.rect(-52, -44, 104, 88), 'rgba(230,236,255,.5)');
    g.restore(); N('#39e6ff', () => { g.rect(-52, -44, 104, 88); M(0, -44); L(0, 44); M(-52, 0); L(52, 0); M(-60, 48); L(60, 48); }); g.restore();
    o(W * .93, san, 0, () => { g.scale(u, u); N('#ff9a4a', () => { M(-16, 0); L(-20, -30); L(20, -30); L(16, 0); }); N('#5dff9b', () => { for (const [a, b] of [[-24, -70], [-9, -88], [10, -84], [25, -66]]) { M(0, -30); Q(a * .3, b * .7, a + Math.sin(t + a) * 2, b); Q(a * .9, b * .55, 0, -30); } }, 1.7); });
    if (!doc2) o(W * .86, 96 * u, 0, () => { g.scale(u, u); N('#ff62d8', () => { g.rect(-30, -25, 60, 50); M(0, 14); B(-34, -8, -14, -26, 0, -8); B(14, -26, 34, -8, 0, 14); }, 1.7); });
    N('#8a5cff', () => E(nha, san + 26 * u, 145 * u, 18 * u), 1.8); N('#8a5cff', () => E(nha, san + 26 * u, 124 * u, 12 * u), 1);
  }

  // ---------- 5. Hoạt động ----------
  let p = { x: 0, y: 0, vy: 0, di: false }, viec = '', het = 0, moi = null, bong = null, tc = null, bot = [], hat = [], mat = { x: 0, y: 0 }, chop = 2, nham = 0, xoa = 0, lac = 0, loi = '', loiHet = 0, loiSau = 0, tay = null;
  function noiThu(x, h = 3.2) { loi = x; loiHet = t + h; loiSau = t + h + 9; }
  function hieu(loai, n = 1) { for (let i = 0; i < n; i++) hat.push({ k: loai, x: nha + p.x + rnd(-55, 55) * u, y: san - rnd(110, 170) * u, t: 1.6, r: Math.random() }); }
  const ban = () => viec || tc, daySan = c => { if (c.ngu) { c.ngu = false; veChu(); } };
  function anDi() { const c = con(); if (ban()) return `${c.ten} đang bận.`; if (c.no > 94) { noiThu('No căng rồi!'); return `${c.ten} đang no căng, chưa ăn thêm được.`; } daySan(c); viec = 'an'; moi = { x: nha + p.x + rnd(-20, 20) * u, y: 60 * u }; return `Đang cho ${c.ten} ăn ${LOAI[kho.dang][4]}.`; }
  function tamDi() { const c = con(); if (ban()) return `${c.ten} đang bận.`; if (c.sach > 96) { noiThu('Mình sạch bong rồi!'); return `${c.ten} đang rất sạch, chưa cần tắm.`; } daySan(c); viec = 'tam'; het = t + 4.5; return `Đang tắm cho ${c.ten}.`; }
  function choiDi() { const c = con(); if (ban()) return `${c.ten} đang bận.`; if (c.khoe < 15) { noiThu('Mệt quá, cho mình ngủ đi…'); return `${c.ten} mệt quá, cần ngủ trước.`; } daySan(c); viec = 'choi'; het = t + 12; bong = { x: W * .3, y: 80 * u, vx: 90 * u, vy: 0 }; return `${c.ten} đang chơi bóng.`; }
  function nguDi(ngu) { const c = con(); if (ban()) return `${c.ten} đang bận.`; c.ngu = ngu ?? !c.ngu; if (c.ngu) loiHet = 0; else noiThu('Mình dậy rồi nè!'); luu(); veChu(); return c.ngu ? `${c.ten} đi ngủ rồi.` : `${c.ten} đã thức dậy.`; }
  function vuot() { const c = con(); if (tc) return; if (c.ngu) return hieu('z'); if (c.nut < 6) return; if (xoa < .3) { c.vui = Math.min(100, c.vui + 2); if (t - (c.vuotLuc || -9) > 4) { c.vuotLuc = t; them(c, 1); } hieu('t', 2); if (t > loiHet) noiThu('Thích quá!', 1.6); } xoa = .9; }
  function goTrung() { const c = con(); if (c.nut >= 6) return; c.nut++; lac = 1; hieu('s', 2); navigator.vibrate?.(20); if (c.nut >= 6) { c.no = 55; c.sach = 90; c.vui = 80; c.khoe = 90; c.luc = Date.now(); p.vy = -260 * u; hieu('t', 8); hieu('s', 10); noiThu(`Chào! Mình là ${c.ten}!`, 5); bieuCam('vui', 2000); if (live.san) nhanLiveRang(`Trứng vừa nở ra ${LOAI[kho.dang][0]} tên ${c.ten}. Hãy chúc mừng một câu ngắn.`); } luu(); veChu(); }
  // Trò hứng quà: kéo ngang để hứng món ăn và ngôi sao, tránh giày cũ
  function hungDi() { const c = con(); if (ban()) return `${c.ten} đang bận.`; if (c.khoe < 15) { noiThu('Mệt quá, cho mình ngủ đi…'); return `${c.ten} mệt quá, cần ngủ trước.`; } daySan(c); tc = { luc: 30, diem: 0, roi: [], sau: 0, dich: nha }; hienNut(); veChu(); bao('Kéo ngang để hứng món ăn và ngôi sao, tránh chiếc giày cũ.', 5000); return `Bắt đầu trò hứng quà với ${c.ten}, 30 giây. Người chơi kéo ngang màn hình.`; }
  function hetHung(bo) { if (!tc) return; const c = con(), d = tc.diem; tc = null; hienNut(); veChu(); if (bo) return; const ky = d > kho.ky; kho.ky = Math.max(kho.ky, d); c.vui = Math.min(100, c.vui + 15); c.khoe = Math.max(5, c.khoe - 8); them(c, Math.min(25, Math.round(d / 2))); noiThu(ky ? `${d} điểm, kỷ lục mới!` : `Được ${d} điểm, kỷ lục là ${kho.ky}!`, 5); hieu('s', 8); luu(); }

  function buoc(d) {
    const c = con(), song = c.nut >= 6; t += d; xoa = Math.max(0, xoa - d); lac = Math.max(0, lac - d * 2); if ((chop -= d) < 0) { nham = .14; chop = rnd(2, 5); } nham -= d; troi(c, d / 3600); c.luc = Date.now(); let nx = liec.x * 1.2, ny = liec.y;      // bình thường mắt nhìn theo người đứng trước camera
    const ngu0 = c.ngu; if (c.ngu && Math.random() < d * 1.1) hieu('z');
    if (viec === 'an') { if (moi) { moi.y += 170 * u * d; nx = (moi.x - nha - p.x) / 90 / u; ny = (moi.y - san + 90 * u) / 90 / u; if (moi.y > san - (92 + gd(c) * 18) * u) { moi = null; het = t + 1.5; } } else if (t > het) { c.no = Math.min(100, c.no + 22); c.vui = Math.min(100, c.vui + 4); viec = ''; hieu('t', 3); noiThu('Ngon quá!'); them(c, 3); luu(); } }
    if (viec === 'tam') { if (Math.random() < d * 14) bot.push({ x: nha + p.x + rnd(-80, 80) * u, y: san - rnd(20, 120) * u, r: rnd(3, 10) * u }); c.sach = Math.min(100, c.sach + d * 18); if (t > het) { viec = ''; hieu('s', 6); noiThu('Sạch bong, thơm phức!'); them(c, 5); luu(); } }
    if (bong) {
      bong.vy += 620 * u * d; bong.x += bong.vx * d; bong.y += bong.vy * d; if (bong.y > san + 16 * u) { bong.y = san + 16 * u; bong.vy *= -.72; bong.vx *= .985; } if (bong.x < 40 * u || bong.x > W - 40 * u) { bong.vx *= -1; bong.x = kep(bong.x, 40 * u, W - 40 * u); } const dx = bong.x - nha - p.x; nx = kep(dx / 80 / u, -1, 1); ny = kep((bong.y - san + 90 * u) / 90 / u, -1, 1); p.di = Math.abs(dx) > 26 * u; if (p.di) p.x += kep(dx * 3, -190 * u, 190 * u) * d;
      if (Math.abs(dx) < 48 * u && bong.y > san - 120 * u && bong.vy > 0) { bong.vy = -rnd(330, 460) * u; bong.vx = rnd(-190, 190) * u; if (p.y >= 0) p.vy = -150 * u; c.vui = Math.min(100, c.vui + 4); hieu('s', 2); } if (t > het) { bong = null; viec = ''; c.khoe = Math.max(5, c.khoe - 8); noiThu('Vui quá, chơi nữa đi!'); them(c, 5); luu(); }
    } else if (tc) {
      tc.luc -= d; const dx = tc.dich - nha - p.x; p.di = Math.abs(dx) > 8 * u; p.x += kep(dx * 7, -620 * u, 620 * u) * d; nx = kep(dx / 60 / u, -1, 1); ny = -.7; if ((tc.sau -= d) < 0 && tc.luc > 1.5) { tc.sau = rnd(.42, .8) * (.6 + tc.luc / 75); const q = Math.random(); tc.roi.push({ k: q < .22 ? 'giay' : q < .42 ? 'sao' : 'an', x: rnd(34 * u, W - 34 * u), y: -20, v: rnd(130, 200) * u * (1.4 - tc.luc / 75), q: rnd(0, 6) }); }
      for (const r of tc.roi) { r.y += r.v * d; r.q += d * 2; if (!r.xong && Math.abs(r.x - nha - p.x) < 50 * u && r.y > san - 118 * u && r.y < san - 20 * u) { r.xong = true; const e = r.k === 'giay' ? -2 : r.k === 'sao' ? 3 : 1; tc.diem = Math.max(0, tc.diem + e); if (e > 0) { hieu(r.k === 'sao' ? 's' : 't', 1); if (r.k === 'an') c.no = Math.min(100, c.no + .8); } else { navigator.vibrate?.(60); noiThu('Ui da!', 1); } } } tc.roi = tc.roi.filter(r => !r.xong && r.y < H + 30); if (tc.luc <= 0) hetHung();
    } else { p.di = Math.abs(p.x) > 3; p.x -= kep(p.x * 2, -120 * u, 120 * u) * d; if (song && !viec && !c.ngu && c.vui > 60 && p.y >= 0 && Math.random() < d * .09) p.vy = -170 * u; }
    p.x = kep(p.x, 62 * k - nha, W - 62 * k - nha); p.vy += 600 * u * d; p.y += p.vy * d; if (p.y > 0) { p.y = 0; p.vy = 0; } if (tay && !bong && !tc) { nx = kep((tay.x - nha - p.x) / 110 / u, -1, 1); ny = kep((tay.y - san + 110 * u) / 100 / u, -1, 1); } mat.x += (kep(nx, -1, 1) - mat.x) * Math.min(1, d * 8); mat.y += (kep(ny, -1, 1) - mat.y) * Math.min(1, d * 8);
    for (const b of bot) { b.y -= 36 * u * d; b.x += Math.sin(t * 3 + b.r) * .5; b.r -= d * 1.6 * u; } bot = bot.filter(b => b.r > 1); for (const h of hat) { h.t -= d; h.y -= 34 * u * d; h.x += Math.sin(t * 4 + h.r * 6) * .6; } hat = hat.filter(h => h.t > 0);
    if (ngu0 && !c.ngu) veChu(); if (!viec && !tc && !c.ngu && t > loiSau) noiThu(!song ? 'Chạm vào trứng để ấp nở!' : c.no < 35 ? 'Mình đói bụng rồi…' : c.sach < 35 ? 'Mình muốn đi tắm.' : c.khoe < 25 ? 'Buồn ngủ quá…' : c.vui < 40 ? 'Chơi với mình đi!' : ['Vuốt đầu mình đi!', 'Hôm nay vui ghê!', 'Mình thích bạn lắm!'][Math.random() * 3 | 0]);
  }

  // ---------- 6. Khung hình ----------
  function ve() {
    const c = con(), song = c.nut >= 6, G = song ? gd(c) : 0; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.save(); if (lat === 1) { g.translate(0, H); g.scale(1, -1); } if (lat === 2) { g.translate(W, 0); g.scale(-1, 1); }
    g.globalAlpha = c.ngu ? .38 : 1; phong(c.ngu); g.globalAlpha = 1; k = [1.12, 1.24, 1.34][G] * u; const X = nha + p.x, Y = san + 24 * u - 70 * k + p.y, bon = () => { M(X - 76 * k, Y + 36 * k); Q(X - 66 * k, Y + 90 * k, X - 40 * k, Y + 88 * k); L(X + 40 * k, Y + 88 * k); Q(X + 66 * k, Y + 90 * k, X + 76 * k, Y + 36 * k); };
    if (c.ngu) g.globalAlpha = .75; g.save(); g.translate(X, Y); g.scale(k, k); if (song) thu(kho.dang, { gd: G, ngu: c.ngu, vui: viec === 'choi' || xoa > 0 || viec === 'an' || !!tc, di: p.di, an: viec === 'an' && !moi, buon: !c.ngu && (c.vui < 30 || c.no < 20), ban: c.sach < 30, kin: c.ngu || nham > 0 || xoa > .2, mx: mat.x, my: mat.y }); else trung(kho.dang, c.nut, Math.sin(t * 22) * lac * .16 + Math.sin(t * 2) * .02); g.restore(); g.globalAlpha = 1;
    if (viec === 'tam') { FN('#39e6ff', bon, 2.4); N('#bff4ff', () => { for (let i = 0; i < 9; i++) E(X - 62 * k + i * 15.5 * k, Y + 35 * k + Math.sin(t * 3 + i) * 3, 9 + i % 3 * 3); }, 1.3); } N('#dff6ff', () => { for (const b of bot) E(b.x, b.y, b.r); }, 1.1);
    if (moi) o(moi.x, moi.y, 0, () => { g.scale(u * 1.2, u * 1.2); monAn(kho.dang); }); if (bong) o(bong.x, bong.y, bong.x * .05, () => { g.scale(u, u); FN('#ff5a6a', () => { E(0, 0, 15); M(-15, 0); Q(0, -9, 15, 0); M(-15, 0); Q(0, 9, 15, 0); M(0, -15); L(0, 15); }, 1.8); });
    if (tc) for (const r of tc.roi) o(r.x, r.y, Math.sin(r.q) * .3, () => { g.scale(u * 1.15, u * 1.15); if (r.k === 'an') monAn(kho.dang); else if (r.k === 'sao') N('#ffe94a', () => { for (let i = 0; i <= 10; i++) { const a = i / 10 * TD - Math.PI / 2, R = i % 2 ? 6 : 14; i ? L(Math.cos(a) * R, Math.sin(a) * R) : M(Math.cos(a) * R, Math.sin(a) * R); } }); else N('#b08a62', () => { M(-13, -14); L(-2, -14); L(0, 0); Q(15, 1, 16, 9); L(-14, 9); L(-13, -14); M(-14, 13); L(16, 13); }); });
    for (const h of hat) { g.globalAlpha = kep(h.t, 0, 1); o(h.x, h.y, 0, () => { g.scale(u, u); if (h.k === 'z') { g.font = `600 ${16 + h.r * 8}px system-ui,sans-serif`; g.fillStyle = '#a9d8ff'; g.fillText('z', 0, 0); } else N(h.k === 's' ? '#ffe94a' : '#ff6b9a', () => { if (h.k === 's') for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; M(-Math.cos(a) * 7, -Math.sin(a) * 7); L(Math.cos(a) * 7, Math.sin(a) * 7); } else { M(0, 8); B(-16, -3, -7, -13, 0, -5); B(7, -13, 16, -3, 0, 8); } }, 1.8); }); } g.globalAlpha = 1;
    // Bảng chỉ số, lời thoại và mặt Tí nhỏ
    if (!lat && !tc) { const x = 16, y0 = H > W ? H * .2 : 74 * Math.max(1, u * .9), q = kep(u, .95, 1.5); g.textAlign = 'left'; g.font = `650 ${16 * q}px system-ui,Roboto,sans-serif`; g.fillStyle = '#fff'; g.fillText(song ? `${c.ten} · Cấp ${cap(c)}` : 'Trứng', x, y0); if (song) [['No', c.no, '#ff9a3d'], ['Sạch', c.sach, '#39e6ff'], ['Vui', c.vui, '#ff6bd0'], ['Khỏe', c.khoe, '#5dff9b']].forEach(([a, v, m], i) => { const y = y0 + (22 + i * 20) * q; g.font = `500 ${14 * q}px system-ui,Roboto,sans-serif`; g.fillStyle = '#d6e6ee'; g.fillText(a, x, y); const A = x + 46 * q, w = 70 * q; N('#33505e', () => { M(A, y - 5 * q); L(A + w, y - 5 * q); }, 2.4); if (v > 2) N(v < 25 ? '#ff5a5a' : m, () => { M(A, y - 5 * q); L(A + w * v / 100, y - 5 * q); }, 2.8); }); }
    if (t < loiHet) { g.font = `600 ${15 * Math.max(1, u)}px system-ui,Roboto,sans-serif`; g.textAlign = 'left'; const cao = 32 * Math.max(1, u), w = g.measureText(loi).width + 24, x = kep(X + 34 * k, 8, W - w - 8), y = Math.max(58, Y - (G === 2 ? 104 : 96) * k - cao * .4); FN('#d6e6ee', () => g.roundRect(x, y, w, cao, 12), 1.2); g.fillStyle = '#fff'; g.fillText(loi, x + 12, y + cao * .66); }
    if (live.bat || dangNoi) { const x = W - 46 * u, y = H - 25 * u, z = dangNoi ? 1 - .28 * Math.abs(Math.sin(t * 9)) : 1; o(x, y, 0, () => { g.scale(u, u); N(cd.mau, () => g.roundRect(-34, -19, 68, 38, 13), 1.4); F(() => { for (const a of [-14, 14]) g.roundRect(a - 9, -11 * z, 10, 22 * z, 5); }, cd.mau); }); }
    g.restore();
  }
  let mo = false, raf = 0, truoc = 0, luuLuc = 0;
  function khung(n) {
    if (!mo) return; raf = requestAnimationFrame(khung); const that = n - truoc; if (that < 30) return; truoc = n; cham += (Math.min(that, 200) - cham) * .03; if (cham > 48 && diem > .8) { diem = Math.max(.75, dpr - .4); cham = 33; co(); }
    if (!con()) return; buoc(Math.min(.06, that / 1000)); ve(); if (tc) $('tdiem').textContent = `Còn ${Math.max(0, Math.ceil(tc.luc))} giây · ${tc.diem} điểm`; if (n - luuLuc > 5000) { luuLuc = n; luu(); }
  }

  // ---------- 7. Chạm ----------
  let keoDai = 0, anLuc = 0; const doiXY = e => ({ x: lat === 2 ? W - e.clientX : e.clientX, y: lat === 1 ? H - e.clientY : e.clientY }), trung2 = q => Math.abs(q.x - nha - p.x) < 80 * k && q.y > san - 190 * k && q.y < san + 40 * u;
  function hienNut() { clearTimeout(anLuc); $('tha').classList.remove('an'); $('tha').classList.toggle('lat', !!lat); $('tha').classList.toggle('choi', !!tc); if (!tc) anLuc = setTimeout(() => $('tha').classList.add('an'), 7000); }
  function xuong(e) { hienNut(); $('tcv').setPointerCapture(e.pointerId); tay = doiXY(e); keoDai = 0; if (!con()) return; if (tc) return tc.dich = kep(tay.x, 40 * u, W - 40 * u); if (con().nut < 6) return trung2(tay) && goTrung(); if (bong) { bong.vy = -430 * u; bong.vx = (bong.x - tay.x) * 2; return; } if (trung2(tay)) vuot(); }
  function keo(e) { if (!tay) return; const q = doiXY(e), d = Math.hypot(q.x - tay.x, q.y - tay.y); if (tc) tc.dich = kep(q.x, 40 * u, W - 40 * u); else if (trung2(q)) { keoDai += d; if (keoDai > 45) { keoDai = 0; vuot(); } } tay = q; }

  // ---------- 8. Màn hình và lệnh ----------
  function veChu() { const c = con(); if (!c) return; const song = c.nut >= 6; for (const i of ['tan', 'ttam', 'tchoi', 'thung', 'tngu']) $(i).hidden = !song; $('tngu').textContent = c.ngu ? 'Đánh thức' : 'Ngủ'; $('tlat').textContent = ['Lật hình', 'Lật dọc', 'Lật ngang'][lat]; }
  function veChon() {
    bu(); $('tdong').hidden = !con(); $('tdatten').hidden = !con(); if (con()) $('tten').value = con().ten; const giu = { g, t };
    $('tds').replaceChildren(...Object.keys(LOAI).map(l => { const c = kho.con[l], b = document.createElement('button'), v = document.createElement('canvas'), a = document.createElement('b'), s = document.createElement('small'); b.setAttribute('aria-pressed', l === kho.dang); v.width = 220; v.height = 232; g = v.getContext('2d'); g.setTransform(1.12, 0, 0, 1.12, 106, 146); t = 1; if (c && c.nut < 6) trung(l, c.nut, 0); else thu(l, { gd: c ? gd(c) : 0, ngu: c?.ngu, kin: c?.ngu, buon: c && !c.ngu && (c.vui < 30 || c.no < 20), ban: c && c.sach < 30, mx: 0, my: 0 }); a.textContent = c ? c.ten : LOAI[l][0]; s.textContent = !c ? 'Nhận nuôi' : c.nut < 6 ? 'Đang trong trứng' : `Cấp ${cap(c)} · ${taTrang(c)}`; b.append(v, a, s); b.onclick = () => chonThu(l); return b; })); g = giu.g; t = giu.t;
  }
  function chonThu(l) { huyViec(); if (!kho.con[l]) kho.con[l] = { ten: LOAI[l][3], xp: 0, no: 60, sach: 90, vui: 70, khoe: 90, nut: 0, ngu: false, luc: Date.now(), sinh: Date.now() }; bu(); kho.dang = l; luu(); $('tchon').hidden = true; hienNut(); veChu(); noiThu(con().nut < 6 ? 'Chạm vào trứng để ấp nở!' : `${con().ten} đây!`); return con(); }
  function huyViec() { viec = ''; moi = bong = null; tc = null; p = { x: 0, y: 0, vy: 0, di: false }; bot = []; hat = []; hienNut(); }
  function moThu() { if (hocBai.khoa()) return bao(hocBai.chan()); hienNut(); if (mo) return; hocBai.dong(); if (beCa.mo) beCa.lenh('dong'); dongHo.dong(); dungHan(); bu(); mo = true; $('bang').hidden = true; $('tha').hidden = false; document.body.classList.add('xemca'); co(); huyViec(); if (con()) { $('tchon').hidden = true; veChu(); noiThu(con().nut < 6 ? 'Chạm vào trứng để ấp nở!' : con().ngu ? '' : con().no < 25 ? 'Mình đói lắm rồi…' : 'Bạn đến rồi, vui quá!'); if (con().ngu) loiHet = 0; } else { $('tchon').hidden = false; veChon(); } truoc = performance.now(); raf = requestAnimationFrame(khung); }
  function dong() { if (!mo) return; mo = false; cancelAnimationFrame(raf); clearTimeout(anLuc); huyViec(); clearTimeout(anLuc); luu(); lat = 0; tay = null; $('tha').hidden = true; document.body.classList.remove('xemca'); }
  function ke() {
    bu(); const c = con(), ds = Object.entries(kho.con); if (!c) return 'Chưa nuôi thú ảo nào. Người dùng có thể chọn: ' + Object.values(LOAI).map(l => l[0]).join(', ') + '.';
    return `Đang nuôi ${LOAI[kho.dang][0]} tên ${c.ten}, ${c.nut < 6 ? `còn trong trứng, cần chạm thêm ${6 - c.nut} lần để nở` : `cấp ${cap(c)}, giai đoạn ${GD[gd(c)]}, đã nuôi ${Math.floor((Date.now() - c.sinh) / 864e5) + 1} ngày. Tình trạng: ${taTrang(c)}; no ${Math.round(c.no)}%, sạch ${Math.round(c.sach)}%, vui ${Math.round(c.vui)}%, khỏe ${Math.round(c.khoe)}%`}.${mo ? ` Trên màn hình: ${tc ? `đang chơi hứng quà, còn ${Math.ceil(tc.luc)} giây, ${tc.diem} điểm` : viec === 'an' ? 'đang ăn' : viec === 'tam' ? 'đang tắm trong bồn' : viec === 'choi' ? 'đang chơi bóng' : c.nut < 6 ? 'quả trứng nằm trên thảm' : c.ngu ? 'đang ngủ, phòng tối đèn' : 'đang đứng giữa phòng'}.` : ''}${ds.length > 1 ? ` Các con khác: ${ds.filter(([l]) => l !== kho.dang).map(([l, x]) => `${x.ten} (${LOAI[l][0]}, ${taTrang(x)})`).join(', ')}.` : ''}`;
  }
  function thuong(phut) { const c = con(); if (!c || c.nut < 6) return; bu(); c.vui = Math.min(100, c.vui + 20); them(c, Math.min(20, Math.round(phut / 3))); luu(); }     // học xong thì thú được thưởng
  const TU = [['cun', /\b(cun|cho)\b/], ['meo', /\bmeo\b/], ['tho', /\btho\b/], ['rong', /\b(khung long|rong)\b/], ['gau', /\b(gau|panda)\b/], ['heo', /\b(heo|lon)\b/], ['canh', /\b(canh cut|chim)\b/], ['ga', /\bga\b/]];
  const timLoai = x => { const q = boDau(String(x || '')).toLowerCase().trim(); return q ? Object.keys(kho.con).find(l => boDau(kho.con[l].ten).toLowerCase() === q) || TU.find(([, f]) => f.test(q))?.[0] : null; };
  function lenh(viec2, ten) {
    if (viec2 === 'dong') { dong(); return 'Đã đóng thú ảo.'; } if (viec2 === 'hoi') return ke(); if (hocBai.khoa()) return hocBai.chan(); moThu(); if (viec2 === 'mo') return ke();
    if (viec2 === 'chon') { const l = timLoai(ten); if (!l) { $('tchon').hidden = false; veChon(); return 'Đã mở màn hình chọn thú. Có: ' + Object.values(LOAI).map(x => x[0]).join(', ') + '.'; } chonThu(l); return 'Đã chọn. ' + ke(); }
    if (!con()) return 'Chưa có thú nào, mời người dùng chọn một con trên màn hình.'; if (viec2 === 'dat_ten') { const x = String(ten || '').trim().slice(0, 14); if (!x) return 'Chưa có tên mới.'; con().ten = x; luu(); noiThu(`Mình tên là ${x}!`); return `Đã đặt tên là ${x}.`; }
    if (con().nut < 6) return 'Thú còn trong trứng, cần chạm vào trứng cho nở trước.'; const f = { cho_an: anDi, tam: tamDi, choi: choiDi, hung_qua: hungDi, ngu: () => nguDi(true), day: () => nguDi(false), vuot: () => { vuot(); return `Đã vuốt ve ${con().ten}.`; } }[viec2]; return f ? f() + ' ' + ke() : ke();
  }
  function gan() {
    if (gan.xong) return; gan.xong = true; $('thu').onclick = () => { moThu(); if (mo && live.san && con()) nhanLiveRang('Người dùng vừa mở thú ảo trên màn hình của bạn. ' + ke() + ' Hãy nói một câu ngắn về bé.'); };
    const c = $('tcv'); c.onpointerdown = xuong; c.onpointermove = keo; c.onpointerup = c.onpointercancel = () => tay = null; c.oncontextmenu = e => e.preventDefault(); $('tnut').addEventListener('click', hienNut);
    $('tan').onclick = anDi; $('ttam').onclick = tamDi; $('tchoi').onclick = choiDi; $('thung').onclick = hungDi; $('tngu').onclick = () => nguDi(); $('tthoi').onclick = () => hetHung(true); $('tthoat').onclick = dong; $('tnoi').onclick = () => $('noi').click(); $('tdoi').onclick = () => { $('tchon').hidden = false; veChon(); }; $('tdong').onclick = () => { $('tchon').hidden = true; hienNut(); };
    $('tluuten').onclick = () => { lenh('dat_ten', $('tten').value); veChon(); }; $('tten').onkeydown = e => { if (e.key === 'Enter') $('tluuten').click(); }; $('tthoatchon').onclick = dong;
    $('tlat').onclick = () => { lat = (lat + 1) % 3; hienNut(); veChu(); bao(['Hình bình thường.', 'Lật trên dưới: dùng khi máy nằm ngửa dưới tấm mica nghiêng 45 độ. Chạm màn hình để hiện lại nút.', 'Lật trái phải: dùng khi soi qua gương hoặc lăng kính.'][lat], 5000); };
  }
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan(); addEventListener('resize', () => { if (mo) co(); }); document.addEventListener('visibilitychange', () => { if (!mo) return; if (document.hidden) luu(); else { bu(); truoc = performance.now(); } });
  return { lenh, ke, dong, timLoai, thuong, get mo() { return mo; }, get coThu() { return !!con(); }, thu: { kho, LOAI, get tt() { return { viec, tc, k, nha, san, p, loi, lat }; } } };
})();
