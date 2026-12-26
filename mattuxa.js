'use strict';
// MẮT TỪ XA, phía robot: người nhà có mã ghép đôi và mã PIN thì xem được camera. Robot luôn báo khi đang có người xem.
// 1 Dữ liệu | 2 Nhận yêu cầu | 3 Gửi hình | 4 Báo cho người trong nhà | 5 Cài đặt, lệnh
const matXa = (() => {
  // ---------- 1. Dữ liệu ----------
  const S = { bat: false, ma: '', pin: '', turn: '', ...doc('robot.matxa', {}) }, luu = () => ghi('robot.matxa', S), TOI_DA = 2, HET = 15 * 60000; let KHOA_PHUT = 10;
  const pinMoi = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0'), lienKet = () => new URL('xem.html#ma=' + S.ma, location.href).href;
  let tinCuoi = '', kenh = null, khoa = null, phong = '', lan = 0, nguoiXem = new Map(), nham = 0, sai = [], khoaDen = 0;
  // Dán nguyên đoạn "ICE Servers" của nhà cung cấp cũng đọc được
  function docTurn(s) { if (!s.trim()) return []; const ds = []; for (const k of s.match(/\{[^{}]*\}/g) || []) { const lay = t => k.match(new RegExp(`["']?${t}["']?\\s*:\\s*["']([^"']+)["']`))?.[1], u = lay('urls') || lay('url'); if (u && /^(turns?|stun):/.test(u)) ds.push({ urls: u, ...(lay('username') && { username: lay('username') }), ...(lay('credential') && { credential: lay('credential') }) }); } return ds.slice(0, 6); }
  const ice = () => [...kenhXa.STUN, ...docTurn(S.turn)];

  // ---------- 2. Nhận yêu cầu ----------
  async function moMang() {
    const l = ++lan; dongMang(); if (!S.bat) return ve(); if (!S.ma) S.ma = kenhXa.ngau(16); if (!S.pin) S.pin = pinMoi(); luu(); const k = await kenhXa.taoKhoa(S.ma, S.pin), p = await kenhXa.taoPhong(S.ma); if (l !== lan) return; khoa = k; phong = p; kenh = kenhXa.moKenh(p + '/r', nhan, ve); ve();
  }
  function dongMang() { for (const id of [...nguoiXem.keys()]) ngat(id, 'tat'); kenh?.dong(); kenh = null; }
  const gui = async (id, o) => kenh?.gui(`${phong}/${id}`, { d: await kenhXa.khoaLai(khoa, o) });
  async function nhan(o) {
    const id = String(o.i || ''); if (!/^[\w-]{8,24}$/.test(id) || typeof o.d !== 'string' || o.d.length > 40000) return; const t = Date.now(); if (t < khoaDen) return kenh.gui(`${phong}/${id}`, { x: 'khoa', p: Math.ceil((khoaDen - t) / 60000) });
    let m; try { m = await kenhXa.moKhoa(khoa, o.d); } catch { sai = sai.filter(x => t - x < 600000); sai.push(t); if (sai.length >= 5) { khoaDen = t + KHOA_PHUT * 60000; sai = []; bao(`Có người nhập sai mã xem camera 5 lần. Tí khóa ${KHOA_PHUT} phút.`, 8000); } tinCuoi = 'Có máy vừa nhập sai mã PIN.'; ve(); return kenh.gui(`${phong}/${id}`, { x: 'sai', c: 5 - sai.length }); }
    if (m.i !== id) return; if (m.v === 'chao') return chao(id, m); const x = nguoiXem.get(id); if (!x) return; if (m.v === 'dap' && x.pc.signalingState === 'have-local-offer') { try { await x.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); } catch { ngat(id); } } else if (m.v === 'bye') ngat(id);
  }
  async function chao(id, m) {
    if (nguoiXem.has(id)) return; tinCuoi = `Lúc ${new Date().toLocaleTimeString('vi-VN')} có máy đang xin xem…`; ve(); const tu = v => { tinCuoi = ''; ve(); return gui(id, { v: 'tuchoi', ly: v }); }; if (performance.now() < nham) return tu('nham'); if (!mayAnh || document.hidden) return tu('ngu'); if (nguoiXem.size >= TOI_DA) return tu('dong');
    // ---------- 3. Gửi hình ----------
    const pc = new RTCPeerConnection({ iceServers: ice() }), x = { pc, ten: String(m.ten || '').replace(/[<>]/g, '').trim().slice(0, 20) || 'Người nhà', noi: false }; nguoiXem.set(id, x); x.hen = setTimeout(() => !x.noi && ngat(id), 40000);
    try {
      const s = pc.addTrack(cam.srcObject.getVideoTracks()[0], cam.srcObject); x.dc = pc.createDataChannel('ti'); x.dc.onopen = () => tinh(x); x.dc.onmessage = e => { if (e.data === 'bye') ngat(id); };
      pc.onconnectionstatechange = () => { const c = pc.connectionState; clearTimeout(x.mat); if (c === 'connected' && !x.noi) { x.noi = true; tinCuoi = ''; clearTimeout(x.hen); x.hen = setTimeout(() => ngat(id, 'hetgio'), HET); batDauXem(x); } else if (c === 'failed') { tinCuoi = 'Máy kia đã gặp Tí nhưng không nhận được hình.'; ngat(id); } else if (c === 'disconnected') x.mat = setTimeout(() => ngat(id), 8000); };
      await pc.setLocalDescription(await pc.createOffer()); await kenhXa.xongIce(pc); if (!nguoiXem.has(id)) return; await gui(id, { v: 'moi', sdp: pc.localDescription.sdp, ice: ice(), robot: cd.tenrobot });
      const p = s.getParameters(); if (p.encodings?.length) { p.encodings[0].maxBitrate = 600000; p.encodings[0].maxFramerate = 15; s.setParameters(p).catch(() => {}); }
    } catch (e) { console.warn(e); ngat(id); }
  }
  function ngat(id, ly = '') { const x = nguoiXem.get(id); if (!x) return; nguoiXem.delete(id); clearTimeout(x.hen); clearTimeout(x.mat); try { if (ly && x.dc?.readyState === 'open') x.dc.send(JSON.stringify({ ngat: ly })); } catch {} setTimeout(() => x.pc.close(), ly ? 300 : 0); if (x.noi) { bao(`${x.ten} đã ngừng xem.`, 3000); } ve(); }
  let pinMay = null; navigator.getBattery?.().then(b => pinMay = b).catch(() => {});
  const trangThai = () => ({ bao: canhLua.dangBao ? $('clten').textContent : teNga.hoi ? 'Tí đang hỏi thăm một người nằm trên sàn' : '', pin: pinMay ? Math.round(pinMay.level * 100) : null, sac: pinMay?.charging ?? null, lua: canhLua.bat, te: teNga.bat, thay: vet.filter(v => performance.now() - v.luc < 3000).map(v => v.ten || 'người lạ').slice(0, 4), gio: new Date().toLocaleTimeString('vi-VN') });
  function tinh(x) { try { if (x.dc?.readyState === 'open') x.dc.send(JSON.stringify(trangThai())); } catch {} }

  // ---------- 4. Báo cho người trong nhà ----------
  function batDauXem(x) { ve(); matTi.dat('la', 2500); if (canhLua.dangBao || teNga.hoi) return; if (live.san) nhanLiveRang(`Người nhà tên ${x.ten} vừa mở camera xem từ xa. Hãy báo cho người trong phòng biết bằng một câu ngắn.`); else noi(`${x.ten} đang nhìn qua mắt ${cd.tenrobot} đó!`); }
  function nhamMat(phut = 30) { nham = performance.now() + phut * 60000; for (const id of [...nguoiXem.keys()]) ngat(id, 'nham'); ve(); } function moMat() { nham = 0; ve(); }

  // ---------- 5. Cài đặt, lệnh ----------
  function ve() {
    const ds = [...nguoiXem.values()].filter(x => x.noi).map(x => x.ten); $('mxbao').hidden = !ds.length; $('mxten').textContent = `${ds.join(', ')} đang xem camera`; if (!$('mxbat')) return; $('mxbat').checked = S.bat; $('mxco').hidden = $('mxnut').hidden = !S.bat; $('mxmo').hidden = !(performance.now() < nham);
    $('mxtt').textContent = !S.bat ? 'Đang tắt. Bật ô ở trên để lấy mã QR và mã PIN.' : performance.now() < nham ? 'Tí đang nhắm mắt, chưa ai xem được.' : !navigator.onLine ? 'Đang mất mạng.' : kenh?.song ? (ds.length ? `${ds.join(', ')} đang xem.` : !mayAnh ? 'Camera của Tí chưa chạy, người khác chưa xem được. Hãy bấm "Đánh thức robot".' : tinCuoi || 'Sẵn sàng, chưa có ai xem.') : 'Đang nối mạng…'; $('mxpin').textContent = S.pin.replace(/(...)(...)/, '$1 $2');
    if (S.bat && S.ma && ve.ma !== S.ma) { ve.ma = S.ma; const q = qrcode(0, 'M'); q.addData(lienKet()); q.make(); const n = q.getModuleCount(), c = $('mxqr'), g = c.getContext('2d'), o = 5; c.width = c.height = (n + 8) * o; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 4) * o, (y + 4) * o, o, o); }
    const soTurn = docTurn(S.turn).length; $('mxtt2').textContent = S.turn.trim() ? soTurn ? `Đã đọc được ${soTurn} máy chủ.` : 'Chưa đọc được. Hãy dán cả đoạn có urls, username, credential.' : '';
  }
  function datBat(b) { S.bat = b; luu(); ve(); moMang(); }
  function lenh(v) { if (v === 'nham') { nhamMat(); return 'Đã ngắt người xem và nhắm mắt 30 phút.'; } if (v === 'mo') { moMat(); return 'Đã mở mắt lại.'; } const ds = [...nguoiXem.values()].filter(x => x.noi).map(x => x.ten); return !S.bat ? 'Xem từ xa đang tắt, không ai xem camera.' : ds.length ? `${ds.join(', ')} đang xem camera.` : 'Hiện không có ai xem camera.'; }
  function nghe2(cau) { const co = (...d) => d.some(x => coTu(cau, x)); if (co('nhắm mắt', 'đừng nhìn', 'ngắt camera', 'tắt camera', 'không cho xem')) { nhamMat(); return 'Dạ, mình nhắm mắt, không ai xem được nữa.'; } if (co('mở mắt')) { moMat(); return 'Mình mở mắt rồi.'; } if (co('ai đang xem', 'có ai xem', 'ai đang nhìn', 'có ai nhìn')) return lenh('xem'); return null; }
  function gan() {
    if (gan.xong) return; gan.xong = true; $('mxbat').onchange = e => datBat(e.target.checked); $('mxnham').onclick = () => { nhamMat(); if (!live.bat) noi('Mình nhắm mắt rồi.'); }; $('mxmo').onclick = moMat; $('mxkt').onclick = async () => { $('mxkq').textContent = 'Đang kiểm tra…'; $('mxkq').textContent = (await kenhXa.kiemTra(ice())).dong.join('\n'); }; $('mxdoipin').onclick = () => { S.pin = pinMoi(); luu(); moMang(); }; let xoa = 0; $('mxdoima').onclick = () => { if (Date.now() - xoa > 4000) { xoa = Date.now(); $('mxtt').textContent = 'Bấm lần nữa để đổi. Các máy đã ghép sẽ phải quét lại mã.'; return; } xoa = 0; S.ma = kenhXa.ngau(16); S.pin = pinMoi(); luu(); moMang(); };
    $('mxchep').onclick = async () => { try { if (navigator.share) await navigator.share({ title: 'Mắt của Tí', url: lienKet() }); else { await navigator.clipboard.writeText(lienKet()); $('mxtt').textContent = 'Đã chép liên kết.'; } } catch {} }; $('mxturn').value = S.turn; $('mxturn').onchange = e => { S.turn = e.target.value.slice(0, 4000); luu(); ve(); };
    setInterval(() => { for (const x of nguoiXem.values()) if (x.noi) tinh(x); if (!$('bang').hidden) ve(); }, 1500); addEventListener('online', () => S.bat && !kenh?.song && moMang()); document.addEventListener('visibilitychange', () => { if (document.hidden) for (const id of [...nguoiXem.keys()]) ngat(id, 'ngu'); }); ve(); if (S.bat) moMang();
  }
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan();
  return { lenh, nghe: nghe2, thu: { S, docTurn, moMang, lienKet, datBat, get song() { return kenh?.song || 0; }, get xem() { return [...nguoiXem.values()]; }, get khoaDen() { return khoaDen; }, moKhoaSai() { khoaDen = 0; } } };
})();
