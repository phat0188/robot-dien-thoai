'use strict';
// ROBOT ĐIỆN THOẠI - bộ não chạy trong Chrome Android
// 1 Cài đặt | 2 Khuôn mặt | 3 Giọng nói | 4 Camera + nhận diện | 5 Di chuyển | 6 Bluetooth | 7 AI | 8 Giao diện
const $ = id => document.getElementById(id);
const kep = (v, a, b) => Math.max(a, Math.min(b, v));
const nghiMs = ms => new Promise(r => setTimeout(r, ms));

// ---------- 1. Cài đặt (lưu trong điện thoại) ----------
const MAC_DINH = { tenrobot: 'Tí', khoa: '', mohinh: 'gemini-flash-latest',
  vaitro: 'Bạn đồng hành vui vẻ của học sinh THCS, thích khoa học', tunghe: false,
  nhanh: true, tubieucam: true, mohinhlive: 'gemini-3.8-live', giong: 'Leda', ngatloi: true, imlang: 500,
  nguong: 0.5, cach: 0.9, tocdo: 60, tocmin: 38, quay: 60, daoxoay: false, daogat: false, mau: '#4fe3c1' };
const doc = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const ghi = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { bao('Điện thoại không cho lưu cài đặt.'); } };
const cd = { ...MAC_DINH, ...doc('robot.caidat', {}) };
let nguoi = doc('robot.nguoi', []);            // [{ten, chu, mau:[[128 số], ...]}]
const luuCd = () => ghi('robot.caidat', cd);

// ---------- 2. Khuôn mặt robot ----------
let camXuc = 'thuong', hetCx = 0, liec = { x: 0, y: 0 };
function bieuCam(ten, ms = 0) {
  if (matTi.co(ten)) { if (camXuc === 'ngu') camXuc = 'thuong'; return matTi.dat(ten, ms || undefined); }      // cảm xúc phủ lên trạng thái đang nghe, đang nói
  camXuc = ten; $('mat').dataset.cx = ten; hetCx = ms ? performance.now() + ms : 0; }
function bao(chu, ms = 4500) { $('loi').textContent = chu; clearTimeout(bao.t); if (ms) bao.t = setTimeout(() => $('loi').textContent = '', ms); }

// ---------- 3. Giọng nói ----------
const NhanGiong = window.SpeechRecognition || window.webkitSpeechRecognition;
let dangNoi = false, dangNghe = false, rec = null, chatDen = 0;
function noi(chu) {
  if (matXa.goi) { bao(chu); return Promise.resolve(); }     // đang có cuộc gọi thì robot không chen lời
  if (live.bat) { bao(chu); return Promise.resolve(); }      // đang trò chuyện trực tiếp thì để AI nói
  return new Promise(xong => {
    bao(chu, 0);
    if (rec) { try { rec.abort(); } catch {} }
    let kt = false;
    const het = () => { if (kt) return; kt = true; clearTimeout(cho); dangNoi = false; if (camXuc === 'noi') bieuCam('thuong'); bao(chu, 2500); xong(); };
    const cho = setTimeout(het, 3000 + chu.length * 130);   // phòng khi máy không báo đọc xong
    const giongMay = window.speechSynthesis?.getVoices() || [];
    // Có danh sách giọng mà không có giọng Việt: chỉ hiện chữ, không để giọng Anh đọc chữ Việt
    if (!window.speechSynthesis || (giongMay.length && !giongMay.some(v => /^vi/i.test(v.lang)))) {
      dangNoi = true; bieuCam('noi'); setTimeout(het, Math.min(6000, 1200 + chu.length * 45)); return;
    }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(chu);
    u.lang = 'vi-VN'; u.pitch = 1.25; u.rate = 1.02;
    const g = speechSynthesis.getVoices().find(v => /^vi/i.test(v.lang)); if (g) u.voice = g;
    u.onend = u.onerror = het;
    dangNoi = true; bieuCam('noi');
    speechSynthesis.speak(u);
  });
}
function nghe(tuDong = false) {
  if (matXa.goi) { if (!tuDong) bao('Đang nói chuyện với người nhà. Bấm "Kết thúc" để ngừng.', 3000); return; }
  if (live.bat) return;
  if (!NhanGiong) { if (!tuDong) bao('Trình duyệt này không nghe được. Hãy mở bằng Chrome.'); return; }
  if (dangNghe || dangNoi) return;
  const r = rec = new NhanGiong(); let duoc = '';
  r.lang = 'vi-VN'; r.interimResults = true; r.maxAlternatives = 1;
  r.onstart = () => { dangNghe = true; if (!tuDong) { bieuCam('nghe'); bao('Mình đang nghe…', 0); } };
  r.onresult = e => {
    const chu = [...e.results].map(k => k[0].transcript).join(' ');
    if (coLenhDung(chu)) { dungHan(); }                    // "dừng" có hiệu lực ngay khi đang nói dở
    if (e.results[e.results.length - 1].isFinal) duoc = chu;
    if (!tuDong) bao(chu, 0);
  };
  r.onerror = e => { if (e.error === 'not-allowed') { cd.tunghe = false; luuCd(); napForm(); lyDoQuyen('microphone').then(c => bao(c, 15000)); }
    else if (!tuDong && e.error === 'network') bao('Cần có mạng để nhận giọng nói.'); };
  r.onend = () => { dangNghe = false; if (rec === r) rec = null; if (camXuc === 'nghe') bieuCam('thuong');
    if (duoc) xuLyCau(duoc, tuDong); else if (!tuDong) bao('Mình chưa nghe rõ.', 1800); };
  try { r.start(); } catch { dangNghe = false; }
}
const boDau = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
// So tiếng có dấu để "tí" không lẫn với "tì", và chỉ khớp nguyên từ
const coTu = (cau, tu) => (` ${cau.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ')} `).includes(` ${tu.toLowerCase().normalize('NFC').trim()} `);
const coLenhDung = c => ['dừng', 'dừng lại', 'đứng lại', 'stop'].some(t => coTu(c, t));

