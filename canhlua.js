'use strict';
// CANH LỬA: nhìn camera tìm ngọn lửa, dạy thêm bằng mẫu của nhà mình, báo động. Phần đo và chấm điểm nằm ở lualoi.js.
// 1 Dữ liệu, học | 2 Vòng nhìn | 3 Báo động | 4 Màn hình dạy | 5 Lệnh, câu nói
const canhLua = (() => {
  // ---------- 1. Dữ liệu, học ----------
  const S = { bat: false, nhay: 'vua', sdt: '', buoi: [], ...doc('robot.canhlua', {}) }, luu = () => { try { ghi('robot.canhlua', S); } catch { bao('Bộ nhớ đầy, chưa lưu được mẫu.', 5000); } };
  const NHAY = { it: [.82, 3500, 'Ít báo nhầm'], vua: [.7, 2500, 'Vừa'], cao: [.6, 1500, 'Báo sớm'] }, GIAY = 8;
  let w = loiLua.GOC.w; const mauCua = ds => ds.flatMap(b => b.f.map(f => ({ f, lua: b.lua })));
  const hocLai = () => { w = S.buoi.length ? loiLua.hoc(mauCua(S.buoi)) : loiLua.GOC.w; };
  // Chấm công bằng: che từng lần dạy đi, học từ các lần còn lại rồi hỏi lại lần đã che
  function thiThu() { if (S.buoi.length < 2) return null; let dung = 0; const sai = []; S.buoi.forEach((b, i) => { const k = loiLua.hoc(mauCua(S.buoi.filter((_, j) => j !== i)), undefined, undefined, 250), d = b.f.reduce((s, f) => s + loiLua.cham(k, f), 0) / b.f.length; if ((d > .6) === b.lua) dung++; else sai.push(b); }); return { dung, n: S.buoi.length, sai }; }
  function themBuoi(lua, f) { const deu = f.length > 24 ? Array.from({ length: 24 }, (_, i) => f[i * f.length / 24 | 0]) : f; S.buoi.push({ lua, luc: Date.now(), f: deu.map(x => x.map(v => +v.toFixed(3))) }); if (S.buoi.length > 60) S.buoi.splice(S.buoi.findIndex(b => b.lua === lua), 1); luu(); hocLai(); }

  // ---------- 2. Vòng nhìn ----------
  const may = loiLua.taoMay(), cv = document.createElement('canvas'); cv.width = loiLua.W; cv.height = loiLua.H; const cg = cv.getContext('2d', { willReadFrequently: true });
  let diem = new Map(), thay = [], cao = 0, nghiDen = 0, thu = null, gan2 = [], nghiNgo = 0;
  function nhinLua() {
    const mo = !$('cl').hidden; if (!mayAnh || document.hidden || !cam.videoWidth || (!S.bat && !mo)) { if (diem.size) { diem.clear(); may.xoa(); } thay = []; cao = 0; return; }
    const t = performance.now(); cg.drawImage(cam, 0, 0, cv.width, cv.height); thay = may.xem(cg.getImageData(0, 0, cv.width, cv.height).data, t); cao = 0; const [ng, lau] = NHAY[S.nhay] || NHAY.vua, con = new Set();
    for (const o of thay) {
      con.add(o.id); let h = diem.get(o.id); if (!h) diem.set(o.id, h = { p: 0, tu: 0, t }); const dt = Math.min(500, t - h.t); h.t = t; if (o.f && o.moi) { const s = loiLua.cham(w, o.f), lac = o.f[13] > 1.4; h.p += ((lac ? Math.min(s, h.p) : s) - h.p) * (1 - Math.exp(-dt / 430)); if (thu) { if (!thu.lua || !thay.some(q => q !== o && q.f && loiLua.cham(loiLua.GOC.w, q.f) > loiLua.cham(loiLua.GOC.w, o.f))) if (t - (thu.lay.get(o.id) || 0) > 250) { thu.lay.set(o.id, t); thu.f.push(o.f); } } }
      o.p = h.p; if (h.p > cao) cao = h.p; if (h.p > ng) { h.tu ||= t; if (o.f && o.moi) { gan2.push(o.f); if (gan2.length > 40) gan2.shift(); } if (S.bat && !mo && !dangBao && t > nghiDen) { if (t - h.tu > lau) baoDong(); else if (t - h.tu > 800 && t - nghiNgo > 15000) { nghiNgo = t; dungHan(); matTi.dat('la', 3000); if (!live.bat) bao('Hình như có lửa…', 2500); } } } else h.tu = 0;
    }
    for (const k of diem.keys()) if (!con.has(k)) diem.delete(k); if (mo) veXem();
  }

  // ---------- 3. Báo động ----------
  let dangBao = 0, am = null, nhip = 0; addEventListener('pointerdown', () => { try { am ??= new AudioContext(); am.resume(); } catch {} }, true);
  function coi() { if (!am) return; const o = am.createOscillator(), v = am.createGain(), a = am.currentTime; o.type = 'square'; for (let i = 0; i < 4; i++) { o.frequency.setValueAtTime(880, a + i * .5); o.frequency.setValueAtTime(660, a + i * .5 + .25); } v.gain.value = .22; o.connect(v).connect(am.destination); o.start(a); o.stop(a + 2); }
  const LUA = { ten: 'CÓ LỬA!', phu: 'Mọi người tránh xa và ra ngoài ngay.', gio: 'Tí thấy lửa lúc ', noi: 'Có lửa! Có lửa! Mọi người tránh xa và ra ngoài ngay!', so: '114', nham: 'Báo nhầm, dạy Tí', khiNham: null }; let kieu = LUA;
  function noiGap() { const s = window.speechSynthesis; if (!s) return; const u = new SpeechSynthesisUtterance(kieu.noi), g = s.getVoices().find(v => /^vi/i.test(v.lang)); u.lang = 'vi-VN'; if (g) u.voice = g; s.cancel(); s.speak(u); }
  function baoDong(thuThoi = false, k = LUA) {
    if (dangBao) { if (k === LUA && kieu !== LUA) tatBao(0); else return; } kieu = k; $('clten').textContent = k.ten; $('clphu').textContent = k.phu; $('cl114').textContent = 'Gọi ' + k.so; $('cl114').href = 'tel:' + k.so; $('clnham').textContent = k.nham; $('clbao').setAttribute('aria-label', k.ten); dangBao = performance.now(); baoDong.f = gan2.slice(-24); dungHan(); if (live.bat) tatLive(k.ten); canhDien.dong(); $('bang').hidden = true; navigator.vibrate?.([400, 150, 400, 150, 400]);
    try { const c = $('clanh'); c.width = cam.videoWidth || 320; c.height = cam.videoHeight || 240; if (mayAnh) c.getContext('2d').drawImage(cam, 0, 0); } catch {}
    $('clgio').textContent = (thuThoi ? 'Báo động thử lúc ' : k.gio) + new Date().toLocaleTimeString('vi-VN'); $('clnha').hidden = !S.sdt; $('clnha').href = 'tel:' + S.sdt; $('clnham').hidden = thuThoi; $('clbao').hidden = false; $('cltat').focus();
    keu();
  }
  function keu() { if (!dangBao) return; const vong = () => { coi(); setTimeout(() => dangBao && !matXa.goi && noiGap(), 2100); }; clearInterval(nhip); vong(); nhip = setInterval(() => performance.now() - dangBao > 300000 ? clearInterval(nhip) : vong(), 7000); }
  function imChuong() { clearInterval(nhip); window.speechSynthesis?.cancel(); }      // tắt tiếng để nói chuyện, màn hình đỏ vẫn còn
  function tatBao(cho = 60000) { if (!dangBao) return; dangBao = 0; clearInterval(nhip); window.speechSynthesis?.cancel(); $('clbao').hidden = true; nghiDen = Math.max(nghiDen, performance.now() + (kieu === LUA ? cho : 0)); kieu.khiTat?.(); diem.clear(); may.xoa(); gan2 = []; }
  function baoNham() { if (kieu.khiNham) { const x = kieu.khiNham; tatBao(0); return x(); } const f = baoDong.f || []; tatBao(15000); if (f.length) { themBuoi(false, f); noi('Mình nhớ rồi, lần sau mình không nhầm cái đó nữa.'); } }

  // ---------- 4. Màn hình dạy ----------
  function veXem() {
    const c = $('clcv'), g = c.getContext('2d'), W = cam.videoWidth, H = cam.videoHeight; if (c.width !== W) { c.width = W; c.height = H; } g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(cam, 0, 0); g.restore(); const ng = NHAY[S.nhay][0];
    for (const o of thay) { const p = o.p || 0, x = (1 - o.x - o.w) * W, y = o.y * H, m = !o.f ? '#ffffff' : p > ng ? '#ff4b36' : p > .35 ? '#ffd23e' : '#4fe3c1', chu = o.f ? `${Math.round(p * 100)}% lửa` : 'đang xem…'; g.lineWidth = W / 160; g.strokeStyle = m; g.strokeRect(x - 4, y - 4, o.w * W + 8, o.h * H + 8); g.font = `700 ${W / 24}px system-ui,Roboto,sans-serif`; const d = g.measureText(chu).width + 12, yy = y > W / 14 ? y - W / 18 - 4 : y + o.h * H + 6; g.fillStyle = m; g.fillRect(Math.min(x - 4, W - d), yy, d, W / 18); g.fillStyle = '#111'; g.fillText(chu, Math.min(x + 2, W - d + 6), yy + W / 24); }
    if (thu) { const con = GIAY - (performance.now() - thu.tu) / 1000; $('cltt').textContent = con > 0 ? `Đang nhìn ${thu.lua ? 'LỬA' : 'thứ KHÔNG phải lửa'}, còn ${Math.ceil(con)} giây. Đã lấy ${thu.f.length} mẫu.` : ''; if (con <= 0) xongThu(); }
    else $('clmuc').textContent = !thay.length ? 'Không thấy gì giống lửa.' : cao > ng ? 'Tí nghĩ đây là LỬA.' : thay.some(o => o.f) ? 'Tí thấy vùng sáng nhưng nghĩ không phải lửa.' : 'Tí đang xem kỹ…';
  }
  function batThu(lua) { if (!mayAnh) return $('cltt').textContent = 'Camera chưa chạy. Thoát ra bấm "Đánh thức robot" trước.'; thu = { lua, tu: performance.now(), f: [], lay: new Map() }; $('clmuc').textContent = ''; $('cl').classList.add('thu'); }
  function xongThu() { const { lua, f } = thu; thu = null; $('cl').classList.remove('thu'); const du = f.length >= 6; if (du) themBuoi(lua, f); ve(); $('cltt').textContent = du ? 'Tí đã học xong lần này. Đổi góc nhìn hoặc khoảng cách rồi dạy thêm nhé.' : lua ? 'Tí chưa thấy ngọn lửa. Cho máy đứng yên, bớt sáng trong phòng, đặt lửa cách khoảng nửa mét rồi thử lại.' : 'Ở đây không có gì làm Tí nhầm với lửa, vậy là tốt, không cần lưu.'; }
  function ve() {
    const l = S.buoi.filter(b => b.lua).length, k = S.buoi.length - l, d = thiThu(); $('clso').textContent = S.buoi.length ? `Đã dạy ${l} lần lửa, ${k} lần không phải lửa.` + (d && l > 1 && k > 1 ? ` Thi thử: đúng ${d.dung}/${d.n} lần.` : ' Mỗi loại nên dạy ít nhất 3 lần.') : 'Tí đã học sẵn từ video cháy thật. Dạy thêm ở nhà mình thì Tí ít nhầm hơn.';
    $('clnhay').replaceChildren(...Object.entries(NHAY).map(([m, v]) => { const b = document.createElement('button'); b.textContent = v[2]; b.setAttribute('aria-pressed', S.nhay === m); b.onclick = () => { S.nhay = m; luu(); ve(); }; return b; })); $('clbo').disabled = $('clxoa').disabled = !S.buoi.length; $('clbat').checked = $('clbat2').checked = S.bat; $('clsdt').value = S.sdt;
  }
  function mo() { for (const x of [() => beCa.mo && beCa.lenh('dong'), dongHo.dong, thuAo.dong, hocBai.dong, tiengAnh.dong, canhDien.dong]) x(); $('bang').hidden = true; dungHan(); $('cl').hidden = false; $('cl').scrollTop = 0; $('cltt').textContent = mayAnh ? '' : 'Camera chưa chạy. Thoát ra bấm "Đánh thức robot" trước.'; ve(); }
  function dong() { thu = null; $('cl').classList.remove('thu'); $('cl').hidden = true; diem.clear(); nghiDen = Math.max(nghiDen, performance.now() + 5000); }
  function datBat(b) { S.bat = b; luu(); ve(); }

  // ---------- 5. Lệnh, câu nói ----------
  function lenh(v) { if (v === 'bat') { datBat(true); return mayAnh ? 'Đã bật canh lửa.' : 'Đã bật, nhưng camera chưa chạy.'; } if (v === 'tat') { datBat(false); return 'Đã tắt canh lửa.'; } if (v === 'day') { mo(); return 'Đã mở màn hình dạy nhận lửa.'; } return `Canh lửa đang ${S.bat ? 'bật' : 'tắt'}. ${!mayAnh ? 'Camera chưa chạy.' : !S.bat ? '' : cao > .6 ? 'Đang thấy thứ giống lửa.' : 'Hiện không thấy lửa trong tầm nhìn.'}`; }
  function nghe2(cau) { const co = (...d) => d.some(x => coTu(cau, x)); if (dangBao && co('tắt chuông', 'tắt báo động', 'im đi')) { tatBao(); return 'Mình tắt chuông rồi.'; } if (dangBao && co('báo nhầm', 'không phải lửa')) { baoNham(); return ''; } if (!co('lửa', 'cháy') || co('xe lửa', 'tên lửa', 'núi lửa', 'là gì')) return null; if (co('dạy', 'huấn luyện', 'học nhận')) { mo(); return ''; } if (co('tắt canh', 'ngừng canh', 'thôi canh')) return lenh('tat'); if (co('canh', 'trông', 'coi chừng')) return lenh('bat'); if (co('có thấy', 'có lửa không', 'có cháy không')) return lenh('xem'); return null; }
  function gan() {
    if (gan.xong) return; gan.xong = true; hocLai(); $('clday').onclick = mo; $('clthoat').onclick = dong; $('cllua').onclick = () => batThu(true); $('clkhong').onclick = () => batThu(false); $('clbat').onchange = $('clbat2').onchange = e => datBat(e.target.checked); $('clsdt').onchange = e => { S.sdt = e.target.value.replace(/[^\d+]/g, '').slice(0, 15); luu(); ve(); };
    $('clbo').onclick = () => { S.buoi.pop(); luu(); hocLai(); ve(); $('cltt').textContent = 'Đã bỏ lần dạy gần nhất.'; }; let xoa = 0; $('clxoa').onclick = () => { if (Date.now() - xoa > 4000) { xoa = Date.now(); $('cltt').textContent = 'Bấm "Xóa hết mẫu" lần nữa để xóa thật.'; return; } S.buoi = []; luu(); hocLai(); ve(); $('cltt').textContent = 'Đã xóa hết mẫu, Tí về lại phần học sẵn.'; };
    $('cltat').onclick = () => tatBao(); $('clnham').onclick = baoNham; $('clthu').onclick = () => { dong(); baoDong(true); }; ve(); setInterval(nhinLua, 110);
  }
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan();
  return { mo, dong, lenh, nghe: nghe2, tatBao, imChuong, keuLai: keu, baoDong, get sdt() { return S.sdt; }, datSdt(v) { $('clsdt').value = v; $('clsdt').onchange({ target: { value: v } }); }, get dangBao() { return !!dangBao; }, get bat() { return S.bat; }, thu: { S, thiThu, get cao() { return cao; }, get thay() { return thay; }, get w() { return w; } } };
})();
