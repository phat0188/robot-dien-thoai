'use strict';
// BỂ CÁ CỦA TÍ. Có hai kiểu: nét neon (beneon.js, mặc định) và ảnh thật 3D (file này). Cá có tính nết riêng, biết đói, nhìn theo mặt người, sợ khi gõ kính. Mọi thứ lưu trong điện thoại.
// 1 Loài và dữ liệu | 2 Hiệu ứng nước | 3 Dựng cá | 4 Dựng cảnh | 5 Hành vi | 6 Khung hình | 7 Chạm | 8 Lệnh
const beCa = (() => {
  // ---------- 1. Loài và dữ liệu ----------
  const GIO = 3600e3, TD = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), tron = (a, b, t) => a + (b - a) * t;
  // dai: chiều dài thân; day: độ dày thân; anh, khung, tren, duoi, mat: đo từ ảnh cá trong thư mục be (đơn vị: chiều dài thân)
  const LOAI = {
    vang: { ten: 'cá vàng', dai: 2.15, day: 0.21, mem: 1.25, nhanh: 0.85, khung: [-1.5541,-0.7293,0.5199,0.6155], mat: [0.349,0.0001,0.0598],
      tren: [[0.5,0.0058],[0.4202,0.0855],[0.3205,0.1397],[0.2066,0.1796],[0.0356,0.2251],[-0.1068,0.2194],[-0.2208,0.1995],[-0.3348,0.1425],[-0.4487,0.0998],[-0.5,0.0912]],
      duoi: [[0.5,-0.0227],[0.4345,-0.0882],[0.349,-0.1452],[0.235,-0.188],[0.1211,-0.2222],[-0.0214,-0.2421],[-0.1638,-0.225],[-0.2778,-0.1623],[-0.3632,-0.0911],[-0.4487,-0.0712],[-0.5,-0.0598]] },
    xiem: { ten: 'cá xiêm', dai: 2.1, day: 0.125, mem: 1.5, nhanh: 0.75, khung: [-1.2299,-0.6891,0.5208,0.5784], mat: [0.3779,-0.019,0.0442],
      tren: [[0.5,-0.0138],[0.4143,0.0408],[0.3104,0.1005],[0.2065,0.1447],[0.0766,0.1784],[-0.0532,0.194],[-0.1831,0.1836],[-0.313,0.1577],[-0.4169,0.1395],[-0.5,0.1187]],
      duoi: [[0.5,-0.0371],[0.4403,-0.0943],[0.3364,-0.141],[0.2325,-0.1618],[0.1026,-0.1462],[-0.0273,-0.141],[-0.1571,-0.1255],[-0.287,-0.0839],[-0.3909,-0.0579],[-0.5,-0.0242]] },
    neon: { ten: 'cá neon', dai: 1.5, day: 0.11, mem: 0.7, nhanh: 1.4, khung: [-0.722,-0.285,0.5195,0.2905], mat: [0.4059,-0.0079,0.0426],
      tren: [[0.5,0.0009],[0.4591,0.0365],[0.3881,0.072],[0.2993,0.1022],[0.175,0.1253],[0.0329,0.1359],[-0.1092,0.1182],[-0.2513,0.0933],[-0.3934,0.0649],[-0.5,0.0542]],
      duoi: [[0.5,-0.0239],[0.4591,-0.0595],[0.3881,-0.0985],[0.2993,-0.127],[0.1572,-0.1465],[0.0329,-0.1465],[-0.0737,-0.1234],[-0.1803,-0.0932],[-0.2869,-0.0524],[-0.3934,-0.0222],[-0.5,-0.0115]] },
    koi: { ten: 'cá koi', dai: 2.75, day: 0.17, mem: 0.9, nhanh: 0.95, khung: [-0.7867,-0.292,0.5105,0.3549], mat: [0.4038,0.0139,0.0332],
      tren: [[0.5,-0.0158],[0.4528,0.0419],[0.3916,0.0909],[0.3042,0.1433],[0.1993,0.1905],[0.0769,0.222],[-0.0455,0.222],[-0.1678,0.2045],[-0.2902,0.1625],[-0.3951,0.1328],[-0.5,0.1258]],
      duoi: [[0.5,-0.0472],[0.4528,-0.0822],[0.3916,-0.0962],[0.3042,-0.1067],[0.1643,-0.1067],[0.0245,-0.1067],[-0.1154,-0.0927],[-0.2203,-0.0665],[-0.3077,-0.0403],[-0.3951,-0.0158],[-0.5,-0.0088]] } };
  const TEN = ['Cam', 'Xanh', 'Chớp', 'Bông', 'Mập', 'Sao'];
  const moi = (ten, loai) => ({ ten, loai, no: 70, lon: .75, vui: 70 });
  const nha = doc('robot.beca', null) || { ca: [moi('Cam', 'vang'), moi('Xanh', 'xiem'), moi('Chớp', 'neon')], sach: 100, den: true, luc: Date.now() };
  let mo = false, dung3D = null, T, R, S, K, W = 0, H = 0, hw = 7, truoc = 0, tg = 0, dan = [], moi3 = [], bong = [], den = {}, canh = {}, reu, rg;
  let tay = null, tay3 = null, hoang = null, lau = false, matX = .5, matY = .5, nhinGan = 0, nghieng = 0, lac = 0, lacV = 0, luuLuc = 0, noiDoi = 0, chamTB = 33, diem = 1.5;
  const uT = { value: 0 }, uC = { value: 1 }, uL = { value: 0 };
  const luu = () => { nha.luc = Date.now(); ghi('robot.beca', nha); };
  // Thời gian vẫn trôi khi tắt máy: no hết sau khoảng 36 giờ, nước đục sau khoảng 4 ngày. Cá không chết, chỉ ủ rũ.
  function troiQua(gio) {
    for (const c of nha.ca) { c.no = kep(c.no - gio * 2.8, 0, 100); c.vui = kep(c.vui - gio * (c.no < 25 || nha.sach < 35 ? 4 : .8), 5, 100); }
    nha.sach = kep(nha.sach - gio * (.7 + nha.ca.length * .1), 0, 100);
  }
  const buGio = () => troiQua(Math.max(0, (Date.now() - nha.luc) / GIO));
  const tb = k => Math.round(nha.ca.reduce((a, c) => a + c[k], 0) / nha.ca.length);
  const tamTrang = c => c.no < 20 ? 'đói lắm rồi' : c.no < 45 ? 'hơi đói' : nha.sach < 35 ? 'chê nước đục' : c.vui > 80 ? 'rất vui' : c.no > 90 ? 'no căng' : 'bình thường';

  const laNeon = () => nha.kieu !== 'anh';
  const neon = taoBeNeon({ nha, tamTrang, troiQua, luu, veChu: () => veChu(), xongLau: () => { datLau(false); nha.ca.forEach(c => c.vui = kep(c.vui + 12, 0, 100)); luu(); veChu(); noi('Kính sạch bong rồi, cá thích lắm!'); } });
  const datLau = v => { lau = v; neon.lau = v; };

  // ---------- 2. Hình học của phông nền ----------
  // Ảnh phông được "dựng nổi": mỗi điểm ảnh được đẩy xa hoặc gần theo độ sâu, nên nghiêng đầu là thấy trước sau, cá bơi được ra sau rặng cây.
  const XA = 12, muot = (a, b, x) => { const t = kep((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let fx = .93, fy = .8, v0 = .035, tan = .4;                       // phần ảnh nhìn thấy trên màn hình
  const CHAN = .735, zCat = v => tron(-8, 2.2, Math.pow(kep((v - CHAN) / (1 - CHAN), 0, 1), .62));       // cát: chân trời ở xa, mép dưới ở gần
  const zAnh = (u, v) => Math.max(tron(-7, .3, muot(.09, .47, Math.abs(u - .5))) + Math.max(0, v - .75) * 5 * muot(.2, .45, Math.abs(u - .5)), zCat(v));
  const dY = v => 1 - 2 * (v - v0) / fy, tranY = z => Math.min(.66, dY(.12)) * tan * (XA - z);
  const catV = z => CHAN + (1 - CHAN) * Math.pow(kep((z + 8) / 10.2, 0, 1), 1 / .62), catY = z => dY(catV(z)) * tan * (XA - z), dayY = z => Math.max(catY(z), -.93 * tan * (XA - z));
  const rongX = z => .94 * tan * K.aspect * (XA - z);
  const GLSL = `uniform float uT,uC; varying vec3 vWp;
    float anhNuoc(vec2 p){ float t=uT*.55; vec2 q=p; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.55+t+float(i)*1.7),cos(q.x*1.35-t*.85+float(i)*2.3))*.62; } float a=abs(sin(q.x)*cos(q.y*1.1)); return pow(1.-a,7.); }`;

  // ---------- 3. Dựng cá từ ảnh ----------
  const anh = {}, napAnh = t => new Promise((ok, loi) => new T.TextureLoader().load('be/' + t, x => { x.colorSpace = t.endsWith('png') ? T.NoColorSpace : T.SRGBColorSpace; x.anisotropy = 4; anh[t] = x; ok(); }, undefined, () => loi(new Error('thiếu ảnh ' + t))));
  const hinhCache = {};
  function hinhCa(ten) {
    if (hinhCache[ten]) return hinhCache[ten]; const L = LOAI[ten], [x0, y0, x1, y1] = L.khung, uvA = (x, y) => [(x - x0) / (x1 - x0), (y - y0) / (y1 - y0)];
    const theo = (b, x) => { let i = 0; while (i < b.length - 2 && x < b[i + 1][0]) i++; const t = kep((b[i][0] - x) / (b[i][0] - b[i + 1][0]), 0, 1); return tron(b[i][1], b[i + 1][1], t); };
    const em = (b, x) => (theo(b, x + .02) + theo(b, x - .02) + theo(b, x) * 2) / 4;
    // Cả con cá là MỘT tấm da liền: thân phồng lên, càng ra mép càng mỏng dần thành vây và đuôi. Các điểm dùng chung nên uốn kiểu gì cũng không hở.
    const nu = 72, day = [], p = [], uv = [], ix = [], ra = [], tr = [], nD = 9, nT = 16;
    for (let j = 0; j < nD; j++) day.push([0, j / nD]); for (let j = 0; j <= nT; j++) day.push([1, (1 - Math.cos(Math.PI * j / nT)) / 2]); for (let j = 1; j <= nD; j++) day.push([2, j / nD]);
    const nv = day.length - 1, nc = nv + 1;
    for (const mat of [1, -1]) for (let i = 0; i <= nu; i++) {
      const x = tron(x1, x0, Math.pow(i / nu, 1.3)), q = kep(x, -.48, .48), a = em(L.tren, q), b = em(L.duoi, q), k = kep(.5 - x, 0, 1);
      const w = L.day * Math.pow(Math.sin(Math.PI * Math.pow(tron(.012, .955, k), .58)), .8) * Math.sqrt(kep(k / .05, 0, 1)) * (1 - muot(-.1, .4, -.5 - x));
      for (const [loai, t] of day) {
        const y = loai === 0 ? tron(y0, b, t) : loai === 1 ? tron(b, a, t) : tron(a, y1, t), e = loai === 1 ? Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) : 0;
        const loiMat = Math.exp(-((x - L.mat[0]) ** 2 + (y - L.mat[1]) ** 2) / (L.mat[2] ** 2)) * L.mat[2] * .22 * e;
        p.push(x, y, mat * (w * e + loiMat)); { const c = (a + b) / 2, trong = loai === 1 && x < .505; uv.push(...uvA(trong ? x - .028 * muot(.447, .5, x) : x, trong ? c + (y - c) * tron(.93, .8, muot(.4, .5, x)) : y)); } ra.push(loai === 0 ? b - y : loai === 2 ? y - a : 0); tr.push(loai === 1 && x < .505 ? (.35 + .65 * e) * (1 - muot(-.16, -.04, -.5 - x)) : 0);
      }
    }
    for (let m = 0; m < 2; m++) for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = m * (nu + 1) * nc + i * nc + j, b = a + nc; m ? ix.push(a, b, a + 1, b, b + 1, a + 1) : ix.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aRa', new T.Float32BufferAttribute(ra, 1)); g.setAttribute('aTr', new T.Float32BufferAttribute(tr, 1)); g.setIndex(ix); g.computeVertexNormals();
    return hinhCache[ten] = g;
  }
  // Hai lượt vẽ trên cùng một hình: lượt đầu phần đặc, lượt sau phần vây trong mờ. Cùng một công thức uốn nên trùng khít.
  function daCa(L, u, ten, mo) {
    const m = new T.MeshPhongMaterial({ map: anh[`ca_${ten}.webp`], emissive: '#ffffff', emissiveMap: anh[`ca_${ten}.webp`], emissiveIntensity: .3, shininess: 60, specular: '#3c464d', transparent: mo, depthWrite: !mo, alphaTest: mo ? .02 : .92 });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uT, uC, uA: u.uA, uB: u.uB, uP: u.uP });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
          uniform float uP,uA,uB; attribute float aRa,aTr; varying vec3 vWp; varying float vTr;
          vec2 cong(float k){ float c=2.*uB; return abs(c)<.002?vec2(k,.5*c*k*k):vec2(sin(c*k)/c,(1.-cos(c*k))/c); }`)
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
          float k=max(0.,.26-position.x), goc=2.*uB*k, bien=uA*k*k/(k+.45)*1.25, doc=-cos(uP+position.x*4.4)*bien*4.4; float gN=goc+doc*.7;
          objectNormal=vec3(objectNormal.x*cos(gN)+objectNormal.z*sin(gN),objectNormal.y,-objectNormal.x*sin(gN)+objectNormal.z*cos(gN));`)
        .replace('#include <begin_vertex>', `vec3 transformed=position; vTr=aTr;
          float xaD=max(0.,-.5-position.x); xaD=xaD*xaD/(xaD+.15); float xaV=aRa*aRa/(aRa+.12);
          float lech=sin(uP+position.x*4.4)*bien+(sin(uP*.8+position.x*5.+position.y*3.)*(xaD*.15+xaV*.12)+sin(uP*.5-position.y*5.)*xaD*.06)*${L.mem.toFixed(2)}+position.z;
          if(k>0.){ vec2 q=cong(k); transformed.x=.26-q.x+sin(goc)*lech; transformed.z=q.y+cos(goc)*lech; } else transformed.z=lech;`)
        .replace('#include <project_vertex>', '#include <project_vertex>\n vWp=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n varying float vTr;\n${GLSL}`)
        .replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a=max(diffuseColor.a,smoothstep(.12,.34,vTr));')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.rgb+=diffuseColor.rgb*anhNuoc(vWp.xz*.95+vWp.y*.3)*uC*.4;');
    }; m.customProgramCacheKey = () => ten + mo; return m;
  }
  function taoCa(d) {
    const L = LOAI[d.loai], h = hinhCa(d.loai), u = { uP: { value: rnd(0, 6) }, uA: { value: .1 }, uB: { value: 0 } }, n = new T.Group(), ten = d.loai;
    for (const mo of [false, true]) { const x = new T.Mesh(h, daCa(L, u, ten, mo)); x.frustumCulled = false; if (mo) x.renderOrder = 2; n.add(x); }
    const bongDo = new T.Mesh(canh.vuong, new T.MeshBasicMaterial({ map: canh.tBong, transparent: true, depthWrite: false, opacity: .4 })); bongDo.rotation.x = -Math.PI / 2; bongDo.renderOrder = 1; S.add(n, bongDo);
    const z = rnd(-3, 1.5); return { d, n, u, bongDo, p: new T.Vector3(rnd(-.7, .7) * rongX(z), rnd(.75 * dayY(z), .8 * tranY(z)), z), goc: Math.random() < .5 ? 0 : Math.PI, chuc: 0, toc: .6, dich: null, doi: 0, so: 0, nghi: 0, hien: 0, ngam: 0, xoay: 0 };
  }

  // ---------- 4. Dựng cảnh ----------
  function tranh(w, h, ve) { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  async function dungCanh() {
    if (!R) { R = new T.WebGLRenderer({ canvas: $('bc'), antialias: true, powerPreference: 'high-performance' }); R.toneMapping = T.NoToneMapping; }
    await Promise.all(['nen.webp', 'nen_sau.webp', 'mat_na.png', ...Object.keys(LOAI).map(k => `ca_${k}.webp`)].map(napAnh));
    S = new T.Scene(); S.fog = new T.Fog('#0b5a72', 13, 30); K = new T.PerspectiveCamera(42, 2, .1, 60);
    den.troi = new T.HemisphereLight('#e4fbff', '#5d7f86', 1.7); den.nang = new T.DirectionalLight('#fff6e0', 1.5); den.nang.position.set(1, 10, 5); S.add(den.troi, den.nang);
    canh.vuong = new T.PlaneGeometry(1, 1);
    canh.tBong = tranh(64, 64, g => { const v = g.createRadialGradient(32, 32, 2, 32, 32, 31); v.addColorStop(0, 'rgba(10,30,40,1)'); v.addColorStop(1, 'rgba(10,30,40,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); });
    // Phông: lớp nước phía sau và lớp cây, đá, cát phía trước
    canh.u = { uT, uC, uL, uS: { value: 1 }, nen: { value: anh['nen.webp'] }, sau: { value: anh['nen_sau.webp'] }, na: { value: anh['mat_na.png'] } };
    const dinh = 'varying vec2 vU; varying vec3 vWp; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vWp=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', dau = GLSL + ' uniform float uL,uS; uniform sampler2D nen,sau,na; varying vec2 vU; vec3 toi(vec3 c){ return mix(c*vec3(.10,.17,.34),c,uS); }';
    const mSau = new T.ShaderMaterial({ uniforms: canh.u, vertexShader: dinh, fragmentShader: dau + `void main(){ vec2 u=vU; float m=1.-u.y, mat=1.-smoothstep(.07,.13,m);
      u+=vec2(sin(m*150.+uT*1.7+u.x*22.),cos(u.x*46.+uT*1.3+m*90.))*vec2(.0045,.0022)*mat; u.x+=uL*.05*mat; vec3 c=texture2D(sau,u).rgb;
      float s=vU.x-m*.27, tia=pow(.5+.5*sin(s*62.+uT*.33),3.)*(.6+.4*sin(s*23.-uT*.5))+pow(.5+.5*sin(s*37.-uT*.21),4.)*.7; c+=vec3(.05,.40,.46)*tia*.24*smoothstep(.05,.14,m)*(1.-smoothstep(.2,.72,m))*(1.-smoothstep(.2,.42,abs(s-.36)));
      c+=c*anhNuoc(vec2(vU.x*17.,m*70.))*.55*mat; gl_FragColor=vec4(toi(c),1.);
      #include <colorspace_fragment>
      }` });
    const mTruoc = new T.ShaderMaterial({ uniforms: canh.u, transparent: true, vertexShader: dinh, fragmentShader: dau + `void main(){ vec2 u=vU; float m=1.-u.y; float lay=texture2D(na,u).r;
      u.x+=(sin(uT*1.05+m*13.+u.x*9.)*.0042+sin(uT*1.9+m*31.+u.x*40.)*.0011+uL*.02)*lay; u.y+=cos(uT*.8+u.x*24.)*.0014*lay; vec4 k=texture2D(na,u); if(k.b<.12) discard;
      u+=vec2(sin(uT*.7+m*60.),cos(uT*.6+u.x*30.))*.0016*k.g; vec3 c=texture2D(nen,u).rgb; c+=c*anhNuoc(vWp.xz*vec2(1.05,.8))*uC*(.34*k.g+.16*lay); gl_FragColor=vec4(toi(c),k.b);
      #include <colorspace_fragment>
      }` });
    for (const t of ['nen.webp', 'nen_sau.webp']) { anh[t].colorSpace = T.SRGBColorSpace; anh[t].generateMipmaps = false; anh[t].minFilter = T.LinearFilter; }
    canh.sau = new T.Mesh(new T.PlaneGeometry(1, 1, 1, 1), mSau); canh.truoc = new T.Mesh(new T.PlaneGeometry(1, 1, 96, 64), mTruoc); canh.sau.renderOrder = -2; canh.truoc.renderOrder = -1; canh.sau.frustumCulled = canh.truoc.frustumCulled = false; S.add(canh.sau, canh.truoc);
    // Bọt khí và bụi nước
    const tBot = tranh(64, 64, g => { const v = g.createRadialGradient(32, 32, 14, 32, 32, 30); v.addColorStop(0, 'rgba(255,255,255,.05)'); v.addColorStop(.8, 'rgba(225,250,255,.42)'); v.addColorStop(.95, 'rgba(255,255,255,.9)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(23, 21, 6, 4, -.7, 0, TD); g.fill(); });
    canh.mBot = new T.SpriteMaterial({ map: tBot, transparent: true, depthWrite: false }); canh.bot = Array.from({ length: 34 }, () => { const s = new T.Sprite(canh.mBot); s.visible = false; s.renderOrder = 4; S.add(s); return s; });
    const gB = new T.BufferGeometry(), pb = new Float32Array(130 * 3); for (let i = 0; i < 130; i++) { pb[i * 3] = rnd(-7, 7); pb[i * 3 + 1] = rnd(-3.5, 4); pb[i * 3 + 2] = rnd(-5, 4); } gB.setAttribute('position', new T.BufferAttribute(pb, 3)); canh.bui = new T.Points(gB, new T.PointsMaterial({ size: .032, color: '#d9fbff', transparent: true, opacity: .5, depthWrite: false })); S.add(canh.bui);
    canh.mMoi = ['#ff6a3d', '#ffc23d', '#8ccf4a'].map(c => new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .3 })); canh.gMoi = new T.BoxGeometry(.13, .035, .1);
    kichCo(); dan = nha.ca.map(taoCa);
  }
  function dungNoi() {             // đặt từng điểm ảnh vào đúng chỗ trong không gian, sao cho nhìn thẳng thì y như ảnh gốc
    for (const [luoi, f] of [[canh.truoc, zAnh], [canh.sau, () => -10]]) { const a = luoi.geometry.attributes.position, b = luoi.geometry.attributes.uv; for (let i = 0; i < a.count; i++) { let u = b.getX(i), v = 1 - b.getY(i); const z = f(u, v), k = tan * (XA - z); if (luoi === canh.sau) { u = (u - .5) * 1.0 + .5; } a.setXYZ(i, (u - .5) * 2 / fx * K.aspect * k, dY(v) * k, z); } a.needsUpdate = true; }
  }
  function kichCo() {
    W = innerWidth; H = innerHeight; R.setPixelRatio(Math.min(devicePixelRatio || 1, diem)); R.setSize(W, H, false); K.aspect = W / H; K.fov = 42; K.updateProjectionMatrix(); tan = Math.tan(21 * Math.PI / 180); const A = K.aspect;
    if (A >= 1.5) { fx = .92; fy = Math.min(.95, fx * 1.5 / A * 1.31); v0 = fy > .9 ? .025 : .055; } else { fy = .95; v0 = .025; fx = Math.min(.92, fy * A / 1.5 * 1.35); }
    hw = rongX(0); dungNoi();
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
  const nhoLai = () => kep(K.aspect / 1.3, .58, 1);      // màn hình dọc thì cá nhỏ lại cho vừa
  const lechGoc = (a, b) => { let d = (a - b) % TD; if (d > Math.PI) d -= TD; if (d < -Math.PI) d += TD; return d; };
  function buocCa(s, dt) {
    const L = LOAI[s.d.loai], co = L.dai * s.d.lon * nhoLai(), uru = s.d.no < 20 || s.d.vui < 25, dem = !nha.den, p = s.p;
    let tx, ty, tz, toc = 1.15 * L.nhanh, quay = 2.1, nhin = false; s.so = Math.max(0, s.so - dt); s.ngam = Math.max(0, s.ngam - dt * 4);
    if (hoang && s.so <= 0 && Math.hypot(p.x - hoang.x, p.y - hoang.y) < 5.5) { const a = Math.atan2(p.y - hoang.y, p.x - hoang.x); s.so = rnd(.7, 1.3); s.dich = { x: kep(p.x + Math.cos(a) * 6, -hw, hw), y: kep(p.y + Math.sin(a) * 3, dayY(-3) * .8, tranY(-3) * .9), z: rnd(-5, -2.5) }; }
    let mon = null, gan = 1e9; if (s.so <= 0 && s.d.no < 97) for (const f of moi3) { const k = f.m.position.distanceTo(p); if (f.m.position.y < tranY(f.m.position.z) * .97 && k < gan) { gan = k; mon = f; } }
    if (s.so > 0) { tx = s.dich.x; ty = s.dich.y; tz = s.dich.z; toc = 7.5 * L.nhanh; quay = 10; }
    else if (mon) {
      const q = mon.m.position; tx = q.x; ty = q.y; tz = q.z; toc = (s.d.no < 50 ? 4.4 : 2.8) * L.nhanh; quay = 5.5; const c = Math.cos(s.chuc) * co * .5;
      if (Math.hypot(q.x - p.x - Math.cos(s.goc) * c, q.y - p.y - Math.sin(s.chuc) * co * .5, q.z - p.z + Math.sin(s.goc) * c) < .3 || gan < co * .3) { S.remove(mon.m); moi3.splice(moi3.indexOf(mon), 1); s.ngam = 1; s.d.no = kep(s.d.no + 5, 0, 100); s.d.vui = kep(s.d.vui + 2, 0, 100); s.d.lon = Math.min(1.35, s.d.lon + .0035); s.dich = null; }
    } else if (tay3 && !lau) { const i = dan.indexOf(s), a = tg * .7 + i * TD / dan.length; tx = tay3.x + Math.cos(a) * 1.15; ty = tay3.y + Math.sin(a) * .75; tz = tay3.z + Math.sin(a * 1.3) * .6; toc = 2.9 * L.nhanh; quay = 4; nhin = true; }
    else {
      s.doi -= dt; if (!s.dich || s.doi < 0 || Math.hypot(s.dich.x - p.x, s.dich.y - p.y, s.dich.z - p.z) < .5) {
        const xem = nhinGan > .5 && !uru && Math.random() < .75; s.xem = xem;       // có người ghé sát: cá bơi ra kính xem
        const z = xem ? rnd(1.4, 2.6) : rnd(-4.6, 1.9), d = dayY(z), t = tranY(z), thap = uru || dem;
        s.dich = xem ? { x: kep((matX - .5) * hw * 1.6 + rnd(-1.6, 1.6), -hw * .8, hw * .8), y: rnd(tron(d, t, .4), tron(d, t, .75)), z } : { x: rnd(-1, 1) * rongX(z) * (z < -1.5 ? .6 : .88), y: tron(d, t, thap ? rnd(.12, .32) : rnd(.16, .97)), z }; s.doi = xem ? rnd(3, 6) : rnd(4, 9); if (Math.random() < .28) s.nghi = rnd(.8, 2.4);
      }
      tx = s.dich.x; ty = s.dich.y; tz = s.dich.z; s.nghi -= dt; nhin = s.xem; if (s.nghi > 0) toc *= .2; if (uru) toc *= .45; if (dem) toc *= .35;
    }
    for (const o of dan) if (o !== s) { const dx = p.x - o.p.x, dy = p.y - o.p.y, dz = p.z - o.p.z, k = Math.hypot(dx, dy, dz) || .01, g = (co + LOAI[o.d.loai].dai * o.d.lon) * .55; if (k < g) { const q = (g - k) / k * 1.7; tx += dx * q; ty += dy * q; tz += dz * q; p.y += dy / k * (g - k) * dt * .8; p.z += dz / k * (g - k) * dt * .8; } }
    const dx = tx - p.x, dy = ty - p.y, dz = tz - p.z, xa = Math.hypot(dx, dz), k = Math.hypot(xa, dy);
    // Cá bơi theo hướng đầu nên phải lượn vòng, không trượt ngang. Tới nơi thì xoay mặt nhìn người
    let muon = xa > .35 ? Math.atan2(-dz, dx) : s.goc; if (nhin && k < 1.4) muon = -Math.PI / 2 + (p.x > 0 ? -.8 : .8) - (matX - .5) * .5;
    const lg = lechGoc(muon, s.goc), xo = kep(lg * 3, -quay, quay); s.xoay += (xo - s.xoay) * Math.min(1, dt * 7); s.goc += s.xoay * dt;
    const chuc = kep(Math.atan2(dy, Math.max(xa, .7)), -.62, .62) * (k > .4 ? 1 : .2); s.chuc += (chuc - s.chuc) * Math.min(1, dt * 3.2);
    const v = Math.min(toc, k * 1.5 + .08) * (.25 + .75 * Math.max(0, Math.cos(lg))); s.toc += (v - s.toc) * Math.min(1, dt * (s.so > 0 ? 9 : 2.6));
    const c = Math.cos(s.chuc) * s.toc * dt; p.x += Math.cos(s.goc) * c - lacV * dt * 1.3; p.z -= Math.sin(s.goc) * c; p.y += Math.sin(s.chuc) * s.toc * dt + (k < 1.2 ? dy * dt * .5 : 0);
    p.z = kep(p.z, -5.5, 2.9); { const m = rongX(p.z) + .3, d = dayY(p.z) + .2 + co * .3, t = Math.max(d + .1, tranY(p.z) + .15); p.x = kep(p.x, -m, m); if (p.y < d) p.y += (d - p.y) * Math.min(1, dt * 6); if (p.y > t) p.y += (t - p.y) * Math.min(1, dt * 6); }
    s.u.uP.value += dt * (3 + s.toc * 4.3 / Math.sqrt(co)); s.u.uA.value = .05 + Math.min(.13, s.toc * .03) + Math.min(.05, Math.abs(s.xoay) * .015); s.u.uB.value += (kep(s.xoay * -.07, -.26, .26) - s.u.uB.value) * Math.min(1, dt * 6);
    s.n.position.copy(p); s.n.position.y += Math.sin(tg * 1.2 + s.u.uP.value * .03) * .03; s.n.rotation.set(0, s.goc, s.chuc + (uru ? -.12 : 0), 'YZX'); s.n.rotateX(kep(-s.xoay * .13, -.35, .35)); s.n.scale.set(co * (1 + s.ngam * .04), co, co);

    const cy = catY(p.z), cb = 1 + Math.max(0, p.y - cy) * .1; s.bongDo.visible = Math.abs(p.x) < 1.2 + (p.z + 6) * .32; s.bongDo.position.set(p.x - .2, cy + .05, p.z); s.bongDo.rotation.z = s.goc; s.bongDo.scale.set(co * 1.25 * cb, co * .5 * cb, 1); s.bongDo.material.opacity = (nha.den ? .42 : .15) / cb;
  }

  // ---------- 6. Khung hình ----------
  function chieuSang() { const a = nha.den; den.troi.intensity = a ? 1.7 : .34; den.troi.color.set(a ? '#e4fbff' : '#5f86d6'); den.nang.intensity = a ? 1.5 : .25; den.nang.color.set(a ? '#fff6e0' : '#8fb0ff'); uC.value = a ? 1 : .15; canh.u.uS.value = a ? 1 : 0; S.fog.color.set(a ? '#0b5a72' : '#030d1c'); canh.bui.material.opacity = a ? .5 : .2; for (const s of dan) s.n.traverse(o => { if (o.material?.emissiveMap) o.material.emissiveIntensity = a ? .3 : .05; }); }
  function khung(t) {
    if (!mo || laNeon()) return; requestAnimationFrame(khung); if (t - truoc < 30) return; const that = t - truoc, dt = Math.min(.06, that / 1000); truoc = t; tg += dt; uT.value = tg;
    chamTB += (Math.min(that, 200) - chamTB) * .03; if (chamTB > 48 && diem > .75) { diem -= .25; chamTB = 33; kichCo(); veReu(); }      // máy đuối thì tự giảm độ nét
    const m = mucTieu && performance.now() - mucTieu.luc < 1500 ? mucTieu : null, e = x => Math.min(1, dt * x);
    matX += ((m ? 1 - m.x - m.w / 2 : .5) - matX) * e(3); matY += ((m ? m.y + m.h / 2 : .5) - matY) * e(3); nhinGan += ((m && uocCach(m) < .7 ? 1 : 0) - nhinGan) * e(2); lacV += (-lac * 26 - lacV * 1.7) * dt; lac += lacV * dt; uL.value = lac + nghieng * .35;
    K.position.set((matX - .5) * 2.6 + Math.sin(tg * .13) * .16, (.5 - matY) * 1.1 + Math.sin(tg * .09) * .05, 12); K.lookAt((matX - .5) * .5, (.5 - matY) * .2, -4); K.rotation.z += lac * .02;     // đổi góc nhìn theo mặt người như nhìn qua ô cửa kính
    troiQua(dt / 3600); dan.forEach(s => buocCa(s, dt)); hoang = null;
    for (const f of moi3) { const q = f.m.position; f.t += dt; if (q.y > f.mat) q.y -= 5 * dt; else if (f.t > f.noi) q.y = Math.max(dayY(q.z) + .12, q.y - .55 * dt); q.x += Math.sin(tg * 2 + f.pha) * .16 * dt; f.m.rotation.x += dt * f.xoay; f.m.rotation.z += dt * f.xoay * .7; }
    moi3 = moi3.filter(f => { if (f.t < 45) return true; S.remove(f.m); nha.sach = kep(nha.sach - .5, 0, 100); return false; });
    if (Math.random() < dt * 5) thaBot((Math.random() < .6 ? -1.75 : 2.6) + rnd(-.1, .1), dayY(-3) + .7, -3, rnd(.06, .19)); if (Math.random() < dt * .4) { const s = dan[Math.random() * dan.length | 0]; thaBot(s.p.x, s.p.y, s.p.z, .08); }
    for (const b of bong) { b.s.position.y += (1 + b.r * 6) * dt; b.s.position.x += Math.sin(tg * 5 + b.pha) * .4 * dt; if (b.s.position.y > dY(.075) * tan * (XA - b.s.position.z)) { b.s.visible = false; b.het = true; } } bong = bong.filter(b => !b.het);
    canh.bui.position.set(Math.sin(tg * .1) * .5, Math.sin(tg * .16) * .3, 0);
    R.render(S, K); if (lau && tay) veReu(); veTen(); if (t - luuLuc > 5000) { luuLuc = t; luu(); veChu(); }
  }
  function thaBot(x, y, z, r) { const s = canh.bot.find(b => !b.visible); if (!s) return; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(r); bong.push({ s, r, pha: rnd(0, 6) }); }
  const raMan = p => { const v = v1().copy(p).project(K); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; };
  function veTen() { const s = dan.find(s => s.hien > tg), o = $('bten'); o.hidden = !s; if (!s) return; o.textContent = `${s.d.ten}: ${tamTrang(s.d)}`; const p = raMan(s.p), a = o.offsetWidth / 2 + 6; o.style.transform = `translate(${kep(p.x, a, W - a)}px,${Math.max(66, p.y - LOAI[s.d.loai].dai * s.d.lon * H * .05 - 34)}px) translate(-50%,-50%)`; }
  function veChu() { $('btt').textContent = `No ${tb('no')}% · Nước sạch ${Math.round(nha.sach)}%`; $('blau').setAttribute('aria-pressed', lau); $('bden').setAttribute('aria-pressed', nha.den); $('bthem').hidden = nha.ca.length >= 6; $('bkieu').textContent = laNeon() ? 'Ảnh thật' : 'Nét neon'; $('blat').hidden = !laNeon(); $('blat').textContent = ['Lật hình', 'Lật dọc', 'Lật ngang'][neon.lat]; }

  // ---------- 7. Chạm, nghiêng, lắc ----------
  let dau = null;
  function vaoBe(x, y, z) { const v = v1().set(x / W * 2 - 1, 1 - y / H * 2, .5).unproject(K).sub(K.position); const k = (z - K.position.z) / v.z; return new T.Vector3(K.position.x + v.x * k, K.position.y + v.y * k, z); }
  const ghiTay = (x, y) => { tay = { x, y }; tay3 = vaoBe(x, y, 1); tay3.y = kep(tay3.y, dayY(1) + .9, tranY(1) - .3); };
  function xuong(e) { if (!canh.san) return; $('bc').setPointerCapture(e.pointerId); ghiTay(e.clientX, e.clientY); dau = { x: tay.x, y: tay.y, t: performance.now(), di: 0 }; }
  function keo(e) {
    if (!tay) return; const x = e.clientX, y = e.clientY, d = Math.hypot(x - tay.x, y - tay.y); dau.di += d; ghiTay(x, y); if (!lau) return;
    rg.globalCompositeOperation = 'destination-out'; const a = x / W * 96, b = y / H * 54, r = rg.createRadialGradient(a, b, 1, a, b, 7); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(1, 'rgba(0,0,0,0)'); rg.fillStyle = r; rg.fillRect(a - 7, b - 7, 14, 14); rg.globalCompositeOperation = 'source-over';
    nha.sach = kep(nha.sach + d / (W + H) * 7, 0, 100); if (nha.sach >= 99.5 && dau.di > 60) { lau = false; tay = tay3 = null; nha.ca.forEach(c => c.vui = kep(c.vui + 12, 0, 100)); luu(); veChu(); veReu(); noi('Kính sạch bong rồi, cá thích lắm!'); }
  }
  function len() {
    if (!tay) return; const p = tay, q = tay3; tay = tay3 = null; if (lau) return veReu(); if (performance.now() - dau.t > 280 || dau.di > 14) return;
    const s = dan.map(s => { const m = raMan(s.p); return { s, k: Math.hypot(m.x - p.x, m.y - p.y) / (LOAI[s.d.loai].dai * nhoLai() * s.d.lon * H * .055) }; }).sort((a, b) => a.k - b.k)[0];
    if (s?.k < 1) { s.s.hien = tg + 3; s.s.d.vui = kep(s.s.d.vui + 1, 0, 100); } else if (p.y < Math.max(H * .27, 104)) thaMoi(q.x); else { hoang = q; navigator.vibrate?.(18); }     // chạm cá: xem tên; chạm gần mặt nước: rắc mồi; gõ kính: cá giật mình
  }
  function thaMoi(x = rnd(-.5, .5) * hw, n = 10) { for (let i = 0; i < n && moi3.length < 36; i++) { const m = new T.Mesh(canh.gMoi, canh.mMoi[i % 3]); m.position.set(kep(x + rnd(-.9, .9), -hw, hw), 0, rnd(-.8, 1.2)); const mat = dY(.09) * tan * (XA - m.position.z); m.position.y = mat + rnd(.2, 1); m.rotation.set(rnd(0, 3), rnd(0, 3), 0); S.add(m); moi3.push({ m, mat, t: 0, noi: rnd(.2, 1.1), pha: rnd(0, 6), xoay: rnd(-1.5, 1.5) }); } }
  addEventListener('devicemotion', e => { if (!mo) return; if (laNeon()) { const q = e.acceleration; if (q?.x != null && Math.hypot(q.x, q.y, q.z || 0) > 14) neon.lac(); return; } const a = e.accelerationIncludingGravity, b = e.acceleration, goc = (screen.orientation?.angle || 0) * Math.PI / 180; if (a?.x != null) nghieng += (kep((a.x * Math.cos(goc) + a.y * Math.sin(goc)) / 9.8, -.6, .6) - nghieng) * .1; if (b?.x != null) { const k = b.x * Math.cos(goc) + b.y * Math.sin(goc); if (Math.abs(k) > .6) lacV = kep(lacV + k * .02, -1.4, 1.4); if (Math.hypot(b.x, b.y, b.z || 0) > 14) hoang = { x: 0, y: 0 }; } });

  // ---------- 8. Lệnh dùng chung cho nút, giọng nói và AI ----------
  const taBe = () => `Bể có ${nha.ca.length} con: ${nha.ca.map(c => `${c.ten} (${LOAI[c.loai].ten}, ${tamTrang(c)})`).join(', ')}. Nước sạch ${Math.round(nha.sach)}%, đèn ${nha.den ? 'bật' : 'tắt'}.`;
  const nap3D = () => dung3D ??= new Promise((ok, loi) => { if (window.THREE) return ok(); const s = document.createElement('script'); s.src = 'lib/three.min.js'; s.onload = ok; s.onerror = () => { dung3D = null; loi(new Error('không tải được phần 3D')); }; document.head.append(s); });
  let viecCho = [];
  function moBe(xong) {
    if (xong) viecCho.push(xong); if (mo && (laNeon() || canh.san)) { viecCho.forEach(f => f()); viecCho = []; return; } if (mo) return;
    dungHan(); buGio(); mo = true; $('be').hidden = false; document.body.classList.add('xemca'); $('bcho').hidden = laNeon() || !!canh.san; veChu(); hienKieu();
  }
  function hienKieu() {
    const n = laNeon(); $('bn').hidden = !n; $('bc').hidden = $('breu').hidden = n; $('be').classList.toggle('neon', n); $('bten').hidden = true;
    if (n) { neon.mo(); viecCho.forEach(f => f()); viecCho = []; return; } neon.dong(); $('bcho').hidden = !!canh.san;
    nap3D().then(async () => {
      T = window.THREE; if (!canh.san) { await (canh.dang ??= dungCanh()); canh.san = true; } if (!mo || laNeon()) return; kichCo(); phuReu(); chieuSang(); $('bcho').hidden = true; truoc = performance.now(); luuLuc = 0; viecCho.forEach(f => f()); viecCho = []; requestAnimationFrame(khung);
    }).catch(e => { console.error(e); canh.dang = null; viecCho = []; dongBe(); bao('Không mở được bể cá 3D: ' + e.message, 6000); });
  }
  function doiKieu() { datLau(false); tay = tay3 = null; nha.kieu = laNeon() ? 'anh' : 'neon'; luu(); hienKieu(); veChu(); }
  function dongBe() { if (!mo) return; mo = false; datLau(false); neon.dong(); tay = tay3 = null; luu(); $('be').hidden = true; document.body.classList.remove('xemca'); }
  function lenh(viec, ten, tenMoi) {
    if (viec === 'dong') { dongBe(); return 'Đã cất bể cá.'; }
    if (viec === 'hoi') { if (!mo) { buGio(); luu(); } return taBe(); }
    moBe();
    if (viec === 'cho_an') { if (tb('no') > 95) return 'Cá đang no căng, cho ăn thêm sẽ làm đục nước. ' + taBe(); moBe(() => laNeon() ? neon.thaMoi() : thaMoi()); return 'Đã rắc mồi. ' + taBe(); }
    if (viec === 'lau') { if (nha.sach > 96) return 'Kính đang sạch, chưa cần lau.'; datLau(true); veChu(); return 'Đã đưa miếng lau. Người chơi dùng ngón tay chà lên kính.'; }
    if (viec === 'den') { nha.den = !nha.den; luu(); veChu(); moBe(() => { if (!laNeon()) chieuSang(); }); return nha.den ? 'Đã bật đèn bể.' : 'Đã tắt đèn cho cá ngủ.'; }
    if (viec === 'them') { if (nha.ca.length >= 6) return 'Bể đã đủ 6 con.'; const t = TEN.find(t => !nha.ca.some(c => c.ten === t)) || 'Tí Nị', loai = ['koi', 'neon', 'vang', 'xiem'].sort((a, b) => nha.ca.filter(c => c.loai === a).length - nha.ca.filter(c => c.loai === b).length)[0], c = moi(t, loai); nha.ca.push(c); if (canh.san) { dan.push(taoCa(c)); chieuSang(); } luu(); veChu(); return `Đã thả thêm ${LOAI[c.loai].ten} tên ${t}.`; }
    if (viec === 'dat_ten') { const c = nha.ca.find(c => boDau(c.ten) === boDau(String(ten || ''))); if (!c || !tenMoi) return 'Không tìm thấy con cá đó. ' + taBe(); c.ten = String(tenMoi).slice(0, 16); luu(); return `Đã đổi tên thành ${c.ten}.`; }
    return taBe();
  }
  function gan() {
    if (gan.xong) return; gan.xong = true; const c = $('bc'); c.onpointerdown = xuong; c.onpointermove = keo; c.onpointerup = len; c.onpointercancel = () => tay = tay3 = null;
    $('ca').onclick = () => { moBe(); if (performance.now() - noiDoi > 60000) { noiDoi = performance.now(); noi(tb('no') < 40 ? 'Mấy bạn cá đói rồi, cho ăn đi!' : nha.sach < 40 ? 'Nước hơi đục, mình lau kính nhé!' : 'Đây là bể cá của mình!'); } };
    for (const [id, v] of [['ban', 'cho_an'], ['blau', 'lau'], ['bden', 'den'], ['bthem', 'them'], ['bdong', 'dong']]) $(id).onclick = () => { if (v === 'lau' && lau) { datLau(false); if (!laNeon()) veReu(); return veChu(); } const k = lenh(v); if (!/^Đã (rắc|cất)/.test(k)) bao(k.replace(/ Bể có.*/, '').replace('Người chơi dùng', 'Dùng'), 3500); };
    $('bkieu').onclick = doiKieu; $('blat').onclick = () => { const k = neon.doiLat(); veChu(); bao(['Hình bình thường.', 'Lật trên dưới: dùng khi máy nằm ngửa dưới tấm mica nghiêng 45 độ. Chạm màn hình để hiện lại nút.', 'Lật trái phải: dùng khi soi qua gương hoặc lăng kính.'][k], 5000); };
    $('bnoi').onclick = () => $('noi').click();
  }
  addEventListener('DOMContentLoaded', gan); if (document.readyState !== 'loading') gan();
  addEventListener('resize', () => { if (!mo) return; if (laNeon()) neon.co(); else if (canh.san) { kichCo(); veReu(); } }); document.addEventListener('visibilitychange', () => { if (!mo) return; if (document.hidden) luu(); else { buGio(); luu(); if (canh.san && !laNeon()) phuReu(); } });
  return { lenh, get mo() { return mo; }, get thu() { return { nha, neon: neon.thu, dan, moi3, san: !!canh.san && $('bcho').hidden, diem, raMan }; } };
})();