async function xuLyCau(cau, tuDong) {
  if (matXa.chuong && !teNga.hoi && !teNga.keuCuu(cau)) { bao(cau, 2500); matXa.traLoi(cau); return; }                    // đang đổ chuông thì chỉ nghe câu nhận hay từ chối
  if (teNga.hoi || teNga.keuCuu(cau)) { bao(cau, 2500); teNga.nghe(cau); return; }      // đang hỏi thăm người nằm thì không cần gọi tên robot
  if (tuDong) {
    const goi = coTu(cau, cd.tenrobot) || coTu(cau, 'robot') || coTu(cau, 'rô bốt');
    if (!goi && performance.now() > chatDen && !coLenhDung(cau)) return;
  }
  chatDen = performance.now() + 15000;                    // 15 giây sau đó không cần gọi tên lại
  bao(cau, 2500);
  const co = (...ds) => ds.some(t => coTu(cau, t));
  if (coTu(cau, 'tạm dừng') && hocBai.khoa()) { dungHan(); return noi(hocBai.nghe(cau)); }
  if (coLenhDung(cau)) { dungHan(); return noi('Dạ, mình dừng rồi.'); }
  { const h = matXa.nghe(cau); if (h != null) return h && noi(h); }
  { const h = teNga.nghe(cau); if (h != null) return h && noi(h); }
  { const h = canhLua.nghe(cau); if (h != null) return h && noi(h); }
  { const h = tiengAnh.nghe(cau); if (h != null) return h && noi(h); }
  { const h = canhDien.nghe(cau); if (h != null) return h && noi(h); }
  { const h = matTi.nghe(cau); if (h != null) return h && noi(h); }
  { const h = hocBai.nghe(cau); if (h != null) return h && noi(h); }
  { const h = await matNhin.nghe(cau); if (h != null) return h && noi(h); }
  if (co('theo tôi', 'theo mình', 'theo thầy', 'theo cô', 'theo em', 'theo tớ', 'đi theo')) return batTheo();
  if (co('quay trái', 'rẽ trái', 'sang trái')) return chayNgan('trai', 600, 'Mình quay trái.');
  if (co('quay phải', 'rẽ phải', 'sang phải')) return chayNgan('phai', 600, 'Mình quay phải.');
  if (co('đi tới', 'tiến lên', 'đi thẳng', 'tiến tới', 'chạy tới')) return chayNgan('tien', 900, 'Mình đi tới đây.');
  if (co('lùi lại', 'lùi lùi', 'đi lùi', 'lùi')) return chayNgan('lui', 800, 'Mình lùi lại nhé.');
  if (co('cho cá ăn', 'cá ăn')) return noi(beCa.lenh('cho_an').startsWith('Đã') ? 'Mình rắc mồi rồi, xem cá ăn kìa!' : 'Cá còn no lắm.');
  if (co('lau bể', 'lau kính', 'lau hồ', 'dọn rác', 'dọn biển', 'nhặt rác')) return noi(beCa.lenh('lau').startsWith('Có') ? 'Bể có rác kìa, bạn chạm vào để nhặt nhé.' : 'Bể còn sạch mà.');
  if (co('tắt bể cá', 'cất bể cá', 'thoát bể cá', 'đóng bể cá', 'đóng đại dương', 'thoát đại dương', 'tắt đại dương')) { beCa.lenh('dong'); return noi('Mình cất bể cá rồi.'); }
  if (co('câu cá', 'đi câu')) { beCa.lenh('cau'); return noi('Mình đi câu cá thôi!'); }
  if (co('nuôi cá', 'bể cá', 'hồ cá', 'xem cá', 'đại dương', 'xem biển', 'mở biển')) { beCa.lenh('mo'); return noi('Bể cá của mình đây!'); }
  if (co('tôi là ai', 'mình là ai', 'em là ai', 'thầy là ai', 'cô là ai')) {
    const m = mucTieu; return noi(m?.ten ? `Đây là ${m.ten}, mình nhớ mà!` : 'Mình chưa quen bạn. Bạn vào cài đặt để mình ghi nhớ nhé.');
  }
  if (co('đóng thú ảo', 'tắt thú ảo', 'thoát thú ảo')) { thuAo.dong(); return noi('Mình đóng thú ảo rồi.'); }
  if (co('chọn thú', 'đổi thú')) { thuAo.lenh('chon'); return noi('Bạn thích nuôi con nào?'); }
  if (co('thú ảo', 'nuôi thú', 'thú cưng')) { thuAo.lenh('mo'); return noi(thuAo.coThu ? 'Bé đây nè!' : 'Bạn chọn một con để nuôi nhé!'); }
  if (thuAo.mo && thuAo.coThu) for (const [v, ...c] of [['cho_an', 'cho ăn', 'ăn đi'], ['tam', 'đi tắm', 'tắm cho'], ['hung_qua', 'hứng quà'], ['choi', 'chơi bóng', 'chơi đi'], ['day', 'thức dậy', 'dậy đi'], ['ngu', 'đi ngủ', 'ngủ đi']]) if (co(...c)) return noi(thuAo.lenh(v).split('. ')[0] + '.');
  if (co('đóng đồng hồ', 'tắt đồng hồ', 'thoát đồng hồ')) { dongHo.dong(); return noi('Mình đóng đồng hồ rồi.'); }
  if (co('thời tiết', 'trời có mưa', 'mưa không', 'nhiệt độ', 'dự báo')) return noi(await dongHo.noiNgan());
  if (co('đồng hồ', 'xem giờ')) { dongHo.lenh('mo'); const d = new Date(); return noi(`Bây giờ là ${d.getHours()} giờ ${d.getMinutes()} phút.`); }
  if (co('mấy giờ')) { const d = new Date(); return noi(`Bây giờ là ${d.getHours()} giờ ${d.getMinutes()} phút.`); }
  return hoiAI(cau);
}

