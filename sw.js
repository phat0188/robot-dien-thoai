// Lưu sẵn mọi file để robot mở được khi không có mạng.
// Sửa index.html hoặc app.js thì tăng số phiên bản này.
const BO_NHO = 'robot-v33';
const FILES = ['./', 'index.html', 'app.js', 'tructiep.js', 'micro.js', 'beca.js', 'dongho.js', 'thuao.js', 'hocbai.js', 'matti.js', 'canh.js', 'tienganh.js', 'lualoi.js', 'canhlua.js', 'dangloi.js', 'tenga.js', 'kenhxa.js', 'mattuxa.js', 'nhin.js', 'xem.html', 'bien_hinh.js', 'manifest.webmanifest', 'icon.svg', 'lib/face-api.js', 'lib/qrcode.js',
  ...['nang', 'may', 'mua', 'dong', 'suong', 'dem', 'bieutuong'].map(t => `troi/${t}.webp`),
  'model/ssdlite-coco.bin', 'model/ssdlite-coco.json', 'model/movenet-lightning.bin', 'model/movenet-lightning.json',
  ...['tiny_face_detector_model', 'face_landmark_68_tiny_model', 'face_recognition_model']
    .flatMap(m => [`model/${m}.bin`, `model/${m}-weights_manifest.json`])];
// File nặng ít đổi thì chép lại từ bản cũ cho nhanh. Nếu thay nội dung của chúng, hãy đổi luôn tên file.
const NANG = /^(lib|model|troi)\//;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(BO_NHO);
  await Promise.all(FILES.map(async f => {
    const cu = NANG.test(f) && await caches.match(f);
    if (cu) return c.put(f, cu);
    return c.add(new Request(f, { cache: 'reload' }));
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k !== BO_NHO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
