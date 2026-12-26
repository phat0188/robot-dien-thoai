'use strict';
// MẮT TỪ XA, phía robot: người nhà có mã ghép đôi và mã PIN thì xem được camera. Robot luôn báo khi đang có người xem.
// 1 Dữ liệu | 2 Nhận yêu cầu | 3 Gửi hình | 4 Báo cho người trong nhà | 5 Nói chuyện | 6 Cài đặt, lệnh
const matXa = (() => {
  // ---------- 1. Dữ liệu ----------
  const S = { bat: false, ma: '', pin: '', turn: '', tunhan: true, ...doc('robot.matxa', {}) }, luu = () => ghi('robot.matxa', S), TOI_DA = 2, HET = 15 * 60000; let KHOA_PHUT = 10;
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
    let m; try { m = await kenhXa.moKhoa(khoa, o.d); } catch { sai = sai.filter(x => t - x < 600000); sai.push(t); if (sai.length >= 5) { khoaDen = t + KHOA_PHUT * 60000; sai = []; bao(`Có người nhập sai mã xem camera 5 lần. Tí khóa ${KHOA_PHUT} phút.`, 8000); } tinCuoi = 'Có máy vừa nhập sai mã PIN.'; ve(); return kenh.gui(`${phong}/${id}`, { x: 'sai', c: sai.length && 5 - sai.length }); }
    if (m.i !== id) return; if (m.v === 'chao') return chao(id, m); const x = nguoiXem.get(id); if (!x) return; if (m.v === 'dap' && x.pc.signalingState === 'have-local-offer') { try { await x.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); } catch { ngat(id); } } else if (m.v === 'bye') ngat(id);
  }
  async function chao(id, m) {
    if (nguoiXem.has(id)) return; tinCuoi = `Lúc ${new Date().toLocaleTimeString('vi-VN')} có máy đang xin xem…`; ve(); const tu = v => { tinCuoi = ''; ve(); return gui(id, { v: 'tuchoi', ly: v }); }; if (performance.now() < nham) return tu('nham'); if (!mayAnh || document.hidden) return tu('ngu'); if (nguoiXem.size >= TOI_DA) return tu('dong');
    // ---------- 3. Gửi hình ----------
    const pc = new RTCPeerConnection({ iceServers: ice() }), x = { pc, ten: String(m.ten || '').replace(/[<>]/g, '').trim().slice(0, 20) || 'Người nhà', noi: false }; nguoiXem.set(id, x); x.hen = setTimeout(() => !x.noi && ngat(id), 40000);
    try {
      const s = pc.addTrack(cam.srcObject.getVideoTracks()[0], cam.srcObject); x.dc = pc.createDataChannel('ti'); x.at = pc.addTransceiver('audio', { direction: 'sendrecv' });      // đường tiếng để sẵn nhưng trống, có người bấm Nghe mới có tiếng
      x.dc.onopen = () => tinh(x); x.dc.onmessage = e => { if (e.data === 'bye') ngat(id); else if (e.data === 'goi') goiDen(x); else if (e.data === 'cup') { if (chuong?.x === x || cuoc?.x === x) xongGoi(''); } };
      pc.onconnectionstatechange = () => { const c = pc.connectionState; clearTimeout(x.mat); if (c === 'connected' && !x.noi) { x.noi = true; tinCuoi = ''; clearTimeout(x.hen); const het = () => { if (cuoc?.x === x) x.hen = setTimeout(het, 60000); else ngat(id, 'hetgio'); }; x.hen = setTimeout(het, HET); batDauXem(x); } else if (c === 'failed') { tinCuoi = 'Máy kia đã gặp Tí nhưng không nhận được hình.'; ngat(id); } else if (c === 'disconnected') x.mat = setTimeout(() => ngat(id), 8000); };
      await pc.setLocalDescription(await pc.createOffer()); await kenhXa.xongIce(pc); if (!nguoiXem.has(id)) return; await gui(id, { v: 'moi', sdp: pc.localDescription.sdp, ice: ice(), robot: cd.tenrobot });
      const p = s.getParameters(); if (p.encodings?.length) { p.encodings[0].maxBitrate = 600000; p.encodings[0].maxFramerate = 15; s.setParameters(p).catch(() => {}); }
    } catch (e) { console.warn(e); ngat(id); }
  }
  function ngat(id, ly = '') { const x = nguoiXem.get(id); if (!x) return; nguoiXem.delete(id); if (chuong?.x === x || cuoc?.x === x) xongGoi(''); clearTimeout(x.hen); clearTimeout(x.mat); try { if (ly && x.dc?.readyState === 'open') x.dc.send(JSON.stringify({ ngat: ly })); } catch {} setTimeout(() => x.pc.close(), ly ? 300 : 0); if (x.noi) { bao(`${x.ten} đã ngừng xem.`, 3000); } ve(); }
  let pinMay = null; navigator.getBattery?.().then(b => pinMay = b).catch(() => {});
  const trangThai = () => ({ bao: canhLua.dangBao ? $('clten').textContent : teNga.hoi ? 'Tí đang hỏi thăm một người nằm trên sàn' : '', pin: pinMay ? Math.round(pinMay.level * 100) : null, sac: pinMay?.charging ?? null, lua: canhLua.bat, te: teNga.bat, thay: vet.filter(v => performance.now() - v.luc < 3000).map(v => v.ten || 'người lạ').slice(0, 4), gio: new Date().toLocaleTimeString('vi-VN') });
  function tinh(x) { try { if (x.dc?.readyState === 'open') x.dc.send(JSON.stringify(trangThai())); } catch {} }

  // ---------- 4. Báo cho người trong nhà ----------
  function batDauXem(x) { ve(); matTi.dat('la', 2500); if (canhLua.dangBao || teNga.hoi) return; if (live.san) nhanLiveRang(`Người nhà tên ${x.ten} vừa mở camera xem từ xa. Hãy báo cho người trong phòng biết bằng một câu ngắn.`); else noi(`${x.ten} đang nhìn qua mắt ${cd.tenrobot} đó!`); }
  function nhamMat(phut = 30) { nham = performance.now() + phut * 60000; for (const id of [...nguoiXem.keys()]) ngat(id, 'nham'); ve(); } function moMat() { nham = 0; ve(); }

  // ---------- 5. Nói chuyện ----------
  // Người nhà gọi thì robot đổ chuông, trong nhà nhận mới mở micro. Chỉ khi đang báo động mới tự nhận.
  let chuong = null, cuoc = null, amt = null; const khan = () => S.tunhan && (canhLua.dangBao || teNga.hoi), nhan2 = (x, v) => { try { if (x.dc?.readyState === 'open') x.dc.send(JSON.stringify({ goi: v })); } catch {} };
  function reng(cao = [660, 880, 660, 880]) { try { amt ??= new AudioContext(); amt.resume(); const o = amt.createOscillator(), g = amt.createGain(), a = amt.currentTime; g.gain.setValueAtTime(0, a); cao.forEach((f, i) => { o.frequency.setValueAtTime(f, a + i * .22); g.gain.setValueAtTime(.25, a + i * .22); g.gain.setValueAtTime(0, a + i * .22 + .17); }); o.connect(g).connect(amt.destination); o.start(a); o.stop(a + cao.length * .22 + .1); } catch {} }
  async function goiDen(x) {
    if (!x.noi || !x.at) return; if (chuong || cuoc) { if ((chuong || cuoc).x !== x) nhan2(x, 'ban'); return; }
    const c = chuong = { x, tu: performance.now() }; dungHan(); if (live.bat) tatLive(''); if (rec) try { rec.abort(); } catch {} if (khan()) return nghe3(true);
    nhan2(x, 'chuong'); $('mxai').textContent = `${x.ten} đang gọi`; $('mxchuong').hidden = false; $('mxnghe').focus(); navigator.vibrate?.([400, 200, 400]); matTi.dat('vui', 4000);
    while (chuong === c) { if (performance.now() - c.tu > 45000) { xongGoi('khongnghe'); return bao(`${x.ten} gọi mà không ai nghe.`, 8000); } reng(); await nghiMs(1100); if (chuong !== c) return; await noi(`${x.ten} đang gọi về đó!`); await nghiMs(500); if (chuong !== c) return; nghe(true); for (let i = 0; i < 22 && chuong === c; i++) await nghiMs(250); if (rec && chuong === c) try { rec.abort(); } catch {} }
  }
  async function nghe3(tuNhan = false) {                                                         // nhận cuộc gọi
    const c = chuong; if (!c || c.dang) return; c.dang = true; $('mxchuong').hidden = true; if (rec) try { rec.abort(); } catch {} window.speechSynthesis?.cancel(); if (teNga.hoi) teNga.ngungHoi(); canhLua.imChuong();
    if (tuNhan) { reng(); await nghiMs(1000); await noi(`${c.x.ten} đang gọi về, nói chuyện được rồi!`); if (chuong !== c) return; }
    let mic; try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch { if (chuong === c) xongGoi('mic'); return bao('Chưa mở được micro nên chưa nói chuyện được.', 6000); }
    if (chuong !== c) return mic.getTracks().forEach(t => t.stop()); chuong = null; cuoc = { x: c.x, mic, tu: performance.now() }; $('mxloa').srcObject = new MediaStream([c.x.at.receiver.track]); $('mxloa').play().catch(() => {});
    try { await c.x.at.sender.replaceTrack(mic.getAudioTracks()[0]); } catch (e) { console.warn(e); return xongGoi('loi'); } nhan2(c.x, 'nghe'); if (!tuNhan) reng([880, 1175]); $('mxvoi').textContent = `Đang nói chuyện với ${c.x.ten}`; $('mxgoi').hidden = false; bao('', 1);
  }
  function xongGoi(v) {                                                                          // cúp máy, từ chối, hết giờ hay mất mạng đều về đây
    const c = cuoc || chuong; if (!c) return; if (v) nhan2(c.x, v); const nghe = !!cuoc; cuoc = chuong = null; $('mxchuong').hidden = $('mxgoi').hidden = true; $('mxloa').srcObject = null; if (c.mic) { c.x.at.sender.replaceTrack(null).catch(() => {}); c.mic.getTracks().forEach(t => t.stop()); }
    if (rec) try { rec.abort(); } catch {} if (nghe) { reng([880, 587]); bao(`Đã ngừng nói chuyện với ${c.x.ten}.`, 4000); } if (canhLua.dangBao) canhLua.keuLai();      // báo động chưa ai tắt thì còi kêu lại
  }
  function traLoi(cau) { const co = (...d) => d.some(t => coTu(cau, t)); if (!chuong || co('gọi về')) return;      // câu của chính robot lọt vào micro thì bỏ qua
    if (co('nhắm mắt')) nhamMat(); else if (co('không nghe', 'từ chối', 'không bắt', 'tắt máy', 'không đồng ý', 'để sau', 'không muốn')) xongGoi('tuchoi'); else if (co('nghe máy', 'bắt máy', 'đồng ý', 'nghe đi', 'cho nghe', 'nối máy', 'alo', 'a lô')) nghe3(); }

  // ---------- 6. Cài đặt, lệnh ----------
  function ve() {
    const ds = [...nguoiXem.values()].filter(x => x.noi).map(x => x.ten); $('mxbao').hidden = !ds.length; $('mxten').textContent = `${ds.join(', ')} đang xem camera`; if (!$('mxbat')) return; $('mxbat').checked = S.bat; $('mxtunhan').checked = S.tunhan; $('mxco').hidden = $('mxnut').hidden = !S.bat; $('mxmo').hidden = !(performance.now() < nham);
    $('mxtt').textContent = !S.bat ? 'Đang tắt. Bật ô ở trên để lấy mã QR và mã PIN.' : performance.now() < nham ? 'Tí đang nhắm mắt, chưa ai xem được.' : !navigator.onLine ? 'Đang mất mạng.' : kenh?.song ? (ds.length ? `${ds.join(', ')} đang xem.` : !mayAnh ? 'Camera của Tí chưa chạy, người khác chưa xem được. Hãy bấm "Đánh thức robot".' : tinCuoi || 'Sẵn sàng, chưa có ai xem.') : 'Đang nối mạng…'; $('mxpin').textContent = S.pin.replace(/(...)(...)/, '$1 $2');
    if (S.bat && S.ma && ve.ma !== S.ma) { ve.ma = S.ma; const q = qrcode(0, 'M'); q.addData(lienKet()); q.make(); const n = q.getModuleCount(), c = $('mxqr'), g = c.getContext('2d'), o = 5; c.width = c.height = (n + 8) * o; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 4) * o, (y + 4) * o, o, o); }
    const soTurn = docTurn(S.turn).length; $('mxtt2').textContent = S.turn.trim() ? soTurn ? `Đã đọc được ${soTurn} máy chủ.` : 'Chưa đọc được. Hãy dán cả đoạn có urls, username, credential.' : '';
  }
  function datBat(b) { S.bat = b; luu(); ve(); moMang(); }
  function lenh(v) { if (v === 'nham') { nhamMat(); return 'Đã ngắt người xem và nhắm mắt 30 phút.'; } if (v === 'mo') { moMat(); return 'Đã mở mắt lại.'; } const ds = [...nguoiXem.values()].filter(x => x.noi).map(x => x.ten); return !S.bat ? 'Xem từ xa đang tắt, không ai xem camera.' : ds.length ? `${ds.join(', ')} đang xem camera.` : 'Hiện không có ai xem camera.'; }
  function nghe2(cau) { const co = (...d) => d.some(x => coTu(cau, x)); if (co('nhắm mắt', 'đừng nhìn', 'ngắt camera', 'tắt camera', 'không cho xem')) { nhamMat(); return 'Dạ, mình nhắm mắt, không ai xem được nữa.'; } if (co('mở mắt')) { moMat(); return 'Mình mở mắt rồi.'; } if (co('ai đang xem', 'có ai xem', 'ai đang nhìn', 'có ai nhìn')) return lenh('xem'); return null; }
  function gan() {
    if (gan.xong) return; gan.xong = true; $('mxbat').onchange = e => datBat(e.target.checked); $('mxtunhan').onchange = e => { S.tunhan = e.target.checked; luu(); }; $('mxnghe').onclick = () => nghe3(); $('mxtu').onclick = () => xongGoi('tuchoi'); $('mxcup').onclick = () => xongGoi('cup'); $('mxnham').onclick = () => { nhamMat(); if (!live.bat) noi('Mình nhắm mắt rồi.'); }; $('mxmo').onclick = moMat; $('mxkt').onclick = async () => { $('mxkq').textContent = 'Đang kiểm tra…'; $('mxkq').textContent = (await kenhXa.kiemTra(ice())).dong.join('\n'); }; $('mxdoipin').onclick = () => { S.pin = pinMoi(); luu(); moMang(); }; let xoa = 0; $('mxdoima').onclick = () => { if (Date.now() - xoa > 4000) { xoa = Date.now(); $('mxtt').textContent = 'Bấm lần nữa để đổi. Các máy đã ghép sẽ phải quét lại mã.'; return; } xoa = 0; S.ma = kenhXa.ngau(16); S.pin = pinMoi(); luu(); moMang(); };
    $('mxchep').onclick = async () => { try { if (navigator.share) await navigator.share({ title: 'Mắt của Tí', url: lienKet() }); else { await navigator.clipboard.writeText(lienKet()); $('mxtt').textContent = 'Đã chép liên kết.'; } } catch {} }; $('mxturn').value = S.turn; $('mxturn').onchange = e => { S.turn = e.target.value.slice(0, 4000); luu(); ve(); };
    setInterval(() => { for (const x of nguoiXem.values()) if (x.noi) tinh(x); if (chuong && !chuong.dang && khan()) nghe3(true); if (cuoc) { const s = Math.floor((performance.now() - cuoc.tu) / 1000); $('mxgio').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } if (!$('bang').hidden) ve(); }, 1500); addEventListener('online', () => S.bat && !kenh?.song && moMang()); document.addEventListener('visibilitychange', () => { if (document.hidden) for (const id of [...nguoiXem.keys()]) ngat(id, 'ngu'); }); ve(); if (S.bat) moMang();
  }
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan();
  return { lenh, nghe: nghe2, traLoi, get chuong() { return !!chuong; }, get goi() { return !!cuoc; }, get nham() { return performance.now() < nham; }, thu: { S, docTurn, moMang, lienKet, datBat, get song() { return kenh?.song || 0; }, get xem() { return [...nguoiXem.values()]; }, get khoaDen() { return khoaDen; }, moKhoaSai() { khoaDen = 0; } } };
})();
