'use strict';
// ĐỒNG HỒ THỜI TIẾT: ảnh nền đổi theo thời tiết thật, giờ bằng số LED 7 đoạn. Dữ liệu từ Open-Meteo.com (miễn phí, không cần khóa).
// 1 Mã thời tiết | 2 Âm lịch | 3 Lấy dữ liệu | 4 Số LED | 5 Cảnh và mưa | 6 Màn hình | 7 Lệnh
const dongHo = (() => {
  // ---------- 1. Mã thời tiết WMO ----------
  // [mô tả, cảnh, biểu tượng ban ngày, biểu tượng ban đêm, mưa 0..1]
  const MA = { 0: ['trời quang', 'nang', 0, 6, 0], 1: ['ít mây', 'nang', 0, 6, 0], 2: ['có mây', 'nang', 1, 7, 0], 3: ['nhiều mây', 'may', 2, 2, 0], 45: ['sương mù', 'suong', 5, 5, 0], 48: ['sương mù', 'suong', 5, 5, 0],
    51: ['mưa phùn nhẹ', 'mua', 3, 3, .2], 53: ['mưa phùn', 'mua', 3, 3, .3], 55: ['mưa phùn dày', 'mua', 3, 3, .4], 56: ['mưa phùn lạnh', 'mua', 3, 3, .3], 57: ['mưa phùn lạnh', 'mua', 3, 3, .4], 61: ['mưa nhỏ', 'mua', 3, 3, .4], 63: ['mưa vừa', 'mua', 3, 3, .65], 65: ['mưa to', 'mua', 3, 3, 1], 66: ['mưa lạnh', 'mua', 3, 3, .5], 67: ['mưa lạnh to', 'mua', 3, 3, .9],
    71: ['tuyết nhẹ', 'may', 2, 2, 0], 73: ['tuyết rơi', 'may', 2, 2, 0], 75: ['tuyết dày', 'may', 2, 2, 0], 77: ['tuyết hạt', 'may', 2, 2, 0], 80: ['mưa rào nhẹ', 'mua', 3, 3, .5], 81: ['mưa rào', 'mua', 3, 3, .7], 82: ['mưa rào rất to', 'mua', 3, 3, 1], 85: ['mưa tuyết', 'may', 2, 2, 0], 86: ['mưa tuyết', 'may', 2, 2, 0], 95: ['có dông', 'dong', 4, 4, .8], 96: ['dông kèm mưa đá', 'dong', 4, 4, 1], 99: ['dông kèm mưa đá', 'dong', 4, 4, 1] };
  const ma = k => MA[k] || MA[3], THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'], THU2 = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], LED = [['Đỏ', '#ff2b1f'], ['Xanh lá', '#35ff5a'], ['Xanh dương', '#36b4ff'], ['Vàng', '#ffb31a']];

  // ---------- 2. Âm lịch Việt Nam (thuật toán Hồ Ngọc Đức, múi giờ 7) ----------
  const F = Math.floor, PI = Math.PI;
  function ngayJul(d, m, y) { const a = F((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3; return d + F((153 * M + 2) / 5) + 365 * Y + F(Y / 4) - F(Y / 100) + F(Y / 400) - 32045; }
  function soc(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, r = PI / 180; let J = 2415020.75933 + 29.53058868 * k + .0001178 * T2 - .000000155 * T3 + .00033 * Math.sin((166.56 + 132.87 * T - .009173 * T2) * r);
    const M = 359.2242 + 29.10535608 * k - .0000333 * T2 - .00000347 * T3, N = 306.0253 + 385.81691806 * k + .0107306 * T2 + .00001236 * T3, G = 21.2964 + 390.67050646 * k - .0016528 * T2 - .00000239 * T3, s = x => Math.sin(x * r);
    const C = (.1734 - .000393 * T) * s(M) + .0021 * s(2 * M) - .4068 * s(N) + .0161 * s(2 * N) - .0004 * s(3 * N) + .0104 * s(2 * G) - .0051 * s(M + N) - .0074 * s(M - N) + .0004 * s(2 * G + M) - .0004 * s(2 * G - M) - .0006 * s(2 * G + N) + .001 * s(2 * G - N) + .0005 * s(2 * N + M);
    const d = T < -11 ? .001 + .000839 * T + .0002261 * T2 - .00000845 * T3 - .000000081 * T * T3 : -.000278 + .000265 * T + .000262 * T2; return F(J + C - d + .5 + 7 / 24);
  }
  function kinhDo(j) { const T = (j - 2451545.5 - 7 / 24) / 36525, T2 = T * T, r = PI / 180, M = 357.5291 + 35999.0503 * T - .0001559 * T2 - .00000048 * T * T2, L0 = 280.46645 + 36000.76983 * T + .0003032 * T2, D = (1.9146 - .004817 * T - .000014 * T2) * Math.sin(r * M) + (.019993 - .000101 * T) * Math.sin(2 * r * M) + .00029 * Math.sin(3 * r * M); let L = (L0 + D) * r; L -= PI * 2 * F(L / (PI * 2)); return F(L / PI * 6); }
  function thang11(y) { const k = F((ngayJul(31, 12, y) - 2415021) / 29.530588853), n = soc(k); return kinhDo(n) >= 9 ? soc(k - 1) : n; }
  function amLich(d, m, y) {
    const j = ngayJul(d, m, y), k = F((j - 2415021.076998695) / 29.530588853); let dau = soc(k + 1); if (dau > j) dau = soc(k); let a = thang11(y), b = a, nam; if (a >= dau) { nam = y; a = thang11(y - 1); } else { nam = y + 1; b = thang11(y + 1); }
    const ngay = j - dau + 1, lech = F((dau - a) / 29); let nhuan = false, thang = lech + 11; if (b - a > 365) { const K = F((a - 2415021.076998695) / 29.530588853 + .5); let i = 1, truoc, c = kinhDo(soc(K + i)); do { truoc = c; i++; c = kinhDo(soc(K + i)); } while (c !== truoc && i < 14); const nh = i - 1; if (lech >= nh) { thang = lech + 10; nhuan = lech === nh; } }
    if (thang > 12) thang -= 12; if (thang >= 11 && lech < 4) nam--; return { ngay, thang, nam, nhuan, ten: ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'][(nam + 6) % 10] + ' ' + ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'][(nam + 8) % 12] };
  }

  // ---------- 3. Lấy dữ liệu ----------
  const luu = { noi: { ten: 'Cần Thơ', lat: 10.03, lon: 105.78 }, led: 0, dl: null, luc: 0, ...doc('robot.dongho', {}) }; let dangLay = null, loi = '', hong = 0;
  function lay(ep) {
    if (!ep && luu.dl && Date.now() - luu.luc < 15 * 6e4) return Promise.resolve(true); if (dangLay) return dangLay; const { lat, lon } = luu.noi, huy = new AbortController(), h = setTimeout(() => huy.abort(), 20000);
    return dangLay = fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&forecast_hours=12&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&forecast_days=5&timezone=auto`, { signal: huy.signal })
      .then(r => { if (!r.ok) throw new Error('máy chủ thời tiết bận'); return r.json(); }).then(d => { if (!d.current || !d.daily) throw new Error('dữ liệu lạ'); luu.dl = d; luu.luc = Date.now(); loi = ''; hong = 0; ghi('robot.dongho', luu); return true; })
      .catch(e => { console.warn(e); loi = !navigator.onLine ? 'Đang không có mạng.' : `Chưa lấy được thời tiết (${e.name === 'AbortError' ? 'mạng chậm' : e.message}). Đang thử lại…`; if (mo && ++hong <= 5) setTimeout(() => mo && lay(), 4000 * hong); return false; }).finally(() => { clearTimeout(h); dangLay = null; if (mo) veThoiTiet(); });
  }
  const cu = () => luu.dl && Date.now() - luu.luc > 3 * 36e5;                       // quá 3 giờ thì báo là số liệu cũ
  const gioDP = s => +s.slice(11, 13), laDem = () => { const g = new Date().getHours(); return luu.dl && !cu() ? !luu.dl.current.is_day : g < 6 || g >= 18; };
  // Còn mưa trong 6 giờ tới không, bắt đầu lúc nào
  function sapMua() { const h = luu.dl?.hourly; if (!h || cu()) return null; const n = new Date(), nay = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, 0)}-${String(n.getDate()).padStart(2, 0)}T${String(n.getHours()).padStart(2, 0)}`; let dem = 0; for (let i = 0; i < h.time.length; i++) { if (h.time[i].slice(0, 13) <= nay) continue; if (++dem > 6) break; if (h.precipitation_probability[i] >= 50) return { gio: gioDP(h.time[i]), kn: h.precipitation_probability[i] }; } return null; }
  function loiKhuyen() {
    const c = luu.dl.current, m = ma(c.weather_code), s = sapMua(); if (m[1] === 'dong') return 'Có dông, tránh ra chỗ trống và cây cao.'; if (m[4] > 0) return 'Ra ngoài nhớ mang áo mưa.'; if (s) return `Khoảng ${s.gio} giờ có thể mưa (${s.kn}%), nhớ mang áo mưa.`;
    if (c.apparent_temperature >= 38) return 'Rất nóng, nhớ uống nhiều nước và tránh nắng.'; if (m[1] === 'suong') return 'Sương mù, đi đường nhớ bật đèn.'; if (c.temperature_2m <= 20) return 'Trời se lạnh, nhớ mặc ấm.'; return laDem() ? 'Trời đêm dễ chịu, nghỉ ngơi nhé.' : 'Thời tiết ổn để ra ngoài.';
  }

  // ---------- 4. Số LED 7 đoạn ----------
  //        a     b     c     d     e     f     g
  const DOAN = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  function veSo(g, x, y, w, h, so, mau) {
    const d = w * .2, k = d * .1, m = h / 2, ngang = (X, Y) => [[X + d / 2 + k, Y], [X + d + k, Y - d / 2], [X + w - d - k, Y - d / 2], [X + w - d / 2 - k, Y], [X + w - d - k, Y + d / 2], [X + d + k, Y + d / 2]], doc2 = (X, Y, l) => [[X, Y + k], [X + d / 2, Y + d / 2 + k], [X + d / 2, Y + l - d / 2 - k], [X, Y + l - k], [X - d / 2, Y + l - d / 2 - k], [X - d / 2, Y + d / 2 + k]];
    const o = d / 2, H = h - d, P = { a: ngang(x, y + o), g: ngang(x, y + m), d: ngang(x, y + h - o), f: doc2(x + o, y + o, H / 2), b: doc2(x + w - o, y + o, H / 2), e: doc2(x + o, y + m, H / 2), c: doc2(x + w - o, y + m, H / 2) }, bat = so == null ? '' : DOAN[so];
    for (const vong of [0, 1]) for (const c in P) { const sang = bat.includes(c); if (sang !== !!vong) continue; g.beginPath(); P[c].forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.shadowColor = mau; g.shadowBlur = sang ? d * 1.1 : 0; g.globalAlpha = sang ? 1 : .09; g.fillStyle = mau; g.fill(); if (sang) { g.shadowBlur = 0; g.globalAlpha = .35; g.fillStyle = '#fff'; g.save(); g.clip(); g.lineWidth = d * .25; g.strokeStyle = '#fff'; const q = P[c].reduce((s, [a, b]) => [s[0] + a / 6, s[1] + b / 6], [0, 0]); g.beginPath(); P[c].forEach(([a, b], i) => { const X = q[0] + (a - q[0]) * .5, Y = q[1] + (b - q[1]) * .5; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.fill(); g.restore(); } g.globalAlpha = 1; }
  }
  let giayCu = -1;
  function veLed(ep) {
    const n = new Date(); if (!ep && n.getSeconds() === giayCu) return; giayCu = n.getSeconds(); const c = $('dhled'), W = c.clientWidth, H = c.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!W) return; if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = W * d; c.height = H * d; }
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); const mau = LED[luu.led][1], ti = .56, h = Math.min(H * .9, W / (4 * ti + 3 * ti * .22 + ti * .5 + 2 * ti * .42 + ti * .5)), w = h * ti, k = w * .22, ho = w * .5, hs = h * .42, ws = hs * ti, rong = 4 * w + 2 * k + ho + k * 1.4 + 2 * ws + ws * .22; g.save(); g.translate((W - rong) / 2 + h * .05, (H - h) / 2); g.transform(1, 0, -.08, 1, h * .04, 0);
    const G = n.getHours(), P = n.getMinutes(), S = n.getSeconds(); let x = 0; veSo(g, x, 0, w, h, G / 10 | 0, mau); x += w + k; veSo(g, x, 0, w, h, G % 10, mau); x += w; for (const y of [.3, .7]) { const r = w * .095; g.globalAlpha = S % 2 ? .09 : 1; g.shadowColor = mau; g.shadowBlur = S % 2 ? 0 : r * 2; g.fillStyle = mau; g.beginPath(); g.arc(x + ho / 2, h * y, r, 0, 7); g.fill(); g.shadowBlur = 0; g.globalAlpha = 1; } x += ho; veSo(g, x, 0, w, h, P / 10 | 0, mau); x += w + k; veSo(g, x, 0, w, h, P % 10, mau); x += w + k * 1.4; veSo(g, x, h - hs, ws, hs, S / 10 | 0, mau); x += ws * 1.22; veSo(g, x, h - hs, ws, hs, S % 10, mau); g.restore();
    c.setAttribute('aria-label', `${G} giờ ${P} phút`); if (ep || S === 0) veNgay(n);
  }
  function veNgay(n = new Date()) { const a = amLich(n.getDate(), n.getMonth() + 1, n.getFullYear()); $('dhngay').textContent = `${THU[n.getDay()]}, ${n.getDate()}/${n.getMonth() + 1}/${n.getFullYear()} · Âm lịch ${a.ngay}/${a.thang}${a.nhuan ? ' nhuận' : ''} ${a.ten}`; $('dhngay').style.color = LED[luu.led][1]; }

  // ---------- 5. Cảnh, mưa và chớp ----------
  let canh = '', lop = 0, mua = 0, gio = 0, giot = [], raf = 0, truoc = 0, chop = 0, chopSau = 4, ep = null;
  function doiCanh(ten) { if (ten === canh) return; canh = ten; const i = new Image(); i.onload = () => { if (ten !== canh) return; lop ^= 1; const a = $('dhnen' + lop), b = $('dhnen' + (lop ^ 1)); a.style.backgroundImage = `url(${i.src})`; a.style.opacity = 1; b.style.opacity = 0; }; i.onerror = () => { canh = ''; }; i.src = `troi/${ten}.webp`; }
  function chinhCanh() {
    const dem = ep ? ep.dem : laDem(), k = ep ? ep.ma : luu.dl && !cu() ? luu.dl.current.weather_code : 1, m = ma(k); doiCanh(dem && m[1] !== 'dong' ? 'dem' : m[1]); mua = m[4]; gio = kep((luu.dl?.current.wind_speed_10m || 5) / 60, .05, .6) + (m[1] === 'dong' ? .3 : 0);
    const n = new Date(), p = s => (new Date(s) - n) / 6e4, D = luu.dl?.daily; let rang = 0; if (!ep && D && !cu()) for (const s of [D.sunrise[0], D.sunset[0]]) rang = Math.max(rang, 1 - Math.abs(p(s)) / 40);
    $('dhphu').style.background = dem ? (m[1] === 'nang' ? 'none' : m[1] === 'suong' ? 'rgba(150,165,185,.35)' : m[1] === 'dong' ? 'rgba(0,4,14,.5)' : 'linear-gradient(rgba(22,28,40,.86) 0 38%,rgba(12,18,30,.35) 75%)') : rang > 0 && m[1] !== 'dong' ? `linear-gradient(rgba(255,120,40,${.45 * rang}),rgba(255,170,90,${.2 * rang}))` : 'none';
  }
  function khung(n) {
    if (!mo) return; raf = requestAnimationFrame(khung); if (n - truoc < 33) return; const dt = Math.min(.1, (n - truoc) / 1000); truoc = n; veLed(); const c = $('dhmua'), W = innerWidth, H = innerHeight, g = c.getContext('2d'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; giot = []; }
    if (!mua && !giot.length && !chop) return; g.clearRect(0, 0, W, H); const so = mua * W * H / 1500; while (giot.length < so) giot.push({ x: Math.random() * W * 1.3 - W * .15, y: -Math.random() * H, z: .4 + Math.random() * .6 }); g.strokeStyle = 'rgba(215,232,250,.42)'; g.lineWidth = 1.1; g.beginPath();
    for (const p of giot) { const v = 900 * p.z; p.y += v * dt; p.x += v * gio * dt * .5; const l = 17 * p.z; g.moveTo(p.x, p.y); g.lineTo(p.x - l * gio * .5, p.y - l); if (p.y > H) { if (giot.length > so + 1) p.het = true; else { p.y = -20; p.x = Math.random() * W * 1.3 - W * .15; } } } g.stroke(); giot = giot.filter(p => !p.het);
    if (canh === 'dong') { if ((chopSau -= dt) < 0) { chop = 1; chopSau = 4 + Math.random() * 9; } } if (chop > 0) { g.fillStyle = `rgba(225,232,255,${.55 * chop * (Math.random() * .5 + .5)})`; g.fillRect(0, 0, W, H); chop = chop < .05 ? 0 : chop - dt * 3.2; if (!chop) g.clearRect(0, 0, W, H); }
  }

  // ---------- 6. Màn hình ----------
  let mo = false, dem15 = 0, anLuc = 0;
  const bt = (i, c = '') => `<i class="dhbt ${c}" style="background-position:${i % 3 * 50}% ${(i / 3 | 0) * 50}%"></i>`, d0 = x => Math.round(x);
  function veThoiTiet() {
    chinhCanh(); const D = luu.dl; $('dhnoi').textContent = luu.noi.ten; if (!D) { $('dhnay').innerHTML = ''; $('dhkhuyen').textContent = loi || 'Đang lấy thời tiết…'; $('dhdubao').replaceChildren(); return; }
    const c = D.current, m = ma(c.weather_code); $('dhnay').innerHTML = `${bt(m[c.is_day ? 2 : 3], 'to')}<b>${d0(c.temperature_2m)}°</b><span>${m[0][0].toUpperCase() + m[0].slice(1)}<br><small>Cảm giác ${d0(c.apparent_temperature)}°</small><br><small>Ẩm ${d0(c.relative_humidity_2m)}% · Gió ${d0(c.wind_speed_10m)} km/h</small></span>`;
    $('dhkhuyen').textContent = cu() ? `Số liệu cũ, lấy lúc ${new Date(luu.luc).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric' })}. ${loi}` : loiKhuyen();
    $('dhdubao').innerHTML = D.daily.time.slice(1, 5).map((s, i) => { const [Y, M, N] = s.split('-').map(Number), k = i + 1; return `<div><span>${i ? THU2[new Date(Y, M - 1, N).getDay()] : 'Mai'}</span>${bt(ma(D.daily.weather_code[k])[2])}<b>${d0(D.daily.temperature_2m_max[k])}°</b><small>${d0(D.daily.temperature_2m_min[k])}°</small><small class="m">${D.daily.precipitation_probability_max[k] ?? 0}%</small></div>`; }).join('');
  }
  function hienNut() { clearTimeout(anLuc); $('dh').classList.remove('an'); anLuc = setTimeout(() => { if ($('dhchon').hidden) $('dh').classList.add('an'); }, 6000); }
  function moDh() { hienNut(); if (mo) return; if (beCa.mo) beCa.lenh('dong'); thuAo.dong(); hocBai.dong(); dungHan(); mo = true; $('bang').hidden = true; $('dh').hidden = false; document.body.classList.add('xemca'); veThoiTiet(); veLed(true); lay(); clearInterval(dem15); dem15 = setInterval(() => { lay(); chinhCanh(); }, 6e4); truoc = 0; raf = requestAnimationFrame(khung); }
  function dong() { if (!mo) return; mo = false; ep = null; cancelAnimationFrame(raf); clearInterval(dem15); clearTimeout(anLuc); $('dh').hidden = $('dhchon').hidden = true; document.body.classList.remove('xemca'); }
  async function tim() {
    const q = $('dho').value.trim(); if (q.length < 2) return $('dhtt').textContent = 'Nhập tên tỉnh, huyện hoặc thành phố.'; $('dhtt').textContent = 'Đang tìm…'; $('dhds').replaceChildren();
    try {
      const hoi = async t => (await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(t)}&count=6&language=vi`)).json()).results || []; let ds = await hoi(q); if (!ds.length) ds = await hoi(boDau(q)); $('dhtt').textContent = ds.length ? '' : 'Không tìm thấy nơi này.';
      $('dhds').append(...ds.map(r => { const b = document.createElement('button'); b.textContent = [r.name, r.admin1, r.country].filter((x, i, a) => x && a.indexOf(x) === i).join(', '); b.onclick = () => chonNoi(r.name, r.latitude, r.longitude); return b; }));
    } catch { $('dhtt').textContent = 'Không tìm được, kiểm tra mạng.'; }
  }
  function chonNoi(ten, lat, lon) { luu.noi = { ten, lat: +lat.toFixed(2), lon: +lon.toFixed(2) }; luu.dl = null; luu.luc = 0; ghi('robot.dongho', luu); $('dhchon').hidden = true; hienNut(); veThoiTiet(); lay(true); }

  // ---------- 7. Lệnh cho giọng nói và AI ----------
  function ke() {
    const D = luu.dl, n = new Date(), a = amLich(n.getDate(), n.getMonth() + 1, n.getFullYear()), gio2 = `Bây giờ là ${n.getHours()} giờ ${n.getMinutes()} phút, ${THU[n.getDay()]} ngày ${n.getDate()} tháng ${n.getMonth() + 1} năm ${n.getFullYear()}, âm lịch ngày ${a.ngay} tháng ${a.thang}${a.nhuan ? ' nhuận' : ''} năm ${a.ten}.`; if (!D) return gio2 + ' Chưa có số liệu thời tiết. ' + loi;
    const c = D.current, T = D.daily, h = D.hourly; return `${gio2} Thời tiết ${luu.noi.ten}${cu() ? ` (số liệu cũ từ ${new Date(luu.luc).toLocaleString('vi-VN')})` : ''}: ${ma(c.weather_code)[0]}, ${d0(c.temperature_2m)} độ, cảm giác ${d0(c.apparent_temperature)} độ, độ ẩm ${d0(c.relative_humidity_2m)}%, gió ${d0(c.wind_speed_10m)} km/h. Vài giờ tới: ${h.time.slice(0, 12).filter((_, i) => i % 3 === 0).map((s, i) => `${gioDP(s)} giờ ${ma(h.weather_code[i * 3])[0]} ${d0(h.temperature_2m[i * 3])} độ, khả năng mưa ${h.precipitation_probability[i * 3] ?? 0}%`).join('; ')}. Dự báo: ${T.time.map((s, i) => `${i === 0 ? 'hôm nay' : i === 1 ? 'ngày mai' : s.slice(8) + '/' + s.slice(5, 7)} ${ma(T.weather_code[i])[0]}, ${d0(T.temperature_2m_min[i])} đến ${d0(T.temperature_2m_max[i])} độ, khả năng mưa ${T.precipitation_probability_max[i] ?? 0}%`).join('; ')}. Mặt trời mọc ${T.sunrise[0].slice(11)}, lặn ${T.sunset[0].slice(11)}. ${loiKhuyen()}`;
  }
  async function lenh(viec) { if (viec === 'dong') { dong(); return 'Đã đóng đồng hồ.'; } if (viec === 'mo') moDh(); await lay(); return ke(); }
  async function noiNgan() { moDh(); if (!luu.dl) await lay(); const D = luu.dl; if (!D) return loi || 'Mình chưa xem được thời tiết.'; const c = D.current; return `${luu.noi.ten} ${cu() ? 'lần xem trước ' : 'đang '}${ma(c.weather_code)[0]}, ${d0(c.temperature_2m)} độ. ${cu() ? '' : loiKhuyen()}`; }
  function gan() {
    if (gan.xong) return; gan.xong = true; $('dongho').onclick = () => { moDh(); if (live.san) lenh('xem').then(k => nhanLiveRang('Người dùng vừa mở đồng hồ thời tiết trên màn hình của bạn. ' + k + ' Hãy nói một câu ngắn về thời tiết.')); };
    $('dh').addEventListener('pointerdown', hienNut); $('dhthoat').onclick = dong; $('dhbnoi').onclick = () => $('noi').click(); $('dhmau').onclick = () => { luu.led = (luu.led + 1) % LED.length; ghi('robot.dongho', luu); veLed(true); };
    $('dhdoi').onclick = () => { $('dhchon').hidden = false; $('dhtt').textContent = `Đang xem: ${luu.noi.ten}`; $('dhds').replaceChildren(); }; $('dhdong2').onclick = () => { $('dhchon').hidden = true; hienNut(); }; $('dhtim').onclick = tim; $('dho').onkeydown = e => { if (e.key === 'Enter') tim(); };
    $('dhgps').onclick = () => { $('dhtt').textContent = 'Đang xác định vị trí…'; navigator.geolocation?.getCurrentPosition(p => chonNoi('Vị trí của máy', p.coords.latitude, p.coords.longitude), () => $('dhtt').textContent = 'Chưa được cấp quyền vị trí. Hãy tìm theo tên.', { timeout: 10000 }); };
  }
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan(); addEventListener('resize', () => { if (mo) veLed(true); });
  return { veSo, lenh, noiNgan, ke, dong, get mo() { return mo; }, thu: { amLich, luu, veLed, ep(k, dem) { ep = k == null ? null : { ma: k, dem }; chinhCanh(); }, get canh() { return canh; } } };
})();
