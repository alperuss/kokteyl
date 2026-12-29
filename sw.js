/* Ana ekrana eklendiğinde çevrimdışı açılması için: önce ağ (güncel kalsın), olmazsa ya da
   2,5 saniyede yanıt gelmezse önbellek.
   Görseller ve three.js nadiren değiştiği için önce önbellekten gelir.
   Yeni sürüm çıkarken SURUM'u, beş uygulama dosyasının sonundaki ve index.html'deki PARCA
   sayısını (tarifler.js ile ingilizce.js'te ikişer yerde) artır. */
const SURUM = 'kokteyl-4';
const TEMEL = ['./', 'index.html', 'stil.css', 'tarifler.js', 'ingilizce.js', 'alisveris.js', 'three.min.js', 'sahne.js', 'uygulama.js',
  'manifest.webmanifest', 'ikon-180.png', 'ikon-192.png'];
const KOKTEYL = [
  'margarita', 'espresso-martini', 'old-fashioned', 'mojito', 'moscow-mule', 'dry-martini', 'aperol-spritz',
  'negroni', 'pina-colada', 'caesar', 'bloody-mary', 'paloma', 'daiquiri', 'whiskey-sour', 'mai-tai', 'cosmopolitan',
  'manhattan', 'long-island', 'french-75', 'boulevardier', 'amaretto-sour', 'gimlet', 'paper-plane',
  'pornstar-martini', 'aviation', 'lemon-drop', 'cin-tonik', 'clover-club', 'penicillin', 'last-word', 'naked-famous',
  'pisco-sour', 'bees-knees', 'dark-n-stormy', 'americano', 'cuba-libre', 'gin-basil-smash', 'french-martini',
  'sazerac', 'tom-collins', 'sidecar', 'bellini', 'bramble', 'caipirinha', 'mimosa', 'irish-coffee', 'hugo-spritz',
  'sangria', 'white-russian', 'tequila-sunrise', 'mint-julep', 'limoncello-spritz', 'brandy-alexander', 'b-52',
  'michelada', 'raki', 'mulled-wine'];
const ALET = ['shaker', 'olcek', 'suzgec', 'kasik', 'tokmak', 'mix'];
const GORSEL = [...KOKTEYL.map(k => `gorsel/${k}.webp`), ...ALET.map(a => `gorsel/alet-${a}.webp`)];
const YAZI = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(SURUM).then(c => c.addAll([...TEMEL, ...GORSEL].map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));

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
  const ag = fetch(e.request.mode === 'navigate' ? e.request : new Request(e.request, { cache: 'no-cache' })).then(sakla);
  const bekle = new Promise(r => setTimeout(r, 2500)).then(eldeki).then(r => r || ag);
  e.respondWith(Promise.race([ag, bekle]).catch(() => eldeki().then(r => r || Response.error())));
});
