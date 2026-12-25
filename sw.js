// Lưu sẵn mọi file để robot mở được khi không có mạng.
// Sửa index.html hoặc app.js thì tăng số phiên bản này.
const BO_NHO = 'robot-v8';
const FILES = ['./', 'index.html', 'app.js', 'tructiep.js', 'micro.js', 'beca.js', 'manifest.webmanifest', 'icon.svg', 'lib/face-api.js', 'lib/three.min.js',
  ...['tiny_face_detector_model', 'face_landmark_68_tiny_model', 'face_recognition_model']
    .flatMap(m => [`model/${m}.bin`, `model/${m}-weights_manifest.json`])];
self.addEventListener('install', e => e.waitUntil(caches.open(BO_NHO).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k !== BO_NHO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
