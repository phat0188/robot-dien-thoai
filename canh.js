'use strict';
// CẢNH DIỄN: đồ vật vẽ quanh đôi mắt, mắt vẫn do matti.js vẽ.
// 1 Trạng thái | 2 Âm thanh | 3 Cáu giận: pháo nước | 4 Sinh nhật | 5 Làm việc | 6 Khung hình | 7 Chạm, lệnh, câu nói
const canhDien = (() => {
  // ---------- 1. Trạng thái ----------
  const TD = Math.PI * 2, s = Math.sin, muot = x => { x = kep(x, 0, 1); return x * x * (3 - 2 * x); }, nay = x => { x = kep(x, 0, 1); return 1 - Math.pow(1 - x, 3) * Math.cos(x * 7); }, ngau = (a, b) => a + Math.random() * (b - a);
  let g, W = 200, H = 100, dv = 1, t = 0, ten = '', vao = 0, ra = 0, hien = 0, luot = 0;       // ten: cảnh đang diễn; ra: lúc bắt đầu rút đồ; luot: tăng khi đổi cảnh để việc hẹn trước tự bỏ
  const dang = () => ten && !ra ? ten : '', nen = () => matTi.dang;
  function mo(x) { if (ten === x && !ra) return false; tatMic(); luot++; ten = x; vao = t; ra = 0; hien = 0; document.body.classList.toggle('cocanh', x !== 'gian'); return true; }
  function dong() { if (!ten || ra) return; tatMic(); luot++; ra = t || .001; document.body.classList.remove('cocanh'); }

  // ---------- 2. Âm thanh ----------
  let am = null; addEventListener('pointerdown', () => { try { am ??= new AudioContext(); am.resume(); } catch {} }, true);
  function not(f, luc, dai, to = .12) { const o = am.createOscillator(), v = am.createGain(), a = am.currentTime + luc; o.type = 'triangle'; o.frequency.value = f; v.gain.setValueAtTime(0, a); v.gain.linearRampToValueAtTime(to, a + .02); v.gain.exponentialRampToValueAtTime(.001, a + dai); o.connect(v).connect(am.destination); o.start(a); o.stop(a + dai + .05); }
  function xit(dai = .25, tan = 900, to = .16) { if (!am) return; const n = am.sampleRate * dai | 0, b = am.createBuffer(1, n, am.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const o = am.createBufferSource(), l = am.createBiquadFilter(), v = am.createGain(); o.buffer = b; l.type = 'bandpass'; l.frequency.value = tan; v.gain.value = to; o.connect(l).connect(v).connect(am.destination); o.start(); }
  const BAI = [[0, .75], [0, .25], [2, 1], [0, 1], [5, 1], [4, 2], [0, .75], [0, .25], [2, 1], [0, 1], [7, 1], [5, 2], [0, .75], [0, .25], [12, 1], [9, 1], [5, 1], [4, 1], [2, 1], [10, .75], [10, .25], [9, 1], [5, 1], [7, 1], [5, 2]];
  async function nhac() { const p = .34; let x = .05; if (am) for (const [n, d] of BAI) { not(392 * Math.pow(2, n / 12), x, d * p * 1.25); x += d * p; } else x = 2; await nghiMs(x * 1000); }

  // ---------- 3. Cáu giận: chọc nhiều thì pháo nước thò ra ----------
  let choc = 0, chocLuc = -9, ngam = { x: 100, y: 50 }, dan = [], vet = [], lui = [0, 0], vuot = 0;
  const cho = i => [(i ? 1 : -1) * Math.min(W / 2 - 10, 78) + W / 2, H / 2 + 5];
  function banNuoc(i, x, y) { const [a, b] = cho(i); lui[i] = 1; dan.push({ a, b, x: kep(x, 8, W - 8), y: kep(y, 10, H - 14), p: 0 }); xit(.16, 1500, .12); }
  function toe(d) { xit(.3, 600, .2); const r = ngau(7, 10); vet.push({ x: d.x, y: d.y, r, t, q: ngau(0, 6), tia: [...Array(9)].map((_, i) => [i / 9 * TD + ngau(-.2, .2), ngau(.9, 1.6), ngau(.16, .32)]), chay: [...Array(4)].map(() => [ngau(-.8, .8), ngau(1.2, 4), ngau(.7, 1.5)]) }); if (vet.length > 12) vet.shift(); }
  function bi(x, y) {                                                                          // bị chọc một cái
    if (t - chocLuc > 5) choc = Math.min(choc, 1); chocLuc = t; choc++; ngam = { x, y }; navigator.vibrate?.(25);
    if (dang() === 'gian') { banNuoc(x > W / 2 ? 1 : 0, x, y); return; }
    if (choc < 3) { matTi.dat('la', 1800); if (!live.bat) bao('Ơ, ai chọc mình đó?', 1800); } else if (choc < 5) { matTi.dat('gian', 3500); if (!live.bat) bao(choc < 4 ? 'Đừng chọc mình nha!' : 'Mình sắp giận thật đó!', 2200); } else if (!dang()) tuc(); else matTi.dat('gian', 3500);
  }
  function tuc() {
    if (!mo('gian')) return; const l = luot; chocLuc = t; vuot = 0; if (!live.bat) bao('Hứ! Coi chừng ướt nè!', 2500);
    for (let i = 0; i < 6; i++) setTimeout(() => luot === l && banNuoc(i % 2, W / 2 + ngau(-.36, .36) * W, H / 2 + ngau(-24, 30)), 900 + i * 260);
  }
  function hetGian(chu, mat) { choc = 0; dong(); matTi.dat(mat, 2600); if (!live.bat) bao(chu, 2600); }
  function phao(i) {
    const [x0, y0] = cho(i), k = nay((t - vao) * 2) * (1 - muot((ra ? t - ra : 0) * 2.5)), ph = i ? 1 : -1, x = x0 + ph * 40 * (1 - k), q = Math.atan2(ngam.y - y0, Math.abs(ngam.x - x0) + 40) * .8;
    g.save(); g.translate(x, y0); g.scale(-ph, 1);                                             // vẽ như khẩu bên trái, nòng hướng vào giữa
    g.fillStyle = '#26343d'; hop(-16, 6, 15, 6, 2); g.fillStyle = '#3a4e5a'; g.beginPath(); g.arc(-3, 5, 5, 0, TD); g.fill();
    g.rotate(q); g.translate(-lui[i] * 3.5, 0);
    g.fillStyle = '#ff9d2e'; hop(-10, -5.5, 17, 11, 5); g.fillStyle = '#ffc163'; hop(-7, -4, 11, 2.2, 1.1); g.fillStyle = '#2fd0e8'; hop(6, -3.6, 8, 7.2, 1.6); g.fillStyle = '#0c7f95'; hop(12.4, -4.8, 3, 9.6, 1.5);
    g.fillStyle = 'rgba(190,240,255,.28)'; g.beginPath(); g.arc(-2.5, -10.5, 5.8, 0, TD); g.fill(); g.save(); g.clip(); g.fillStyle = '#39b8ff'; g.beginPath(); g.moveTo(-10, -4); for (let j = 0; j <= 8; j++) g.lineTo(-10 + j * 2, -11.5 + s(t * 7 + j) * .7 + lui[i] * 1.5); g.lineTo(6, -4); g.fill(); g.restore(); g.strokeStyle = '#d8f6ff'; g.lineWidth = .7; g.beginPath(); g.arc(-2.5, -10.5, 5.8, 0, TD); g.stroke(); g.fillStyle = '#ff9d2e'; hop(-5, -18, 5, 2.4, 1);
    g.restore();
  }
  function veNuoc(dt) {
    for (const d of dan) { d.p += dt * 2.9; const p = Math.min(1, d.p), x = d.a + (d.x - d.a) * p, y = d.b + (d.y - d.b) * p - s(p * Math.PI) * 13, r = 1.6 + p * p * 6.5; g.fillStyle = '#39b8ff'; g.beginPath(); g.arc(x, y, r, 0, TD); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .25, 0, TD); g.fill(); if (d.p >= 1) toe(d); } dan = dan.filter(d => d.p < 1);
    vet = vet.filter(v => t - v.t < 4.2); for (const v of vet) {
      const tu = t - v.t, no = nay(tu * 6), mo2 = Math.min(1, (4.2 - tu) * .9); g.save(); g.globalAlpha = mo2 * .72; g.translate(v.x, v.y); g.fillStyle = '#4cc3ff'; const r = v.r * no; g.beginPath(); g.arc(0, 0, r, 0, TD);
      for (const [a, l, c] of v.tia) { const x = Math.cos(a) * r * l, y = s(a) * r * l; g.moveTo(x + r * c, y); g.arc(x, y, r * c, 0, TD); } g.fill(); g.strokeStyle = '#4cc3ff'; g.lineCap = 'round'; for (const [x, d, l] of v.chay) { const y = Math.max(0, tu - .25) * d * 5; g.lineWidth = l * 1.4; g.beginPath(); g.moveTo(x * r, 0); g.lineTo(x * r, r * .7 + y); g.stroke(); g.beginPath(); g.arc(x * r, r * .7 + y, l * 1.2, 0, TD); g.fill(); }
      g.globalAlpha = mo2 * .8; g.fillStyle = '#e8faff'; g.beginPath(); g.ellipse(-r * .35, -r * .4, r * .28, r * .16, -.5, 0, TD); g.fill(); g.restore();
    }
  }
  function hop(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }

  // ---------- 4. Sinh nhật: bánh kem, thổi nến ----------
  let ai = '', nen2 = 1, tatLuc = 0, giay = [], thoi = 0, mic = null, choThoi = false;
  const MAU = ['#ff7fa8', '#ffd23e', '#7fd8ff', '#a6f08a', '#c9a4ff', '#ffffff'], homNay = () => { const d = new Date(); return `${d.getDate()}/${d.getMonth() + 1}`; };
  function docNgay(v) { const m = String(v).match(/^\s*(\d{1,2})\s*[\/\-. ]\s*(\d{1,2})/); return m && +m[1] >= 1 && +m[2] >= 1 && +m[2] <= 12 && +m[1] <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m[2] - 1] ? `${+m[1]}/${+m[2]}` : ''; }
  async function sinhNhat(a = '', quaAI = false) {
    dongManKhac(); if (dang() === 'sinhnhat') dong(); ai = String(a || '').trim().slice(0, 24); nen2 = 1; tatLuc = 0; giay = []; thoi = 0; choThoi = false; mo('sinhnhat'); const l = luot, con = () => luot === l;
    const loi = `Chúc mừng sinh nhật${ai ? ' ' + ai : ''}!`; if (live.san) { if (!quaAI) nhanLiveRang(`Màn hình đang hiện bánh kem sinh nhật${ai ? ' của ' + ai : ''}. Hãy chúc mừng bằng một câu ngắn.`); await nghiMs(1500); for (let i = 0; i < 30 && dangNoi && con(); i++) await nghiMs(200); } else { await nghiMs(900); if (con()) await noi(loi); }
    if (!con()) return; matTi.dat('hat', 9000); await nhac(); if (!con()) return; matTi.dat('vui', 10);
    if (live.san) bao('Ước một điều rồi thổi nến nhé!', 5000); else await noi('Bạn ước một điều rồi thổi nến nhé!'); if (!con() || tatLuc) return;
    choThoi = true; ngheThoi(l); setTimeout(() => con() && !tatLuc && tatNen('Để mình thổi giúp nhé. Phù!'), 45000);
  }
  function tatNen(chu) {
    if (dang() !== 'sinhnhat' || tatLuc) return; tatLuc = t; choThoi = false; tatMic(); xit(.5, 500, .2); const l = luot; matTi.dat('cuoi', 6000); navigator.vibrate?.([60, 60, 120]);
    for (let i = 0; i < 70; i++) giay.push({ x: i % 2 ? -3 : W + 3, y: H * .75 + ngau(-8, 8), vx: (i % 2 ? 1 : -1) * ngau(25, 95), vy: -ngau(50, 120), q: ngau(0, 6), vq: ngau(-9, 9), m: MAU[i % 6], c: ngau(1.2, 2.4) }); if (am) [523, 659, 784, 1047].forEach((f, i) => not(f, .15 + i * .1, .35));
    const loi = chu || `Hoan hô! Chúc${ai ? ' ' + ai : ' bạn'} mạnh khỏe và luôn vui vẻ!`; if (live.san) nhanLiveRang(`Nến vừa tắt${chu ? '' : ', người có sinh nhật đã thổi nến'}. Hãy reo mừng bằng một câu chúc ngắn.`); else noi(loi); setTimeout(() => luot === l && dong(), 13000);
  }
  // Hơi thổi là tiếng ồn đều, to và kéo dài; tiếng nói thì có âm rõ và ngắt quãng
  async function ngheThoi(l) {
    if (!am) return; let dv2; try { dv2 = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch { return bao('Chạm vào bánh kem để tắt nến nhé!', 6000); } if (luot !== l || tatLuc) return dv2.getTracks().forEach(x => x.stop());
    const a = am.createAnalyser(); a.fftSize = 1024; a.smoothingTimeConstant = 0; const n = am.createMediaStreamSource(dv2); n.connect(a); mic = { dv2, n }; const song = new Float32Array(1024), pho = new Float32Array(512), hz = am.sampleRate / 1024; let nenOn = .01, dem = 0, truoc = performance.now();
    const xem = setInterval(() => {
      if (luot !== l || tatLuc || !mic) return clearInterval(xem); const nayL = performance.now(), dt = Math.min(.15, (nayL - truoc) / 1000); truoc = nayL; a.getFloatTimeDomainData(song); a.getFloatFrequencyData(pho); let e = 0; for (const x of song) e += x * x; e = Math.sqrt(e / 1024);
      let ln = 0, tb = 0, thap = 0, tong = 1e-12, c = 0; for (let i = 1; i < 512 && i * hz < 5000; i++) { const p = Math.pow(10, Math.max(-140, pho[i]) / 10); tong += p; if (i * hz < 160) thap += p; if (i * hz > 200 && i * hz < 4000) { ln += Math.log(p + 1e-14); tb += p; c++; } } const phang = Math.exp(ln / c) / (tb / c + 1e-14);
      const dung = !dangNoi && e > Math.max(.035, nenOn * 3) && (phang > .16 || thap / tong > .75); thoi += ((dung ? 1 : 0) - thoi) * .5; if (!dung) nenOn += (Math.min(e, .05) - nenOn) * .06; dem = dung ? dem + dt : Math.max(0, dem - dt * 1.5); if (dem > .35) { clearInterval(xem); tatNen(); }
    }, 50);
  }
  function tatMic() { choThoi = false; if (!mic) return; try { mic.n.disconnect(); } catch {} mic.dv2.getTracks().forEach(x => x.stop()); mic = null; }
  function dayCo(ph, k) {
    const x0 = ph < 0 ? 0 : W, dai = Math.min(62, W * .4), y0 = H * .03 + (W < 150 ? 30 : 0) - (W < 150 ? 70 : 34) * (1 - k); g.save(); g.translate(x0, y0); g.scale(-ph, 1); const P = p => [p * dai, 23 - p * 21 + s(p * Math.PI) * 9 + s(t * 1.6 + p * 4) * .5]; g.strokeStyle = '#e9b872'; g.lineWidth = .8; g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(...P(i / 16)); g.stroke();
    for (let i = 0; i < 6; i++) { const [x, y] = P((i + .6) / 6.4), [x2, y2] = P((i + .7) / 6.4); g.save(); g.translate(x, y); g.rotate(Math.atan2(y2 - y, x2 - x) * .6 + s(t * 2.2 + i) * .1); g.fillStyle = MAU[(i + (ph > 0 ? 2 : 0)) % 5]; g.beginPath(); g.moveTo(-3.4, 0); g.lineTo(3.4, 0); g.lineTo(0, 7.4); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(0, 2.4, 1, 0, TD); g.fill(); g.restore(); } g.restore();
  }
  function tang(x, y, w, h, m, m2, kem) { const n = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); n.addColorStop(0, m); n.addColorStop(.35, m2); n.addColorStop(1, m); g.fillStyle = n; g.beginPath(); g.moveTo(x - w / 2, y - h); g.lineTo(x - w / 2, y); g.ellipse(x, y, w / 2, w * .075, 0, Math.PI, 0, true); g.lineTo(x + w / 2, y - h); g.fill(); g.fillStyle = kem; g.beginPath(); g.ellipse(x, y - h, w / 2, w * .085, 0, 0, TD); g.fill(); const c = 9; g.beginPath(); g.moveTo(x - w / 2, y - h); for (let i = 0; i < c; i++) { const a = x - w / 2 + w * i / c, b = a + w / c, d = [.42, .22, .5, .3, .55, .25, .48, .2, .4][i] * h + s((i + .5) / c * Math.PI) * w * .07; g.bezierCurveTo(a, y - h + d * 1.25, b, y - h + d * 1.25, b, y - h + s((i + 1) / c * Math.PI) * w * .07); } g.closePath(); g.fill(); }
  function banh() {
    const k = nay((t - vao - .5) * 1.3) * (1 - muot((ra ? t - ra : 0) * 2)), day = Math.min(H - 5, H / 2 + 46), x = W / 2, y = day + 60 * (1 - k), rung = tatLuc ? 0 : s(t * 9) * .4 + thoi * 5; g.save();
    g.fillStyle = '#d8e6ea'; g.beginPath(); g.ellipse(x, y + 1, 25, 3.6, 0, 0, TD); g.fill(); g.fillStyle = '#9fb6bd'; g.beginPath(); g.ellipse(x, y + 2, 25, 3.6, 0, 0, Math.PI); g.fill();
    tang(x, y - .5, 38, 14, '#8a4b2c', '#b56a41', '#fff4e2'); tang(x, y - 14.5, 24, 10, '#ff9fbe', '#ffc6d8', '#ffffff');
    for (let i = 0; i < 7; i++) { const a = Math.PI * (i + .5) / 7, cx2 = x - Math.cos(a) * 15.6, cy = y - 14.6 + s(a) * 1.8; g.fillStyle = i % 2 ? '#ff4d6d' : '#3fc9a5'; g.beginPath(); g.arc(cx2, cy - .8, 1.7, 0, TD); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(cx2 - .5, cy - 1.4, .45, 0, TD); g.fill(); }
    for (const [i, dx] of [[0, -6], [1, 0], [2, 6]]) { const yb = y - 24.6 - (i === 1 ? -.7 : 0), xb = x + dx; g.fillStyle = MAU[[2, 1, 3][i]]; hop(xb - .8, yb - 7, 1.6, 7.4, .5); g.fillStyle = '#fff'; for (const h of [1.4, 3.8]) hop(xb - .8, yb - 7 + h, 1.6, .8, 0);
      if (!tatLuc) { const p = s(t * 13 + i * 2) * .25; g.save(); g.translate(xb, yb - 7.2); g.transform(1, 0, -rung * .12, 1, 0, 0); g.scale(1 + p * .2, (1 + p * .3) * (1 - thoi * .4)); const n = g.createRadialGradient(0, -2, 0, 0, -2, 9); n.addColorStop(0, 'rgba(255,196,80,.5)'); n.addColorStop(1, 'rgba(255,160,40,0)'); g.fillStyle = n; g.fillRect(-9, -11, 18, 18); for (const [r, m] of [[1, '#ff9a1f'], [.55, '#fff2a6']]) { g.fillStyle = m; g.beginPath(); g.moveTo(0, -5.4 * r); g.bezierCurveTo(2.4 * r, -2 * r, 1.7 * r, 0, 0, 0); g.bezierCurveTo(-1.7 * r, 0, -2.4 * r, -2 * r, 0, -5.4 * r); g.fill(); } g.restore(); }
      else { const u = t - tatLuc; if (u < 3) { g.strokeStyle = `rgba(210,220,228,${.6 * (1 - u / 3)})`; g.lineWidth = .9; g.lineCap = 'round'; g.beginPath(); for (let j = 0; j <= 10; j++) g.lineTo(xb + s(j * .8 + t * 3 + i) * j * .18, yb - 7.5 - j * Math.min(1.5, u * 2)); g.stroke(); } } }
    if (ai) { g.font = '700 5px system-ui,Roboto,sans-serif'; const w = Math.max(20, g.measureText(ai).width + 8); g.fillStyle = '#ffd23e'; hop(x - w / 2, y - 6.6, w, 7.4, 2); g.fillStyle = '#4a2600'; g.textAlign = 'center'; g.fillText(ai, x, y - 1.1); } g.restore();
  }
  function veGiay(dt) { for (const p of giay) { p.vy += 95 * dt; p.vx *= 1 - 1.1 * dt; if (p.vy > 22) p.vy = 22; p.x += p.vx * dt; p.y += p.vy * dt; p.q += p.vq * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.q); g.scale(1, .35 + .65 * Math.abs(s(p.q * 1.7))); g.fillStyle = p.m; g.fillRect(-p.c, -p.c * .6, p.c * 2, p.c * 1.2); g.restore(); } giay = giay.filter(p => p.y < H + 6); }

  // ---------- 5. Làm việc: bàn, máy tính, đồng hồ đếm giờ học ----------
  function lamViec() { dongManKhac(); if (mo('lamviec') && !live.bat) bao(hocBai.con() ? 'Bạn học, mình cũng làm việc nè!' : 'Mình làm việc đây!', 2500); }
  function chuGiua(c, x, y, r, m, day = 700) { g.font = `${day} ${r}px system-ui,Roboto,sans-serif`; g.textAlign = 'center'; g.fillStyle = m; g.fillText(c, x, y); }
  function ban() {
    const k = nay((t - vao) * 1.5) * (1 - muot((ra ? t - ra : 0) * 2)), y = Math.min(H - 19, H / 2 + 33) + 70 * (1 - k), C = W / 2, b = Math.min(1, W / 190), xa = d => C + d * b, n = g.createLinearGradient(0, y, 0, H + 4); n.addColorStop(0, '#c98d57'); n.addColorStop(.12, '#a96f3f'); n.addColorStop(1, '#5d3a20'); g.fillStyle = n; g.fillRect(0, y, W, H - y + 80); g.fillStyle = '#e8b681'; g.fillRect(0, y, W, 1); g.fillStyle = 'rgba(0,0,0,.22)'; for (const [x, w] of [[-78, 17], [-50, 15], [0, 46], [50, 26], [80, 14]]) { g.beginPath(); g.ellipse(xa(x), y + 6.5, w * .62, 1.8, 0, 0, TD); g.fill(); }
    g.save(); g.translate(xa(-78), y + 6); for (let i = 0; i < 5; i++) { g.save(); g.translate(0, -10); g.rotate((i - 2) * .5 + s(t * 1.3 + i) * .04); g.fillStyle = i % 2 ? '#3aa968' : '#58cf85'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-5, -7, -3.6, -15, 0, -19 + Math.abs(i - 2) * 2); g.bezierCurveTo(3.6, -15, 5, -7, 0, 0); g.fill(); g.strokeStyle = 'rgba(0,60,30,.4)'; g.lineWidth = .5; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, -15); g.stroke(); g.restore(); } g.fillStyle = '#e9e2d6'; g.beginPath(); g.moveTo(-6.5, -11); g.lineTo(6.5, -11); g.lineTo(4.6, 0); g.lineTo(-4.6, 0); g.fill(); g.fillStyle = '#4fe3c1'; g.fillRect(-6.1, -8.4, 12.2, 2); g.restore();        // chậu cây
    g.save(); g.translate(xa(-50), y + 6.4); g.fillStyle = '#ff7a59'; hop(-5, -10, 10, 10, 2.4); g.strokeStyle = '#ff7a59'; g.lineWidth = 1.7; g.beginPath(); g.arc(6, -5.4, 2.9, -1.4, 1.4); g.stroke(); g.fillStyle = '#5a2f18'; g.beginPath(); g.ellipse(0, -9.7, 4.2, .9, 0, 0, TD); g.fill(); g.lineWidth = .9; g.lineCap = 'round'; for (const d of [-1.8, 1.8]) { g.strokeStyle = `rgba(255,255,255,${.32 + .16 * s(t * 2 + d)})`; g.beginPath(); for (let j = 0; j <= 7; j++) g.lineTo(d + s(j * .8 - t * 2.4 + d) * .9, -12 - j * 1.3); g.stroke(); } g.restore();                 // tách trà
    g.save(); g.translate(C, y + 7 + Math.abs(s(t * 9)) * .15); g.fillStyle = '#5c6b76'; g.beginPath(); g.moveTo(-21, -1.6); g.lineTo(21, -1.6); g.lineTo(24, 1.2); g.lineTo(-24, 1.2); g.fill(); g.fillStyle = '#8697a3'; hop(-19, -23, 38, 22, 2); g.fillStyle = '#a5b4be'; hop(-19, -23, 38, 1.6, .8); g.fillStyle = `rgba(79,227,193,${.7 + .2 * s(t * 2)})`; hop(-5, -15, 3.4, 6, 1.7); hop(1.6, -15, 3.4, 6, 1.7); g.restore();                                                                 // máy tính có hình đôi mắt
    const hb = hocBai.con(), d = new Date(), h2 = v => String(v).padStart(2, '0'); g.save(); g.translate(xa(50), y + 6); g.fillStyle = '#20272c'; hop(-15, -14, 30, 14, 3); g.fillStyle = '#090c0e'; hop(-13, -12, 26, 10, 1.6); chuGiua(hb ? `${h2(hb.giay / 60 | 0)}:${h2(hb.giay % 60)}` : `${h2(d.getHours())}${d.getSeconds() % 2 ? ':' : ' '}${h2(d.getMinutes())}`, 0, -4, 8.6, hb ? hb.dung ? '#ffb31a' : hb.pha === 'hoc' ? '#5cc6ff' : '#55ff77' : '#ff6b57', 800); if (hb) { g.font = '600 4.6px system-ui,Roboto,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#eef4f3'; g.fillText(hb.dung ? 'Tạm dừng' : hb.pha === 'hoc' ? hb.mon : 'Giờ nghỉ', 0, -16, 34); } g.restore();                             // đồng hồ
    g.save(); g.translate(xa(80), y + 6); for (const [x, q, m] of [[-2, -.16, '#ffd23e'], [.6, .04, '#ff7fa8'], [2.6, .2, '#7fd8ff']]) { g.save(); g.translate(x, -8); g.rotate(q); g.fillStyle = m; g.fillRect(-.9, -11, 1.8, 12); g.fillStyle = '#f3dfc0'; g.beginPath(); g.moveTo(-.9, -11); g.lineTo(0, -14); g.lineTo(.9, -11); g.fill(); g.restore(); } g.fillStyle = '#5b6fd6'; hop(-4.6, -10, 9.2, 10, 1.6); g.fillStyle = '#8495ee'; hop(-4.6, -10, 9.2, 1.6, .8); g.restore();                                          // ống bút
    if (H > 92) { const yb = Math.min(H - 8.2, y + 11) + 0; g.fillStyle = '#10201f'; hop(C - 21, yb - .4, 42, 8, 1.6); g.strokeStyle = '#4fe3c1'; g.lineWidth = .5; g.beginPath(); g.roundRect(C - 20.2, yb + .4, 40.4, 6.4, 1.1); g.stroke(); chuGiua('ĐANG LÀM VIỆC', C, yb + 5.2, 4.5, '#dffcf4'); }
    const kg = nay((t - vao - .5) * 2) * (ra ? 0 : 1), xg = Math.min(W / 2 - 14, 82); if (kg > 0) for (const [dx, dy, q, m, l] of [[-xg, -33, -.14, '#ffe066', 1], [-xg + 13, -30, .1, '#ff9fbe', 0]]) { if (W < 150) break; g.save(); g.translate(C + dx, H / 2 + dy); g.rotate(q + s(t * 1.1 + l) * .02); g.scale(kg, kg); g.fillStyle = m; g.fillRect(-7.5, -7.5, 15, 15); g.fillStyle = '#e5484d'; g.beginPath(); g.arc(0, -6.6, 1.3, 0, TD); g.fill(); g.strokeStyle = 'rgba(40,30,0,.6)'; g.lineWidth = .9; g.lineCap = 'round'; g.beginPath(); if (l) for (const j of [-2, 1.2, 4.4]) { g.moveTo(-4.6, j); g.lineTo(j > 4 ? 1 : 4.6, j); } else { g.moveTo(-3.6, 1); g.lineTo(-.8, 4); g.lineTo(4, -2.4); } g.stroke(); g.restore(); }
  }

  // ---------- 6. Khung hình, matti.js gọi ----------
  const CHO = { gian: { y: 0, k: 1 }, sinhnhat: { y: -8, k: .8 }, lamviec: { y: -13, k: .8 } };
  const matCho = () => { const c = CHO[ten] || CHO.gian, k = hien; return { y: c.y * k, k: 1 + (c.k - 1) * k }; };     // chỗ và cỡ đôi mắt trong cảnh
  const matMac = () => ({ gian: 'gian', sinhnhat: tatLuc ? 'cuoi' : 'vui' })[dang()] || '';                                 // nét mặt mặc định của cảnh
  function sau(gg, w, h, dt, v) {
    g = gg; W = w; H = h; dv = v; t += dt; if (!ten && !vet.length && !dan.length) return; hien += ((ten && !ra ? 1 : 0) - hien) * Math.min(1, dt * 7); lui = lui.map(x => x * Math.exp(-dt * 11)); g.save();
    if (ten === 'gian') { phao(0); phao(1); if (!ra && t - chocLuc > 6.5) hetGian('Hihi, mình đùa thôi!', 'nhay'); } if (ten === 'sinhnhat') { const k = nay((t - vao) * 1.6) * (1 - muot((ra ? t - ra : 0) * 2)); dayCo(-1, k); dayCo(1, k); banh(); veGiay(dt); } if (ten === 'lamviec') ban(); veNuoc(dt); g.restore(); if (ra && t - ra > 1) { ten = ''; ra = 0; giay = []; }
  }
  const nhinXuong = () => dang() === 'lamviec' ? { x: s(t * .9) * .25 + s(t * 2.3) * .12, y: .55 } : null;

  // ---------- 7. Chạm, lệnh, câu nói ----------
  function dongManKhac() { if (beCa.mo) beCa.lenh('dong'); dongHo.dong(); thuAo.dong(); hocBai.dong(); $('bang').hidden = true; }
  let hen = 0, chamLuc = -1e9;
  // Chạm một cái là nói chuyện, chạm liên tiếp là chọc Tí
  function cham(e, noiChuyen) {
    if (!e.detail && !e.clientX) return noiChuyen(); const n = performance.now(), x = e.clientX / dv, y = e.clientY / dv, nhanh = n - chamLuc < 380; chamLuc = n;
    if (dang() === 'sinhnhat') { if (!tatLuc && t - vao > 1.5) { ngatLoi(); tatNen(); } return; }
    if (nhanh || dang() === 'gian' || (choc >= 3 && t - chocLuc < 2.5)) { if (hen) { clearTimeout(hen); hen = 0; if (dang() !== 'gian') bi(x, y); } return bi(x, y); }
    clearTimeout(hen); hen = setTimeout(() => { hen = 0; if (live.bat && live.lanDau) chamKhiNoi(); else noiChuyen(); }, 390);
  }
  const ngatLoi = () => { if (!live.bat) window.speechSynthesis?.cancel(); };
  function lenh(v, a) {
    if (hocBai.khoa() && v !== 'lam_viec' && v !== 'dong') return hocBai.chan(); if (v === 'dong') { dong(); return 'Đã cất đồ.'; } if (v === 'lam_viec') { lamViec(); return 'Bàn làm việc đã hiện quanh đôi mắt của bạn.'; }
    if (v === 'phun_nuoc') { dongManKhac(); if (dang() && dang() !== 'gian') dong(); ngam = { x: W / 2, y: H * .55 }; tuc(); return 'Hai khẩu pháo nước đồ chơi trên màn hình đang phun. Chỉ là hình vẽ, hãy đùa một câu.'; }
    if (v === 'thoi_nen') { if (dang() !== 'sinhnhat') return 'Chưa có bánh kem.'; tatNen(); return 'Nến tắt rồi.'; } if (v === 'sinh_nhat') { sinhNhat(a, true); return 'Bánh kem và cờ đã hiện. Hãy chúc mừng một câu ngắn rồi dừng lại, nhạc sinh nhật sẽ tự phát, sau đó người có sinh nhật thổi nến vào micro.'; } return 'Không có cảnh này.';
  }
  function nghe2(cau) {
    const co = (...d) => d.some(x => coTu(cau, x)); if (dang() === 'sinhnhat' && !tatLuc && co('thổi', 'phù', 'tắt nến')) { tatNen(); return ''; }
    if (co('sinh nhật', 'thổi nến', 'bánh kem') && !co('khi nào', 'ngày nào', 'là gì', 'bao giờ', 'tặng', 'mấy tuổi')) { if (hocBai.khoa()) return hocBai.chan(); const m = cau.match(/sinh nhật (?:của |cho |bạn |em |bé )*(\p{Lu}\p{L}*(?: \p{Lu}\p{L}*){0,3})/u); sinhNhat(m?.[1] || (co('của tôi', 'của mình', 'của em', 'của thầy', 'của cô', 'của con') ? mucTieu?.ten : '') || ''); return ''; }
    if (co('phun nước', 'bắn nước', 'bắn đi', 'lấy súng', 'súng nước')) { const k = lenh('phun_nuoc'); return hocBai.khoa() ? k : ''; } if (co('làm việc đi', 'ngồi làm việc', 'làm việc cùng', 'học cùng', 'ngồi học cùng')) { lamViec(); return ''; }
    if (dang() && co('dọn bàn', 'cất đồ', 'dẹp đi', 'nghỉ làm')) { dong(); return 'Mình dọn xong rồi.'; } return null;
  }
  // Nhận ra người có sinh nhật hôm nay thì tự chúc, mỗi năm một lần
  function gapNguoi(v) { const n = nguoi.find(x => x.ten === v.ten), nam = new Date().getFullYear(); if (!n?.sn || n.sn !== homNay() || n.snNam === nam || hocBai.khoa() || dang()) return false; n.snNam = nam; ghi('robot.nguoi', nguoi); sinhNhat(n.ten); return true; }
  function oNgaySinh(n) { const i = document.createElement('input'); i.type = 'text'; i.maxLength = 10; i.placeholder = 'Ngày sinh: 25/12'; i.value = n.sn || ''; i.className = 'osn'; i.setAttribute('aria-label', `Ngày và tháng sinh của ${n.ten}`); i.onchange = () => { const v = docNgay(i.value); if (i.value.trim() && !v) { i.value = ''; i.placeholder = 'Ghi kiểu 25/12'; } n.sn = v; delete n.snNam; if (v) i.value = v; ghi('robot.nguoi', nguoi); }; return i; }
  function gan() {
    if (gan.xong) return; gan.xong = true; const m = $('mat'), noiC = m.onclick; m.onclick = e => cham(e, noiC); $('cdong').onclick = dong; let cu = null;
    m.addEventListener('pointerdown', e => cu = [e.clientX, e.clientY]); m.addEventListener('pointermove', e => { if (!cu) return; vuot += Math.hypot(e.clientX - cu[0], e.clientY - cu[1]); cu = [e.clientX, e.clientY]; if (dang() === 'gian' && vuot > 260) hetGian('Thôi được, mình hết giận rồi.', 'nguong'); }); m.addEventListener('pointerup', () => { cu = null; if (dang() !== 'gian') vuot = 0; });
    $('cngan').onclick = () => { $('dong').click(); lenh('phun_nuoc'); }; $('cnsn').onclick = () => { $('dong').click(); if (hocBai.khoa()) return bao(hocBai.chan()); sinhNhat($('cten').value); }; $('cnlv').onclick = () => { $('dong').click(); lamViec(); };
    document.addEventListener('visibilitychange', () => { if (document.hidden && dang() === 'sinhnhat') dong(); });
  }
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan();
  return { sau, matCho, matMac, nhinXuong, lenh, nghe: nghe2, gapNguoi, oNgaySinh, lamViec, dong, get mo() { return dang(); }, get choThoi() { return choThoi; }, thu: { bi, tuc, sinhNhat, tatNen, docNgay, get choc() { return choc; }, get tat() { return tatLuc; }, get vet() { return vet.length; }, get mic() { return !!mic; }, get thoi() { return thoi; } } };
})();
