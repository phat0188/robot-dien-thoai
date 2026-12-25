'use strict';
// CÔ GIÁO ẢO: nhân vật vẽ bằng SVG, miệng cử động theo âm thanh thật, chớp mắt, nhìn theo người học, chỉ lên bảng.
const coGiao = (() => {
  const HINH = `<svg id="coanh" viewBox="0 0 440 560" aria-label="Cô giáo Lily" role="img"><defs>
    <linearGradient id="cda" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3cf"/><stop offset="1" stop-color="#f7c6a8"/></linearGradient>
    <linearGradient id="cco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d99a7b"/><stop offset=".6" stop-color="#f3bd9d"/></linearGradient>
    <linearGradient id="ctoc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3029"/><stop offset=".5" stop-color="#2f1d1b"/><stop offset="1" stop-color="#1f1315"/></linearGradient>
    <linearGradient id="cao" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdfdff"/><stop offset="1" stop-color="#cfdcf2"/></linearGradient>
    <linearGradient id="ctay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfcff"/><stop offset="1" stop-color="#c9d7ef"/></linearGradient>
    <radialGradient id="ciris" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#a8693c"/><stop offset=".65" stop-color="#5c321d"/><stop offset="1" stop-color="#2c1610"/></radialGradient>
    <radialGradient id="cma"><stop offset="0" stop-color="#ff8f7d" stop-opacity=".5"/><stop offset="1" stop-color="#ff8f7d" stop-opacity="0"/></radialGradient>
    <clipPath id="cmt"><path d="M-23 3C-15-15 12-18 23-2 18 13-13 16-23 3Z"/></clipPath><clipPath id="cmp"><path d="M23 3C15-15-12-18-23-2-18 13 13 16 23 3Z"/></clipPath>
    <clipPath id="cmi"><path id="cmiong2" d=""/></clipPath></defs>
    <g id="cnguoi">
      <path d="M128 176C96 250 92 352 116 430 160 462 262 462 306 430 330 352 324 250 294 176Z" fill="url(#ctoc)"/>
      <path d="M40 560C44 470 66 418 122 398L180 376H242L300 398C356 418 378 470 382 560Z" fill="url(#cao)"/>
      <path d="M118 402C96 440 96 500 100 560M304 402C326 440 326 500 322 560" fill="none" stroke="#a9bbdb" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M184 316H238V378C238 398 184 398 184 378Z" fill="url(#cco)"/>
      <path d="M178 366C196 384 226 384 244 366L250 392C228 410 194 410 172 392Z" fill="#f6f9ff" stroke="#b9c8e4" stroke-width="1.5"/>
      <path d="M212 402C250 416 282 440 296 474" fill="none" stroke="#b9c8e4" stroke-width="2"/>
      <g fill="none" stroke="#e58aa0" stroke-width="2.4" stroke-linecap="round"><path d="M130 540C142 508 160 492 178 470" stroke="#7fae8d"/></g>
      <g id="choa" fill="#f29bb0"><g transform="translate(180 466)"><circle r="8" cy="-9"/><circle r="8" cx="9" cy="-2"/><circle r="8" cx="5" cy="8"/><circle r="8" cx="-5" cy="8"/><circle r="8" cx="-9" cy="-2"/><circle r="5" fill="#ffd97a"/></g><g transform="translate(146 512) scale(.75)"><circle r="8" cy="-9"/><circle r="8" cx="9" cy="-2"/><circle r="8" cx="5" cy="8"/><circle r="8" cx="-5" cy="8"/><circle r="8" cx="-9" cy="-2"/><circle r="5" fill="#ffd97a"/></g></g>
      <g id="cdau">
        <path d="M122 214C104 214 104 262 128 262ZM300 214C318 214 318 262 294 262Z" fill="#f3bd9d"/>
        <circle cx="117" cy="264" r="4.5" fill="#ffe9a8"/><circle cx="305" cy="264" r="4.5" fill="#ffe9a8"/>
        <path d="M122 190C118 270 142 312 180 334 200 345 222 345 242 334 280 312 304 270 300 190 290 100 132 100 122 190Z" fill="url(#cda)"/>
        <circle cx="152" cy="272" r="26" fill="url(#cma)"/><circle cx="270" cy="272" r="26" fill="url(#cma)"/>
        <path d="M207 262C205 270 208 275 215 274" fill="none" stroke="#dc9676" stroke-width="3" stroke-linecap="round"/>
        <g id="cmay" fill="none" stroke="#3f2924" stroke-width="6" stroke-linecap="round"><path d="M142 199C152 190 168 189 181 194"/><path d="M280 199C270 190 254 189 241 194"/></g>
        ${[['t', 164], ['p', 258]].map(([k, x]) => `<g transform="translate(${x} 232)"><g class="cmat"><g clip-path="url(#cm${k})"><rect x="-26" y="-20" width="52" height="40" fill="#fff"/><g class="ctrong"><circle r="13.5" cy="-1" fill="url(#ciris)"/><circle r="6.5" cy="-1" fill="#160a08"/><circle cx="-4.5" cy="-6.5" r="4.2" fill="#fff"/><circle cx="5" cy="4" r="2" fill="#fff" opacity=".8"/></g><path d="M-26-22H26V-9C10-16-10-14-26-2Z" fill="#7a4a3a" opacity=".18"/></g><path d="${k === 't' ? 'M-27 5C-17-16 12-20 24-2' : 'M27 5C17-16-12-20-24-2'}" fill="none" stroke="#2a1715" stroke-width="5" stroke-linecap="round"/><path d="${k === 't' ? 'M-27 5L-33 0M-23-3L-29-9' : 'M27 5L33 0M23-3L29-9'}" stroke="#2a1715" stroke-width="3.2" stroke-linecap="round"/></g><path class="cnham" d="M-24 2C-12 12 12 12 24 2" fill="none" stroke="#2a1715" stroke-width="5" stroke-linecap="round"/></g>`).join('')}
        <path id="cmiong" fill="#7c1f2a"/><g clip-path="url(#cmi)"><rect id="crang" x="186" width="50" height="9" rx="3" fill="#fff"/><ellipse id="cluoi" cx="211" rx="15" ry="9" fill="#ee7b80"/></g><path id="cmoi" fill="none" stroke="#d9596a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M212 96C150 88 104 128 108 206 109 232 114 246 120 256 122 222 134 196 158 180 190 160 214 140 224 118 238 152 268 176 288 192 298 206 301 230 302 256 310 244 314 226 314 202 316 128 272 92 212 96Z" fill="url(#ctoc)"/>
        <path d="M140 150C158 122 186 110 212 110M288 160C280 138 262 120 244 114" fill="none" stroke="#8a5e4c" stroke-width="5" stroke-linecap="round" opacity=".55"/>
        <path d="M110 200C96 262 98 330 112 384 124 372 128 330 124 286 118 262 116 230 118 206ZM312 200C326 262 324 330 310 384 298 372 294 330 298 286 304 262 306 230 304 206Z" fill="url(#ctoc)"/>
      </g>
      <path d="M112 470C104 500 102 530 104 562" fill="none" stroke="#a9bbdb" stroke-width="2.5" stroke-linecap="round"/>
      <g id="ctayp">
        <path d="M398 372L436 292" stroke="#a8743f" stroke-width="6" stroke-linecap="round"/><circle cx="437" cy="290" r="6" fill="#ff6b57"/>
        <path d="M340 508L381 418 415 430C412 474 402 522 378 542 356 552 334 534 340 508Z" fill="url(#ctay)" stroke="#b9c8e4" stroke-width="1.5"/>
        <path d="M383 424C378 404 380 386 392 378 404 370 420 378 422 392 424 408 420 420 413 433Z" fill="url(#cda)" stroke="#e2a585" stroke-width="1.5"/>
        <path d="M389 391C396 387 405 388 412 392M388 402C396 398 406 399 414 403" fill="none" stroke="#dc9676" stroke-width="2.4" stroke-linecap="round"/>
      </g>
      <path d="M296 398C336 406 366 440 384 506 390 536 372 552 350 548 322 538 304 496 296 452Z" fill="url(#ctay)"/><path d="M302 440C308 490 326 536 352 548 374 550 388 536 384 506" fill="none" stroke="#b9c8e4" stroke-width="2"/>
    </g></svg>`;
  let khung = 0, ha = 0, rong = 0, chop = 2, nham = 0, nx = 0, ny = 0, chi = 0, chiDen = 0, cuoi = .6, gat = 0, truoc = 0, mang = null, kt = null, do1 = null;
  const o = id => document.getElementById(id);
  // Nối bộ đo vào đường ra loa để biết cô đang nói to hay nhỏ, âm "i" hay "ô"
  function loa(ac) { if (do1?.context !== ac) { do1 = ac.createAnalyser(); do1.fftSize = 512; do1.smoothingTimeConstant = .35; do1.connect(ac.destination); mang = new Uint8Array(do1.fftSize); kt = new Uint8Array(do1.frequencyBinCount); } return do1; }
  function doTieng() {
    if (!do1 || !dangPhat()) return [0, 0]; do1.getByteTimeDomainData(mang); let s = 0; for (const v of mang) s += (v - 128) ** 2; const to = Math.sqrt(s / mang.length) / 128;
    do1.getByteFrequencyData(kt); let th = 0, ca = 0; for (let i = 4; i < 20; i++) th += kt[i]; for (let i = 38; i < 72; i++) ca += kt[i]; return [kep(to * 6.5, 0, 1), kep((ca / 34) / (th / 16 + 1) * 1.6 - .5, -1, 1)];
  }
  function ve(luc) {
    if (!khung) return; khung = requestAnimationFrame(ve); const dt = Math.min(.1, (luc - truoc) / 1000); if (dt < .028) return; truoc = luc; const t = luc / 1000;
    const [to, am] = doTieng(), noi = dangPhat(); ha += (to - ha) * (to > ha ? .65 : .4); rong += ((noi ? am : 0) - rong) * .3;
    cuoi += ((camXuc === 'vui' ? 1 : noi ? .45 : camXuc === 'la' ? .1 : .65) - cuoi) * .12;
    // Miệng: khép thì mỉm cười, mở thì to theo tiếng
    const w = 19 + rong * 5 + cuoi * 5 - ha * 3, h = ha * 25, y = 300, g = cuoi * 6, L = 211 - w, R = 211 + w;
    const tren = `M${L} ${y - g * .5}Q${211 - w * .4} ${y - 3 - h * .16} 211 ${y - 1 - h * .14}Q${211 + w * .4} ${y - 3 - h * .16} ${R} ${y - g * .5}`, duoi = `Q211 ${y + g + h * 1.7} ${L} ${y - g * .5}Z`, hinh = tren + duoi;
    if (h > 1.6) { o('cmiong').setAttribute('d', hinh); o('cmiong2').setAttribute('d', hinh); o('cmoi').setAttribute('d', hinh); } else { const d = `M${L} ${y - g * .5}Q211 ${y + g * 1.1} ${R} ${y - g * .5}`; o('cmiong').setAttribute('d', ''); o('cmiong2').setAttribute('d', ''); o('cmoi').setAttribute('d', d); }
    o('crang').setAttribute('y', y - 6 - h * .1); o('cluoi').setAttribute('cy', y + 4 + h * .85);
    // Mắt: chớp, nhìn theo người học, thỉnh thoảng liếc lên bảng khi đang chỉ
    if ((chop -= dt) < 0) { nham = .13; chop = 2 + Math.random() * 3.5; } nham -= dt; const kin = nham > 0; for (const e of o('coanh').querySelectorAll('.cmat')) e.style.display = kin ? 'none' : ''; for (const e of o('coanh').querySelectorAll('.cnham')) e.style.display = kin ? '' : 'none';
    const dangChi = luc < chiDen, bang = dangChi && Math.sin(t * 1.3) > .2; nx += ((bang ? 7 : liec.x * 5) - nx) * .18; ny += ((bang ? -2 : liec.y * 3) - ny) * .18; for (const e of o('coanh').querySelectorAll('.ctrong')) e.setAttribute('transform', `translate(${nx} ${ny})`);
    o('cmay').setAttribute('transform', `translate(0 ${camXuc === 'la' ? -7 : -ha * 3 - (camXuc === 'nghe' ? 2 : 0)})`);
    // Đầu, thân và tay
    gat += ((camXuc === 'vui' && !noi ? Math.sin(t * 9) * 3 : 0) - gat) * .3; const nghieng = Math.sin(t * .8) * 1.4 + (noi ? Math.sin(t * 2.7) * 1.8 : camXuc === 'nghe' ? 4 : 0);
    o('cdau').setAttribute('transform', `translate(${nx * .35} ${gat + ha * -2}) rotate(${nghieng} 211 350)`); o('cnguoi').setAttribute('transform', `translate(0 ${Math.sin(t * 1.7) * 2.2 + 2})`);
    chi += ((dangChi ? 1 : 0) - chi) * .12; o('ctayp').setAttribute('transform', `rotate(${-14 + chi * 30 + Math.sin(t * (dangChi ? 3 : 1.3)) * 2.5 + (noi && !dangChi ? Math.sin(t * 3.1) * 4 : 0)} 362 522)`);
  }
  function mo() { if (!o('coanh')) o('taco').innerHTML = HINH; if (!khung) { truoc = 0; khung = requestAnimationFrame(ve); } }
  function dong() { cancelAnimationFrame(khung); khung = 0; }
  return { mo, dong, loa, chi: (ms = 5000) => { chiDen = performance.now() + ms; }, thu: { set ha(v) { ha = v; }, get chay() { return !!khung; } } };
})();
