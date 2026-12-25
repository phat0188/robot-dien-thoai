'use strict';
// CÔ GIÁO ẢO: dùng nguyên các ảnh trong thư mục lop, đổi ảnh khẩu hình theo âm thanh thật, chớp mắt, và chỉ bảng khi chờ người học đọc.
const coGiao = (() => {
  // mieng.webp: lưới 3 x 2 ô (512 x 508), thứ tự: khép, hé, a, ô, i, nhắm mắt. mat: điểm giữa hai mắt; cach: khoảng cách hai mắt
  const NGUC = { w: 512, h: 508, mat: [258.5, 186], cach: 83 }, CHI = { w: 1024, h: 700, mat: [369, 245], cach: 102 };
  const KHEP = 0, HE = 1, A = 2, O = 3, I = 4, NHAM = 5;
  const o = id => document.getElementById(id);
  let khung = 0, g, W = 0, H = 0, d = 1, cx = 0, cy = 0, kc = 50, anh = null, san = false, mang = null, kt = null, do1 = null;
  let hinh = KHEP, cu = KHEP, pha = 1, doiLuc = 0, nay = 0, tbAm = 0, to = 0, chop = 2, nham = 0, cho = false, chiHet = 0, chi = 0, imTu = 0, truoc = 0, ep = -1;
  const nap = t => new Promise((ok, loi) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => loi(new Error('thiếu ảnh ' + t)); i.src = 'lop/' + t; });
  function loa(ac) { if (do1?.context !== ac) { do1 = ac.createAnalyser(); do1.fftSize = 512; do1.smoothingTimeConstant = .3; do1.connect(ac.destination); mang = new Uint8Array(do1.fftSize); kt = new Uint8Array(do1.frequencyBinCount); } return do1; }
  function doTieng() {              // [to nhỏ 0..1, âm sáng như "i" hay trầm như "ô"]
    if (!do1 || !dangPhat()) return [0, 0]; do1.getByteTimeDomainData(mang); let s = 0; for (const v of mang) s += (v - 128) ** 2;
    do1.getByteFrequencyData(kt); let th = 0, ca = 0; for (let i = 4; i < 20; i++) th += kt[i]; for (let i = 38; i < 72; i++) ca += kt[i]; return [kep(Math.sqrt(s / mang.length) / 128 * 6, 0, 1), kep((ca / 34) / (th / 16 + 1), 0, 1.5)];
  }
  function chonMieng() {
    const [v, am] = doTieng(); to += (v - to) * .6; if (to < .07) return KHEP; tbAm += (am - tbAm) * .05;
    return am > tbAm + .16 ? I : to > .5 ? A : am < tbAm - .14 ? O : to > .3 && hinh === HE ? A : HE;
  }
  function co() {
    const c = o('taco'); W = innerWidth; H = innerHeight; d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    const doc = H > W, cao = doc ? H * .47 : H - 50, rong = doc ? W * .96 : W * .4; kc = Math.min(cao / 6, rong / 6); cx = doc ? W / 2 : W * .2; cy = H + 4 - kc * 3.86; ve();
  }
  function dat(i, M, sx, sy, a) { const k = kc / M.cach; g.globalAlpha = a; g.drawImage(i, sx, sy, M.w, M.h, cx - M.mat[0] * k, cy - M.mat[1] * k, M.w * k, M.h * k); }
  const oHinh = (h, a) => dat(anh[0], NGUC, h % 3 * 512, (h / 3 | 0) * 508, a);
  function ve() {
    if (!san || !g) return; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    if (chi < 1) { oHinh(cu, 1); if (pha < 1 && hinh !== cu) oHinh(hinh, pha); else if (hinh !== cu) oHinh(hinh, 1); } if (chi > 0) dat(anh[1], CHI, 0, 0, chi); g.globalAlpha = 1;
  }
  function buoc(luc) {
    if (!khung) return; khung = requestAnimationFrame(buoc); const dt = Math.min(.1, (luc - truoc) / 1000); if (dt < .028) return; truoc = luc; const t = luc / 1000, noi = dangPhat();
    if (noi) imTu = 0; else imTu ||= luc;
    // Nói xong thì cầm que chỉ lên bảng, chờ người học đọc
    if (cho && !noi && luc - imTu > 350 && W > H && live.bat) { cho = false; chiHet = luc + 5000; } if (noi || camXuc === 'vui') chiHet = 0;
    const muonChi = luc < chiHet ? 1 : 0, chiCu = chi; chi = muonChi > chi ? Math.min(1, chi + dt * 4) : Math.max(0, chi - dt * 6);
    let h = chonMieng(); if (h === KHEP) { if ((chop -= dt) < 0) { nham = .14; chop = 2.2 + Math.random() * 3.5; } nham -= dt; if (nham > 0) h = NHAM; } if (ep >= 0) h = ep;
    let doi = chi !== chiCu; if (h !== hinh && luc - doiLuc > 80) { cu = hinh; hinh = h; pha = 0; doiLuc = luc; } if (pha < 1) { pha = Math.min(1, pha + dt * 15); doi = true; if (pha === 1) cu = hinh; } if (doi) ve();
    // Người đung đưa rất nhẹ, nghiêng về phía người học
    nay += ((noi ? 1 : 0) - nay) * .08; o('taco').style.transform = `translate(${(Math.sin(t * .7) * 2 + liec.x * 3).toFixed(2)}px,${(2 + Math.sin(t * 1.6) * 1.4 + Math.sin(t * 3.1) * nay).toFixed(2)}px) rotate(${(Math.sin(t * .9) * .3 + Math.sin(t * 2.3) * .25 * nay).toFixed(3)}deg)`; o('taco').style.transformOrigin = `${cx}px ${H + 60}px`;
  }
  async function mo() {
    if (!khung) { truoc = 0; khung = requestAnimationFrame(buoc); } co();
    if (!san) try { anh = await Promise.all(['mieng.webp', 'chi.webp'].map(nap)); san = true; ve(); } catch (e) { console.error(e); bao('Chưa tải được ảnh cô giáo. Kiểm tra mạng rồi mở lại.', 5000); }
  }
  function dong() { cancelAnimationFrame(khung); khung = 0; }
  addEventListener('resize', () => { if (khung) co(); });
  return { mo, dong, loa, chi: () => { cho = true; }, thu: { get chay() { return !!khung; }, get san() { return san; }, get hinh() { return hinh; }, get dangChi() { return chi; }, set ep(v) { ep = v; } } };
})();
