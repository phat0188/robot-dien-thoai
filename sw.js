// Lưu sẵn mọi file để robot mở được khi không có mạng.
// Sửa index.html hoặc app.js thì tăng số phiên bản này.
const BO_NHO = 'robot-v14';
const FILES = ['./', 'index.html', 'app.js', 'tructiep.js', 'micro.js', 'beca.js', 'beneon.js', 'tienganh.js', 'cogiao.js', 'manifest.webmanifest', 'icon.svg', 'lib/face-api.js', 'lib/three.min.js',
  'be/nen.webp', 'be/nen_sau.webp', 'be/mat_na.png', 'be/ca_vang.webp', 'be/ca_xiem.webp', 'be/ca_koi.webp', 'be/ca_neon.webp', 'lop/phong.webp', 'lop/bang.webp', 'lop/mieng.webp', 'lop/chi.webp',
  ...['tiny_face_detector_model', 'face_landmark_68_tiny_model', 'face_recognition_model']
    .flatMap(m => [`model/${m}.bin`, `model/${m}-weights_manifest.json`])];
// File nặng ít đổi thì chép lại từ bản cũ cho nhanh. Nếu thay nội dung của chúng, hãy đổi luôn tên file.
const NANG = /^(lib|model|be|lop)\//;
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
