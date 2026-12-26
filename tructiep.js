'use strict';
// TRÒ CHUYỆN TRỰC TIẾP (Gemini Live): micro gửi đi liên tục, giọng trả lời phát ngay khi nhận được mẩu đầu tiên.
let MAY_CHU_LIVE = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent';
const live = { bat: false, san: false, ws: null, mic: null, vao: null, ra: null, nguon: new Set(), den: 0, phien: null,
  thu: 0, noiLuc: 0, moLuc: 0, hoatDong: 0, doTre: false, tre: [], phuDe: '', cauNghe: '', xongLuot: true, lan: 0 };

const LENH_AI = [{ functionDeclarations: [
  { name: 'di_theo_chu', description: 'Bắt đầu đi theo chủ nhân khi được yêu cầu.' },
  { name: 'dung_lai', description: 'Dừng mọi chuyển động ngay.' },
  { name: 'di_chuyen', description: 'Di chuyển một đoạn ngắn theo yêu cầu.',
    parameters: { type: 'OBJECT', properties: { huong: { type: 'STRING', enum: ['tien', 'lui', 'trai', 'phai'], description: 'tien: đi tới, lui: đi lùi, trai: quay trái, phai: quay phải' } }, required: ['huong'] } },
  { name: 'doi_cam_xuc', description: 'Đổi nét mặt trên màn hình cho hợp với câu chuyện. Dùng khi cảm xúc thay đổi rõ, hoặc khi được bảo làm mặt nào đó.',
    parameters: { type: 'OBJECT', properties: { cam_xuc: { type: 'STRING', enum: ['vui', 'cuoi', 'yeu', 'sao', 'la', 'nhay', 'nguong', 'hat', 'ngau', 'tomo', 'buon', 'khoc', 'gian', 'so', 'chong', 'buonngu', 'nghi'], description: 'vui; cuoi: cười lớn; yeu: mắt trái tim; sao: phấn khích; la: ngạc nhiên; nhay: nháy mắt; nguong: ngượng; hat: ca hát; ngau: đeo kính râm; tomo: tò mò; buon; khoc; gian: giận dỗi; so: sợ; chong: chóng mặt; buonngu; nghi: suy nghĩ' } }, required: ['cam_xuc'] } },
  { name: 'dien_canh', description: 'Diễn một cảnh vui bằng đồ vật vẽ quanh đôi mắt của bạn. Gọi khi có người sinh nhật, khi bị chọc giận, hoặc khi được rủ ngồi học, ngồi làm việc cùng.',
    parameters: { type: 'OBJECT', properties: { viec: { type: 'STRING', enum: ['sinh_nhat', 'thoi_nen', 'phun_nuoc', 'lam_viec', 'dong'], description: 'sinh_nhat: bánh kem, nến, cờ; thoi_nen: tắt nến; phun_nuoc: hai pháo nước đồ chơi; lam_viec: bàn làm việc; dong: cất đồ' }, ten: { type: 'STRING', description: 'tên người có sinh nhật' } }, required: ['viec'] } },
  { name: 'luyen_tieng_anh', description: 'Bắt đầu chế độ luyện giao tiếp tiếng Anh hằng ngày. Chỉ gọi khi người dùng muốn luyện nói, không gọi khi chỉ hỏi nghĩa một từ.',
    parameters: { type: 'OBJECT', properties: { chu_de: { type: 'STRING', enum: ['chao', 'nha', 'truong', 'an', 'mua', 'duong', 'ngay', 'thich', 'troi', 'kham', 'dt', 'tudo'], description: 'chao: làm quen; nha: gia đình; truong: trường học; an: gọi món; mua: mua sắm; duong: hỏi đường; ngay: một ngày của tôi; thich: sở thích; troi: thời tiết; kham: đi khám bệnh; dt: gọi điện thoại; tudo: nói tự do' }, muc: { type: 'STRING', enum: ['de', 'vua', 'kho'] } } } },
  { name: 'nhin_quanh', description: 'Nhìn qua camera của robot NGAY LÚC NÀY. Luôn gọi khi được hỏi bạn thấy gì, có bao nhiêu người, có ai, có đồ vật gì, vật nằm ở đâu, màu gì, người dùng đang cầm hay mặc gì, hoặc nhờ đọc chữ trước camera. Mỗi lần hỏi là gọi lại, vì cảnh vật có thể đã đổi. Chỉ trả lời theo kết quả, không đoán thêm.', parameters: { type: 'OBJECT', properties: { cau_hoi: { type: 'STRING', description: 'Điều cần nhìn, viết đủ ý bằng tiếng Việt. Ví dụ: Có bao nhiêu người và có những đồ vật gì?' } }, required: ['cau_hoi'] } },
  { name: 'mat_tu_xa', description: 'Người nhà xem camera robot từ xa. nham: ngắt ngay và không cho xem 30 phút, gọi khi có người bảo nhắm mắt lại hoặc không muốn bị nhìn; mo: cho xem lại; xem: hỏi có ai đang xem không.', parameters: { type: 'OBJECT', properties: { viec: { type: 'STRING', enum: ['nham', 'mo', 'xem'] } }, required: ['viec'] } },
  { name: 'te_nga', description: 'Trông người té ngã bằng camera. Khi robot đang hỏi thăm người nằm trên sàn: họ nói ổn thì gọi khong_sao, họ kêu đau hoặc cần giúp thì gọi can_giup ngay, họ chỉ nằm nghỉ thì gọi nghi.', parameters: { type: 'OBJECT', properties: { viec: { type: 'STRING', enum: ['bat', 'tat', 'xem', 'khong_sao', 'can_giup', 'nghi'] } }, required: ['viec'] } },
  { name: 'canh_lua', description: 'Canh lửa bằng camera của robot: bật, tắt, mở màn hình dạy nhận lửa, hoặc hỏi hiện có thấy lửa không.', parameters: { type: 'OBJECT', properties: { viec: { type: 'STRING', enum: ['bat', 'tat', 'day', 'xem'] } }, required: ['viec'] } },
  { name: 'thoi_tiet', description: 'Xem giờ, ngày dương, ngày âm và thời tiết thật (hiện tại, vài giờ tới, 5 ngày). Luôn gọi công cụ này khi được hỏi về thời tiết, mưa nắng, nhiệt độ hoặc ngày âm lịch, và chỉ trả lời theo kết quả.',
    parameters: { type: 'OBJECT', properties: { viec: { type: 'STRING', enum: ['xem', 'mo', 'dong'], description: 'xem: chỉ lấy thông tin; mo: hiện đồng hồ thời tiết lên màn hình; dong: đóng màn hình đồng hồ' } }, required: ['viec'] } },
  { name: 'hoc_bai', description: 'Giờ học của các bé: hẹn giờ học, đếm ngược giờ học và nghỉ, lịch tự nhắc. Gọi khi người dùng muốn học bài, hẹn giờ, đặt hoặc xóa lịch nhắc học, hỏi còn bao lâu. Gọi viec hoi để biết tình trạng thật, chỉ nói theo kết quả.',
    parameters: { type: 'OBJECT', properties: { viec: { type: 'STRING', enum: ['mo', 'dong', 'hoi', 'bat_dau', 'tam_dung', 'tiep_tuc', 'ket_thuc', 'nhac_lai', 'them_lich', 'xoa_lich'], description: 'mo: mở màn hình; bat_dau: học ngay; ket_thuc: xin dừng sớm; nhac_lai: hoãn chuông đang reo; them_lich: thêm lịch tự nhắc' }, mon: { type: 'STRING', description: 'tên môn' }, hoc: { type: 'INTEGER', description: 'số phút mỗi lượt học, tối đa 60; với nhac_lai là số phút hoãn' }, nghi: { type: 'INTEGER', description: 'số phút nghỉ giữa các lượt' }, luot: { type: 'INTEGER', description: 'số lượt học' }, gio: { type: 'STRING', description: 'giờ nhắc kiểu 24 giờ, ví dụ 19:30' }, ngay: { type: 'STRING', description: 'các thứ, ví dụ 2,3,4,5,6,7,CN; bỏ trống là mỗi ngày' } }, required: ['viec'] } },
  { name: 'thu_ao', description: 'Thú ảo trên màn hình của bạn, bạn và người dùng cùng nuôi. Đây cũng là đôi mắt để bạn nhìn thấy thú: gọi viec hoi trước khi trả lời về tình trạng của thú, và chỉ nói theo kết quả.',
    parameters: { type: 'OBJECT', properties: { viec: { type: 'STRING', enum: ['mo', 'dong', 'hoi', 'cho_an', 'tam', 'choi', 'hung_qua', 'ngu', 'day', 'vuot', 'chon', 'dat_ten'], description: 'mo: mở thú ảo; dong: đóng; hoi: nhìn xem thú thế nào; cho_an; tam; choi: chơi bóng; hung_qua: trò hứng quà; ngu: cho ngủ; day: đánh thức; vuot: vuốt ve; chon: đổi sang con khác; dat_ten: đặt tên mới' }, ten: { type: 'STRING', description: 'với chon: loài hoặc tên thú (cún, mèo, thỏ, khủng long, gấu trúc, heo, chim cánh cụt, gà con); với dat_ten: tên mới' } }, required: ['viec'] } },
  { name: 'be_ca', description: 'Bể cá phong cách đại dương trên màn hình của bạn, bạn và người chơi cùng nuôi, có trò câu cá. Đây cũng là đôi mắt của bạn để nhìn vào bể: gọi viec hoi để biết NGAY LÚC NÀY trong bể có những con gì, ở đâu, đang làm gì. Các con vật di chuyển liên tục nên mỗi lần được hỏi phải gọi lại.',
    parameters: { type: 'OBJECT', properties: { viec: { type: 'STRING', enum: ['mo', 'dong', 'cau', 'cho_an', 'lau', 'den', 'them', 'dat_ten', 'hoi'], description: 'mo: mở bể; dong: cất bể; cau: chơi câu cá; cho_an: rắc mồi; lau: dọn rác trong bể; den: đổi ngày và đêm; them: thả thêm cá; dat_ten: đổi tên cá; hoi: nhìn vào bể và xem tình trạng' }, ten: { type: 'STRING', description: 'tên cá hiện tại, khi đổi tên' }, ten_moi: { type: 'STRING', description: 'tên mới, khi đổi tên' } }, required: ['viec'] } }] }];

