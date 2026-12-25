'use strict';
// CÔ GIÁO TIẾNG ANH: dùng chung phần trò chuyện trực tiếp, thêm lời dặn riêng, bảng từ và sổ từ ôn lại theo ngày.
const tiengAnh = (() => {
  const LOP = {
    'Mới bắt đầu': ['Greetings', 'Introducing yourself', 'Family', 'Numbers and time', 'Food and drink', 'Daily routine', 'At home', 'Weather'],
    'Cơ bản': ['Work and jobs', 'Hobbies', 'Shopping', 'Asking for directions', 'At a restaurant', 'Health', 'Travel', 'Festivals in Viet Nam'],
    'Khá': ['Telling a story', 'Giving opinions', 'Technology in daily life', 'Environment', 'Education', 'News and media', 'Future plans', 'Solving a problem'],
    'Dạy học và STEM': ['Classroom English', 'Explaining a physics experiment', 'Describing a robot', 'Sensors and IoT', '3D printing', 'Presenting a project', 'Answering judges’ questions', 'Writing an email to a partner'] };
  const KIEU = {
    tu: ['Học từ mới', 'Dạy 5 từ mới của chủ đề, từng từ một: gọi bang_tu, đọc mẫu hai lần, mời người học đọc theo, nhận xét, rồi mời đặt một câu ngắn với từ đó. Xong một từ mới sang từ tiếp theo.'],
    noi: ['Trò chuyện', 'Trò chuyện về chủ đề, mỗi lần chỉ hỏi một câu tiếng Anh ngắn. Khi người học nói sai, nói lại câu đúng một lần, mời nói lại, rồi hỏi tiếp. Gọi bang_tu khi có từ mới đáng nhớ.'],
    vai: ['Đóng vai', 'Đặt một tình huống đời thường hợp chủ đề và đóng vai cùng người học. Nói rõ hai vai bằng tiếng Việt trước khi bắt đầu, sau đó diễn bằng tiếng Anh. Sửa lỗi nhẹ nhàng sau mỗi lượt.'],
    am: ['Luyện phát âm', 'Luyện phát âm bằng từ và câu ngắn của chủ đề, chú ý âm cuối, âm s, z, th, sh, ch và trọng âm, là những chỗ người Việt hay sai. Mỗi lần một từ hoặc câu: gọi bang_tu, đọc mẫu, nghe người học đọc, chỉ đúng một chỗ cần sửa.'],
    on: ['Ôn từ cũ', 'Ôn các từ trong danh sách từ cần ôn: nói nghĩa tiếng Việt, mời người học nói từ tiếng Anh. Chỉ gọi bang_tu sau khi người học đã trả lời. Mỗi từ xong thì gọi nhan_xet.'] };
  const CONG_CU = [{ functionDeclarations: [
    { name: 'bang_tu', description: 'Hiện một từ hoặc câu tiếng Anh lên màn hình và cất vào sổ từ. Gọi trước khi đọc mẫu.', parameters: { type: 'OBJECT', properties: {
      tu: { type: 'STRING', description: 'từ hoặc câu tiếng Anh' }, phien_am: { type: 'STRING', description: 'phiên âm IPA' }, nghia: { type: 'STRING', description: 'nghĩa tiếng Việt' }, vi_du: { type: 'STRING', description: 'một câu ví dụ tiếng Anh ngắn' } }, required: ['tu', 'nghia'] } },
    { name: 'nhan_xet', description: 'Hiện nhận xét sau khi người học đọc hoặc nói. Chấm đúng theo những gì nghe được, không chấm cao cho vui.', parameters: { type: 'OBJECT', properties: {
      tu: { type: 'STRING', description: 'từ hoặc câu vừa luyện' }, sao: { type: 'INTEGER', description: '3: tốt; 2: hiểu được, còn lỗi nhỏ; 1: cần nói lại' }, meo: { type: 'STRING', description: 'một lời khuyên tiếng Việt rất ngắn' }, cau_dung: { type: 'STRING', description: 'câu tiếng Anh đúng, nếu người học nói sai' } }, required: ['sao'] } },
    { name: 'ket_thuc_buoi', description: 'Gọi khi người học muốn nghỉ hoặc bài đã xong. Kết quả trả về số liệu buổi học để tổng kết.' },
    { name: 'dung_lai', description: 'Dừng mọi chuyển động của robot ngay.' }] }];
  const NGAY = 864e5, HAN = [0, 1, 3, 7, 14, 30];
  const tl = { lop: 'Cơ bản', kieu: 'tu', chude: '', ten: '', ghichu: '', ...doc('robot.hocanh', {}) };
  const so = doc('robot.sotu', {});                          // {tên người học: [{tu, ipa, vi, vd, muc, han}]}
  if (!LOP[tl.lop]) tl.lop = 'Cơ bản'; if (!KIEU[tl.kieu]) tl.kieu = 'tu';
  let hien = false, dang = false, buoi = null, xong = false;
  const cua = () => so[tl.ten] ??= [], chuan = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, '').trim();
  const canOn = () => (so[tl.ten] || []).filter(t => t.han <= Date.now()).sort((a, b) => a.han - b.han);

  // ---------- Lời dặn cho AI ----------
  function loiDanCo() {
    const on = canOn().slice(0, 12).map(t => `${t.tu} (${t.vi})`).join('; ');
    return `Bạn là cô Lily, cô giáo tiếng Anh thân thiện, kiên nhẫn, đang dạy nói một kèm một qua robot ${cd.tenrobot}. ` +
      `Người học: ${tl.ten || 'chưa biết tên'}. Người học là người lớn đi làm. Xưng "mình", gọi theo tên hoặc "bạn", nói tự nhiên như bạn đồng nghiệp. Trình độ: ${tl.lop === 'Dạy học và STEM' ? 'trung bình, cần tiếng Anh cho giáo viên và dự án khoa học kỹ thuật' : tl.lop.toLowerCase()}. Chủ đề: ${tl.chude}. ` +
      `Cách học: ${KIEU[tl.kieu][1]} ` + (tl.ghichu.trim() ? `Nội dung người học muốn luyện, ưu tiên đúng phần này: ${tl.ghichu.trim().slice(0, 1500)}. ` : '') +
      (on ? `Từ cần ôn: ${on}. ${tl.kieu === 'on' ? '' : 'Đầu buổi hỏi nhanh một hoặc hai từ trong số này. '}` : tl.kieu === 'on' ? 'Hiện chưa có từ nào tới hạn ôn, hãy nói điều đó và chuyển sang dạy từ mới. ' : '') +
      'Quy tắc: tiếng Anh nói chậm, rõ, giọng chuẩn, câu ngắn vừa trình độ. Giải thích và sửa lỗi bằng tiếng Việt ngắn gọn. Mỗi lượt nói tối đa ba câu rồi dừng cho người học nói; người học phải nói nhiều hơn bạn. Người học có thể nói tiếng Anh hoặc tiếng Việt, và cần thời gian suy nghĩ. ' +
      'Mỗi lần chỉ sửa một lỗi quan trọng nhất. Khen đúng chỗ làm được, không khen khi còn sai. Nghe không rõ thì nói là chưa nghe rõ và mời nói lại, không đoán. Sau mỗi lần người học đọc hoặc trả lời, gọi nhan_xet. Không đọc phiên âm thành tiếng, không nhắc tên công cụ. ' +
      'Lạc đề thì nhẹ nhàng kéo về bài. Tin bắt đầu bằng [Nút] là người học bấm nút trên màn hình, hãy làm theo.';
  }

  const moDau = () => buoi.tu.size ? `[Nút] Học tiếp buổi đang dở, không chào lại. Đã học: ${[...buoi.tu].slice(-8).join(', ')}. Đang luyện: ${buoi.dangHoc}.` : '[Nút] Bắt đầu buổi học: chào người học một câu rồi vào bài.';

  // ---------- Việc AI gọi ----------
  function hienTu(t) { $('tatu').textContent = t.tu; $('taipa').textContent = t.ipa ? `/${t.ipa.replace(/^[\/\[]|[\/\]]$/g, '')}/` : ''; $('tanghia').textContent = t.vi || ''; $('tavd').textContent = t.vd || ''; $('tanx').textContent = ''; $('tanx').className = ''; $('tasao').textContent = ''; $('tathe').hidden = false; $('tachao').textContent = ''; $('tabang').scrollTop = 0; coGiao.chi(5000); }
  function lam(ten, a = {}) {
    if (!dang) return 'Buổi học đã đóng.';
    if (ten === 'bang_tu') {
      const c = cua(), k = chuan(a.tu); if (!k) return 'Thiếu từ.';
      let t = c.find(x => chuan(x.tu) === k); const moi = !t;
      if (!t) { t = { tu: String(a.tu).slice(0, 120), muc: 0, han: Date.now() }; c.push(t); if (c.length > 400) c.shift(); }
      t.ipa = String(a.phien_am || t.ipa || '').slice(0, 120); t.vi = String(a.nghia || t.vi || '').slice(0, 160); t.vd = String(a.vi_du || t.vd || '').slice(0, 200);
      buoi.tu.add(k); buoi.dangHoc = k; ghi('robot.sotu', so); hienTu(t); return moi ? 'Đã hiện từ và cất vào sổ.' : 'Đã hiện từ, từ này có sẵn trong sổ.';
    }
    if (ten === 'nhan_xet') {
      const s = kep(Math.round(+a.sao) || 1, 1, 3); buoi.lan++; buoi.sao += s;
      const t = cua().find(x => chuan(x.tu) === (chuan(a.tu) || buoi.dangHoc));
      // Mỗi buổi một từ chỉ lên một bậc; nói chưa được thì mai ôn lại
      if (t) { const k = chuan(t.tu); if (s === 1) { t.muc = 0; t.han = Date.now() + NGAY / 2; } else if (s === 3 && !buoi.len.has(k)) { buoi.len.add(k); t.muc = Math.min(5, t.muc + 1); t.han = Date.now() + HAN[t.muc] * NGAY - NGAY / 4; } ghi('robot.sotu', so); }
      $('tathe').hidden = false; $('tachao').textContent = ''; $('tasao').textContent = '★'.repeat(s) + '☆'.repeat(3 - s); $('tasao').setAttribute('aria-label', `${s} trên 3 sao`);
      $('tanx').textContent = [a.cau_dung, a.meo].filter(Boolean).join(' · '); $('tanx').className = 's' + s; $('tavd').textContent = ''; $('tabang').scrollTop = 1e4; bieuCam(s > 1 ? 'vui' : 'nghe', 1200); return 'Đã hiện nhận xét.';
    }
    if (ten === 'ket_thuc_buoi') { xong = true; const k = tongKet(); return `Buổi học dài ${k.phut} phút, luyện ${k.tu} từ, ${k.lan} lượt nói, trung bình ${k.tb} trên 3 sao. Hãy tổng kết trong hai câu và chào tạm biệt.`; }
    return null;
  }
  const tongKet = () => ({ phut: Math.max(1, Math.round((Date.now() - buoi.luc) / 6e4)), tu: buoi.tu.size, lan: buoi.lan, tb: buoi.lan ? (buoi.sao / buoi.lan).toFixed(1) : '0' });

  // ---------- Màn hình ----------
  function mo() {
    if (live.bat && !dang) tatLive(); if (beCa.mo) beCa.lenh('dong'); dungHan(); $('bang').hidden = true;
    if (!dang && mucTieu?.ten) tl.ten = mucTieu.ten; ve(); hien = true; $('lop').hidden = false; document.body.classList.add('hocanh'); coGiao.mo(); veBang(); bieuCam('vui', 1800);
  }
  function veBang(chu) {
    $('tabai').textContent = `${tl.lop} · ${KIEU[tl.kieu][0]} · ${tl.chude}`; $('lop').classList.toggle('danghoc', dang); veNutNoi(); if (dang) return;
    $('tathe').hidden = true; const n = canOn().length; $('tachao').textContent = chu || `Xin chào${tl.ten ? ' ' + tl.ten : ''}! Mình là Lily. ${n ? `Hôm nay có ${n} từ cần ôn. ` : ''}Bấm "Bắt đầu" để vào bài, hoặc "Chọn bài" để đổi chủ đề.`;
  }
  function nutChon(hop, ds, ma, khi) { hop.replaceChildren(...ds.map(([k, chu]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = chu; b.setAttribute('aria-pressed', k === ma); b.onclick = () => khi(k); return b; })); }
  function ve() {
    nutChon($('talop'), Object.keys(LOP).map(k => [k, k]), tl.lop, k => { tl.lop = k; tl.chude = LOP[k][0]; ve(); });
    nutChon($('takieu'), Object.entries(KIEU).map(([k, v]) => [k, v[0]]), tl.kieu, k => { tl.kieu = k; ve(); });
    const ds = LOP[tl.lop]; if (!ds.includes(tl.chude)) tl.chude = ds[0];
    $('tachude').replaceChildren(...ds.map(c => new Option(c, c, false, c === tl.chude)));
    if (document.activeElement !== $('taten')) $('taten').value = tl.ten; $('taghi').value = tl.ghichu;
    const c = so[tl.ten] || []; $('tahan').textContent = c.length ? `${c.length} từ trong sổ, ${canOn().length} từ tới hạn ôn.` : 'Từ đã học sẽ được cất vào sổ để ôn lại.';
    ghi('robot.hocanh', tl);
  }
  async function batDau() {
    if (!cd.khoa.trim()) return veBang('Cần khóa Gemini để học. Thoát ra, vào Cài đặt, mục AI để dán khóa nhé.');
    dungHan(); if (live.bat) tatLive(); buoi = { luc: Date.now(), tu: new Set(), len: new Set(), lan: 0, sao: 0, dangHoc: '' }; dang = true; xong = false;
    $('tathe').hidden = true; $('tachao').textContent = 'Cô Lily đang vào lớp…'; veBang(); await batLive();
  }
  function ngung() {                              // hết buổi học nhưng vẫn ở trong lớp
    if (!dang) return; const k = tongKet(), co = buoi.lan || buoi.tu.size; dang = false; if (live.bat) tatLive();
    veBang(co ? `Hôm nay: ${k.phut} phút, ${k.tu} từ, ${k.lan} lượt nói, trung bình ${k.tb}/3 sao. Hẹn gặp lại!` : ''); bieuCam('vui', 2000);
  }
  function thoat() { if (dang) return ngung(); hien = false; coGiao.dong(); $('lop').hidden = true; $('ta').hidden = $('tasohop').hidden = true; document.body.classList.remove('hocanh'); bao(''); }
  function nut(chu) { if (!live.san) return bao('Chạm "Nói tiếp" để nối lại với cô.', 3500); ngatTieng(); live.phuDe = ''; live.hoatDong = performance.now(); guiChu('[Nút] ' + chu); }
  function docAnh(chu) { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(chu); u.lang = 'en-US'; u.rate = .85; const g = speechSynthesis.getVoices().find(v => /^en[-_]US/i.test(v.lang)) || speechSynthesis.getVoices().find(v => /^en/i.test(v.lang)); if (g) u.voice = g; speechSynthesis.speak(u); }
  function moSo() {
    const c = so[tl.ten] || []; $('tasods').replaceChildren(...[...c].reverse().map(t => {
      const li = document.createElement('li'), n = document.createElement('button'), s = document.createElement('span'), x = document.createElement('button');
      n.textContent = 'Nghe'; n.onclick = () => docAnh(t.tu); const b = document.createElement('b'); b.textContent = t.tu; s.append(b, ` ${t.ipa ? '/' + t.ipa.replace(/^[\/\[]|[\/\]]$/g, '') + '/' : ''} ${t.vi}${t.muc >= 4 ? ' · đã thuộc' : t.han <= Date.now() ? ' · cần ôn' : ''}`);
      x.textContent = 'Xóa'; x.onclick = () => { c.splice(c.indexOf(t), 1); ghi('robot.sotu', so); moSo(); }; li.append(n, s, x); return li; }));
    if (!c.length) { const li = document.createElement('li'); li.textContent = 'Sổ còn trống.'; $('tasods').append(li); }
    $('tasohop').hidden = false;
  }
  // Cô chào xong thì tự đóng buổi học
  let imTu = 0; setInterval(() => { if (!dang || !xong) return imTu = 0; if (dangPhat()) imTu = performance.now(); else if (imTu ? performance.now() - imTu > 3000 : (imTu = performance.now() + 9000, false)) ngung(); }, 500);

  $('hocanh').onclick = () => mo(); $('tachon').onclick = () => { ve(); $('ta').hidden = false; }; const nhanForm = () => { tl.ten = $('taten').value.trim(); tl.ghichu = $('taghi').value; ghi('robot.hocanh', tl); $('ta').hidden = true; veBang(); }; $('tadong').onclick = nhanForm; $('tabat').onclick = () => { nhanForm(); batDau(); }; $('taso').onclick = moSo; $('tasodong').onclick = () => $('tasohop').hidden = true;
  $('tachude').onchange = e => { tl.chude = e.target.value; ghi('robot.hocanh', tl); }; $('taten').onchange = e => { tl.ten = e.target.value.trim(); ve(); }; $('taghi').onchange = e => { tl.ghichu = e.target.value; ghi('robot.hocanh', tl); };
  $('tathoat').onclick = thoat; $('tanoi').onclick = () => !dang ? batDau() : live.bat ? tatLive('Tạm nghỉ. Chạm "Nói tiếp" khi sẵn sàng.') : batLive();
  $('talai').onclick = () => nut('Đọc lại câu tiếng Anh vừa rồi, thật chậm và rõ.'); $('tagoiy').onclick = () => nut('Mình chưa biết trả lời, gợi ý cho mình một câu mẫu ngắn.'); $('tadich').onclick = () => nut('Giải thích câu vừa rồi bằng tiếng Việt.');
  $('tatiep').onclick = () => nut('Sang phần tiếp theo.'); $('tathe').onclick = () => { if (!dangPhat() && !live.bat) docAnh($('tatu').textContent); };
  document.addEventListener('visibilitychange', () => { if (hien) document.hidden ? coGiao.dong() : coGiao.mo(); });
  return { mo, batDau, get hien() { return hien; }, thoat, lam, loiDan: loiDanCo, moDau, CONG_CU, KIEU, get dang() { return dang; }, get so() { return so; }, get tl() { return tl; } };
})();