// ---------- 3b. Tìm lý do không dùng được micro, camera ----------
const TRONG_APP = /; wv\)|Zalo|FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\//i.test(navigator.userAgent);
function loiCachMo() {
  if (location.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(location.hostname))
    return `Trang đang mở bằng "${location.protocol}//", không phải https, nên Chrome chặn micro và camera mà không hỏi. Hãy đưa web app lên GitHub Pages rồi mở địa chỉ https.`;
  if (TRONG_APP) return 'Trang đang mở bên trong một app khác (Zalo, Facebook…) nên không xin được micro. Hãy sao chép địa chỉ rồi dán vào app Chrome.';
  if (!navigator.mediaDevices?.getUserMedia) return 'Trình duyệt này không cho dùng micro và camera. Hãy mở bằng app Chrome.';
  return '';
}
async function lyDoQuyen(ten, loi) {              // ten: microphone hoặc camera
  const goi = ten === 'camera' ? 'camera' : 'micro', cm = loiCachMo(); if (cm) return cm;
  if (loi?.name === 'NotFoundError') return `Máy không có ${goi}.`;
  if (loi?.name === 'NotReadableError') return `Máy đang để app khác giữ ${goi}. Tắt cuộc gọi, ghi âm hoặc app camera rồi thử lại.`;
  let tt = ''; try { tt = (await navigator.permissions.query({ name: ten })).state; } catch {}
  if (tt === 'denied') return `Riêng trang này đang bị chặn ${goi}, dù app Chrome đã có quyền. Bấm biểu tượng cạnh địa chỉ web, chọn Quyền, Đặt lại quyền rồi tải lại trang.`;
  if (tt === 'granted') return `Trang đã được phép nhưng ${goi} chưa mở được. Kiểm tra quyền của app Chrome trong Cài đặt điện thoại và nút truy cập ${goi} ở thanh cài đặt nhanh.`;
  return `Chưa được cấp quyền ${goi}${loi?.name ? ' (' + loi.name + ')' : ''}. Tắt bong bóng chat đang nổi trên màn hình, tải lại trang rồi bấm Cho phép khi được hỏi.`;
}

// ---------- 4. Camera và nhận diện ----------
// Mỗi khuôn mặt đang thấy là một "vệt": vị trí cập nhật liên tục, danh tính kiểm tra định kỳ.
const cam = $('cam'); let mayAnh = false, moHinh = false, vet = [], mucTieu = null, soVet = 0, dangHoc = null;
let hanThay = 600;   // ảnh cũ quá ngần này mili giây thì không dùng để lái xe nữa
let thayLan = performance.now(), daChao = new Map(), tocNhin = 0;
const DO_THAY = () => new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.45 });
const DO_KY = () => new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.45 });

