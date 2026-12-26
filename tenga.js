'use strict';
// TRÔNG NGƯỜI TÉ NGÃ: thấy người nằm thì hỏi thăm, không ai trả lời thì báo động. Phần xem dáng người nằm ở dangloi.js.
// 1 Dữ liệu | 2 Mô hình | 3 Vòng nhìn | 4 Hỏi thăm | 5 Màn hình xem | 6 Lệnh, câu nói
const teNga = (() => {
  // ---------- 1. Dữ liệu ----------
  const S = { bat: false, goi: 'ông bà', cho: 5, dap: 20, ...doc('robot.tenga', {}) }, luu = () => ghi('robot.tenga', S), hoa = s => s[0].toUpperCase() + s.slice(1), goi = () => S.goi.trim() || 'ông bà';

  // ---------- 2. Mô hình, chỉ nạp khi cần ----------
  const N = 192, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }); let mang = null, dangNap = null, loiNap = '', may = null;
  const nap = () => dangNap ??= (async () => { try { const tf = faceapi.tf; if (!moHinh) { await tf.setBackend('webgl').catch(() => {}); await tf.ready(); } const m = await tf.loadGraphModel('model/movenet-lightning.json'); mang = m; loiNap = ''; } catch (e) { loiNap = 'Chưa nạp được phần nhận dáng người. Kiểm tra mạng rồi thử lại.'; dangNap = null; console.warn(e); } })();
  async function chay(cx, cy, s, r) {
    const k = N / s, h = N / 2; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); if (r === 0) g.setTransform(k, 0, 0, k, h - k * cx, h - k * cy); else if (r === 1) g.setTransform(0, -k, k, 0, h - k * cy, h + k * cx); else g.setTransform(0, k, -k, 0, h + k * cy, h - k * cx); g.drawImage(cam, 0, 0);
    const tf = faceapi.tf, x = tf.tidy(() => tf.expandDims(tf.browser.fromPixels(cv), 0)), y = mang.execute(x); try { return await y.data(); } finally { x.dispose(); y.dispose(); }
  }

  // ---------- 3. Vòng nhìn ----------
  let p = 0, nam = 0, day = 0, nghiDen = 0, dang = null, matLuc = 0, tocDo = 0, cu = null, dong2 = 0, truoc = 0; const xg = document.createElement('canvas'); xg.width = 64; xg.height = 48; const x2 = xg.getContext('2d', { willReadFrequently: true });
  function doDong(b, W, H) {                                                                     // người nằm có còn cử động không: so hai ảnh nhỏ quanh thân người
    const r = cu?.b, giu = r && Math.abs(r.x0 + r.w / 2 - b.x0 - b.w / 2) + Math.abs(r.y0 + r.h / 2 - b.y0 - b.h / 2) < (r.w + r.h) * .22; if (giu) b = r;      // giữ nguyên khung cũ để rung số đo không bị tính là cử động
    x2.drawImage(cam, Math.max(0, b.x0 - 10), Math.max(0, b.y0 - 10), Math.max(20, b.w + 20), Math.max(20, b.h + 20), 0, 0, 64, 48); const d = x2.getImageData(0, 0, 64, 48).data, y = new Float32Array(3072); for (let i = 0; i < 3072; i++) y[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
    const c = cu; cu = { y, b }; if (!c || !giu) return dong2 = dong2 * .7 + 6 * .3; let n = 0; for (let i = 0; i < 3072; i++) if (Math.abs(y[i] - c.y[i]) > 18) n++; dong2 = dong2 * .7 + n / 30.72 * .3;
  }
  async function vong() {
    for (;;) {
      await nghiMs(Math.max(300, tocDo * 1.2)); const mo = !$('ng').hidden; if (!S.bat && !mo) { p = nam = 0; dang = null; may = null; continue; } if (!mayAnh || document.hidden || !cam.videoWidth) { if (mo) $('ngtt').textContent = 'Camera chưa chạy.'; p = nam = 0; continue; }
      if (!mang) { if (mo) $('ngtt').textContent = loiNap || 'Đang nạp phần nhận dáng người…'; await nap(); if (!mang) await nghiMs(4000); continue; }
      const t = performance.now(), W = cam.videoWidth, H = cam.videoHeight; if (!may || may.W !== W) { may = loiDang.taoMay(W, H); may.W = W; may.chay = chay; }
      let k; try { k = await may.xem(); } catch (e) { console.warn(e); await nghiMs(1500); continue; } const nay = performance.now(), dt = Math.min(1500, nay - (truoc || t)); truoc = nay; tocDo = tocDo * .7 + (nay - t) * .3; dang = k;
      if (k) { matLuc = nay; k.p = loiDang.namKhong(k.f); p += (k.p - p) * (1 - Math.exp(-dt / 800)); if (k.p > .5) doDong(k.b, W, H); } else if (nay - matLuc > 2500) p *= .7;
      if (p > .6) { nam ||= nay; day = 0; } else if (p < .4) { nam = 0; if (k) day ||= nay; else day = 0; }
      if (S.bat && !mo && !hoi && !matXa.goi && !canhLua.dangBao && nam && nay > nghiDen && nay - nam > S.cho * 1000 && k && k.p > .5) hoiTham(); if (hoi && day && nay - day > 2000) xongHoi(`May quá, ${goi()} dậy được rồi!`, 15000); if (mo) ve(k, W, H);
    }
  }

  // ---------- 4. Hỏi thăm ----------
  let hoi = null;
  async function hoiTham() {
    if (hoi) return; const h = hoi = { tu: performance.now(), nhac: 0 }; dungHan(); if (tiengAnh.bat) tatLive(''); for (const x of [() => beCa.mo && beCa.lenh('dong'), dongHo.dong, thuAo.dong, canhDien.dong]) x(); $('bang').hidden = true; $('nghchu').textContent = `${hoa(goi())} ơi, ${goi()} có sao không?`; $('nghoi').hidden = false; navigator.vibrate?.([200, 100, 200]); matTi.dat('buon', 8000);
    h.hen = setInterval(() => { const con = S.dap - (performance.now() - h.tu) / 1000; $('nghdem').textContent = con > 0 ? `Trả lời hoặc đứng dậy trong ${Math.ceil(con)} giây, nếu không Tí sẽ gọi người giúp.` : ''; if (con <= 0) baoTe(); }, 250);
    const cauHoi = `${hoa(goi())} ơi, ${goi()} có sao không?`;
    if (live.san) nhanLiveRang(`Camera thấy một người nằm trên sàn. Hãy hỏi to và ân cần: "${cauHoi}" rồi nghe trả lời. Họ ổn thì gọi te_nga khong_sao, cần giúp thì gọi can_giup, đang nằm nghỉ thì gọi nghi.`);
    else { if (live.bat) tatLive(''); while (hoi === h) { await noi(h.nhac++ ? `${cauHoi} Trả lời Tí với!` : cauHoi); if (hoi !== h) return; nghe(true); for (let i = 0; i < 28 && hoi === h; i++) await nghiMs(250); if (rec && hoi === h) try { rec.abort(); } catch {} } }
  }
  function dongHoi() { if (!hoi) return; clearInterval(hoi.hen); hoi = null; $('nghoi').hidden = true; window.speechSynthesis?.cancel(); p = nam = day = 0; }
  function xongHoi(cau, nghi) { dongHoi(); nghiDen = performance.now() + nghi; matTi.dat('vui', 3000); if (live.san) bao(cau, 4000); else noi(cau); }
  const TE = { ten: 'CÓ NGƯỜI TÉ NGÃ!', phu: '', gio: 'Tí thấy lúc ', get noi() { return `Có người té ngã! Mọi người đến giúp ${goi()} với!`; }, so: '115', nham: 'Đã ổn, tắt', khiNham() { xongHoi('Dạ, vậy là yên tâm rồi.', 60000); }, khiTat() { nghiDen = performance.now() + 120000; } };
  function baoTe(thuThoi = false) { const im = dong2 < 1.5 && nam; dongHoi(); TE.phu = (thuThoi !== true && im ? 'Người này đang nằm bất động. ' : '') + 'Đừng vội đỡ dậy, hỏi xem có đau cổ, lưng, hông không.'; canhLua.baoDong(thuThoi === true, TE); }

  // ---------- 5. Màn hình xem ----------
  const XUONG = [[5, 6], [5, 7], [7, 9], [6, 8], [8, 10], [5, 11], [6, 12], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16]];
  function ve(k, W, H) {
    const c = $('ngcv'), q = c.getContext('2d'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } q.save(); q.translate(W, 0); q.scale(-1, 1); q.drawImage(cam, 0, 0); if (k) { const m = p > .6 ? '#ff5a3c' : '#4fe3c1'; q.strokeStyle = q.fillStyle = m; q.lineWidth = W / 110; q.lineCap = 'round'; for (const [a, b] of XUONG) if (k.d[a][2] > .2 && k.d[b][2] > .2) { q.beginPath(); q.moveTo(k.d[a][0], k.d[a][1]); q.lineTo(k.d[b][0], k.d[b][1]); q.stroke(); } for (const d of k.d) if (d[2] > .2) { q.beginPath(); q.arc(d[0], d[1], W / 90, 0, 7); q.fill(); } } q.restore();
    $('ngtt').textContent = !k ? 'Chưa thấy ai' : p > .6 ? `NẰM ${nam ? Math.floor((performance.now() - nam) / 1000) : 0} giây${dong2 < 1.5 ? ', bất động' : ', còn cử động'}` : p < .4 ? 'Đang đứng hoặc ngồi' : 'Đang xem kỹ…'; $('ngtt').style.color = k && p > .6 ? '#ff9d8a' : '#fff';
  }
  function moXem() { $('bang').hidden = true; dungHan(); $('ng').hidden = false; $('ngtt').textContent = mayAnh ? 'Đang nạp phần nhận dáng người…' : 'Camera chưa chạy. Thoát ra bấm "Đánh thức robot" trước.'; } function thoat() { $('ng').hidden = true; p = nam = 0; }

  // ---------- 6. Lệnh, câu nói ----------
  function datBat(b) { S.bat = b; luu(); $('tnbat').checked = b; if (b) nap(); nghiDen = 0; }
  function lenh(v) {
    if (v === 'bat') { datBat(true); return mayAnh ? 'Đã bật trông người té ngã.' : 'Đã bật, nhưng camera chưa chạy.'; } if (v === 'tat') { dongHoi(); datBat(false); return 'Đã tắt trông người té ngã.'; }
    if (v === 'khong_sao') { if (canhLua.dangBao) canhLua.tatBao(); xongHoi('Dạ, vậy là tốt rồi!', 60000); return 'Đã ghi nhận là ổn.'; } if (v === 'nghi') { xongHoi(`Dạ, ${goi()} nghỉ đi, Tí giữ yên lặng.`, 1800000); return 'Tí sẽ không hỏi lại trong 30 phút.'; } if (v === 'can_giup') { baoTe(); return 'Đang báo động.'; }
    return `Trông té ngã đang ${S.bat ? 'bật' : 'tắt'}. ${!S.bat ? '' : !dang ? 'Hiện không thấy ai.' : p > .6 ? 'Đang thấy một người nằm.' : 'Người trước camera đang đứng hoặc ngồi.'}`;
  }
  function nghe2(cau) {
    const co = (...d) => d.some(x => coTu(cau, x));
    if (hoi || (canhLua.dangBao && $('clten').textContent === TE.ten)) { if (co('cứu', 'giúp', 'đau', 'không dậy', 'gọi người', 'té rồi', 'không ổn', 'chưa ổn', 'không khỏe', 'khó thở', 'chóng mặt') && !co('không đau', 'không cần giúp', 'hết đau')) { if (hoi) baoTe(); return ''; } if (co('nằm nghỉ', 'đang ngủ', 'nằm chơi', 'tập thể dục')) { if (canhLua.dangBao) canhLua.tatBao(); lenh('nghi'); return ''; } if (co('không sao', 'không có sao', 'ổn', 'không đau', 'bình thường', 'không cần', 'khỏe')) { lenh('khong_sao'); return ''; } return hoi ? '' : null; }
    if (co('tắt trông', 'thôi trông', 'ngừng trông')) return lenh('tat'); if (co('trông', 'canh', 'theo dõi') && co('ông', 'bà', 'ông bà', 'té', 'ngã', 'té ngã', S.goi)) return lenh('bat'); if (keuCuu(cau)) { baoTe(); return ''; } return null;
  }
  function gan() {
    if (gan.xong) return; gan.xong = true; $('tnbat').checked = S.bat; $('tngoi').value = S.goi; $('tncho').value = S.cho; $('tndap').value = S.dap; $('tnbat').onchange = e => datBat(e.target.checked); $('tngoi').onchange = e => { S.goi = e.target.value.trim().slice(0, 20) || 'ông bà'; e.target.value = S.goi; luu(); }; $('tncho').onchange = e => { S.cho = +e.target.value; luu(); }; $('tndap').onchange = e => { S.dap = +e.target.value; luu(); };
    $('tnsdt').value = canhLua.sdt; $('tnsdt').onchange = e => { canhLua.datSdt(e.target.value); e.target.value = canhLua.sdt; }; $('clsdt').addEventListener('change', () => $('tnsdt').value = canhLua.sdt); $('tnxem').onclick = moXem; $('ngthoat').onclick = thoat; $('tnthu').onclick = () => baoTe(true); $('nghon').onclick = () => lenh('khong_sao'); $('nghgiup').onclick = () => baoTe(); $('nghnghi').onclick = () => lenh('nghi'); vong();
  }
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan();
  const keuCuu = c => ['cứu tôi', 'cứu với', 'cứu bà', 'cứu ông', 'cứu con', 'cứu mẹ', 'cứu ba'].some(x => coTu(c, x));
  return { ngungHoi() { dongHoi(); nghiDen = performance.now() + 60000; }, lenh, nghe: nghe2, keuCuu, moXem, get hoi() { return !!hoi; }, get bat() { return S.bat; }, thu: { S, get p() { return p; }, get nam() { return nam; }, get dong() { return dong2; }, get toc() { return tocDo; }, get mang() { return !!mang; } } };
})();
