# Kokteyl tarifleri

24 klasik kokteylin ölçülerini ve yapılışını 3D animasyonla gösteren, telefon için tasarlanmış tek sayfalık uygulama.
Derleme adımı yok: `index.html` dosyasını tarayıcıda açmak yeterli.

| Dosya | İçeriği |
| --- | --- |
| `index.html`, `stil.css` | Sayfa iskeleti ve görünüm |
| `tarifler.js` | Tarif verisi. Yeni kokteyl buraya eklenir; animasyonu adımlardan (`op`) kendiliğinden oluşur |
| `ingilizce.js` | İngilizce metinler ve dil değiştirme |
| `alisveris.js` | Alışveriş rehberi: her malzemenin ne olduğu, Vancouver'da nereden alınacağı |
| `sahne.js` | 3D sahne: bardaklar, shaker, şişeler, buz, sıvılar |
| `uygulama.js` | Liste, arama, favoriler, tarif sayfası, oynatıcı |
| `three.min.js` | three.js 0.160.1 (MIT) |
| `gorsel/`, `ikon-*.png` | Sahneden önceden alınmış kart görselleri ve uygulama ikonları |
| `manifest.webmanifest`, `sw.js` | Bir https adresinde yayımlanınca ana ekrana kurulum ve çevrimdışı açılış |

Yeni kokteyl eklerken `gorsel/<id>.webp` görselini de koy ve kimliğini `sw.js` içindeki listeye yaz. İngilizcesini `ingilizce.js` içine, yeni malzemeyi `alisveris.js` içine ekle.