async function moCamera() {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('Trang phải mở bằng địa chỉ https thì mới dùng được camera.');
  const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
  cam.srcObject = s; await cam.play(); mayAnh = true;
}
async function napMoHinh() {
  await faceapi.tf.setBackend('webgl').catch(() => {}); await faceapi.tf.ready();
  await faceapi.nets.tinyFaceDetector.loadFromUri('model');
  await faceapi.nets.faceLandmark68TinyNet.loadFromUri('model');
  await faceapi.nets.faceRecognitionNet.loadFromUri('model');
  await faceapi.detectAllFaces(cam, DO_KY()).withFaceLandmarks(true).withFaceDescriptors();   // chạy nháp một lần cho lần sau nhanh
  moHinh = true;
}
const hanVet = () => kep(tocNhin * 3, 800, 4000);     // máy chậm thì nhớ khuôn mặt lâu hơn
const kc = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s); };
function doanNguoi(m) {
  let tot = null, d = 9;
  for (const n of nguoi) for (const k of n.mau) { const x = kc(m, k); if (x < d) { d = x; tot = n; } }
  return d <= cd.nguong ? { n: tot, d } : { n: null, d };
}
const chong = (a, b) => { // tỉ lệ chồng nhau của hai khung
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  if (w <= 0 || h <= 0) return 0; return w * h / (a.w * a.h + b.w * b.h - w * h);
};
function ganVet(khung, luc) {
  const dung = new Set();
  for (const k of khung) {
    let tot = null, s = 0.2;
    for (const v of vet) if (!dung.has(v)) { const c = chong(v, k); if (c > s) { s = c; tot = v; } }
    if (!tot) { tot = { id: ++soVet, ten: null, chu: false, phieu: 0, kiem: 0, soLan: 0 }; vet.push(tot); }
    Object.assign(tot, k, { luc }); dung.add(tot);
  }
  vet = vet.filter(v => luc - v.luc < hanVet());
  return vet.filter(v => v.luc === luc);
}
async function nhin() {
  if (!mayAnh || !moHinh || document.hidden || !cam.videoWidth) return;
  const luc = performance.now(), W = cam.videoWidth, H = cam.videoHeight;
  const khung = d => { const b = d.box; return { x: b.x / W, y: b.y / H, w: b.width / W, h: b.height / H }; };
  // Kiểm tra danh tính: mặt mới 0,3 s một lần, mặt đã rõ 2,5 s một lần
  const can = dangHoc || vet.some(v => luc - v.kiem > (v.soLan < 4 ? 300 : 2500));
  if (can) {
    const kq = await faceapi.detectAllFaces(cam, DO_KY()).withFaceLandmarks(true).withFaceDescriptors();
    const ht = ganVet(kq.map(k => ({ ...khung(k.detection), ky: Array.from(k.descriptor) })), luc);
    if (dangHoc) hocThem(ht); else ht.forEach(v => nhanDien(v, luc));
  } else ganVet((await faceapi.detectAllFaces(cam, DO_THAY())).map(khung), luc);
  tocNhin = tocNhin * .8 + (performance.now() - luc) * .2;
  chonMucTieu();
}
function nhanDien(v, luc) {
  if (!v.ky) return;
  const { n, d } = doanNguoi(v.ky); v.kiem = luc; v.soLan++; v.d = d;
  const ten = n?.ten ?? null;
  // Cần hai lần liên tiếp cùng kết quả mới tin, tránh nhận nhầm do một khung hình xấu
  if (ten === v.doan) v.phieu++; else { v.doan = ten; v.phieu = 1; }
  if (v.phieu >= 2) { v.ten = ten; v.chu = !!n?.chu; if (ten) chao(v); else if (v.soLan === 6) chaoLa(v); }
}
function chonMucTieu() {
  const co = vet.filter(v => performance.now() - v.luc < hanVet());
  if (co.length) thayLan = performance.now();
  const chu = co.filter(v => v.chu), to = (a, b) => b.w * b.h - a.w * a.h;
  const giu = mucTieu && co.find(v => v.id === mucTieu.id);
  mucTieu = giu && (giu.chu || !chu.length) ? giu : (chu.sort(to)[0] || co.sort(to)[0] || null);
}
function chao(v) {
  const luc = performance.now(), cu = daChao.get(v.ten);
  daChao.set(v.ten, luc);
  if (cu && luc - cu < 60000) return;     // vắng mặt quá 1 phút mới chào lại
  if (tiengAnh.bat || canhDien.gapNguoi(v)) return;
  if (live.bat) return nhanLiveRang(`Camera vừa nhận ra ${v.ten}${v.chu ? ', chủ nhân của bạn' : ''}. Hãy chào một câu ngắn.`);
  if (dangNoi || dangHoi) return;
  const g = new Date().getHours(), buoi = g < 11 ? 'buổi sáng' : g < 14 ? 'buổi trưa' : g < 18 ? 'buổi chiều' : 'buổi tối';
  noi(v.chu ? `Chào ${buoi} ${v.ten}! Gặp lại ${v.ten} mình vui quá.` : `Chào ${v.ten}!`).then(() => bieuCam('vui', 2500));
}
let laLuc = -1e9;
function chaoLa() {
  if (performance.now() - laLuc < 90000 || dangNoi || dangHoi || !nguoi.length) return;
  laLuc = performance.now(); bieuCam('la', 2500); setTimeout(() => noi(`Chào bạn, mình là ${cd.tenrobot}. Mình chưa quen bạn.`), 700);
}
function hocThem(ht) {
  const h = dangHoc, luc = performance.now();
  if (luc > h.het) { dangHoc = null; $('hoc').disabled = false; return $('ttmat').textContent = 'Chưa ghi đủ. Hãy ra chỗ sáng hơn, lại gần hơn rồi thử lại.'; }
  if (ht.length !== 1) return $('ttmat').textContent = ht.length ? 'Đang có nhiều người. Chỉ để một người trước camera.' : 'Chưa thấy khuôn mặt nào.';
  if (luc - h.cuoi < 550 || !ht[0].ky) return;
  // Mẫu phải cùng một người với mẫu đầu tiên
  if (h.mau.length && Math.min(...h.mau.map(m => kc(m, ht[0].ky))) > 0.55) { if (++h.lech > 4) { h.mau = []; h.lech = 0; } return; }
  h.mau.push(ht[0].ky); h.cuoi = luc;
  $('ttmat').textContent = `Đang ghi nhớ ${h.ten}: ${h.mau.length}/8. Quay nhẹ đầu sang hai bên.`;
  if (h.mau.length < 8) return;
  const gon = h.mau.map(m => m.map(x => +x.toFixed(4))), cu = nguoi.find(n => n.ten === h.ten);
  if (cu) cu.mau = gon; else nguoi.push({ ten: h.ten, chu: !nguoi.some(n => n.chu), mau: gon });
  ghi('robot.nguoi', nguoi); veDs(); vet = []; daChao.delete(h.ten);
  dangHoc = null; $('hoc').disabled = false; $('ten').value = '';
  $('ttmat').textContent = `Đã nhớ ${h.ten}.`;
}
async function vongNhin() {
  for (;;) {
    try { await nhin(); } catch (e) { console.error(e); $('ttmat').textContent = 'Lỗi nhận diện: ' + e.message; mucTieu = null; await nghiMs(1000); }
    if (!$('bang').hidden) veXem();
    await nghiMs(document.hidden ? 500 : beCa.mo || dongHo.mo || thuAo.mo ? 200 : 30);      // đang xem cá thì nhìn thưa hơn cho máy đỡ nóng
  }
}
function veXem() {
  const c = $('xem'); if (!cam.videoWidth || !c.offsetParent) return;
  const W = c.width = cam.videoWidth, H = c.height = cam.videoHeight, g = c.getContext('2d');
  $('khung').style.aspectRatio = `${W}/${H}`;
  g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(cam, 0, 0); g.restore();   // hiện như soi gương
  g.font = '600 20px system-ui'; g.lineWidth = 3;
  for (const v of vet) {
    const x = (1 - v.x - v.w) * W, y = v.y * H;
    g.strokeStyle = g.fillStyle = v.chu ? cd.mau : v.ten ? '#ffd166' : '#ffffff';
    g.strokeRect(x, y, v.w * W, v.h * H);
    g.fillText(`${v.ten || 'chưa quen'} · ${uocCach(v).toFixed(1)} m`, x, Math.max(20, y - 8));
  }
  if (!dangHoc && !/^(Đã nhớ|Chưa ghi)/.test($('ttmat').textContent)) $('ttmat').textContent = moHinh ? `Thấy ${vet.length} khuôn mặt, ${Math.round(1000 / Math.max(tocNhin + 30, 1))} lần/giây.` : 'Đang nạp phần nhận diện…';
}
// Ước lượng khoảng cách: mặt rộng khoảng 15 cm, camera trước nhìn ngang khoảng 65 độ
const uocCach = v => 0.15 / (v.w * 2 * Math.tan(32.5 * Math.PI / 180));

