/* Ana ekrana eklendiğinde çevrimdışı açılması için: önce ağ (güncel kalsın), olmazsa ya da
   2,5 saniyede yanıt gelmezse önbellek.
   Görseller ve three.js nadiren değiştiği için önce önbellekten gelir.
   Görselleri ya da three.js'i değiştirirsen SURUM'u artır. */
const SURUM = 'kokteyl-3';
const TEMEL = ['./', 'index.html', 'stil.css', 'tarifler.js', 'ingilizce.js', 'alisveris.js', 'three.min.js', 'sahne.js', 'uygulama.js',
  'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png'];
const KOKTEYL = ['margarita', 'daiquiri', 'whiskey-sour', 'espresso-martini', 'cosmopolitan', 'sidecar', 'clover-club',
  'pina-colada', 'mai-tai', 'bramble', 'french-75', 'dry-martini', 'manhattan', 'boulevardier', 'negroni', 'old-fashioned',
  'mojito', 'caipirinha', 'moscow-mule', 'aperol-spritz', 'cin-tonik', 'cuba-libre', 'tequila-sunrise', 'long-island'];
const ALET = ['shaker', 'olcek', 'suzgec', 'kasik', 'tokmak', 'mix'];
const GORSEL = [...KOKTEYL.map(k => `gorsel/${k}.webp`), ...ALET.map(a => `gorsel/alet-${a}.webp`)];
const YAZI = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(SURUM).then(c => c.addAll([...TEMEL, ...GORSEL])).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('kokteyl-') && k !== SURUM).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !YAZI.includes(u.hostname))) return;
  const sakla = r => { if (r.ok) { const k = r.clone(); caches.open(SURUM).then(c => c.put(e.request, k)); } return r; };
  const sabit = YAZI.includes(u.hostname) || /\.(webp|png)$|three\.min\.js$/.test(u.pathname);
  if (sabit) return e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(sakla)));
  const eldeki = () => caches.match(e.request, { ignoreSearch: true })
    .then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : undefined));
  const ag = fetch(e.request).then(sakla);
  const bekle = new Promise(r => setTimeout(r, 2500)).then(eldeki).then(r => r || ag);
  e.respondWith(Promise.race([ag, bekle]).catch(() => eldeki().then(r => r || Response.error())));
});
