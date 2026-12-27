/* Coach Killian – service worker : app shell en cache, Open Food Facts en réseau */
const CACHE = 'coach-killian-v35';
const SHELL = [
  './', './index.html', './style.css', './app.js', './products.js', './fullbody.js', './design.js', './manifest.json',
  ...['studio', 'nutrition', 'training', 'progress', 'coach'].flatMap(name => ['./' + name + '.css', './' + name + '.js']),
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png',
  // lecteur de codes-barres pour iPhone (polyfill + wasm locaux, utilisables hors ligne)
  './vendor/barcode-detector/barcode-detector.ponyfill.js', './vendor/barcode-detector/zxing_reader.wasm',
  // synchro entre appareils (supabase-js UMD, local : pas de CDN)
  './vendor/supabase/supabase.js',
  // typo condensée (OFL) pour la carte coach, locale : pas de CDN
  './vendor/fonts/barlow-condensed/barlow-condensed-600.woff2',
  './vendor/fonts/barlow-condensed/barlow-condensed-700.woff2',
  './vendor/fonts/barlow-condensed/barlow-condensed-800.woff2',
  // photos du cycle guidé et des séances A et B (les autres se mettent en cache à la 1re ouverture)
  ...['Dumbbell_Bench_Press', 'Bent_Over_Barbell_Row', 'Split_Squat_with_Dumbbells', 'Standing_Military_Press', 'Dumbbell_Bicep_Curl',
    'Dumbbell_Rear_Lunge', 'Standing_Dumbbell_Press', 'Chin-Up', 'Dumbbell_Lunges', 'Bent_Over_Two-Dumbbell_Row', 'Pushups',
    'Hammer_Curls', 'Goblet_Squat', 'One-Arm_Dumbbell_Row', 'Side_Lateral_Raise', 'Incline_Dumbbell_Press', 'Dumbbell_Shoulder_Press',
    'Barbell_Deadlift', 'Dips_-_Chest_Version', 'Pullups', 'Barbell_Hip_Thrust', 'Lying_Triceps_Press']
    .flatMap(id => [`./exercises/${id}/0.jpg`, `./exercises/${id}/1.jpg`])
];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(path => new Request(path, { cache: 'reload' })));
    if (await caches.has('coach-killian-v21')) await self.skipWaiting();
  })());
});
self.addEventListener('message', event => {
  if (event.data === 'install-release') event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('coach-killian-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!url.href.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const response = await fetch(req);
      if (response.ok && req.destination === 'image') await cache.put(req, response.clone());
      return response;
    } catch (error) {
      if (req.mode === 'navigate') return cache.match('./index.html');
      throw error;
    }
  }));
});
