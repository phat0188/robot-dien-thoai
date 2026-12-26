'use strict';
// LÕI XEM DÁNG NGƯỜI: tìm 17 điểm trên cơ thể, theo dõi một người, cho biết người đó đang nằm hay không.
// Mô hình MoveNet quen với người đứng, nên khi không rõ thì xoay ảnh 90 độ sang hai bên rồi xem lại.
const loiDang = (() => {
  // chay(cx, cy, canh, xoay) cắt một hình vuông trong ảnh, xoay (0, 1, -1 lần 90 độ), trả về 17 x [y, x, độ tin]
  const doi = (k, cx, cy, s, r) => { const o = []; for (let i = 0; i < 17; i++) { const u = (k[i * 3 + 1] - .5) * s, v = (k[i * 3] - .5) * s; o.push([cx + (r === 0 ? u : r === 1 ? -v : v), cy + (r === 0 ? v : r === 1 ? u : -u), k[i * 3 + 2]]); } return o; };
  const tin = d => { const a = d.map(p => p[2]).sort((x, y) => y - x); return (a.slice(0, 12).reduce((x, y) => x + y, 0) / 12 + (d[5][2] + d[6][2] + d[11][2] + d[12][2]) / 4) / 2; };
  const hop = (d, n = .2) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y, c] of d) if (c > n) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; };
  function taoMay(W, H) {
    let vet = null, xoay = 0;
    async function thuCac(cx, cy, s, ds, du) { let tot = null; for (const r of ds) { const d = doi(await may.chay(cx, cy, s, r), cx, cy, s, r), t = tin(d); if (!tot || t > tot.t) tot = { d, t, r }; if (tot.t > du) break; } return tot; }
    const may = {
      chay: null, dem: 0, xoa() { vet = null; },
      async xem() {
        may.dem++; let k = null; const ds = [xoay, ...[0, 1, -1].filter(r => r !== xoay)];
        if (vet) { const { x0, y0, w, h } = vet, s = Math.max(w, h, Math.min(W, H) * .16) * 1.45; k = await thuCac(x0 + w / 2, y0 + h / 2, s, ds, .55); if (k.t < .3) k = vet = null; }
        if (!k) { k = await thuCac(W / 2, H / 2, Math.max(W, H), ds, .5); if (k.t < .24) return null; const b = hop(k.d); if (b.w > 0) { const s = Math.max(b.w, b.h, Math.min(W, H) * .16) * 1.45, q = await thuCac(b.x0 + b.w / 2, b.y0 + b.h / 2, s, [k.r, ...[0, 1, -1].filter(r => r !== k.r)], .55); if (q.t > k.t) k = q; } if (k.t < .3) return null; }
        xoay = k.r; vet = hop(k.d); return { d: k.d, t: k.t, r: k.r, b: vet, f: so(k.d, k.r, W, H) };
      }
    };
    return may;
  }
  // 9 con số tả tư thế
  const TEN = ['nghieng_than', 'nghieng_ca_nguoi', 'rong_tren_cao', 'dau_so_voi_hong', 'goi_so_voi_hong', 'chan_so_voi_hong', 'dau_so_voi_chan', 'phai_xoay_anh', 'than_ngan'];
  function so(d, r, W, H) {
    const g = (a, b) => { const p = d[a], q = d[b], s = p[2] + q[2] + 1e-6; return [(p[0] * p[2] + q[0] * q[2]) / s, (p[1] * p[2] + q[1] * q[2]) / s, Math.max(p[2], q[2])]; }, vai = g(5, 6), hong = g(11, 12), goi = g(13, 14), co = g(15, 16), n = [0, 1, 2, 3, 4], sd = n.reduce((s, i) => s + d[i][2], 1e-6), dau = [n.reduce((s, i) => s + d[i][0] * d[i][2], 0) / sd, n.reduce((s, i) => s + d[i][1] * d[i][2], 0) / sd];
    const b = hop(d, .15), L = Math.max(b.w, b.h, 1), dx = vai[0] - hong[0], dy = hong[1] - vai[1], ng = Math.abs(Math.atan2(dx, dy)) / Math.PI * 2, cx = dau[0] - (goi[0] + co[0]) / 2, cy = (goi[1] + co[1]) / 2 - dau[1];
    return [ng, Math.abs(Math.atan2(cx, cy)) / Math.PI * 2, Math.max(-1.5, Math.min(1.5, Math.log((b.w + 1) / (b.h + 1)))), (hong[1] - dau[1]) / L, (goi[1] - hong[1]) / L, (co[1] - hong[1]) / L, cy / L, r ? 1 : 0, Math.hypot(dx, dy) / L];
  }
  // Học từ khoảng 190 đoạn video té ngã và sinh hoạt mô phỏng trong phòng, chấm trên từng khung hình
  const HOC = {"m":[0.3063,0.2805,-0.4916,0.4017,0.2005,0.393,0.6984,0.133,0.4199],"s":[0.3552,0.3311,0.6775,0.2552,0.1583,0.2116,0.3158,0.3406,0.0897],"w":[0.948,0.598,0.789,-0.105,-0.262,-0.147,0.717,0.151,-0.535,-1.124]};
  function namKhong(f) { let s = HOC.w[f.length]; for (let i = 0; i < f.length; i++) s += HOC.w[i] * Math.max(-3, Math.min(3, (f[i] - HOC.m[i]) / HOC.s[i])); return 1 / (1 + Math.exp(-s)); }
  return { taoMay, so, namKhong, HOC, TEN, hop };
})();
if (typeof module !== 'undefined') module.exports = loiDang;
