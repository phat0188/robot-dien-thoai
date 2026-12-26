'use strict';
// LÕI NHẬN LỬA, chạy trên ảnh thu nhỏ 160 x 120. Không đụng tới giao diện để còn thử được ngoài trình duyệt.
// Bước 1 tìm vùng sáng có màu lửa, bước 2 theo dõi vùng đó khoảng 1,6 giây và đo 20 đặc trưng, bước 3 cho mô hình đã học chấm điểm.
const loiLua = (() => {
  const W = 160, H = 120, N = W * H, DAI = 1600;
  const TEN = ['ti_le_mau_lua', 'ti_le_loi_sang', 'do_nga_cam', 'do_dam', 'doi_dien_tich', 'loi_luon_sang', 'rung_vi_tri', 'nhap_nhay', 'doi_chieu_moi_giay', 'cao_tren_rong', 'do_dac', 'nhay_deu', 'ngon_dong_hon_goc', 'may_dang_lac', 'sang_hon_xung_quanh', 'dam_nhat_ben_trong', 'cang_sang_cang_vang', 'loi_nam_giua', 'nhay_ben_trong', 'sang_va_nhay'];
  function taoMay() {
    const nhan = new Int16Array(N), hang = new Int32Array(N), am = new Uint8Array(N), Y = new Float32Array(N); let Y0 = null, vet = [], so = 0, lac = 0, tr = 0;
    function vung(d) {                                              // các mảng liền nhau, phải có viền màu lửa chứ không chỉ trắng sáng
      for (let i = 0, j = 0; i < N; i++, j += 4) { const r = d[j], g = d[j + 1], b = d[j + 2]; Y[i] = .299 * r + .587 * g + .114 * b; am[i] = r > 140 && r - b > 55 && r - g > 8 && g > b * .9 ? 1 : r > 225 && g > 185 && r >= b ? 2 : 0; }
      nhan.fill(0); const ds = []; let n = 0;
      for (let s = 0; s < N; s++) {
        if (!am[s] || nhan[s]) continue; n++; let a = 0, c = 0; hang[c++] = s; nhan[s] = n; const v = { n, dt: 0, cam: 0, loi: 0, x0: W, y0: H, x1: 0, y1: 0, sx: 0, sy: 0, r: 0, g: 0, b: 0 };
        while (a < c) { const i = hang[a++], x = i % W, y = i / W | 0, j = i * 4; v.dt++; if (am[i] === 1) v.cam++; if (Y[i] > 215) v.loi++; v.sx += x; v.sy += y; v.r += d[j]; v.g += d[j + 1]; v.b += d[j + 2]; if (x < v.x0) v.x0 = x; if (x > v.x1) v.x1 = x; if (y < v.y0) v.y0 = y; if (y > v.y1) v.y1 = y;
          for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const X = x + p, Z = y + q; if (X < 0 || Z < 0 || X >= W || Z >= H) continue; const k = Z * W + X; if (am[k] && !nhan[k]) { nhan[k] = n; hang[c++] = k; } } }
        if (v.dt >= 9 && v.cam >= Math.max(3, v.dt * .12) && v.dt < N * .6) { v.x = v.sx / v.dt; v.y = v.sy / v.dt; v.w = v.x1 - v.x0 + 1; v.h = v.y1 - v.y0 + 1; ds.push(v); }
      }
      return ds.sort((p, q) => q.dt - p.dt).slice(0, 5);
    }
    // Nhìn kỹ bên trong vùng: lửa sáng hơn xung quanh, chỗ càng sáng càng ngả vàng, lõi sáng nằm trong viền cam
    function trong_(o, d) {
      let n = 0, sy = 0, sy2 = 0, sq = 0, sq2 = 0, syq = 0, ng = 0, kn = 0, bien = 0, kb = 0, ruot = 0, kr = 0, nh = 0; const m = 3;
      for (let y = Math.max(0, o.y0 - m); y <= Math.min(H - 1, o.y1 + m); y++) for (let x = Math.max(0, o.x0 - m); x <= Math.min(W - 1, o.x1 + m); x++) {
        const i = y * W + x, a = Y[i]; if (nhan[i] !== o.n) { if (!am[i]) { ng += a; kn++; } continue; } const j = i * 4, q = 100 * d[j + 1] / (d[j] + 1); n++; sy += a; sy2 += a * a; sq += q; sq2 += q * q; syq += a * q; if (Y0) nh += Math.abs(a - Y0[i]);
        const mep = x === 0 || y === 0 || x === W - 1 || y === H - 1 || nhan[i - 1] !== o.n || nhan[i + 1] !== o.n || nhan[i - W] !== o.n || nhan[i + W] !== o.n; if (mep) { bien += a; kb++; } else { ruot += a; kr++; }
      }
      const vy = sy2 / n - (sy / n) ** 2, vq = sq2 / n - (sq / n) ** 2; o.hon = kn ? (sy / n - ng / kn) / 100 : 0; o.dam = Math.sqrt(Math.max(0, vy)) / 40; o.vang = vy > 1 && vq > .2 ? (syq / n - sy * sq / n / n) / Math.sqrt(vy * vq) : 0; o.giua = kr ? (ruot / kr - bien / kb) / 50 : 0; o.ntr = nh / n / 30;
    }
    const lech = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return [m, Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length)]; };
    function doSo(v) {
      const L = v.ls, t = (L[L.length - 1].t - L[0].t) / 1000, c = k => lech(L.map(o => o[k])), it = k => L.map(o => o[k]).sort((a, b) => a - b)[L.length >> 2], [dt, sdt] = c('dt'), [h] = c('h'), [w] = c('w'), co = Math.sqrt(dt), r = c('r')[0] / dt, g2 = c('g')[0] / dt, b = c('b')[0] / dt;
      let dx = 0, doi = 0, d0 = 0, top = 0, day = 0; for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i]; dx += Math.hypot(q.x - p.x, q.y - p.y); top += Math.abs(q.y0 - p.y0); day += Math.abs(q.y1 - p.y1); const d = q.dt - p.dt; if (Math.abs(d) > dt * .03) { if (d0 && Math.sign(d) !== d0) doi++; d0 = Math.sign(d); } }
      const n = L.length - 1; return [c('cam')[0] / dt, c('loi')[0] / dt, (r - g2) / (r + 1), (r - b) / (r + 1), sdt / dt, it('dam'), dx / n / co, c('nhay')[0] / 40, doi / t / 4, Math.log(h / w), dt / (w * h), it('ntr'), (top - day) / n / co, c('lac')[0] / 10, c('hon')[0], c('dam')[0], c('vang')[0], c('giua')[0], c('ntr')[0], Math.max(0, c('hon')[0]) * c('ntr')[0]];
    }
    return {
      // Đưa một khung hình vào, trả về các vùng đang theo dõi; f là 20 số, có khi đã đủ thời gian xem
      xem(d, t) {
        if (t - tr > 700) { vet = []; Y0 = null; } tr = t; const ds = vung(d);
        if (Y0) { const x = []; for (let i = 7; i < N; i += 13) if (!am[i]) x.push(Math.abs(Y[i] - Y0[i])); x.sort((a, b) => a - b); lac = x.length ? x[x.length * .7 | 0] : 0; }
        const dung = new Set(); for (const o of ds) {
          let nh = 0, k = 0; if (Y0) for (let y = Math.max(0, o.y0 - 1); y <= Math.min(H - 1, o.y1 + 1); y++) for (let x = Math.max(0, o.x0 - 1); x <= Math.min(W - 1, o.x1 + 1); x++) { nh += Math.abs(Y[y * W + x] - Y0[y * W + x]); k++; } o.nhay = k ? nh / k : 0; trong_(o, d); o.lac = lac; o.t = t;
          let tot = null, g = 1e9; for (const v of vet) if (!dung.has(v)) { const p = v.ls[v.ls.length - 1], kc = Math.hypot(p.x - o.x, p.y - o.y); if (kc < g && kc < 8 + Math.max(p.w, p.h, o.w, o.h) * .6) { g = kc; tot = v; } }
          if (!tot) { tot = { id: ++so, ls: [] }; vet.push(tot); } dung.add(tot); tot.ls.push(o); while (tot.ls.length > 2 && t - tot.ls[0].t > DAI) tot.ls.shift();
        }
        if (Y0) Y0.set(Y); else Y0 = Float32Array.from(Y); vet = vet.filter(v => t - v.ls[v.ls.length - 1].t < 450);
        return vet.map(v => { const o = v.ls[v.ls.length - 1], du = v.ls.length >= 6 && o.t - v.ls[0].t > 1000; return { id: v.id, x: o.x0 / W, y: o.y0 / H, w: o.w / W, h: o.h / H, moi: o.t === t, f: du ? doSo(v) : null }; });
      }, xoa() { vet = []; Y0 = null; }
    };
  }
  // ---------- Mô hình: hồi quy logistic. Học thêm từ mẫu của người dùng nhưng không rời xa phần đã học sẵn ----------
  // Học sẵn từ 23 video của bộ FURG Fire Dataset và video sinh hoạt không có lửa của Intel
  const GOC = {"m":[0.8663,0.1698,0.2715,0.4749,0.2217,0.5537,0.179,0.3404,0.6073,0.0524,0.5538,0.4037,0.0279,0.4462,0.5469,0.5935,0.7123,0.3,0.5272,0.3386],"s":[0.2197,0.2581,0.1466,0.1974,0.2406,0.3624,0.2173,0.2905,0.3793,0.6924,0.1411,0.4399,0.1489,0.5624,0.3842,0.3655,0.2491,0.3871,0.504,0.4991],"w":[-0.626,0.739,0.625,0.619,0.436,0.411,-1.094,-1.7,0.809,-0.244,-0.181,1.712,0.38,-0.249,-0.767,0.795,-0.063,0.505,0.875,0.329,-0.474]};
  const chuan = f => f.map((x, i) => Math.max(-4, Math.min(4, (x - GOC.m[i]) / GOC.s[i])));
  const cham = (w, f) => { const z = chuan(f); let s = w[z.length]; for (let i = 0; i < z.length; i++) s += w[i] * z[i]; return 1 / (1 + Math.exp(-s)); };
  function hoc(mau, w0 = GOC.w, giu = .02, vong = 500) {            // mau: [{f, lua}], hai nhóm nặng bằng nhau
    const w = w0.slice(), X = mau.map(o => chuan(o.f)), n1 = mau.filter(o => o.lua).length, n0 = mau.length - n1, k = w.length - 1, M = new Float64Array(k + 1); if (!mau.length) return w; const nhom = (n0 > 0) + (n1 > 0), l1 = Math.max(giu, giu * 60 / mau.length);
    for (let v = 0; v < vong; v++) { const g = new Float64Array(k + 1); X.forEach((x, j) => { let s = w[k]; for (let i = 0; i < k; i++) s += w[i] * x[i]; const y = mau[j].lua ? 1 : 0, e = (1 / (1 + Math.exp(-s)) - y) / (y ? n1 : n0) / nhom; for (let i = 0; i < k; i++) g[i] += e * x[i]; g[k] += e; }); for (let i = 0; i <= k; i++) { M[i] = .9 * M[i] + g[i] + l1 * (w[i] - w0[i]); w[i] -= .12 * M[i]; } }
    return w;
  }
  return { W, H, TEN, GOC, taoMay, cham, hoc };
})();
if (typeof module !== 'undefined') module.exports = loiLua;