// ---------- 5. Di chuyển ----------
const lenh = { t: 0, p: 0, xoay: 90, gat: 90 };
let cheDoTheo = false, tay = null, tayHet = 0, matLuc = 0;
const bu = v => Math.abs(v) < 4 ? 0 : Math.sign(v) * kep(Math.abs(v), cd.tocmin, 99);   // dưới mức này động cơ vàng chỉ kêu, không quay
function batTheo() {
  if (!nguoi.some(n => n.chu)) return noi('Mình chưa biết ai là chủ nhân. Hãy ghi nhớ khuôn mặt trước nhé.');
  cheDoTheo = true; tay = null; veNut(); return noi('Mình đi theo đây.');
}
function dungHan() { cheDoTheo = false; tay = null; lenh.t = lenh.p = 0; guiNgay(); veNut(); }
function chayNgan(huong, ms, cau) { cheDoTheo = false; veNut(); tay = huong; tayHet = performance.now() + ms; return noi(cau); }
let nhipTruoc = performance.now();
function dieuKhien() {
  const luc = performance.now(), dt = Math.min(.2, (luc - nhipTruoc) / 1000); nhipTruoc = luc;
  if (hetCx && luc > hetCx) bieuCam('thuong');
  const m = mucTieu && luc - mucTieu.luc < hanThay ? mucTieu : null;
  let t = 0, p = 0;
  if (m) {
    // Ảnh camera chưa lật: bên phải ảnh là bên phải của robot. Màn hình thì ngược lại vì người xem đứng đối diện.
    const ex = (m.x + m.w / 2 - .5) * 2, ey = (m.y + m.h / 2 - .5) * 2;
    liec.x += (-ex - liec.x) * .5; liec.y += (ey - liec.y) * .5;
    // Mỗi giây sửa khoảng 1,6 lần sai số góc: đủ nhanh mà không rung
    if (Math.abs(ex) > .12) lenh.xoay = kep(lenh.xoay - ex * 32 * 1.6 * dt * (cd.daoxoay ? -1 : 1), 20, 160);
    if (Math.abs(ey) > .15) lenh.gat = kep(lenh.gat - ey * 24 * 1.4 * dt * (cd.daogat ? -1 : 1), 80, 115);
    if (camXuc === 'ngu') bieuCam('vui', 1200);
  } else {
    if (Math.random() < .02) { liec.x = (Math.random() - .5) * 1.4; liec.y = (Math.random() - .5) * .8; }
    if (luc - thayLan > 6000) lenh.xoay += (90 - lenh.xoay) * Math.min(1, dt);
    if (luc - thayLan > 45000 && camXuc === 'thuong') bieuCam('ngu');
  }
  if (tay && luc < tayHet) {
    const v = cd.tocdo, q = cd.quay;
    [t, p] = { tien: [v, v], lui: [-v, -v], trai: [-q, q], phai: [q, -q] }[tay];
  } else {
    tay = null;
    if (cheDoTheo && m?.chu) {                              // chỉ chạy khi đang thấy rõ chủ nhân
      const lech = (90 - lenh.xoay) * (cd.daoxoay ? -1 : 1);   // dương: chủ ở bên phải thân robot
      const sai = uocCach(m) - cd.cach;
      let toi = Math.abs(sai) < .15 ? 0 : sai > 0 ? Math.min(cd.tocdo, 25 + sai * 70) : -Math.min(cd.tocmin + 5, 20 - sai * 50);
      if (Math.abs(lech) > 35) toi = 0;                     // lệch nhiều thì quay tại chỗ trước
      const re = Math.abs(lech) < 12 ? 0 : kep(lech * 1.4, -cd.quay, cd.quay);
      t = bu(kep(toi + re, -99, 99)); p = bu(kep(toi - re, -99, 99));
      matLuc = 0;
    } else if (cheDoTheo) { matLuc = matLuc || luc; if (luc - matLuc > 1500 && !dangNoi) bao(`Mình đang tìm ${nguoi.find(n => n.chu)?.ten || 'chủ nhân'}…`, 1000); }
  }
  if (document.hidden) t = p = 0;
  lenh.t = Math.round(t); lenh.p = Math.round(p); gui();
}
const goiLenh = () => `x,${lenh.t},${lenh.p},${Math.round(lenh.xoay)},${Math.round(lenh.gat)}`;

