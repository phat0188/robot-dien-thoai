'use strict';
// KÊNH TỪ XA, robot và máy xem dùng chung.
// Hai máy tìm nhau qua máy chủ MQTT công cộng. Mọi tin đều mã hóa bằng khóa tạo từ mã ghép đôi và mã PIN, máy chủ không đọc được.
// Tìm thấy nhau rồi thì hình đi thẳng giữa hai máy bằng WebRTC, cũng được mã hóa.
const kenhXa = (() => {
  let MAY_CHU = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt']      // máy thứ ba dùng cổng 443, để qua được mạng chặn cổng lạ;
  const STUN = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], ma = new TextEncoder(), giai = new TextDecoder();
  const b64 = a => { let s = ''; for (const x of new Uint8Array(a)) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, tuB64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const ngau = n => b64(crypto.getRandomValues(new Uint8Array(n)));
  async function taoKhoa(maGhep, pin) { const g = await crypto.subtle.importKey('raw', ma.encode(maGhep + '|' + pin), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: ma.encode('robot-ti-mat-xa'), iterations: 150000, hash: 'SHA-256' }, g, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
  const taoPhong = async maGhep => 'tirobot/' + b64(await crypto.subtle.digest('SHA-256', ma.encode('phong|' + maGhep))).slice(0, 26);
  async function khoaLai(k, o) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, ma.encode(JSON.stringify(o))), r = new Uint8Array(12 + c.byteLength); r.set(iv); r.set(new Uint8Array(c), 12); return b64(r); }
  async function moKhoa(k, s) { const r = tuB64(s); return JSON.parse(giai.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: r.slice(0, 12) }, k, r.slice(12)))); }

  // ---------- MQTT 3.1.1 rút gọn: nối, đăng ký, gửi, giữ nhịp ----------
  const chuoi = s => { const b = ma.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  function goi(loai, than) { const d = []; let n = than.length; do { let x = n % 128; n = n >> 7; if (n) x |= 128; d.push(x); } while (n); const r = new Uint8Array(1 + d.length + than.length); r[0] = loai; r.set(d, 1); r.set(than, 1 + d.length); return r; }
  // Nối mọi máy chủ một lúc, cái nào sống thì dùng; tin đến hai lần thì bỏ bớt một
  function moKenh(phongNhan, khiCo, khiDoi) {
    let dong = false; const ws = [], song = new Set(), daCo = [];
    function noi(i, lan = 0) {
      if (dong) return; const w = ws[i] = new WebSocket(MAY_CHU[i], ['mqtt']); w.binaryType = 'arraybuffer'; let dem = new Uint8Array(0), nhip = 0; w.onopen = () => { w.send(goi(0x10, [...chuoi('MQTT'), 4, 2, 0, 50, ...chuoi('ti' + ngau(9))])); };
      w.onmessage = e => {
        const m = new Uint8Array(e.data), g = new Uint8Array(dem.length + m.length); g.set(dem); g.set(m, dem.length); dem = g;
        for (;;) { let p = 1, n = 0, k = 0, x; if (dem.length < 2) return; do { if (p >= dem.length) return; x = dem[p++]; n += (x & 127) << (7 * k++); } while (x & 128); if (dem.length < p + n) return; const loai = dem[0] >> 4, than = dem.slice(p, p + n), qos = (dem[0] >> 1) & 3; dem = dem.slice(p + n);
          if (loai === 2) { if (than[1]) return w.close(); w.send(goi(0x82, [0, 1, ...chuoi(phongNhan), 0])); nhip = setInterval(() => w.readyState === 1 && w.send(goi(0xC0, [])), 25000); } else if (loai === 9) { lan = 0; song.add(i); khiDoi?.(song.size); }
          else if (loai === 3) { const t = (than[0] << 8) + than[1]; let o; try { o = JSON.parse(giai.decode(than.slice(2 + t + (qos ? 2 : 0)))); } catch { continue; } if (!o || typeof o.n !== 'string' || daCo.includes(o.n)) continue; daCo.push(o.n); if (daCo.length > 200) daCo.shift(); khiCo(o); } }
      };
      w.onclose = () => { clearInterval(nhip); if (song.delete(i)) khiDoi?.(song.size); if (!dong) setTimeout(() => noi(i, lan + 1), Math.min(30000, 2000 * 2 ** lan)); };
    }
    MAY_CHU.forEach((_, i) => noi(i));
    return { gui(phong, o) { const t = goi(0x30, [...chuoi(phong), ...ma.encode(JSON.stringify({ n: ngau(9), ...o }))]); for (const i of song) if (ws[i].readyState === 1) ws[i].send(t); }, get song() { return song.size; }, dong() { dong = true; ws.forEach(w => w?.close()); } };
  }
  const xongIce = (pc, ms = 3500) => pc.iceGatheringState === 'complete' ? Promise.resolve() : new Promise(r => { const t = setTimeout(r, ms); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
  // Thử từng chặng để biết kẹt ở đâu: các máy chủ nhắn tin, rồi đường đi của hình
  async function kiemTra(ice = STUN) {
    const ten = u => u.includes('emqx') ? 'EMQX' : u.includes('hivemq') ? 'HiveMQ' : u.includes('eclipse') ? 'Eclipse' : u, thuMay = u => new Promise(r => { const t0 = performance.now(), w = new WebSocket(u, ['mqtt']), het = v => { clearTimeout(t); r(v); try { w.close(); } catch {} }, t = setTimeout(() => het(0), 8000); w.binaryType = 'arraybuffer'; w.onopen = () => w.send(goi(0x10, [...chuoi('MQTT'), 4, 2, 0, 50, ...chuoi('ti' + ngau(9))])); let nh = []; w.onmessage = e => { nh.push(...new Uint8Array(e.data)); if (nh.length > 3) het(nh[3] === 0 ? Math.max(1, Math.round(performance.now() - t0)) : 0); }; w.onerror = () => het(0); });
    const kq = await Promise.all(MAY_CHU.map(thuMay)), dong = MAY_CHU.map((u, i) => `Máy chủ ${ten(u)}: ${kq[i] ? `tốt (${kq[i]} ms)` : 'không nối được'}`); let hinh = 'bị chặn, mạng này không cho gửi hình';
    try { const pc = new RTCPeerConnection({ iceServers: ice }), ds = []; pc.onicecandidate = e => e.candidate && ds.push(e.candidate); pc.createDataChannel('x'); await pc.setLocalDescription(await pc.createOffer()); await xongIce(pc, 6000); pc.close(); const s = ds.filter(c => c.type === 'srflx'), v6 = s.some(c => c.address?.includes(':')), v4 = s.filter(c => c.address && !c.address.includes(':')), cong = {}; for (const c of v4) (cong[c.relatedPort] ??= new Set()).add(c.port); const kho = Object.values(cong).some(x => x.size > 1); if (ds.some(c => c.type === 'relay')) hinh = 'tốt, có máy chủ trung chuyển'; else if (v6) hinh = 'tốt'; else if (v4.length) hinh = kho ? 'khó nối thẳng, có thể cần máy chủ trung chuyển' : 'khá tốt'; } catch {}
    return { dong: [...dong, `Đường gửi hình: ${hinh}`], tot: kq.some(Boolean) };
  }
  return { kiemTra, ngau, taoKhoa, taoPhong, khoaLai, moKhoa, moKenh, xongIce, STUN, thuMayChu(ds) { MAY_CHU = ds; } };
})();
