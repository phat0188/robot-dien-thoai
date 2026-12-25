'use strict';
// BỂ CÁ 3D CỦA TÍ. Cá có tính nết riêng, biết đói, nhìn theo mặt người, sợ khi gõ kính. Mọi thứ lưu trong điện thoại.
// 1 Loài và dữ liệu | 2 Hiệu ứng nước | 3 Dựng cá | 4 Dựng cảnh | 5 Hành vi | 6 Khung hình | 7 Chạm | 8 Lệnh
const beCa = (() => {
  // ---------- 1. Loài và dữ liệu ----------
  const GIO = 3600e3, TD = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), tron = (a, b, t) => a + (b - a) * t;
  const LOAI = {   // dai: chiều dài thân (thế giới 3D cao khoảng 9 đơn vị), cao/day: tỉ lệ thân, duoi: độ dài vây đuôi
    vang: { ten: 'cá vàng', dai: 2.35, cao: 1, day: 1.1, duoi: .75, xoe: .55, doi: true, lung: .3, bungv: .22, nhanh: .85, mau: ['#d9480f', '#ff8a1f', '#ffe3b3'], vay: '#ff9d3c' },
    xiem: { ten: 'cá xiêm', dai: 2, cao: .62, day: .72, duoi: 1.05, xoe: .95, doi: false, lung: .5, bungv: .5, nhanh: .75, mau: ['#1a2f9c', '#2f6bff', '#36c5f0'], vay: '#6a3dff' },
    neon: { ten: 'cá neon', dai: 1.3, cao: .55, day: .62, duoi: .3, xoe: .26, doi: false, lung: .17, bungv: .13, nhanh: 1.4, mau: ['#0c4a5e', '#1fb8d6', '#e9fbff'], vay: '#ff8d8d' },
    koi: { ten: 'cá koi', dai: 2.7, cao: .66, day: .85, duoi: .42, xoe: .36, doi: false, lung: .2, bungv: .16, nhanh: .95, mau: ['#f4efe6', '#ffffff', '#fffaf2'], vay: '#fff1e2' } };
  const TEN = ['Cam', 'Xanh', 'Chớp', 'Bông', 'Mập', 'Sao'];
  const moi = (ten, loai) => ({ ten, loai, no: 70, lon: .75, vui: 70 });
  const nha = doc('robot.beca', null) || { ca: [moi('Cam', 'vang'), moi('Xanh', 'xiem'), moi('Chớp', 'neon')], sach: 100, den: true, luc: Date.now() };
  let mo = false, dung3D = null, T, R, S, K, W = 0, H = 0, hw = 7, truoc = 0, tg = 0, dan = [], moi3 = [], bong = [], den = {}, canh = {}, reu, rg;
  let tay = null, tay3 = null, hoang = null, lau = false, matX = .5, matY = .5, nhinGan = 0, nghieng = 0, lac = 0, lacV = 0, luuLuc = 0, noiDoi = 0, chamTB = 33, diem = 1.5;
  const NUOC = 4.05, DAY = -3.7, uT = { value: 0 }, uC = { value: 1 }, uL = { value: 0 };
  const luu = () => { nha.luc = Date.now(); ghi('robot.beca', nha); };
  // Thời gian vẫn trôi khi tắt máy: no hết sau khoảng 36 giờ, nước đục sau khoảng 4 ngày. Cá không chết, chỉ ủ rũ.
  function troiQua(gio) {
    for (const c of nha.ca) { c.no = kep(c.no - gio * 2.8, 0, 100); c.vui = kep(c.vui - gio * (c.no < 25 || nha.sach < 35 ? 4 : .8), 5, 100); }
    nha.sach = kep(nha.sach - gio * (.7 + nha.ca.length * .1), 0, 100);
  }
  const buGio = () => troiQua(Math.max(0, (Date.now() - nha.luc) / GIO));
  const tb = k => Math.round(nha.ca.reduce((a, c) => a + c[k], 0) / nha.ca.length);
  const tamTrang = c => c.no < 20 ? 'đói lắm rồi' : c.no < 45 ? 'hơi đói' : nha.sach < 35 ? 'chê nước đục' : c.vui > 80 ? 'rất vui' : c.no > 90 ? 'no căng' : 'bình thường';

  // ---------- 2. Hiệu ứng nước dùng chung ----------
  // Ánh nước (caustic): các vệt sáng cong chạy trên cát, đá, cây và lưng cá
  const GLSL = `uniform float uT,uC; varying vec3 vWp;
    float anhNuoc(vec2 p){ float t=uT*.55; vec2 q=p; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.55+t+float(i)*1.7),cos(q.x*1.35-t*.85+float(i)*2.3))*.62; } float a=abs(sin(q.x)*cos(q.y*1.1)); return pow(1.-a,7.); }`;
  function nuocHoa(m, dinh = '', khai = '', u = {}) {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uT, uC, uL }, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uT,uL; varying vec3 vWp; ${khai}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${dinh}`)
        .replace('#include <project_vertex>', `#include <project_vertex>\n vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n wq=instanceMatrix*wq;\n#endif\n vWp=(modelMatrix*wq).xyz;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${GLSL}`)
        .replace('#include <opaque_fragment>', `float an=anhNuoc(vWp.xz*.95+vWp.y*.22); outgoingLight+=diffuseColor.rgb*an*uC*(.25+.75*clamp((vWp.y+5.)*.0+ .8,0.,1.));\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => dinh + khai; return m;
  }
  function tranh(w, h, ve, lap) { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (lap) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...lap); } t.anisotropy = 2; return t; }

  // ---------- 3. Dựng cá ----------
  const U = [0, .06, .17, .34, .52, .72, .9, 1], TREN = [.02, .13, .25, .3, .26, .16, .085, .08], DUOI = [.02, .1, .2, .28, .27, .17, .085, .08], NGANG = [.02, .1, .16, .185, .165, .1, .042, .02];
  function noiSuy(b, u) { let i = 0; while (i < U.length - 2 && u > U[i + 1]) i++; const t = kep((u - U[i]) / (U[i + 1] - U[i]), 0, 1), s = t * t * (3 - 2 * t); return tron(b[i], b[i + 1], tron(t, s, .55)); }
  const hinhCache = {};
  function hinhCa(ten) {
    if (hinhCache[ten]) return hinhCache[ten]; const L = LOAI[ten];
    // Thân: 30 vòng ê-líp từ mũi (x = .5) tới gốc đuôi (x = -.5)
    const nu = 30, nv = 20, p = [], uv = [], ix = [];
    for (let i = 0; i <= nu; i++) { const u = Math.pow(i / nu, 1.25), a = noiSuy(TREN, u) * L.cao, b = noiSuy(DUOI, u) * L.cao, w = noiSuy(NGANG, u) * L.day; for (let j = 0; j <= nv; j++) { const g = j / nv * TD, c = Math.cos(g), s = Math.sin(g); p.push(.5 - u, c > 0 ? c * a : c * b, Math.sign(s) * Math.pow(Math.abs(s), .85) * w); uv.push(u, 1 - Math.abs(j / nv * 2 - 1)); } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
    const than = new T.BufferGeometry(); than.setAttribute('position', new T.Float32BufferAttribute(p, 3)); than.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); than.setIndex(ix); than.computeVertexNormals();
    { const n = than.attributes.normal; for (let i = 0; i <= nu; i++) { const a = i * (nv + 1), b = a + nv; n.setXYZ(a, 0, 1, 0); n.setXYZ(b, 0, 1, 0); } }
    // Vây: các tấm lưới mỏng, uv.y = 0 ở gốc và 1 ở mép
    const fp = [], fu = [], fi = [];
    const tam = (f, n = 9, m = 10) => { const o = fp.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { fp.push(...f(i / n, j / m)); fu.push(j / m, i / n); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = o + i * (m + 1) + j, b = a + m + 1; fi.push(a, b, a + 1, b, b + 1, a + 1); } };
    const duoi = ng => tam((s, t) => { const v = t * 2 - 1, r = L.duoi * (ten === 'xiem' ? 1 - .1 * v * v : .62 + .38 * Math.pow(Math.abs(v), 1.3)) * s, g = v * L.xoe; return [-.47 - r * Math.cos(g), Math.sin(g) * r * 1.05 + v * .07 * L.cao - (ten === 'xiem' ? s * s * .16 : ten === 'vang' ? s * s * .1 : 0), ng * s * L.duoi * .34]; }, 12, 14);
    if (L.doi) { duoi(1); duoi(-1); } else duoi(0);
    const luoi = (u0, u1, cao, chieu, lui) => tam((s, t) => { const u = tron(u0, u1, t), g = (chieu > 0 ? noiSuy(TREN, u) : -noiSuy(DUOI, u)) * L.cao * .93, h = cao * (ten === 'xiem' ? .55 + .45 * Math.sin(t * 2.6) + t * .35 : Math.pow(Math.sin(Math.PI * tron(.18, .97, 1 - t)), .8)); return [.5 - u - s * lui * (.4 + t * .6), g + chieu * s * h, 0]; }, 7, 10);
    luoi(.26, .74, L.lung, 1, .2); luoi(.6, .9, L.bungv, -1, .24);
    for (const m of [1, -1]) tam((s, t) => { const v = t * 2 - 1; return [.12 - s * .2 * (1 - .3 * v * v) - v * .03, -.24 * L.cao - s * .17, m * (.05 + s * .07 + v * .012)]; }, 4, 4);
    const vay = new T.BufferGeometry(); vay.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); vay.setAttribute('uv', new T.Float32BufferAttribute(fu, 2)); vay.setIndex(fi); vay.computeVertexNormals();
    fp.length = fu.length = fi.length = 0; tam((s, t) => { const v = t * 2 - 1; return [-s * .25 * (1 - .22 * v * v), v * (.03 + s * .1), s * .03]; }, 6, 6);
    const nguc = new T.BufferGeometry(); nguc.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); nguc.setAttribute('uv', new T.Float32BufferAttribute(fu, 2)); nguc.setIndex(fi); nguc.computeVertexNormals();
    // Da cá: ngang = từ mũi tới đuôi, dọc = từ lưng xuống bụng
    const da = tranh(512, 256, (g, w, h) => {
      const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, L.mau[0]); v.addColorStop(.38, L.mau[1]); v.addColorStop(.62, L.mau[1]); v.addColorStop(1, L.mau[2]); g.fillStyle = v; g.fillRect(0, 0, w, h);
      if (ten === 'koi') for (const [x, y, a, b, m] of [[.13, .02, .07, .34, 0], [.38, .05, .13, .5, 0], [.68, 0, .1, .42, 0], [.88, .1, .05, .45, 0], [.27, .2, .02, .1, 1], [.55, .3, .025, .12, 1], [.75, .45, .018, .08, 1]]) { g.fillStyle = m ? '#22252b' : '#e5431f'; g.beginPath(); for (let i = 0; i <= 16; i++) { const q = i / 16 * TD, r = 1 + .16 * Math.sin(q * 3 + x * 20) + .1 * Math.sin(q * 5); g.lineTo((x + Math.cos(q) * a * r) * w, (y + Math.sin(q) * b * r) * h); } g.fill(); }
      if (ten === 'neon') { g.fillStyle = '#ff2f45'; g.beginPath(); g.moveTo(w * .42, h * .56); g.lineTo(w, h * .5); g.lineTo(w, h * .86); g.quadraticCurveTo(w * .6, h * .86, w * .42, h * .56); g.fill(); const b = g.createLinearGradient(0, h * .3, 0, h * .52); b.addColorStop(0, 'rgba(90,255,255,0)'); b.addColorStop(.5, '#a6ffff'); b.addColorStop(1, 'rgba(60,220,255,0)'); g.fillStyle = b; g.fillRect(w * .05, h * .3, w * .95, h * .22); }
      if (ten === 'xiem') { const b = g.createLinearGradient(0, 0, w, 0); b.addColorStop(0, 'rgba(20,16,70,.75)'); b.addColorStop(.25, 'rgba(20,16,70,0)'); b.addColorStop(1, 'rgba(150,40,255,.55)'); g.fillStyle = b; g.fillRect(0, 0, w, h); }
      if (ten !== 'neon') for (let i = 0; i < 26; i++) for (let j = 0; j < 13; j++) { const x = w * (.24 + i * .029 + (j & 1) * .0145), y = h * (.04 + j * .075), r = w * .0185; const b = g.createRadialGradient(x + r * .3, y, 0, x, y, r); b.addColorStop(0, 'rgba(255,255,255,.2)'); b.addColorStop(.75, 'rgba(255,255,255,.03)'); b.addColorStop(1, 'rgba(60,15,0,.24)'); g.fillStyle = b; g.beginPath(); g.ellipse(x, y, r, h * .05, 0, 0, TD); g.fill(); }
      g.strokeStyle = 'rgba(60,15,0,.38)'; g.lineWidth = 3; g.beginPath(); g.ellipse(w * .17, h * .55, w * .052, h * .3, 0, -1.25, 1.25); g.stroke(); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.ellipse(w * .165, h * .55, w * .045, h * .26, 0, 0, TD); g.fill();
      g.strokeStyle = 'rgba(80,20,10,.75)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, h * .6); g.quadraticCurveTo(w * .02, h * .66, w * .045, h * .72); g.stroke();
    });
    const vaiVay = tranh(256, 128, (g, w, h) => { const m = new T.Color(L.vay), c = a => `rgba(${m.clone().convertLinearToSRGB().toArray().map(v => Math.round(v * 255))},${a})`; const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, c(1)); v.addColorStop(.55, c(.78)); v.addColorStop(1, c(.32)); g.fillStyle = v; g.fillRect(0, 0, w, h); for (let i = 0; i <= 22; i++) { g.strokeStyle = i % 2 ? 'rgba(255,255,255,.3)' : 'rgba(70,10,20,.2)'; g.lineWidth = 2; g.beginPath(); g.moveTo(i / 22 * w, 0); g.lineTo(i / 22 * w, h); g.stroke(); } });
    da.flipY = vaiVay.flipY = false; return hinhCache[ten] = { than, vay, nguc, da, vaiVay };
  }
  const UON = `float k=clamp(.22-position.x,0.,2.2); float ke=k*(.35+.65*min(k,1.)); transformed.z+=(sin(uP+position.x*4.6)*uA*ke+uB*k*k);`;
  const KHAI = 'uniform float uP,uA,uB;', BAY = `float mp=uv.y; transformed.z+=sin(uP*.8+position.x*6.5+position.y*5.)*.05*mp*mp; transformed.y+=sin(uP*.45+position.x*4.)*.025*mp;`;
  function taoCa(d) {
    const L = LOAI[d.loai], h = hinhCa(d.loai), u = { uP: { value: rnd(0, 6) }, uA: { value: .1 }, uB: { value: 0 } }, n = new T.Group();
    const mThan = nuocHoa(new T.MeshPhongMaterial({ map: h.da, shininess: 75, specular: d.loai === 'koi' ? '#777777' : '#b8b8b8' }), UON, KHAI, u);
    const mVay = nuocHoa(new T.MeshPhongMaterial({ map: h.vaiVay, transparent: true, side: T.DoubleSide, depthWrite: false, shininess: 30, emissive: L.vay, emissiveIntensity: .14 }), UON + BAY, KHAI, u);
    const than = new T.Mesh(h.than, mThan), vay = new T.Mesh(h.vay, mVay), nguc = [1, -1].map(m => { const x = new T.Mesh(h.nguc, mVay); x.position.set(.2, -.07 * L.cao, m * .15 * L.day); n.add(x); return x; });
    vay.renderOrder = 2; n.add(than, vay);
    const uM = .125, my = noiSuy(TREN, uM) * L.cao * .3, mz = noiSuy(NGANG, uM) * L.day * .86, r = d.loai === 'neon' ? .05 : .044; const mi = [];
    for (const m of [1, -1]) { const g = new T.Group(); g.position.set(.5 - uM, my, m * mz); g.rotation.y = m * .6; const a = new T.Mesh(canh.cau, canh.mTrang), b = new T.Mesh(canh.cau, canh.mDen), c = new T.Mesh(canh.cau, new T.MeshPhongMaterial({ color: L.mau[0] })); a.scale.set(r, r, r * .7); b.scale.set(r * .66, r * .66, r * .4); b.position.z = m * r * .48; c.scale.set(r * 1.13, r * .9, r * .95); c.position.y = r * .75; c.visible = false; mi.push(c); g.add(a, b, c); n.add(g); }
    const bongDo = new T.Mesh(canh.vuong, new T.MeshBasicMaterial({ map: canh.tBong, transparent: true, depthWrite: false, opacity: .4 })); bongDo.rotation.x = -Math.PI / 2; bongDo.renderOrder = 1; S.add(n, bongDo);
    const p = new T.Vector3(rnd(-.7, .7) * hw, rnd(-1.6, 2), rnd(-3, 1.6));
    return { d, n, u, nguc, mi, bongDo, p, goc: Math.random() < .5 ? 0 : Math.PI, chuc: 0, toc: .6, dich: null, doi: 0, so: 0, nghi: 0, hien: 0, ngam: 0, xoay: 0 };
  }

  // ---------- 4. Dựng cảnh ----------
  function dungCanh() {
    R = new T.WebGLRenderer({ canvas: $('bc'), antialias: true, powerPreference: 'high-performance' }); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.25;
    S = new T.Scene(); K = new T.PerspectiveCamera(42, 2, .1, 60);
    den.troi = new T.HemisphereLight('#c9f4ff', '#46606b', 1.5); den.nang = new T.DirectionalLight('#fff3d8', 2.6); den.nang.position.set(3, 10, 4); den.truoc = new T.DirectionalLight('#cfeaff', 1.1); den.truoc.position.set(-2, 1, 10); S.add(den.troi, den.nang, den.truoc);
    canh.cau = new T.SphereGeometry(1, 16, 12); canh.vuong = new T.PlaneGeometry(1, 1); canh.mTrang = new T.MeshPhongMaterial({ color: '#fdfdf5', shininess: 120 }); canh.mDen = new T.MeshPhongMaterial({ color: '#05070a', shininess: 220, specular: '#ffffff' });
    canh.tBong = tranh(64, 64, g => { const v = g.createRadialGradient(32, 32, 2, 32, 32, 31); v.addColorStop(0, 'rgba(20,12,4,1)'); v.addColorStop(1, 'rgba(20,12,4,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); });
    const gieo = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(20261), rr = (a, b) => a + gieo() * (b - a);       // cây đá luôn đứng đúng chỗ cũ mỗi lần mở
    const cat = (x, z) => DAY + Math.sin(x * .55 + z * .4) * .16 + Math.sin(x * 1.3 - z * .9) * .07 + Math.max(0, -z - .5) * .22 + Math.pow(Math.abs(x) / 9, 2) * .35;
    // Nền sau
    canh.nen = tranh(16, 256, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#6fdcea'); v.addColorStop(.3, '#58cfe0'); v.addColorStop(.52, '#1b93b8'); v.addColorStop(.75, '#0b5a86'); v.addColorStop(1, '#0a4468'); g.fillStyle = v; g.fillRect(0, 0, w, h); });
    canh.mNen = new T.MeshBasicMaterial({ map: canh.nen, fog: false, toneMapped: false }); const nen = new T.Mesh(canh.vuong, canh.mNen); nen.scale.set(70, 17, 1); nen.position.set(0, .8, -11); S.add(nen); S.fog = new T.Fog('#1b86ab', 12, 27);
    // Cát
    const tCat = tranh(256, 256, (g, w, h) => { g.fillStyle = '#d8bb88'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { g.fillStyle = ['#f0dcb2', '#b8935c', '#c9a670', '#8f6f45', '#fff3d6'][i % 5]; g.globalAlpha = rr(.25, .8); g.fillRect(rr(0, w), rr(0, h), rr(1, 2.6), rr(1, 2.4)); } }, [9, 5]);
    const gCat = new T.PlaneGeometry(46, 19, 70, 26); gCat.rotateX(-Math.PI / 2); { const a = gCat.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, cat(a.getX(i), a.getZ(i) - 2)); } gCat.computeVertexNormals(); const mc = new T.Mesh(gCat, nuocHoa(new T.MeshLambertMaterial({ map: tCat }))); mc.position.z = -2; S.add(mc);
    // Đá
    const tDa = tranh(128, 128, (g, w, h) => { g.fillStyle = '#7d8a90'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = ['#94a1a6', '#5f6b72', '#6f7d6a', '#aab4b6'][i % 4]; g.globalAlpha = rr(.15, .6); g.beginPath(); g.arc(rr(0, w), rr(0, h), rr(.6, 3.4), 0, TD); g.fill(); } }, [2, 2]), mDa = nuocHoa(new T.MeshLambertMaterial({ map: tDa }));
    for (const [x, z, r] of [[-5.4, -2.2, 1.35], [-4.1, -.9, .62], [-6.6, -.2, .75], [5.2, -2.6, 1.6], [6.7, -1, .95], [4.1, -1, .5], [.6, -4.6, .9], [-1, -5, .55], [3.2, .9, .24], [-3.1, 1.2, .28]]) { const g = new T.IcosahedronGeometry(1, 3), a = g.attributes.position, q = rr(0, 9), v = new T.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); const n = 1 + .17 * Math.sin(v.x * 2.7 + q) * Math.cos(v.z * 2.3 - q) + .1 * Math.sin(v.y * 5 + v.x * 3 + q); a.setXYZ(i, v.x * n * 1.15, v.y * n * .78, v.z * n); } g.computeVertexNormals(); const m = new T.Mesh(g, mDa); m.position.set(x, cat(x, z) + r * .3, z); m.scale.setScalar(r); m.rotation.y = q; S.add(m); }
    // Gỗ lũa
    const tGo = tranh(64, 128, (g, w, h) => { g.fillStyle = '#6b4427'; g.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { g.strokeStyle = i % 2 ? '#8a5a35' : '#452a17'; g.globalAlpha = .5; g.beginPath(); const x = rr(0, w); g.moveTo(x, 0); g.bezierCurveTo(x + rr(-6, 6), h * .3, x + rr(-6, 6), h * .6, x, h); g.stroke(); } }, [2, 3]), mGo = nuocHoa(new T.MeshLambertMaterial({ map: tGo }));
    for (const [ds, r] of [[[[2.4, -3.9, -2.4], [3.4, -2.6, -2.7], [4.6, -1.5, -2.9], [5.3, .2, -2.6], [6.6, 1.1, -2.9]], .3], [[[4.5, -1.6, -2.9], [3.8, -.5, -2.3], [2.8, .3, -2.4]], .16], [[[3.3, -2.7, -2.7], [2.4, -2.1, -1.8], [1.4, -2, -1.6]], .14]]) { const g = new T.TubeGeometry(new T.CatmullRomCurve3(ds.map(a => new T.Vector3(...a))), 26, r, 9), a = g.attributes.position, u = g.attributes.uv, tam = new T.CatmullRomCurve3(ds.map(q => new T.Vector3(...q))), c = new T.Vector3(); for (let i = 0; i < a.count; i++) { tam.getPointAt(kep(u.getX(i), 0, 1), c); const k = (1.15 - u.getX(i) * .9) * (1 + .13 * Math.sin(i * 1.9)); a.setXYZ(i, tron(c.x, a.getX(i), k), tron(c.y, a.getY(i), k), tron(c.z, a.getZ(i), k)); } g.computeVertexNormals(); S.add(new T.Mesh(g, mGo)); }
    // Cây: lá dải dài, lá bầu mọc quanh thân, cỏ thấp. Mỗi loại là một lần vẽ
    const DUA = `vec3 go=vec3(instanceMatrix[3]); float cy=position.y; float dl=length(vec3(instanceMatrix[1])); transformed.x+=(sin(uT*.9+go.x*1.4+go.z+cy*2.2)*.13+uL*.35)*cy*cy*dl/max(length(vec3(instanceMatrix[0])),.05); transformed.z+=cos(uT*.7+go.x+cy*1.7)*.09*cy*cy*dl/max(length(vec3(instanceMatrix[2])),.05);`;
    const o = new T.Object3D(), mau = new T.Color(), nhieu = (g, m, ds) => { const k = new T.InstancedMesh(g, m, ds.length); ds.forEach((d, i) => { o.position.set(...d.p); o.rotation.set(...d.r); o.scale.set(...d.s); o.updateMatrix(); k.setMatrixAt(i, o.matrix); k.setColorAt(i, mau.set(d.m)); }); k.frustumCulled = false; S.add(k); return k; };
    const gDai = new T.PlaneGeometry(1, 1, 2, 12); gDai.translate(0, .5, 0); { const a = gDai.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i); a.setX(i, a.getX(i) * (1 - Math.pow(y, 3)) ); a.setZ(i, -Math.abs(a.getX(i)) * .25); } } gDai.computeVertexNormals();
    const ds1 = []; for (const [cx, cz, n, h] of [[-7.4, -3.6, 20, 5.6], [-4.8, -4.6, 18, 4.4], [7.6, -4, 20, 5.8], [-2.4, -5.6, 12, 3.2], [2.3, -5.6, 12, 3.6], [-8.2, .4, 9, 4.4], [8.5, .2, 8, 4]]) for (let i = 0; i < n; i++) { const x = cx + rr(-.95, .95), z = cz + rr(-.6, .6); ds1.push({ p: [x, cat(x, z) - .05, z], r: [rr(-.12, .12), rr(0, 6.3), rr(-.14, .14)], s: [rr(.17, .3), h * rr(.55, 1), .3], m: ['#4fbf5b', '#2f9e52', '#7fcf4a', '#1f8a55'][i % 4] }); }
    nhieu(gDai, nuocHoa(new T.MeshLambertMaterial({ side: T.DoubleSide }), DUA), ds1);
    const ds3 = []; for (let i = 0; i < 330; i++) { const x = rr(-9, 9), z = rr(-4.5, 1.9); if (Math.abs(x) < 2.6 + z * .3 && gieo() < .82) continue; ds3.push({ p: [x, cat(x, z) - .02, z], r: [rr(-.35, .35), rr(0, 6.3), rr(-.35, .35)], s: [.055, rr(.25, .62), .08], m: ['#7ed957', '#5cb848', '#a4e06a'][i % 3] }); } nhieu(gDai, nuocHoa(new T.MeshLambertMaterial({ side: T.DoubleSide }), DUA), ds3);
    const gLa = new T.PlaneGeometry(1, 1, 4, 6); gLa.translate(0, .5, 0); { const a = gLa.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), x = a.getX(i) * Math.pow(Math.sin(Math.PI * tron(.06, .985, y)), .75); a.setXYZ(i, x, y, -Math.abs(x) * .4 - y * y * .32); } } gLa.computeVertexNormals();
    const ds2 = []; for (const [x, z, n, h, l, bo] of [[-6, -2.9, 26, 3.1, .62, ['#d6455d', '#b32f55', '#e8736f']], [-5.1, -3.3, 22, 2.4, .56, ['#e2555f', '#a82c50', '#f08a74']], [6.1, -3.3, 26, 3.4, .66, ['#3fae58', '#6cc552', '#2b8f58']], [-3.6, -2.6, 16, 1.3, .8, ['#2f9a55', '#4cb35a', '#237c4b']], [3.7, -3.6, 18, 1.8, .74, ['#37a35a', '#58bd5c', '#d58a3c']], [7.4, -1.7, 18, 2, .6, ['#cf4a66', '#e77a68', '#a23358']]]) for (let i = 0; i < n; i++) { const t = i / n, g = i * 2.4; ds2.push({ p: [x + Math.cos(g) * .07 + Math.sin(t * 3) * .16, cat(x, z) + t * h, z + Math.sin(g) * .07], r: [0, -g + Math.PI / 2, 0], s: [l * .5 * (1.1 - t * .55), l * (1.15 - t * .5), l], m: bo[i % 3] }); }
    { const k = nhieu(gLa, nuocHoa(new T.MeshLambertMaterial({ side: T.DoubleSide }), `vec3 go=vec3(instanceMatrix[3]); float cao=max(0.,go.y+3.6); transformed.z-=sin(uT*1.1+go.y*1.3+go.x)*.06*position.y;`), ds2); const q = new T.Matrix4(), a = new T.Matrix4().makeRotationX(.95); for (let i = 0; i < ds2.length; i++) { k.getMatrixAt(i, q); const d = ds2[i]; o.position.set(...d.p); o.rotation.set(...d.r); o.scale.set(1, 1, 1); o.updateMatrix(); q.copy(o.matrix).multiply(a).scale(new T.Vector3(...d.s)); k.setMatrixAt(i, q); } }
    // Mặt nước nhìn từ dưới lên
    const gMat = new T.PlaneGeometry(60, 22, 60, 22); gMat.rotateX(Math.PI / 2);
    canh.mMat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uT, uL, uS: { value: 1 } }, vertexShader: 'uniform float uT,uL; varying vec3 vWp; varying float vD; void main(){ vec3 p=position; p.y+=sin(p.x*.9+uT*1.3)*.07+sin(p.z*1.4-uT*1.1)*.06+p.x*uL*.12; vec4 w=modelMatrix*vec4(p,1.); vWp=w.xyz; vec4 m=viewMatrix*w; vD=-m.z; gl_Position=projectionMatrix*m; }', fragmentShader: GLSL.replace(',uC', ',uS').replace('uniform float uT,uS;', 'uniform float uT,uS; varying float vD;') + ' void main(){ float a=anhNuoc(vWp.xz*.7), b=anhNuoc(vWp.xz*.33+4.); vec3 c=mix(vec3(.10,.50,.62),vec3(.86,1.,1.),clamp(a*.75+b*.55,0.,1.)); c=mix(c,vec3(.32,.80,.88),clamp((vD-9.)/13.,0.,1.)*.85); gl_FragColor=vec4(c*uS,1.); }' });
    const mat = new T.Mesh(gMat, canh.mMat); mat.position.set(0, NUOC, -5); S.add(mat);
    // Tia nắng
    const tTia = tranh(64, 256, (g, w, h) => { const a = g.createLinearGradient(0, 0, w, 0); a.addColorStop(0, 'rgba(255,255,255,0)'); a.addColorStop(.5, 'rgba(255,255,255,1)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; const b = g.createLinearGradient(0, 0, 0, h); b.addColorStop(0, 'rgba(0,0,0,.9)'); b.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = b; g.fillRect(0, 0, w, h); });
    canh.tia = Array.from({ length: 7 }, (_, i) => { const m = new T.Mesh(canh.vuong, new T.MeshBasicMaterial({ map: tTia, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: '#bff4ff', fog: false })); m.position.set(-7.5 + i * 2.5 + rr(-.6, .6), .4, rr(-5.5, .5)); m.rotation.z = .3; m.scale.set(rr(.9, 2.4), 9.5, 1); m.renderOrder = 3; S.add(m); return m; });
    // Bọt khí và bụi nước
    const tBot = tranh(64, 64, g => { const v = g.createRadialGradient(32, 32, 14, 32, 32, 30); v.addColorStop(0, 'rgba(255,255,255,.06)'); v.addColorStop(.8, 'rgba(225,250,255,.5)'); v.addColorStop(.95, 'rgba(255,255,255,.9)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(23, 21, 6, 4, -.7, 0, TD); g.fill(); });
    canh.mBot = new T.SpriteMaterial({ map: tBot, transparent: true, depthWrite: false }); canh.bot = Array.from({ length: 34 }, () => { const s = new T.Sprite(canh.mBot); s.visible = false; s.renderOrder = 4; S.add(s); return s; });
    const gB = new T.BufferGeometry(), pb = new Float32Array(150 * 3); for (let i = 0; i < 150; i++) { pb[i * 3] = rr(-9, 9); pb[i * 3 + 1] = rr(-3.5, 4); pb[i * 3 + 2] = rr(-6, 4); } gB.setAttribute('position', new T.BufferAttribute(pb, 3)); canh.bui = new T.Points(gB, new T.PointsMaterial({ size: .035, color: '#d9fbff', transparent: true, opacity: .5, depthWrite: false })); S.add(canh.bui);
    canh.mMoi = ['#ff6a3d', '#ffc23d', '#8ccf4a'].map(c => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .25 })); canh.gMoi = new T.BoxGeometry(.13, .035, .1);
    dan = nha.ca.map(taoCa);
  }
  function kichCo() {
    W = innerWidth; H = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, diem)); R.setSize(W, H, false); K.aspect = W / H; K.fov = W > H ? 42 : 52; K.updateProjectionMatrix(); hw = Math.min(7.6, Math.tan(K.fov * Math.PI / 360) * 12 * K.aspect);
    const c = $('breu'); c.width = W; c.height = H;
  }
  function phuReu() {              // lớp rêu mờ trên kính, lau bằng ngón tay
    reu = document.createElement('canvas'); reu.width = 96; reu.height = 54; rg = reu.getContext('2d'); const m = (100 - nha.sach) / 100;
    for (let i = 0; i < 150 * m; i++) { const r = rnd(5, 17), x = rnd(0, 96), y = rnd(3, 54), v = rg.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, `rgba(96,122,38,${.2 * m + .05})`); v.addColorStop(1, 'rgba(96,122,38,0)'); rg.fillStyle = v; rg.fillRect(0, 0, 96, 54); }
    veReu();
  }
  function veReu() { const g = $('breu').getContext('2d'); g.clearRect(0, 0, W, H); if (nha.sach < 97) { g.imageSmoothingQuality = 'high'; g.drawImage(reu, 0, 0, W, H); } if (lau && tay) { g.fillStyle = '#ffd65c'; g.beginPath(); g.roundRect(tay.x - 34, tay.y - 22, 68, 44, 11); g.fill(); g.fillStyle = '#3aa35a'; g.fillRect(tay.x - 34, tay.y + 10, 68, 12); } }

  // ---------- 5. Hành vi ----------
  const v1 = () => canh.v ??= new T.Vector3();
  const lechGoc = (a, b) => { let d = (a - b) % TD; if (d > Math.PI) d -= TD; if (d < -Math.PI) d += TD; return d; };
  function buocCa(s, dt) {
    const L = LOAI[s.d.loai], co = L.dai * s.d.lon, uru = s.d.no < 20 || s.d.vui < 25, dem = !nha.den, p = s.p;
    let tx, ty, tz, toc = 1.15 * L.nhanh, quay = 2.1, nhin = false; s.so = Math.max(0, s.so - dt); s.ngam = Math.max(0, s.ngam - dt * 4);
    if (hoang && s.so <= 0 && Math.hypot(p.x - hoang.x, p.y - hoang.y) < 5.5) { const a = Math.atan2(p.y - hoang.y, p.x - hoang.x); s.so = rnd(.7, 1.3); s.dich = { x: kep(p.x + Math.cos(a) * 6, -hw, hw), y: kep(p.y + Math.sin(a) * 3, -2.9, 3), z: rnd(-4.5, -2.5) }; }
    let mon = null, gan = 1e9; if (s.so <= 0 && s.d.no < 97) for (const f of moi3) { const k = f.m.position.distanceTo(p); if (f.m.position.y < 2.9 && k < gan) { gan = k; mon = f; } }
    if (s.so > 0) { tx = s.dich.x; ty = s.dich.y; tz = s.dich.z; toc = 7.5 * L.nhanh; quay = 10; }
    else if (mon) {
      const q = mon.m.position; tx = q.x; ty = q.y; tz = q.z; toc = (s.d.no < 50 ? 4.4 : 2.8) * L.nhanh; quay = 5.5; const c = Math.cos(s.chuc) * co * .5;
      if (Math.hypot(q.x - p.x - Math.cos(s.goc) * c, q.y - p.y - Math.sin(s.chuc) * co * .5, q.z - p.z + Math.sin(s.goc) * c) < .3 || gan < co * .3) { S.remove(mon.m); moi3.splice(moi3.indexOf(mon), 1); s.ngam = 1; s.d.no = kep(s.d.no + 5, 0, 100); s.d.vui = kep(s.d.vui + 2, 0, 100); s.d.lon = Math.min(1.35, s.d.lon + .0035); s.dich = null; }
    } else if (tay3 && !lau) { const i = dan.indexOf(s), a = tg * .7 + i * TD / dan.length; tx = tay3.x + Math.cos(a) * 1.15; ty = tay3.y + Math.sin(a) * .75; tz = tay3.z + Math.sin(a * 1.3) * .6; toc = 2.9 * L.nhanh; quay = 4; nhin = true; }
    else {
      s.doi -= dt; if (!s.dich || s.doi < 0 || Math.hypot(s.dich.x - p.x, s.dich.y - p.y, s.dich.z - p.z) < .5) {
        const xem = nhinGan > .5 && !uru && Math.random() < .75; s.xem = xem;       // có người ghé sát: cá bơi ra kính xem
        s.dich = xem ? { x: kep((matX - .5) * hw * 1.6 + rnd(-1.6, 1.6), -hw, hw), y: rnd(-.8, 1.6), z: rnd(1.8, 3) } : { x: rnd(-.92, .92) * hw, y: uru || dem ? rnd(-3, -1.8) : rnd(-2.6, 2.7), z: rnd(-4, 2.1) }; s.doi = xem ? rnd(3, 6) : rnd(4, 9); if (Math.random() < .28) s.nghi = rnd(.8, 2.4);
      }
      tx = s.dich.x; ty = s.dich.y; tz = s.dich.z; s.nghi -= dt; nhin = s.xem; if (s.nghi > 0) toc *= .2; if (uru) toc *= .45; if (dem) toc *= .35;
    }
    for (const o of dan) if (o !== s) { const dx = p.x - o.p.x, dy = p.y - o.p.y, dz = p.z - o.p.z, k = Math.hypot(dx, dy, dz) || .01, g = (co + LOAI[o.d.loai].dai * o.d.lon) * .55; if (k < g) { const q = (g - k) / k * 1.7; tx += dx * q; ty += dy * q; tz += dz * q; p.y += dy / k * (g - k) * dt * .8; p.z += dz / k * (g - k) * dt * .8; } }
    const dx = tx - p.x, dy = ty - p.y, dz = tz - p.z, xa = Math.hypot(dx, dz), k = Math.hypot(xa, dy);
    // Cá bơi theo hướng đầu nên phải lượn vòng, không trượt ngang. Tới nơi thì xoay mặt nhìn người
    let muon = xa > .35 ? Math.atan2(-dz, dx) : s.goc; if (nhin && k < 1.4) muon = -Math.PI / 2 + (p.x > 0 ? -.35 : .35) - (matX - .5) * .5;
    const lg = lechGoc(muon, s.goc), xo = kep(lg * 3, -quay, quay); s.xoay += (xo - s.xoay) * Math.min(1, dt * 7); s.goc += s.xoay * dt;
    const chuc = kep(Math.atan2(dy, Math.max(xa, .7)), -.62, .62) * (k > .4 ? 1 : .2); s.chuc += (chuc - s.chuc) * Math.min(1, dt * 3.2);
    const v = Math.min(toc, k * 1.5 + .08) * (.25 + .75 * Math.max(0, Math.cos(lg))); s.toc += (v - s.toc) * Math.min(1, dt * (s.so > 0 ? 9 : 2.6));
    const c = Math.cos(s.chuc) * s.toc * dt; p.x += Math.cos(s.goc) * c - lacV * dt * 1.3; p.z -= Math.sin(s.goc) * c; p.y += Math.sin(s.chuc) * s.toc * dt + (k < 1.2 ? dy * dt * .5 : 0);
    p.x = kep(p.x, -hw - .4, hw + .4); p.y = kep(p.y, DAY + .45 + co * .3, NUOC - .25 - co * .27); p.z = kep(p.z, -5, 3.4);
    s.u.uP.value += dt * (3 + s.toc * 4.3 / Math.sqrt(co)); s.u.uA.value = .05 + Math.min(.13, s.toc * .03) + Math.min(.05, Math.abs(s.xoay) * .015); s.u.uB.value += (kep(s.xoay * -.07, -.26, .26) - s.u.uB.value) * Math.min(1, dt * 6);
    s.n.position.copy(p); s.n.position.y += Math.sin(tg * 1.2 + s.u.uP.value * .03) * .03; s.n.rotation.set(0, s.goc, s.chuc + (uru ? -.12 : 0), 'YZX'); s.n.rotateX(kep(-s.xoay * .13, -.35, .35)); s.n.scale.set(co * (1 + s.ngam * .035), co, co);
    const vo = Math.sin(tg * (5 + s.toc) + s.u.uP.value * .2) * .4; s.nguc[0].rotation.set(.25, -.65 - vo, -.35); s.nguc[1].rotation.set(-.25, .65 + vo, -.35); for (const m of s.mi) m.visible = dem || uru;
    s.bongDo.position.set(p.x - .25, DAY + .14 + Math.max(0, -p.z - .5) * .22 + Math.pow(Math.abs(p.x) / 9, 2) * .35, p.z); s.bongDo.rotation.z = s.goc; const cb = 1 + (p.y - DAY) * .1; s.bongDo.scale.set(co * 1.2 * cb, co * .5 * cb, 1); s.bongDo.material.opacity = (nha.den ? .5 : .18) / cb;
  }

  // ---------- 6. Khung hình ----------
  function chieuSang() { const a = nha.den; den.troi.intensity = a ? 1.5 : .32; den.troi.color.set(a ? '#c9f4ff' : '#5f86d6'); den.nang.intensity = a ? 2.6 : .35; den.nang.color.set(a ? '#fff3d8' : '#8fb0ff'); den.truoc.intensity = a ? 1.1 : .3; uC.value = a ? .85 : .12; canh.mNen.color.set(a ? '#ffffff' : '#1c3a66'); S.fog.color.set(a ? '#1b86ab' : '#08213c'); canh.mMat.uniforms.uS.value = a ? 1 : .22; canh.tia.forEach(t => t.visible = a); canh.bui.material.opacity = a ? .5 : .2; }
  function khung(t) {
    if (!mo) return; requestAnimationFrame(khung); if (t - truoc < 30) return; const that = t - truoc, dt = Math.min(.06, that / 1000); truoc = t; tg += dt; uT.value = tg;
    chamTB += (Math.min(that, 200) - chamTB) * .03; if (chamTB > 48 && diem > .75) { diem -= .25; chamTB = 33; kichCo(); veReu(); }      // máy đuối thì tự giảm độ nét
    const m = mucTieu && performance.now() - mucTieu.luc < 1500 ? mucTieu : null, e = x => Math.min(1, dt * x);
    matX += ((m ? 1 - m.x - m.w / 2 : .5) - matX) * e(3); matY += ((m ? m.y + m.h / 2 : .5) - matY) * e(3); nhinGan += ((m && uocCach(m) < .7 ? 1 : 0) - nhinGan) * e(2); lacV += (-lac * 26 - lacV * 1.7) * dt; lac += lacV * dt; uL.value = lac + nghieng * .35;
    K.position.set((matX - .5) * 5 + Math.sin(tg * .13) * .35, -.1 - (matY - .5) * 2.2, 12); K.lookAt((matX - .5) * .9, .15, -1); K.rotation.z += lac * .03;     // đổi góc nhìn theo mặt người như nhìn qua ô cửa kính
    troiQua(dt / 3600); dan.forEach(s => buocCa(s, dt)); hoang = null;
    for (const f of moi3) { const q = f.m.position; f.t += dt; if (q.y > NUOC) q.y -= 5 * dt; else if (f.t > f.noi) q.y = Math.max(DAY + .2, q.y - .55 * dt); q.x += Math.sin(tg * 2 + f.pha) * .16 * dt; f.m.rotation.x += dt * f.xoay; f.m.rotation.z += dt * f.xoay * .7; }
    moi3 = moi3.filter(f => { if (f.t < 45) return true; S.remove(f.m); nha.sach = kep(nha.sach - .5, 0, 100); return false; });
    if (Math.random() < dt * 5) thaBot(6.5 + rnd(-.12, .12), DAY + .6, -1.2, rnd(.06, .2)); if (Math.random() < dt * .4) { const s = dan[Math.random() * dan.length | 0]; thaBot(s.p.x, s.p.y, s.p.z, .08); }
    for (const b of bong) { b.s.position.y += (1 + b.r * 6) * dt; b.s.position.x += Math.sin(tg * 5 + b.pha) * .4 * dt; if (b.s.position.y > NUOC - .1) { b.s.visible = false; b.het = true; } } bong = bong.filter(b => !b.het);
    canh.tia.forEach((x, i) => { x.material.opacity = .1 + .075 * Math.sin(tg * .5 + i * 2.1); x.position.x += Math.sin(tg * .22 + i) * .0022; }); canh.bui.position.set(Math.sin(tg * .1) * .5, Math.sin(tg * .16) * .3, 0);
    R.render(S, K); if (lau && tay) veReu(); veTen(); if (t - luuLuc > 5000) { luuLuc = t; luu(); veChu(); }
  }
  function thaBot(x, y, z, r) { const s = canh.bot.find(b => !b.visible); if (!s) return; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(r); bong.push({ s, r, pha: rnd(0, 6) }); }
  const raMan = p => { const v = v1().copy(p).project(K); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; };
  function veTen() { const s = dan.find(s => s.hien > tg), o = $('bten'); o.hidden = !s; if (!s) return; o.textContent = `${s.d.ten}: ${tamTrang(s.d)}`; const p = raMan(s.p), a = o.offsetWidth / 2 + 6; o.style.transform = `translate(${kep(p.x, a, W - a)}px,${Math.max(66, p.y - LOAI[s.d.loai].dai * s.d.lon * H * .05 - 34)}px) translate(-50%,-50%)`; }
  function veChu() { $('btt').textContent = `No ${tb('no')}% · Nước sạch ${Math.round(nha.sach)}%`; $('blau').setAttribute('aria-pressed', lau); $('bden').setAttribute('aria-pressed', nha.den); $('bthem').hidden = nha.ca.length >= 6; }

  // ---------- 7. Chạm, nghiêng, lắc ----------
  let dau = null;
  function vaoBe(x, y, z) { const v = v1().set(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(K).sub(K.position); const k = (z - K.position.z) / v.z; return new T.Vector3(K.position.x + v.x * k, K.position.y + v.y * k, z); }
  const ghiTay = (x, y) => { tay = { x, y }; tay3 = vaoBe(x, y, 1.4); tay3.y = kep(tay3.y, DAY + 1, NUOC - .9); };
  function xuong(e) { if (!R) return; $('bc').setPointerCapture(e.pointerId); ghiTay(e.clientX, e.clientY); dau = { x: tay.x, y: tay.y, t: performance.now(), di: 0 }; }
  function keo(e) {
    if (!tay) return; const x = e.clientX, y = e.clientY, d = Math.hypot(x - tay.x, y - tay.y); dau.di += d; ghiTay(x, y); if (!lau) return;
    rg.globalCompositeOperation = 'destination-out'; const a = x / W * 96, b = y / H * 54, r = rg.createRadialGradient(a, b, 1, a, b, 7); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(1, 'rgba(0,0,0,0)'); rg.fillStyle = r; rg.fillRect(a - 7, b - 7, 14, 14); rg.globalCompositeOperation = 'source-over';
    nha.sach = kep(nha.sach + d / (W + H) * 7, 0, 100); if (nha.sach >= 99.5 && dau.di > 60) { lau = false; tay = tay3 = null; nha.ca.forEach(c => c.vui = kep(c.vui + 12, 0, 100)); luu(); veChu(); veReu(); noi('Kính sạch bong rồi, cá thích lắm!'); }
  }
  function len() {
    if (!tay) return; const p = tay, q = tay3; tay = tay3 = null; if (lau) return veReu(); if (performance.now() - dau.t > 280 || dau.di > 14) return;
    const s = dan.map(s => { const m = raMan(s.p); return { s, k: Math.hypot(m.x - p.x, m.y - p.y) / (LOAI[s.d.loai].dai * s.d.lon * H * .055) }; }).sort((a, b) => a.k - b.k)[0];
    if (s?.k < 1) { s.s.hien = tg + 3; s.s.d.vui = kep(s.s.d.vui + 1, 0, 100); } else if (p.y < H * .27) thaMoi(q.x); else { hoang = q; navigator.vibrate?.(18); }     // chạm cá: xem tên; chạm gần mặt nước: rắc mồi; gõ kính: cá giật mình
  }
  function thaMoi(x = rnd(-.5, .5) * hw, n = 10) { for (let i = 0; i < n && moi3.length < 36; i++) { const m = new T.Mesh(canh.gMoi, canh.mMoi[i % 3]); m.position.set(kep(x + rnd(-.9, .9), -hw, hw), NUOC + rnd(.2, 1.2), rnd(-.8, 1.4)); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); S.add(m); moi3.push({ m, t: 0, noi: rnd(.2, 1.1), pha: rnd(0, 6), xoay: rnd(-1.5, 1.5) }); } }
  addEventListener('devicemotion', e => { if (!mo) return; const a = e.accelerationIncludingGravity, b = e.acceleration, goc = (screen.orientation?.angle || 0) * Math.PI / 180; if (a?.x != null) nghieng += (kep((a.x * Math.cos(goc) + a.y * Math.sin(goc)) / 9.8, -.6, .6) - nghieng) * .1; if (b?.x != null) { const k = b.x * Math.cos(goc) + b.y * Math.sin(goc); if (Math.abs(k) > .6) lacV = kep(lacV + k * .02, -1.4, 1.4); if (Math.hypot(b.x, b.y, b.z || 0) > 14) hoang = { x: 0, y: 0 }; } });

  // ---------- 8. Lệnh dùng chung cho nút, giọng nói và AI ----------
  const taBe = () => `Bể có ${nha.ca.length} con: ${nha.ca.map(c => `${c.ten} (${LOAI[c.loai].ten}, ${tamTrang(c)})`).join(', ')}. Nước sạch ${Math.round(nha.sach)}%, đèn ${nha.den ? 'bật' : 'tắt'}.`;
  const nap3D = () => dung3D ??= new Promise((ok, loi) => { if (window.THREE) return ok(); const s = document.createElement('script'); s.src = 'lib/three.min.js'; s.onload = ok; s.onerror = () => { dung3D = null; loi(new Error('không tải được phần 3D')); }; document.head.append(s); });
  let viecCho = [];
  function moBe(xong) {
    if (xong) viecCho.push(xong); if (mo && R) { viecCho.forEach(f => f()); viecCho = []; return; } if (mo) return;
    dungHan(); buGio(); mo = true; $('be').hidden = false; document.body.classList.add('xemca'); $('bcho').hidden = !!R; veChu();
    nap3D().then(() => new Promise(r => setTimeout(r, 30))).then(() => {
      if (!mo) return; T = window.THREE; if (!R) dungCanh(); kichCo(); phuReu(); chieuSang(); $('bcho').hidden = true; truoc = performance.now(); luuLuc = 0; viecCho.forEach(f => f()); viecCho = []; requestAnimationFrame(khung);
    }).catch(e => { console.error(e); R = null; viecCho = []; dongBe(); bao('Không mở được bể cá 3D: ' + e.message, 6000); });
  }
  function dongBe() { if (!mo) return; mo = false; lau = false; tay = tay3 = null; luu(); $('be').hidden = true; document.body.classList.remove('xemca'); }
  function lenh(viec, ten, tenMoi) {
    if (viec === 'dong') { dongBe(); return 'Đã cất bể cá.'; }
    if (viec === 'hoi') { if (!mo) { buGio(); luu(); } return taBe(); }
    moBe();
    if (viec === 'cho_an') { if (tb('no') > 95) return 'Cá đang no căng, cho ăn thêm sẽ làm đục nước. ' + taBe(); moBe(() => thaMoi()); return 'Đã rắc mồi. ' + taBe(); }
    if (viec === 'lau') { if (nha.sach > 96) return 'Kính đang sạch, chưa cần lau.'; lau = true; veChu(); return 'Đã đưa miếng lau. Người chơi dùng ngón tay chà lên kính.'; }
    if (viec === 'den') { nha.den = !nha.den; luu(); veChu(); moBe(chieuSang); return nha.den ? 'Đã bật đèn bể.' : 'Đã tắt đèn cho cá ngủ.'; }
    if (viec === 'them') { if (nha.ca.length >= 6) return 'Bể đã đủ 6 con.'; const t = TEN.find(t => !nha.ca.some(c => c.ten === t)) || 'Tí Nị', loai = ['koi', 'neon', 'vang', 'xiem'].sort((a, b) => nha.ca.filter(c => c.loai === a).length - nha.ca.filter(c => c.loai === b).length)[0], c = moi(t, loai); nha.ca.push(c); if (R) dan.push(taoCa(c)); luu(); veChu(); return `Đã thả thêm ${LOAI[c.loai].ten} tên ${t}.`; }
    if (viec === 'dat_ten') { const c = nha.ca.find(c => boDau(c.ten) === boDau(String(ten || ''))); if (!c || !tenMoi) return 'Không tìm thấy con cá đó. ' + taBe(); c.ten = String(tenMoi).slice(0, 16); luu(); return `Đã đổi tên thành ${c.ten}.`; }
    return taBe();
  }
  function gan() {
    if (gan.xong) return; gan.xong = true; const c = $('bc'); c.onpointerdown = xuong; c.onpointermove = keo; c.onpointerup = len; c.onpointercancel = () => tay = tay3 = null;
    $('ca').onclick = () => { moBe(); if (performance.now() - noiDoi > 60000) { noiDoi = performance.now(); noi(tb('no') < 40 ? 'Mấy bạn cá đói rồi, cho ăn đi!' : nha.sach < 40 ? 'Nước hơi đục, mình lau kính nhé!' : 'Đây là bể cá của mình!'); } };
    for (const [id, v] of [['ban', 'cho_an'], ['blau', 'lau'], ['bden', 'den'], ['bthem', 'them'], ['bdong', 'dong']]) $(id).onclick = () => { if (v === 'lau' && lau) { lau = false; veReu(); return veChu(); } const k = lenh(v); if (!/^Đã (rắc|cất)/.test(k)) bao(k.replace(/ Bể có.*/, ''), 3500); };
    $('bnoi').onclick = () => $('noi').click();
  }
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan();
  addEventListener('resize', () => { if (mo && R) { kichCo(); veReu(); } }); document.addEventListener('visibilitychange', () => { if (!mo) return; if (document.hidden) luu(); else { buGio(); luu(); if (R) phuReu(); } });
  return { lenh, get mo() { return mo; }, get thu() { return { nha, dan, moi3, san: !!R && $('bcho').hidden, diem, raMan }; } };
})();
