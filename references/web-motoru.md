# Web oyun motoru: kurulum ve kullanım

Beceriyle gelen çalışan bir motor: [assets/web-motoru](../assets/web-motoru). Yalın JavaScript ve WebGL2, bağımlılığı yok, tek HTML dosyasına paketlenir, hazır bir iPhone kabuğu vardır. İçinde küçük bir örnek oyun gelir: **Dere Taşları**, 2 dünya, 8 bölüm, 4 kural.

**İçindekiler:** [Ne zaman seç](#ne-zaman-seç-ne-zaman-seçme) · [Başlangıç](#başlangıç) · [Dosyalar](#dosyalar) · [Bir kare](#bir-kare-nasıl-istenir) · [Ekleme tarifleri](#ekleme-tarifleri) · [Tuzaklar](#bilinmesi-gereken-tuzaklar) · [Testler](#testler) · [Hız](#hız) · [iPhone](#iphone) · [Kanıtlanmamış olanlar](#kanıtlanmamış-olanlar)

Bu rehber motoru kullanmaya yeter. Motorun kaynağını baştan sona okuma: yaklaşık 75 KB gölgelendirici ve çizim kodudur. Bir sözleşmeyi doğrulaman gerekirse ilgili dosyanın en üstündeki açıklamayı oku.

## Ne zaman seç, ne zaman seçme

**Uygun:** bölüm bölüm ilerleyen, tek elle oynanan, küçük bir sahneyi yakından gösteren 3D oyun. Yürüme, zıplama, sekme, denge, yuvarlama, nişan alma. İnsan boyunda mesafeler, bir güneş, en çok sekiz lamba, bir zemin düzlemi.

**Uygun değil:**

- Fizik motoru gereken oyun (devrilen kuleler, araç, bez). Motorda çarpışma çözücü yoktur, kuralı kendin yazarsın.
- Açık dünya, büyük arazi, yüzlerce farklı model, dışarıdan alınmış GLB sahnesi. Model yükleyici ve kemikli animasyon yoktur.
- Çok oyunculu ya da sunuculu oyun.
- 2D ve piksel oyun. Phaser, PixiJS ya da Godot daha kısa yoldur.
- Ekip zaten Unity, Godot veya Unreal kullanıyorsa. Görüntü için motor değiştirme.

Kararsızsan [motor ve entegrasyon](motor-entegrasyon.md) rehberindeki tabloyla karşılaştır.

## Başlangıç

1. Klasörü projeye kopyala. Becerinin içindeki asıl kopyada çalışma.

   ```bash
   cp -R <beceri klasörü>/assets/web-motoru ./oyunum && cd oyunum
   ```

2. `python3 pack.py` çalıştır ve `game.html` dosyasını tarayıcıda aç. Sunucu gerekmez.
3. Örnek oyunu bir kez oyna, bir kez kaybet. Akışı görmeden değiştirmeye başlama.
4. `node test/all.cjs` çalıştır. Tarayıcı testleri Playwright ister. Bulunmazsa betik `NOT RUN` yazar, geçti saymaz. Yeri `PLAYWRIGHT=/yol/playwright-core` ile verilir. Kurmak bir indirmedir, önce kullanıcıya sor.
5. **Önce kuralı değiştir, sonra görüntüyü.** Yeni oyunun tek kuralını `game/rules.js` ve `game/hop.js` içinde kur, `node test/stages.cjs` geçsin, ondan sonra sahneye geç.
6. Adları değiştir: `game/words.js` başlık, `STORE` (`game/purse.js`), `FAMILY` (`game/shop.js`), `Settings.xcconfig`. `STORE` aynı kalırsa aynı adresten açılan iki oyun birbirinin kaydını okur.

Örnek oyunun kılığını değiştirip yeni oyun diye teslim etme. Kuralı, temposu, nesneleri ve sözleri yeni olmalı.

## Dosyalar

| Yer | Ne var | Yeni oyunda |
| --- | --- | --- |
| `engine/math.js` | vektör, taban, kamera (`look`), tohumlu zar (`dice`) | dokunma |
| `engine/light.js` | güneş, gölge, gök, sis, malzemeler (`STUFF`), ortamlar (`MOOD`), hava (`WEATHER`) | ekle |
| `engine/shaders.js` | nesne, zemin, su, gök, çıkartma ve ışıltı programları | dokunma |
| `engine/passes.js` | temas gölgesi, kenar yumuşatma, hareket bulanıklığı, parıltı, film | dokunma |
| `engine/mesh.js` | formülden model: `ball, box, lathe, tube, grid` | dokunma |
| `engine/renderer.js` | doku, bellek, kare sırası, kalite ayarı | dokunma |
| `game/rules.js`, `stages.js`, `hop.js` | kurallar, bölüm tarifleri, bir geçişin hesabı ve botlar | **baştan yaz** |
| `game/lands.js`, `things.js`, `scene.js` | zeminler, nesneler, durumdan sahneye | **baştan yaz** |
| `game/words.js` | bütün metinler, her dilde | değiştir |
| `game/purse.js`, `shop.js` | cüzdan ve dükkân | ürünleri değiştir |
| `game/sounds.js`, `tools/build_sounds.py` | ses üretimi ve çalma | sesleri değiştir |
| `game/sheets.js`, `play.js`, `style.css` | kartlar, döngü, girdi | az değiştir |
| `iOS/`, `Game.xcodeproj`, `Settings.xcconfig` | iPhone kabuğu | kimlikleri doldur |
| `test/`, `tools/` | testler, yayın betikleri | oyuna göre genişlet |

Bağ tek yönlüdür: `rules → stages → hop → scene → renderer`. `hop.js` resim ve sesten habersizdir. Testler bu yüzden oyunu tarayıcısız, saniyeler içinde binlerce kez oynar.

## Bir kare nasıl istenir

Motorun tek işlevi vardır. Oyun her karede bütün sahneyi anlatan bir nesne verir:

```js
const draw=renderer(canvas,{meshes:{},later:THINGS,lands});
draw({
 key:'dere-1',                       // başka yer başka anahtar: önceki kareden iz taşınmaz
 cam:look([0,120,-130],[0,4,70],1.6),// nereden, nereye, ne kadar yakın
 things:[['ball',[0,8,0],sized(8.5),'top',{dyes:dyesOf([[.9,.1,.1],[1,1,1]]),cloth:[0,1]}]],
 grounds:[{land:'brook',quads,key:1}],marks,water:true,
 mood:moodOf('meadow','rain'),time,lamps:[],sparks:[],guides:[],
 focus:{at:[0,0,150],wide:470,high:620},view:420
})
```

- **Ölçü santimetredir.** x sağ, y yukarı, z ileri. Dokunun, gölgenin ve sisin boyu buna göre ayarlıdır. Metreyle çalışırsan her şey yanlış görünür.
- Nesnenin dördüncü değeri **kalıcı ad**dır. Aynı ad iki kez verilirse motor hata verir. Ad kareden kareye değişirse hareket bulanıklığı yanlış yeri bulandırır.
- `focus` gölge alan bölgedir. Küçük tut: gölge haritasının bütün noktaları oraya dağılır.
- `marks` zemin gölgelendiricisine her kare giden 32 × 4 sayıdır. Taşların yeri ve su halkaları böyle gider.
- `guides` bitmiş resmin üstüne, ışıktan etkilenmeden çizilir. Oyuncunun okuması gereken işaretler içindir.
- Bütün alanlar `engine/renderer.js` dosyasının başında yazar.

Karenin sırası: güneşin gölge haritası → su varsa sudaki yansıma → sahne (ekranın %70 boyunda) → arka gök → temas gölgesi → zamansal kenar yumuşatma → hareket bulanıklığı → parıltı → pozlama, ton eğrisi, keskinlik → ışıltılar → işaretler.

## Ekleme tarifleri

### Kural

`game/rules.js` içine bir satır: aile, ad, tek cümle, `lay`. `lay` bir sıradaki taşları döndürür, her taş tutup tutmadığını kendisi söyler. Botlar, testler, yargı ve resim aynı listeyi okur. Yeni bir hata türü varsa `FAULTS` içine cümlesini ve `judge` içine koşulunu ekle. Görüntüsünü `game/scene.js` içinde, taşları çizen döngüde aynı taşın sayılarından kur. Kuralı en az bir bölüm kullanmalı, yoksa test uyarır. Ayrıntı ve aile dengesi: [bölüm ve kural tasarımı](bolum-kural.md).

### Bölüm

`game/stages.js` içine elle bir tarif: ad, kurallar, hedef, uzunluk, tempo, taş boyu, **tohum**. Dizilimi zar yapar, aynı tohum her telefonda aynı bölümü verir. `test/stages.cjs` geçmiyorsa önce tohumu değil kuralı sorgula.

### Zemin

`game/lands.js` içinde iki GLSL parçası:

- `paint(vec2 p)`: 0–1 arasında, **dikişsiz tekrar eden** resim. Renk ve alfa kanalında yükseklik verir. Dikişsiz gürültü için `nz`, `many`, `bumps` kullan. `gloss` pürüzlülüğü verir. Grafik işlemcisi bunu ilk kullanımda bir kez boyar.
- `face(inout Stuff m,inout Pool w)`: dünyada `P` noktasında ne var. Suyun derinliği `w.depth` ile verilir, sıfır ve altı karadır.

Oyuncunun basmaması gereken çizgi, kenar ve su **bu iki parçada çizilir**, üstüne ayrı bir katman olarak konmaz. Ayrı katman nesnelerin üzerinden geçer. Bu, örnek oyunda kullanıcının ilk şikâyetlerinden biriydi.

İki tekrar belli oluyorsa dokuyu iki farklı ölçekte örnekle ve gürültüyle karıştır (`brook` böyle yapar).

### Nesne

`game/things.js` içinde formülle: döner gövde için `lathe`, dal için `tube`, yüzey için `grid`. Malzemeyi adıyla ver (`'stone'`, `'leaf'`, `'chrome'`). Rengi çizimde seçilecekse sabit renk yerine `dye(yuva)` yaz: tek kalıptan onlarca eşya çıkar, dükkânın ekonomisi buna dayanır. `look.cloth` yedi desenden birini basar.

Yargılanan nesneyi **yargılandığı ölçüde** çiz. Örnekte taşın yarıçapı hem `judge` hem çizim için aynı `r` sayısıdır.

### Malzeme, ortam, hava

`STUFF`, `MOOD` ve `WEATHER` tablolarına satır eklenir. Gökler ikiye ayrılır: ışık vermek için boyananlar (`garden`, `square`, `street`, `underground`, `room`) ve bakılmak için boyananlar (`sea`, `overcast`, `dream`, `meadow`, `sunset`). Kamera ufku görüyorsa ikinci gruptan seç. Birinci grup arkada lekeli perde gibi durur.

### Ses

`tools/build_sounds.py` sesleri formülden üretir ve `game/sounds.js` içindeki yerleri kendisi yazar. Kurallar ve dinleme sırası: [görsel ve ses](gorsel-ses.md).

### Dükkân eşyası

`BALLS` içine oyun parasıyla alınan, `PRODUCTS` içine parayla alınan eşya. Fiyat kurmadan önce [oyun ekonomisi](ekonomi.md) rehberini oku. `test/purse.cjs` bütün bölümlerin kazancını dükkânın toplam fiyatıyla karşılaştırır.

## Bilinmesi gereken tuzaklar

- **Bütün betikler tek ad alanını paylaşır.** Aynı adla iki işlev yazılırsa ikincisi sessizce birincinin yerine geçer. `test/names.cjs` bunu yakalar. Modüle çevirme: `file://` üzerinden açılan sayfa ve paketleyici klasik betik ister.
- **Yanlış yazılan gölgelendirici değeri hata vermez.** `draw.unset()` hiç verilmemiş değerleri listeler. Listeyi her etki en az bir kez çizildikten sonra oku: yağmursuz bölümde ışıltı programı hiç çalışmaz ve boşuna listelenir. `test/plays.cjs ends` listenin boş olmasını ister.
- **Doku birimleri paylaşılır.** `renderer.js` içindeki `UNIT` tablosunu ve geçiş sırasını birlikte düşün. Bir geçişin yazdığı dokuyu aynı anda okumak ekranı karartır.
- **Kullanılmayan yolu tarayıcı da eler, telefon elemez.** Safari ile Chrome gölgelendiriciyi farklı derler. Görüntü değişikliğini iOS'ta da aç.
- **Esc tuşu yeni açılan kartı aynı basışta kapatır.** Tuş dinleyicisinde `preventDefault` gerekir. Bu hata örnek oyunda testle bulundu.
- **Zemin ufka kadar uzanmalı.** Erken biterse gökle arasında düz bir çizgi görünür.
- **Düzenli dalga uzaktan dokuma gibi görünür.** Dalganın evresini yavaş gürültüyle kaydır.
- **Bir kare çizilemezse oyun durmamalı.** Döngü sıradaki kareyi çizimden önce ister, üst üste üç hatada oyuncuya kapatabileceği bir kart açar. Örnek alınan oyunda üç bölümün bitişi bu koruma yokken donuyordu.
- **Zaman 1/120 saniyelik adımlarla ilerler.** Hesabı kare süresine bağlarsan 60 ve 120 Hz telefonda farklı oyun çıkar.

## Testler

| Komut | Ne kanıtlar |
| --- | --- |
| `node test/names.cjs` | Aynı ad iki kez kullanılmamış |
| `node test/words.cjs` | Her cümle her dilde var, eksik ve artık yok |
| `node test/stages.cjs` | Her bölüm üç yıldızla biter, boş duran bitiremez, 30/60/120 karede aynı, çeşitlilik ve bot oranları |
| `node test/purse.cjs` | Sayfanın cüzdanı ile uygulamanınki aynı bakiyeyi okur (Swift varsa) |
| `node test/plays.cjs hand` | Gerçek işaretçiyle kaybet, yeniden dene, geç, ödül al, kaydı koru |
| `node test/plays.cjs ends` | Her bölüm gerçek çizimle sonuna kadar gider, kazanınca ve kaybedince kart açılır |
| `node test/plays.cjs faults` | Bozuk kare ve kaybolan grafik işlemcisi oyunu kilitlemez |
| `node test/screens.cjs` | 7 telefon boyu (402 ve 420 nokta ara boylar dahil), 2 dil: taşma, kesik yazı, küçük ya da örtülü düğme yok |
| `node test/speed.cjs` | Bu bilgisayarda bir karenin süresi. Yalnız koş |

Hepsi: `node test/all.cjs`, boş bir M2'de bir iki dakika, yüklü bilgisayarda daha uzun. Testlerin bulamayacağı şey görüntü ve histir. Her sahnenin karesine bak, hareketi **art arda karelerde** incele.

## Hız

- `pacer` ortalama kare süresi 20,5 ms'yi aşınca sahneyi %60, sonra %50 boya indirir. İşe yaramayan adımı geri alır. Düşük güç kipinde telefon ne yapılırsa yapılsın 30 kare çizer, o yüzden geri alma gerekir.
- **Tam ekran su pahalıdır.** Örnek oyunda her su noktası bütün taşların köpüğünü ve kıyı gürültüsünü hesaplıyordu. Yalnız yakınında hesaplatınca köpüğün maliyeti ölçülemez oldu. Döngü içinde `fbm` çağırmadan önce uzaklığa bak.
- Yaprak gibi çok tekrarlanan parçayı az üçgenle kur. Her nesne gölge, yansıma ve sahne için üç kez çizilir.
- Değişiklikten önce ve sonra `test/speed.cjs` koş, aynı anda başka iş çalıştırma. Tek tek parçaları `SPEED_WITHOUT=things` ya da `water` ile ayır.

## iPhone

`Settings.xcconfig` içindeki paket kimliğini ve takımı doldur, `game/shop.js` içindeki `FAMILY` aynı kimlikle başlasın, `iOS/Assets.xcassets/AppIcon.appiconset` içine 1024 × 1024 ikon koy. Sonra:

```bash
zsh tools/testflight.sh archive
```

Xcode'dan ya da simülatörde açacaksan sayfayı önce kendin koy: `python3 pack.py iOS/Game.html`. Koymazsan uygulama yalnız bu komutu yazan boş bir ekran açar.

Arşiv betiği testleri koşar, paketler, arşivler ve içine giren sayfanın aynı sayfa olduğunu denetler. **Hiçbir şey göndermez.** Gönderme ayrı bir komuttur ve her seferinde kullanıcının açık onayını ister. Hesap, ürün ve inceleme adımları: [iOS paketi ve yayın](ios-yayin.md).

Kabuk satın alma (StoreKit 2), iCloud ile taşınan cüzdan, titreşim ve sessiz simülatör içerir. Reklam kiti yoktur.

## Kanıtlanmamış olanlar

Bunları kullanıcıya bitmiş gibi anlatma:

- Motorun hızı **gerçek bir telefonda ölçülmedi**. M2 bilgisayar ölçümü telefon için kanıt değildir. İlk iş olarak kullanıcının telefonunda on dakika oynat, kare hızına ve ısıya bak.
- iOS'ta yalnız simülatörde ve dik ekranda açıldı: ana ekran ve dört bölüm (gündüz, yağmur, gece, rüzgâr) doğru çizildi. Gerçek telefonda dokunuş, ses, ısı ve bellek denenmedi.
- **İlk açılış uzundur:** görüntü programları o sırada derlenir. Aşırı yüklü bir bilgisayardaki simülatörde ilk açılış 6,8 saniye, ikincisi 0,8 saniye sürdü. Telefonda ölç, uzunsa açılış ekranını buna göre kur.
- `tools/testflight.sh` bu şablonla gerçek bir arşiv ya da yükleme yapmadı, `tools/asc.py` Apple'a bağlanmadı. Yalnız örnek kimliği geri çevirdikleri ve imzanın doğru üretildiği denendi. İlk gerçek kullanımda çıktıyı satır satır oku.
- Örnek oyunun satın alması App Store'da denenmedi, ürün kimlikleri örnektir.
- Sesleri bir ajan duyamaz. Son söz kullanıcının kulağıdır.
- Bot oranları bölümleri birbiriyle karşılaştırır, insanın ne yapacağını söylemez.
- Android ve eski tarayıcılar denenmedi.

Atıf ve lisans: motorun içindeki [ATIFLAR.md](../assets/web-motoru/ATIFLAR.md). Kaynak kartları ve sabit revizyonlar [repo kataloğunda](repo-katalogu.md).