// ---------- 6. Bluetooth tới Yolo UNO ----------
// Mỗi lệnh là chuỗi "x,trái,phải,xoay,gật" (tối đa 19 byte), gửi khoảng 7 lần/giây.
// Mạch phải tự dừng bánh xe nếu quá 0,8 giây không nhận được lệnh.
const DV = '6e400001-b5a3-f393-e0a9-e50e24dcca9e', GHI = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
let may = null, kenh = null, ban = false, guiLuc = 0, tuNoi = false;
async function noiBle() {
  if (!navigator.bluetooth) return $('ttble').textContent = 'Trình duyệt này không có Bluetooth. Hãy dùng Chrome trên Android và mở bằng địa chỉ https.';
  try {
    may = await navigator.bluetooth.requestDevice({ filters: [{ namePrefix: 'ohstem' }], optionalServices: [DV] });
    may.ongattserverdisconnected = () => { kenh = null; veBle(); if (tuNoi) noiLai(); };
    tuNoi = true; await ketNoi();
  } catch (e) { $('ttble').textContent = e.name === 'NotFoundError' ? 'Chưa chọn mạch nào. Nếu không thấy mạch, hãy ngắt Bluetooth trong OhStem App.' : 'Không nối được: ' + e.message; }
}
async function ketNoi() {
  $('ttble').textContent = 'Đang nối…';
  const s = await (await may.gatt.connect()).getPrimaryService(DV);
  const k = await s.getCharacteristic(GHI);
  await k.writeValue(new Uint8Array([0x13])); kenh = k; veBle();
}
async function noiLai() { for (let i = 0; i < 6 && tuNoi && !kenh; i++) { await nghiMs(1500); try { await ketNoi(); } catch { $('ttble').textContent = 'Mất kết nối, đang thử nối lại…'; } } if (!kenh) veBle(); }
async function gui(gap = false) {
  const luc = performance.now(); if (ban || (!gap && luc - guiLuc < 140)) return;
  guiLuc = luc; const s = goiLenh(); if (!$('bang').hidden) $('nk').textContent = s;
  if (!kenh) return;
  ban = true;
  try { const b = new Uint8Array([0x15, ...new TextEncoder().encode('!' + s)]);
    await (kenh.properties.writeWithoutResponse ? kenh.writeValueWithoutResponse(b) : kenh.writeValue(b)); } catch (e) { console.warn(e); }
  ban = false;
}
function guiNgay() { gui(true); }
function veBle() { $('ttble').textContent = kenh ? `Đã nối ${may.name}.` : 'Chưa nối với Yolo UNO.'; $('ngatble').hidden = !kenh; $('noible').hidden = !!kenh; }

// ---------- 7. AI (Gemini) ----------
let nho = [], dangHoi = false;
function loiDan() {
  const m = mucTieu, d = new Date();
  return `Bạn là ${cd.tenrobot}, một robot nhỏ có thân gắn điện thoại làm mặt. Vai trò: ${cd.vaitro}. ` +
    `${m?.ten ? `Người đang nói chuyện là ${m.ten}.` : 'Chưa biết tên người đang nói.'} Bây giờ là ${d.toLocaleString('vi-VN')}. ` +
    'Luôn nghe và nói bằng tiếng Việt, kể cả khi nghe không rõ thì cũng hỏi lại bằng tiếng Việt. Trả lời tối đa 3 câu ngắn, dễ đọc thành tiếng, không dùng ký hiệu, danh sách hay biểu tượng. Không chắc thì nói là không chắc. Lời lẽ phù hợp với học sinh.';
}
async function goiGemini(cau) {
  const he = loiDan() + (dongHo.mo ? ' Màn hình của bạn đang hiện đồng hồ thời tiết. ' + dongHo.ke() : '') + ' Giờ học: ' + hocBai.ke() + (thuAo.mo ? ' Màn hình của bạn đang hiện thú ảo và bạn nhìn thấy bé. ' + thuAo.ke() : '') + (beCa.mo ? ' Màn hình của bạn đang hiện bể cá và bạn nhìn thấy hết. ' + beCa.lenh('hoi') : '') + matTi.DAN;
  const huy = new AbortController(), t = setTimeout(() => huy.abort(), 20000);
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cd.mohinh.trim())}:generateContent`, {
      method: 'POST', signal: huy.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cd.khoa.trim() },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: he }] }, contents: [...nho, { role: 'user', parts: [{ text: cau }] }] }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(r.status === 429 ? 'Hết lượt dùng AI lúc này, chờ một chút rồi hỏi lại.' : r.status === 400 || r.status === 403 ? 'Khóa AI chưa đúng hoặc chưa được phép dùng.' : r.status === 404 ? 'Tên mô hình AI không còn dùng được.' : 'Máy chủ AI đang bận.');
    const chu = (j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').replace(/[*_#`]/g, '').trim();
    if (!chu) throw new Error('AI không trả lời câu này.');
    nho = [...nho, { role: 'user', parts: [{ text: cau }] }, { role: 'model', parts: [{ text: chu }] }].slice(-12);
    return matTi.tach(chu);
  } catch (e) { throw e.name === 'AbortError' ? new Error('AI trả lời quá lâu.') : e instanceof TypeError ? new Error('Không có mạng nên mình chưa hỏi AI được.') : e; }
  finally { clearTimeout(t); }
}
async function hoiAI(cau) {
  if (dangHoi) return;
  if (!cd.khoa.trim()) return noi('Mình chưa có khóa Gemini nên chưa trả lời câu này được. Bạn vào Cài đặt, mục AI để dán khóa nhé.');
  dangHoi = true; bieuCam('nghi'); bao('Để mình nghĩ…', 0);
  let tl; try { tl = await goiGemini(cau); } catch (e) { tl = e.message; }
  dangHoi = false; await noi(tl); chatDen = performance.now() + 15000;
}
setInterval(() => { if (cd.tunghe && !matXa.goi && !matXa.chuong && !canhDien.mo.startsWith('sinh') && !dungLive() && mayAnh && !document.hidden && !dangNoi && !dangNghe && !dangHoi && $('bang').hidden) nghe(true); }, 700);