const dungLive = () => cd.nhanh && !!cd.khoa.trim();
const dangPhat = () => live.nguon.size > 0;

async function batLive() {
  if (live.bat || matXa.goi || matXa.chuong) return;
  live.bat = true; live.lanDau = false; live.lan = 0; live.phien = null; veNutNoi(); bao('Đang nối…', 0);
  if (rec) { try { rec.abort(); } catch {} }
  try {
    live.ra ??= new AudioContext(); await live.ra.resume();
    const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    if (!live.bat) return mic.getTracks().forEach(t => t.stop());
    live.mic = mic; live.vao = new AudioContext({ sampleRate: 16000 });
    await live.vao.audioWorklet.addModule('micro.js');
    const nut = new AudioWorkletNode(live.vao, 'micro', { numberOfOutputs: 0 });
    nut.port.onmessage = e => guiTieng(e.data);
    live.vao.createMediaStreamSource(mic).connect(nut);
    moKenh();
  } catch (e) { tatLive(); lyDoQuyen('microphone', e).then(c => bao(c, 15000)); }
}
function noiLaiLive() { ngatTieng(); const cu = live.ws; live.ws = null; try { cu?.close(); } catch {} live.phien = null; live.lan = 0; live.phuDe = live.cauNghe = ''; if (live.mic) moKenh(); }      // đổi lời dặn thì phải mở phiên mới
function moKenh() {
  const ws = live.ws = new WebSocket(`${MAY_CHU_LIVE}?key=${encodeURIComponent(cd.khoa.trim())}`);
  ws.binaryType = 'arraybuffer'; live.san = false;
  const cho = setTimeout(() => { if (!live.san) ws.close(); }, 10000);
  ws.onopen = () => ws.send(JSON.stringify({ setup: {
    model: 'models/' + cd.mohinhlive.trim(),
    generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: cd.giong } } } },
    systemInstruction: { parts: [{ text: tiengAnh.bat ? tiengAnh.loiDan() : loiDan() + ' Khi được bảo đi theo, dừng, tới, lùi hoặc quay thì gọi đúng công cụ, đừng chỉ nói. Tin bắt đầu bằng [Robot] là thông tin từ camera, không phải lời người dùng. Bạn có mắt thật là camera: hỏi về người, đồ vật, chữ viết hay cảnh xung quanh thì gọi nhin_quanh rồi mới trả lời, đừng nói là không nhìn được và đừng đoán. Khi người dùng nhắc tới cá, bể cá, con này, con kia, hoặc hỏi bạn thấy gì trên màn hình, hãy gọi be_ca với viec là hoi trước rồi trả lời theo đúng kết quả; bạn nhìn thấy được bể, đừng nói là không thấy, và đừng bịa thêm con vật không có trong kết quả.' + (dongHo.mo ? ' Đồng hồ thời tiết đang mở trên màn hình. ' + dongHo.ke() : '') + ' Giờ học: ' + hocBai.ke() + (thuAo.mo ? ' Thú ảo đang mở trên màn hình, bạn nhìn thấy bé. ' + thuAo.ke() : '') + (beCa.mo ? ' Bể cá đang mở trên màn hình. ' + beCa.thayGi() : '') }] },
    tools: tiengAnh.bat ? tiengAnh.LENH : LENH_AI,
    realtimeInputConfig: { automaticActivityDetection: { silenceDurationMs: tiengAnh.bat ? Math.max(1000, cd.imlang) : cd.imlang } },
    inputAudioTranscription: {}, outputAudioTranscription: {},
    sessionResumption: live.phien ? { handle: live.phien } : {},
    contextWindowCompression: { slidingWindow: {} } } }));
  ws.onmessage = e => { if (ws === live.ws) nhanLive(JSON.parse(typeof e.data === 'string' ? e.data : new TextDecoder().decode(e.data))); };
  ws.onclose = e => {
    clearTimeout(cho); if (ws !== live.ws || !live.bat) return;
    const daSan = live.san; live.san = false;
    console.warn('Live đóng', e.code, e.reason);
    if (daSan && performance.now() - live.moLuc > 15000) live.lan = 0;       // chỉ đếm lại khi lần nối trước đã ổn định
    if ((daSan || e.code === 1006) && ++live.lan <= 3) return setTimeout(() => live.bat && moKenh(), 500 * live.lan);
    tatLive(!navigator.onLine ? 'Mất mạng nên mình tạm nghỉ.' : /key/i.test(e.reason) ? 'Khóa AI chưa đúng.' :
      /quota|limit|exhaust/i.test(e.reason) ? 'Hết lượt dùng AI lúc này.' : /model|not found/i.test(e.reason) ? 'Tên mô hình trực tiếp không dùng được.' :
      'Không nối được với AI. ' + (e.reason || '').slice(0, 120));
  };
}
function nhanLive(m) {
  if (m.setupComplete) { if (!live.lanDau) { live.lanDau = true; thanhDen = performance.now() + 2500; } live.san = true; live.moLuc = live.hoatDong = performance.now(); bieuCam('nghe'); bao('Mình nghe đây! Chạm màn hình khi cần hiện nút.', 3000); tiengAnh.sanSang(); return; }
  if (m.sessionResumptionUpdate?.resumable) live.phien = m.sessionResumptionUpdate.newHandle;
  if (m.goAway) { const cu = live.ws; live.ws = null; cu.close(); moKenh(); return; }     // máy chủ sắp đóng: nối lại, giữ cuộc trò chuyện
  if (m.toolCall) lamLenh(m.toolCall.functionCalls || []);
  const s = m.serverContent; if (!s) return;
  if (s.interrupted) { ngatTieng(); live.phuDe = ''; }
  if (s.inputTranscription?.text) {
    if (live.xongLuot) { live.cauNghe = ''; live.xongLuot = false; }
    live.cauNghe += s.inputTranscription.text; live.hoatDong = performance.now();
    if (coLenhDung(live.cauNghe)) { dungHan(); live.cauNghe = ''; }              // dừng xe ngay, không chờ AI quyết định
    else if (!dangPhat()) bao(live.cauNghe, 3000);
  }
  for (const p of s.modelTurn?.parts || []) if (p.inlineData?.data) phatTieng(p.inlineData.data);
  if (s.outputTranscription?.text) { live.phuDe += s.outputTranscription.text; bao(live.phuDe.slice(-160), 0); }
  if (s.turnComplete) { live.xongLuot = true; live.phuDe = ''; bao($('loi').textContent, 3500); }
}
const sang64 = b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
function guiTieng({ pcm, to }) {
  const luc = performance.now();
  if (to > .015 && !dangPhat()) { live.noiLuc = luc; live.doTre = true; }        // mốc cuối cùng còn nghe thấy người nói
  if (!live.san || live.ws?.readyState !== 1 || (!cd.ngatloi && dangPhat())) return;
  live.ws.send(JSON.stringify({ realtimeInput: { audio: { data: sang64(pcm), mimeType: 'audio/pcm;rate=16000' } } }));
}
function phatTieng(b64) {
  const s = atob(b64), n = s.length >> 1, buf = live.ra.createBuffer(1, n, 24000), kenhA = buf.getChannelData(0);
  for (let i = 0; i < n; i++) { let v = s.charCodeAt(i * 2) | s.charCodeAt(i * 2 + 1) << 8; if (v > 32767) v -= 65536; kenhA[i] = v / 32768; }
  if (live.doTre && !dangPhat()) {
    live.tre.push((performance.now() - live.noiLuc) / 1000); live.doTre = false; if (live.tre.length > 20) live.tre.shift();
    const tb = live.tre.reduce((a, x) => a + x, 0) / live.tre.length;
    $('ttre').textContent = `Lần gần nhất: ${live.tre.at(-1).toFixed(2)} giây. Trung bình ${live.tre.length} lần: ${tb.toFixed(2)} giây.`;
  }
  const src = live.ra.createBufferSource(); src.buffer = buf; src.connect(live.ra.destination);
  const nay = live.ra.currentTime; if (live.den < nay) live.den = nay + .04;
  src.start(live.den); live.den += buf.duration;
  live.nguon.add(src); live.hoatDong = performance.now(); dangNoi = true; if (camXuc !== 'noi') bieuCam('noi');
  src.onended = () => { live.nguon.delete(src); if (!live.nguon.size) { dangNoi = false; live.hoatDong = performance.now(); if (camXuc === 'noi') bieuCam(live.bat ? 'nghe' : 'thuong'); } };
}
function ngatTieng() { for (const s of live.nguon) { s.onended = null; try { s.stop(); } catch {} } live.nguon.clear(); live.den = 0; dangNoi = false; if (camXuc === 'noi') bieuCam(live.bat ? 'nghe' : 'thuong'); }
async function lamLenh(ds) {
  const kenh = live.ws, tra = await Promise.all(ds.map(async f => {
    let kq = 'Đã làm.';
    if (f.name === 'dung_lai') dungHan();
    else if (f.name === 'di_theo_chu') { if (nguoi.some(n => n.chu)) { cheDoTheo = true; tay = null; veNut(); } else kq = 'Chưa làm được: chưa ghi nhớ khuôn mặt chủ nhân.'; }
    else if (f.name === 'di_chuyen' && ['tien', 'lui', 'trai', 'phai'].includes(f.args?.huong)) chayNgan(f.args.huong, 800, '');
    else if (f.name === 'thoi_tiet') kq = await dongHo.lenh(f.args?.viec);
    else if (f.name === 'hoc_bai') kq = hocBai.lenh(f.args?.viec, f.args || {});
    else if (f.name === 'thu_ao') kq = thuAo.lenh(f.args?.viec, f.args?.ten);
    else if (f.name === 'be_ca') kq = beCa.lenh(f.args?.viec, f.args?.ten, f.args?.ten_moi);
    else if (f.name === 'dien_canh') kq = canhDien.lenh(f.args?.viec, f.args?.ten);
    else if (['luyen_tieng_anh', 'the_cau', 'ket_thuc_luyen'].includes(f.name)) kq = tiengAnh.lenh(f.name, f.args || {});
    else if (f.name === 'nhin_quanh') kq = await matNhin.lenh(f.args?.cau_hoi);
    else if (f.name === 'mat_tu_xa') kq = matXa.lenh(f.args?.viec);
    else if (f.name === 'te_nga') kq = teNga.lenh(f.args?.viec);
    else if (f.name === 'canh_lua') kq = canhLua.lenh(f.args?.viec);
    else if (f.name === 'doi_cam_xuc') matTi.dat(f.args?.cam_xuc in matTi.thu.B ? f.args.cam_xuc : 'vui', 5000);
    else kq = 'Không có lệnh này.';
    return { id: f.id, name: f.name, response: { result: kq } };
  }));
  if (kenh === live.ws) live.ws?.send(JSON.stringify({ toolResponse: { functionResponses: tra } }));
}
function guiChu(chu) { if (live.san) live.ws.send(JSON.stringify({ realtimeInput: { text: chu } })); }
const nhanLiveRang = chu => guiChu('[Robot] ' + chu);
function tatLive(chu = '') {
  live.bat = live.san = false; ngatTieng();
  const ws = live.ws; live.ws = null; try { ws?.close(); } catch {}
  live.mic?.getTracks().forEach(t => t.stop()); live.mic = null; live.vao?.close().catch(() => {}); live.vao = null;
  bieuCam('thuong'); bao(chu, 6000); veNutNoi(); tiengAnh.het();
}
// Đang trò chuyện thì ẩn thanh nút, chỉ để lại đôi mắt. Xe đang chạy thì vẫn giữ nút Dừng.
let thanhDen = 0;
function xemThanh() { const l = document.body.classList; l.toggle('antb', live.bat && live.lanDau && performance.now() > thanhDen && $('bang').hidden); l.toggle('xechay', cheDoTheo || !!tay); }
function chamKhiNoi() { thanhDen = document.body.classList.contains('antb') ? performance.now() + 5000 : 0; xemThanh(); }      // chạm mặt: hiện nút 5 giây, chạm nữa thì ẩn
setInterval(xemThanh, 250); addEventListener('DOMContentLoaded', () => $('thanh').addEventListener('pointerdown', () => { if (live.lanDau) thanhDen = performance.now() + 5000; }));
function veNutNoi() { $('bnoi').textContent = live.bat ? 'Kết thúc' : 'Nói'; $('noi').textContent = live.bat ? 'Kết thúc' : dungLive() ? 'Trò chuyện' : 'Nói'; $('noi').setAttribute('aria-pressed', live.bat); }
// Im lặng 2 phút thì tự ngắt để khỏi tốn lượt dùng và không thu tiếng mãi
setInterval(() => { if (live.san && !dangPhat() && performance.now() - live.hoatDong > 120000) tatLive('Mình nghỉ một chút. Chạm vào mặt mình để nói tiếp.'); }, 5000);
