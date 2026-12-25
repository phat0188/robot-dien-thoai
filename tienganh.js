'use strict';
// LUYỆN GIAO TIẾP TIẾNG ANH: Tí đóng vai trò chuyện hằng ngày bằng Gemini trực tiếp, sửa câu và lưu lại câu cần nhớ.
// 1 Dữ liệu | 2 Lời dặn cho AI | 3 Buổi luyện | 4 Thẻ câu | 5 Bảng chọn | 6 Lệnh và câu nói
const tiengAnh = (() => {
  // ---------- 1. Dữ liệu ----------
  const CD = { chao: ['Chào hỏi, làm quen', 'You are a friendly new neighbour meeting the learner for the first time.'], nha: ['Gia đình', 'Chat about family members and what they do at home.'], truong: ['Trường học', 'You are a new classmate asking about school, subjects and the timetable.'], an: ['Gọi món ăn', 'You are a waiter in a small restaurant and the learner is the customer.'], mua: ['Mua sắm', 'You are a shop assistant and the learner wants to buy something. Use sizes, colours and prices.'], duong: ['Hỏi đường', 'You are a tourist who is lost and asks the learner for directions. Later swap roles.'], ngay: ['Một ngày của tôi', 'Chat about daily routines, times and habits.'], thich: ['Sở thích', 'Chat about hobbies, sports, music and films.'], troi: ['Thời tiết', 'Chat about the weather, clothes and plans for the day.'], kham: ['Đi khám bệnh', 'You are a receptionist and then a nurse at a clinic. The learner describes a simple made-up problem. This is language practice only, give no medical advice.'], dt: ['Gọi điện thoại', 'You are on the phone with the learner: greet, take a message, arrange a time to meet.'], tudo: ['Nói tự do', 'Let the learner choose what to talk about. Offer two easy ideas if they are not sure.'] };
  const MUC = { de: ['Mới bắt đầu', 'CEFR A1. Very common words, sentences of at most 7 words, speak slowly and clearly. Offer two choices when you ask a question.'], vua: ['Trung bình', 'CEFR A2. Simple everyday English, at most 2 short sentences each turn, a slightly slow pace.'], kho: ['Khá', 'CEFR B1. Natural everyday English, at most 3 sentences each turn, ask for reasons and details.'] };
  const S = { muc: 'de', cd: 'chao', cau: [], nk: {}, ...doc('robot.tienganh', {}) }, luu = () => ghi('robot.tienganh', S), ngay = () => new Date().toLocaleDateString('sv'), phut = () => Math.round(S.nk[ngay()] || 0);
  let bat = false, daMo = false, tu = 0, suaBuoi = 0, vuaXong = null;

  // ---------- 2. Lời dặn cho AI ----------
  const loiDanTA = () => `You are ${cd.tenrobot}, a cheerful little robot who helps a Vietnamese learner practise everyday spoken English. ${mucTieu?.ten ? `The learner is ${mucTieu.ten}. ` : ''}Situation: ${CD[S.cd][1]} Level: ${MUC[S.muc][1]}
Rules:
- Speak English. Use Vietnamese only for a very short explanation when the learner is stuck, speaks Vietnamese, or asks what something means; then give the English sentence and invite them to say it.
- Keep each turn short, then ask one question and wait. The learner should talk more than you.
- When the learner makes a clear mistake in grammar or word choice, first react to the meaning, then say the correct sentence once in a kind way, and call the_cau with sai, dung and nghia. Correct at most one mistake each turn and ignore tiny slips. If the audio is unclear, ask them to repeat instead of guessing a mistake.
- Comment on pronunciation only when a word was really hard to understand, and give one simple tip.
- When you give a sentence for the learner to use, call the_cau with dung and nghia so it appears on the screen.
- After about ten exchanges, praise one specific thing and ask if they want to continue or stop. When they want to stop, say goodbye and call ket_thuc_luyen.
- Keep everything suitable for a school student. Do not ask for an address, phone number, school name or other private details.
- Speech only: no lists, symbols or emoji. Messages starting with [Robot] come from the app, not from the learner.`;
  const LENH = [{ functionDeclarations: [
    { name: 'the_cau', description: 'Show one English sentence on the screen with its Vietnamese meaning. Use it for a correction or for a suggested sentence.', parameters: { type: 'OBJECT', properties: { sai: { type: 'STRING', description: 'what the learner said, only for a correction' }, dung: { type: 'STRING', description: 'the correct or suggested English sentence' }, nghia: { type: 'STRING', description: 'nghĩa tiếng Việt, ngắn gọn' } }, required: ['dung', 'nghia'] } },
    { name: 'ket_thuc_luyen', description: 'End the practice after saying goodbye.' }, ...LENH_AI[0].functionDeclarations.filter(f => ['doi_cam_xuc', 'dung_lai'].includes(f.name))] }];

  // ---------- 3. Buổi luyện ----------
  function batDau(chuDe, muc) {
    if (CD[chuDe]) S.cd = chuDe; if (MUC[muc]) S.muc = muc; luu(); if (!cd.khoa.trim()) { mo(); $('taloi').textContent = 'Cần dán khóa Gemini ở Cài đặt, mục AI thì mới luyện nói được.'; return false; }
    if (!navigator.onLine) { mo(); $('taloi').textContent = 'Đang mất mạng nên chưa luyện nói được.'; return false; }
    dongKhac(); dong(); bat = true; daMo = false; tu = Date.now(); suaBuoi = 0; document.body.classList.add('dangta'); if (live.bat) { bao('Đang chuyển sang tiếng Anh…', 0); noiLaiLive(); } else batLive(); return true;
  }
  function sanSang() { if (!bat || daMo) return; daMo = true; tu = Date.now(); bao(`${CD[S.cd][0]}: chờ Tí nói trước nhé!`, 3000); guiChu('[Robot] The learner is ready. Greet them in one short sentence and start the situation with one easy question.'); }
  function het() {                                                                               // tatLive gọi khi cuộc trò chuyện ngừng
    if (!bat) return; bat = false; document.body.classList.remove('dangta'); anThe(); const p = daMo ? (Date.now() - tu) / 6e4 : 0; S.nk = Object.fromEntries(Object.entries({ ...S.nk, [ngay()]: (S.nk[ngay()] || 0) + p }).slice(-30)); luu(); if (p >= .5) { vuaXong = { p: Math.max(1, Math.round(p)), sua: suaBuoi }; mo(); }
  }
  function dongKhac() { if (beCa.mo) beCa.lenh('dong'); dongHo.dong(); thuAo.dong(); hocBai.dong(); canhDien.dong(); $('bang').hidden = true; }

  // ---------- 4. Thẻ câu ----------
  function the(a) {
    const dung = String(a.dung || '').trim().slice(0, 160), nghia = String(a.nghia || '').trim().slice(0, 160), sai = String(a.sai || '').trim().slice(0, 160); if (!dung) return 'Missing sentence.'; const o = $('tathe'); o.replaceChildren(); const them = (t, c, l) => { const e = document.createElement(t); e.textContent = c; if (l) e.className = l; o.append(e); }; if (sai) them('s', sai); them('b', dung); if (nghia) them('span', nghia); o.hidden = false; clearTimeout(the.t); the.t = setTimeout(anThe, 9000 + dung.length * 40);
    if (sai) { suaBuoi++; S.cau = [{ sai, dung, nghia }, ...S.cau.filter(x => x.dung !== dung)].slice(0, 30); luu(); } return 'Shown.';
  }
  function anThe() { clearTimeout(the.t); $('tathe').hidden = true; }
  function doc2(c) { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(c), g = speechSynthesis.getVoices().find(v => /^en[-_]US/i.test(v.lang)) || speechSynthesis.getVoices().find(v => /^en/i.test(v.lang)); u.lang = 'en-US'; u.rate = .85; if (g) u.voice = g; speechSynthesis.speak(u); }

  // ---------- 5. Bảng chọn ----------
  function chip(o, ds, chon, bam) { o.replaceChildren(...Object.entries(ds).map(([k, [ten]]) => { const b = document.createElement('button'); b.textContent = ten; b.setAttribute('aria-pressed', k === chon); b.onclick = () => { bam(k); luu(); ve(); }; return b; })); }
  function ve() {
    chip($('tamuc'), MUC, S.muc, k => S.muc = k); chip($('tacd'), CD, S.cd, k => S.cd = k); $('taloi').textContent = vuaXong ? `Giỏi lắm! Vừa luyện ${vuaXong.p} phút${vuaXong.sua ? `, sửa ${vuaXong.sua} câu. Chạm vào câu để nghe lại.` : '.'}` : phut() ? `Hôm nay đã luyện ${phut()} phút.` : '';
    $('tacau').replaceChildren(...S.cau.map((c, i) => { const h = document.createElement('div'), b = document.createElement('button'), x = document.createElement('button'), d = document.createElement('b'), n = document.createElement('small'), s = document.createElement('s'); s.textContent = c.sai; d.textContent = c.dung; n.textContent = c.nghia; b.append(s, d, n); b.setAttribute('aria-label', `Nghe câu: ${c.dung}`); b.onclick = () => doc2(c.dung); x.textContent = 'Xóa'; x.setAttribute('aria-label', `Xóa câu: ${c.dung}`); x.onclick = () => { S.cau.splice(i, 1); luu(); ve(); }; h.append(b, x); return h; })); $('tanho').hidden = !S.cau.length; $('ta').classList.toggle('xong', !!vuaXong);
  }
  function mo() { if (bat) return; dongKhac(); $('ta').hidden = false; ve(); $('ta').scrollTop = 0; } function dong() { $('ta').hidden = true; vuaXong = null; }

  // ---------- 6. Lệnh và câu nói ----------
  const timCd = s => { const q = boDau(String(s || '')); return CD[s] ? s : Object.keys(CD).find(k => q && (boDau(CD[k][0]).includes(q) || q.includes(boDau(CD[k][0]))))
    || ({ 'mon an': 'an', 'nha hang': 'an', 'gia dinh': 'nha', 'lam quen': 'chao', 'chao hoi': 'chao', 'mua': 'mua', 'duong': 'duong', 'truong': 'truong', 'thoi tiet': 'troi', 'so thich': 'thich', 'kham': 'kham', 'dien thoai': 'dt', 'tu do': 'tudo' })[['mon an', 'nha hang', 'gia dinh', 'lam quen', 'chao hoi', 'thoi tiet', 'so thich', 'dien thoai', 'tu do', 'kham', 'duong', 'truong', 'mua'].find(k => ` ${q} `.includes(` ${k} `))]; };
  function lenh(ten, a = {}) {
    if (ten === 'the_cau') return the(a); if (ten === 'ket_thuc_luyen') { const doi = async () => { await nghiMs(800); for (let i = 0; i < 60 && dangPhat(); i++) await nghiMs(200); if (bat) tatLive('See you again!'); }; doi(); return 'OK.'; }
    if (bat) return 'Đang luyện rồi.'; if (!cd.khoa.trim()) return 'Chưa có khóa AI.'; setTimeout(() => batDau(timCd(a.chu_de), a.muc), 900); return 'Đang chuyển sang chế độ tiếng Anh, đừng nói thêm.';
  }
  function nghe2(cau) { const co = (...d) => d.some(x => coTu(cau, x)); if (!co('tiếng anh') || !co('luyện', 'nói', 'giao tiếp', 'trò chuyện', 'tập')) return null; if (co('là gì', 'nghĩa là', 'nói sao', 'nói thế nào', 'như thế nào')) return null; batDau(timCd(cau.replace(/tiếng anh/i, ''))); return ''; }
  function gan() {
    if (gan.xong) return; gan.xong = true; $('tanut').onclick = () => { vuaXong = null; if (live.bat) tatLive(); mo(); }; $('tadong').onclick = dong; $('tabd').onclick = () => batDau();
    $('tagoi').onclick = () => { if (live.san) guiChu('[Robot] The learner pressed Hint. Give one easy English sentence they could say now, call the_cau with it, and invite them to say it.'); }; $('tacham').onclick = () => { if (live.san) { ngatTieng(); guiChu('[Robot] The learner pressed Repeat slowly. Say your last sentence again, slower and simpler.'); } };
  }
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan();
  return { loiDan: loiDanTA, LENH, sanSang, het, lenh, mo, dong, nghe: nghe2, get bat() { return bat; }, thu: { S, batDau, timCd } };
})();