// ---------- 8. Giao diện ----------
function veNut() { $('theo').setAttribute('aria-pressed', cheDoTheo); }
setInterval(() => { const m = mucTieu; $('tt').textContent = !mayAnh ? '' :
  `${m ? (m.ten || 'Người chưa quen') + ' · ' + uocCach(m).toFixed(1) + ' m' : moHinh ? 'Chưa thấy ai' : 'Đang nạp phần nhận diện…'}${kenh ? ' · Đã nối robot' : ''}`; }, 400);
function veDs() {
  const ds = $('ds'); ds.replaceChildren();
  if (!nguoi.length) { const li = document.createElement('li'); li.textContent = 'Chưa có ai. Người đầu tiên được ghi nhớ sẽ là chủ nhân.'; ds.append(li); }
  nguoi.forEach((n, i) => {
    const li = document.createElement('li'), s = document.createElement('span'), h = document.createElement('div'); h.className = 'hang';
    s.textContent = n.ten + (n.chu ? ' (chủ nhân)' : '');
    const c = document.createElement('button'); c.textContent = n.chu ? 'Bỏ quyền chủ' : 'Đặt làm chủ';
    c.onclick = () => { n.chu = !n.chu; ghi('robot.nguoi', nguoi); vet = []; veDs(); };
    const x = document.createElement('button'); x.textContent = 'Xóa';
    x.onclick = () => { if (x.dataset.hoi) { nguoi.splice(i, 1); ghi('robot.nguoi', nguoi); vet = []; veDs(); } else { x.dataset.hoi = 1; x.textContent = 'Xóa thật?'; x.className = 'do'; } };
    h.append(canhDien.oNgaySinh(n), c, x); li.append(s, h); ds.append(li);
  });
}
const THANH = [['imlang', 'Im lặng bao lâu thì robot trả lời', 300, 1200, 50, ' ms'], ['nguong', 'Độ chặt khi nhận mặt (nhỏ = chặt hơn)', .35, .6, .01, ''], ['cach', 'Khoảng cách khi đi theo', .5, 1.6, .1, ' m'],
  ['tocdo', 'Tốc độ chạy tối đa', 30, 99, 1, '%'], ['tocmin', 'Mức nhỏ nhất để bánh quay được', 15, 70, 1, '%'], ['quay', 'Tốc độ quay', 30, 99, 1, '%']];
$('chinh').append(...THANH.map(([k, ten, a, b, s, dv]) => {
  const l = document.createElement('label'), o = document.createElement('output'), i = document.createElement('input');
  Object.assign(i, { type: 'range', min: a, max: b, step: s, id: 'c-' + k });
  l.append(ten + ': ', o, i); i.ve = () => o.textContent = i.value + dv;
  i.oninput = () => { cd[k] = +i.value; i.ve(); luuCd(); }; const d = document.createElement('span'); d.append(ten + ': ', o); l.replaceChildren(d, i); return l;
}));
function napForm() {
  for (const k in cd) { const e = $('c-' + k); if (!e) continue; if (e.type === 'checkbox') e.checked = cd[k]; else e.value = cd[k]; e.ve?.(); }
  document.documentElement.style.setProperty('--mat', cd.mau);
}
for (const k of ['tenrobot', 'khoa', 'mohinh', 'mohinhlive', 'giong', 'vaitro', 'mau']) $('c-' + k).oninput = e => { cd[k] = e.target.value || (k === 'khoa' ? '' : MAC_DINH[k]); luuCd(); if (k === 'mau') napFormMau(); veNutNoi(); };
const napFormMau = () => document.documentElement.style.setProperty('--mat', cd.mau);
for (const k of ['tunghe', 'nhanh', 'ngatloi', 'daoxoay', 'daogat']) $('c-' + k).onchange = e => { cd[k] = e.target.checked; luuCd(); veNutNoi(); };
$('macdinh').onclick = () => { for (const k of ['nguong', 'cach', 'tocdo', 'tocmin', 'quay', 'imlang', 'daoxoay', 'daogat', 'mau']) cd[k] = MAC_DINH[k]; luuCd(); napForm(); };

const trang = [...document.querySelectorAll('#trang section')];
$('tab').append(...trang.map((s, i) => { const b = document.createElement('button'); b.textContent = s.dataset.t; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', !i);
  b.onclick = () => { trang.forEach(x => x.hidden = x !== s); [...$('tab').children].forEach(x => x.setAttribute('aria-selected', x === b)); $('trang').scrollTop = 0; }; return b; }));
$('cai').onclick = () => { $('bang').hidden = false; $('ttmat').textContent = ''; veDs(); };
$('dong').onclick = () => { $('bang').hidden = true; dangHoc = null; $('hoc').disabled = false; };
$('hoc').onclick = () => {
  const ten = $('ten').value.trim(); if (!ten) { $('ttmat').textContent = 'Hãy nhập tên trước.'; return $('ten').focus(); }
  if (!moHinh) return $('ttmat').textContent = 'Phần nhận diện đang nạp, chờ một chút.';
  dangHoc = { ten, mau: [], cuoi: 0, het: performance.now() + 60000, lech: 0 }; $('hoc').disabled = true; $('ttmat').textContent = `Đang ghi nhớ ${ten}…`;
};
$('noi').onclick = $('mat').onclick = () => { if (live.bat) return tatLive('Tạm biệt nhé!'); if (dungLive()) return batLive(); if (dangNoi) { speechSynthesis.cancel(); } else nghe(); };
$('mat').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') $('mat').click(); };
$('theo').onclick = () => cheDoTheo ? dungHan() : batTheo();
$('dung').onclick = () => { dungHan(); bao('Đã dừng.', 1500); };
$('noible').onclick = noiBle; $('ngatble').onclick = () => { tuNoi = false; dungHan(); setTimeout(() => may?.gatt.disconnect(), 250); };
for (const b of document.querySelectorAll('#lai button')) {
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); cheDoTheo = false; veNut(); tay = b.dataset.l; tayHet = Infinity; };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { if (tay) { tay = null; lenh.t = lenh.p = 0; guiNgay(); } };
  b.oncontextmenu = e => e.preventDefault();
}
$('thugiong').onclick = () => noi(`Xin chào, mình là ${cd.tenrobot}.`);
$('thuai').onclick = async () => { $('ttai').textContent = 'Đang hỏi…'; try { $('ttai').textContent = cd.khoa ? await goiGemini('Giới thiệu về bạn trong một câu.') : 'Chưa có khóa AI.'; } catch (e) { $('ttai').textContent = e.message; } };

async function toanManHinh() { try { await document.documentElement.requestFullscreen?.(); await screen.orientation?.lock?.('landscape'); } catch {} }
document.addEventListener('click', () => { if ($('mo').hidden && $('bang').hidden && !document.fullscreenElement) toanManHinh(); });
async function giuManHinh() { try { await navigator.wakeLock?.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) { dungHan(); if (live.bat) tatLive(); } else if (mayAnh) giuManHinh(); });
$('batdau').onclick = async () => {
  $('batdau').disabled = true; $('momo').textContent = 'Bấm Cho phép khi được hỏi dùng micro và camera…';
  window.speechSynthesis?.getVoices();
  const cm = loiCachMo(); let loiMic = null;
  if (!cm) {                                       // xin micro trước khi vào toàn màn hình để bảng hỏi quyền hiện rõ
    try { (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach(t => t.stop()); } catch (e) { loiMic = e; }
  }
  try { if (cm) throw new Error(cm); await moCamera(); } catch (e) {
    $('batdau').disabled = false; $('batdau').textContent = 'Thử lại';
    return $('momo').textContent = await lyDoQuyen('camera', e);
  }
  $('mo').hidden = true; toanManHinh(); giuManHinh(); if (loiMic) lyDoQuyen('microphone', loiMic).then(c => bao(c, 15000)); setInterval(dieuKhien, 70); vongNhin();
  bieuCam('vui', 1500);
  try { await napMoHinh(); if (!nguoi.length) bao('Vào Cài đặt để robot ghi nhớ chủ nhân.', 7000); }
  catch (e) { console.error(e); bao('Không nạp được phần nhận diện khuôn mặt. Kiểm tra thư mục lib và model.', 0); }
};
napForm(); addEventListener('DOMContentLoaded', veDs);
{ const cm = loiCachMo(); if (cm) { $('momo').textContent = cm; $('momo').style.color = '#ffb3a7'; } }
const veKhoa = () => { if (cd.khoa) $('ttkhoa').textContent = 'Đã lưu khóa trong điện thoại này.'; };
const luuKhoa = () => { const k = $('khoa0').value.trim(); if (!k) return; cd.khoa = k; luuCd(); napForm(); veNutNoi(); $('khoa0').value = ''; veKhoa(); };
$('luukhoa').onclick = luuKhoa; $('khoa0').onchange = luuKhoa; veKhoa();
$('ktquyen').onclick = async () => {
  const kq = [`Địa chỉ: ${location.protocol}//${location.host || '(file trong máy)'}`, `Mở trong app khác: ${TRONG_APP ? 'có' : 'không'}`];
  for (const [ten, t, xin] of [['microphone', 'Micro', { audio: true }], ['camera', 'Camera', { video: true }]])
    try { (await navigator.mediaDevices.getUserMedia(xin)).getTracks().forEach(x => x.stop()); kq.push(t + ': dùng được'); } catch (e) { kq.push(`${t}: ${await lyDoQuyen(ten, e)}`); }
  $('ttai').textContent = kq.join('\n');
};
addEventListener('load', () => veNutNoi());
if ('serviceWorker' in navigator) {
  const daCo = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
    const xem = () => r.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (!document.hidden) xem(); });
    setInterval(xem, 600000);
  }).catch(() => {});
  // Có bản mới: chưa bắt đầu thì tự tải lại, đang chạy thì hiện nút để người dùng bấm.
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!daCo) return; if (!$('mo').hidden) location.reload(); else $('banmoi').hidden = false; });
  $('banmoi').onclick = () => location.reload();
}
