<p align="center">
  <img src="docs/images/hero.svg" alt="Kaderin Oyunu: özgün dijital oyunları tasarlayan, geliştiren, test eden ve yayına hazırlayan ajan becerisi" width="100%">
</p>

# Kaderin Oyunu

**Kaderin Oyunu**, yapay zekâ kodlama ajanları (OpenAI Codex ve Claude Code gibi) için yazılmış Türkçe bir **agent skill**'dir. Ajana bir oyun projesinde *nereden başlayacağını, hangi aracı ne zaman seçeceğini ve işi nasıl kanıtlayarak teslim edeceğini* öğretir.

Skill öncelikle ajanın davranışını yönlendiren bir talimat paketidir. İçinde 11 referans dosyası (10 konu rehberi ve 26 açık kaynak oyun geliştirme reposunu rollerine, lisanslarına ve sabitlenmiş commit'lerine göre sınıflandıran bir katalog) bulunur. Yanında, küçük 3D oyunlar için kopyalanıp kullanılabilen bir **web motoru** ve onunla yazılmış örnek bir oyun gelir. Motoru kullanmak zorunlu değildir: ajan her projede önce mevcut motoru korur, yenisini ihtiyaca göre seçer.

## Ne işe yarar?

Bir ajana “oyun yap” dendiğinde sık görülen sorunlar şunlardır: her aracı aynı anda kurmaya çalışmak, motoru gereksiz yere değiştirmek, lisansı kontrol etmeden dış kaynak kullanmak ve oyunu hiç oynatmadan “bitti” demek. Kaderin Oyunu bu sorunlara karşı şu kuralları getirir:

- **Önce mevcut projeyi tanır.** Çalıştırma noktası, motor ve sürüm, hedef platform, varlıklar, kayıt biçimi ve mevcut testler tespit edilir. Çalışan bir motor küçük bir sorun yüzünden değiştirilmez.
- **İhtiyaç kadar kaynak açar.** İsteğin türüne göre yalnızca ilgili rehber okunur, araçlar da ancak ihtiyaç doğduğunda zincire eklenir.
- **Aynı işi yapan iki aracı birlikte kurmaz.** Örneğin Phaser'ın fiziği yetiyorsa yanına ikinci bir fizik motoru eklemez.
- **Önce oynanabilir en küçük dilimi kurar.** Akış şudur: girdi → kural → geri bildirim → bitiş → tekrar oyna. İçerik, sanat ve ses bundan sonra büyütülür.
- **Dış kaynakları güvenli kullanır.** Lisans, kurulum adımları, bağımlılıklar, izinler ve verinin nereye gittiği kontrol edilir. Ücretli çağrı, varlıkları dış servise gönderme ve yayınlama işleri yetkiye bağlıdır.
- **Kanıtla teslim eder.** Derleme sonucu, otomasyon sonucu ve insan oyun testi ayrı ayrı raporlanır. Yapılamayan testin etkisi açıkça yazılır.

## Nasıl çalışır?

<p align="center">
  <img src="docs/images/nasil-calisir.svg" alt="Kullanıcı isteği SKILL.md'ye gelir, SKILL.md isteği sınıflandırıp on konu rehberinden uygun olanı açar" width="100%">
</p>

`SKILL.md` bir yönlendirici gibi çalışır. Gelen isteği sınıflandırır ve yalnızca ilgili rehberi açar:

| İstek türü | Açılan rehber | İçerik |
| --- | --- | --- |
| Konsept, kural, bölüm, denge, oyun hissi, üretim planı | [`references/tasarim-uretim.md`](references/tasarim-uretim.md) | Tasarım özeti, türe özgü riskler (platformer, bulmaca, roguelike, ritim, anlatı, strateji), seviye düzeni, erişilebilirlik, kapsam yönetimi |
| Çok bölümlü oyun, yeni kural, çeşitlilik, zorluk | [`references/bolum-kural.md`](references/bolum-kural.md) | Tek yerde duran kural sözleşmesi, yedi oyun ailesi, elle tarif ve tohumla dizilim, bot oyuncularla zorluk ölçümü, adalet kuralları |
| Oyun parası, dükkân, satın alma, ödüllü reklam | [`references/ekonomi.md`](references/ekonomi.md) | Kazanma ve harcama dengesi, eşya kataloğu, iki telefonda bozulmayan cüzdan, iade ve geri yükleme senaryoları |
| Proje iskeleti, motor kararı, hareket, fizik, editör, MCP | [`references/motor-entegrasyon.md`](references/motor-entegrasyon.md) | Hedefe göre motor seçimi (Phaser, Three.js, Godot, Unity/Unreal), Rapier fizik kuralları, editör köprülerinin kontrol listesi |
| Sıfırdan küçük 3D web ya da iPhone oyunu | [`references/web-motoru.md`](references/web-motoru.md) | Hazır motorun kurulumu, dosya haritası, kural, zemin, nesne ve bölüm ekleme tarifleri, tuzaklar, ne zaman seçilmeyeceği |
| Sprite, piksel VFX, 3D model, rig, animasyon, müzik, ses | [`references/gorsel-ses.md`](references/gorsel-ses.md) | 2D, 3D ve ses için üretim sözleşmeleri (ölçek, pivot, FPS, glTF/GLB, loop noktaları), teslim formatları |
| Oyun UI (HUD, mağaza, envanter), thumbnail, ikon, vitrin | [`references/vitrin-ui.md`](references/vitrin-ui.md) | Üst-alt niş analizi, 300 px okunabilirlik, brief/üretim eleme kuralları, görsel UI/ikon stili seçimi, Figma düzenlenebilir katmanlar |
| Oynanabilir derleme, cihaz QA, performans, çevrimiçi, mağaza | [`references/test-teslim.md`](references/test-teslim.md) | Platforma göre test yöntemi ve beklenen kanıt, öncelik sırasına göre kalite kapıları |
| iPhone paketi, TestFlight, App Store | [`references/ios-yayin.md`](references/ios-yayin.md) | Web oyununu uygulamaya koymak, imza ve yükleme sırası, ürünlerin incelemeye eklenmesi, sık görülen ret nedenleri |
| Mevcut bir oyuna yetkili mod | [`references/modlama.md`](references/modlama.md) | Resmi SDK ve mod API'si, izole profil ve yedek, kurma ve kaldırma testi, paketleme sınırları |
| Kaynakların tamamı, lisanslar, incelenen revizyonlar | [`references/repo-katalogu.md`](references/repo-katalogu.md) | 26 reponun lisansı, seçim gerekçesi, commit'e sabitlenmiş README ve lisans bağlantıları |

## Uygulama döngüsü

<p align="center">
  <img src="docs/images/uygulama-dongusu.svg" alt="Beş adımlı uygulama döngüsü: değerlendir, seçimi kur, küçük dilim, güvenlik, gerçek test; altında girdi-kural-geri bildirim-bitiş-tekrar oyna döngüsü" width="100%">
</p>

1. **Değerlendir.** Her ihtiyaç için önce mevcut çözüme bakılır. Yeni bir araç seçilecekse hedef çıktı, motor ve sürüm uyumu, teslim formatı, donanım, maliyet ve kurulum yükü tartılır. Tek bir ana çalıştırma ortamı seçilir.
2. **Seçimi tek cümlede kur.** Kalıp şudur: *ihtiyaç → kaynak → projeye giren çıktı → doğrulama*. Örnek: pixelfx → alfa kanallı sprite atlası ve pivot bilgisi → Godot animasyonunda hedef FPS, ölçek ve eklem yerinde kontrol.
3. **En küçük oynanış dilimi.** Önce derlenebilir çekirdek döngü kurulur, sonra içerik, sanat, ses ve platform işleri gelir. Mevcut projede kayıt uyumluluğu ve kullanıcının değişiklikleri korunur.
4. **Güvenli kaynak kullanımı.** Dış repo, skill ve script'ler kaynak materyal olarak ele alınır. Lisans, bağımlılık, izin ve veri akışı kontrol edilir. Erişilemeyen ya da reddedilen bir araç yerine alternatif bir üretim yolu seçilir.
5. **Gerçek test.** Kabul kriteri gerçek çalışma ortamında denenir. Gerçek girdi, durum değişimi ve görünür ya da duyulur geri bildirim kaydedilir. Görsel değişikliklerde gerçek kare incelenir.

## Web motoru ve örnek oyun

[`assets/web-motoru`](assets/web-motoru) yalın JavaScript ve WebGL2 ile yazılmış, bağımlılığı olmayan küçük bir 3D motordur. Örnek oyunu **Dere Taşları**'nda bir top taştan taşa kendisi seker, oyuncu ineceği yeri seçer: 2 dünya, 8 bölüm, 4 kural, Türkçe ve İngilizce.

<p align="center">
  <img src="docs/images/dere-taslari.jpg" alt="Dere Taşları örnek oyunundan dört kare: gündüz dere, gün batımında göl, fener ışığında gece ve rüzgârlı akşam" width="100%">
</p>

```bash
cp -R assets/web-motoru ~/oyunum && cd ~/oyunum && python3 pack.py
```

Çıkan `game.html` dosyası tarayıcıda doğrudan açılır.

| Var | Yok |
| --- | --- |
| Güneş, yumuşak gölge, yansıtan su, sis, 12 ortam, 7 hava ve saat, zamansal kenar yumuşatma, hareket bulanıklığı | Fizik çözücü, kemikli animasyon, model yükleyici |
| Formülden üretilen ses, dükkân, birleşebilen cüzdan, kayıt | Sunucu, çok oyunculu, reklam kiti |
| iPhone kabuğu (StoreKit 2, iCloud), arşivleme betiği | Android kabuğu |
| Kural, metin, cüzdan, oyun ve 7 telefon boyu testleri | Gerçek telefonda ölçülmüş kare hızı |

Son satır önemlidir: motor bir M2 bilgisayarda Chrome'da ve iOS simülatöründe sınandı, gerçek telefonda henüz denenmedi.

## 26 kaynak repo, 5 rol

<p align="center">
  <img src="docs/images/repo-haritasi.svg" alt="26 kaynak repo beş role ayrılmış: stüdyo ve tasarım akışı, editör köprüleri, motor ve fizik, görsel, UI ve ses üretimi, test ve modlama" width="100%">
</p>

Katalog, 4 Aralık 2026 tarihli paylaşımdaki 20 repoyu ve 15 Aralık 2026'da eklenen vitrin/UI (`Virality Skills`) ile 3D web/Blender üretim yığını (`Blender`, `React Three Fiber`, `postprocessing`, `three-mesh-bvh`, `glTF-Transform`) kaynaklarını temel alır. 27 Aralık 2026'da 26 reponun tamamı yeniden taranmış ve her reponun README/lisans bağlantısı incelenen güncel commit'e sabitlenmiştir. Ayrıntılar [`references/repo-katalogu.md`](references/repo-katalogu.md) dosyasında.

| Rol | Repolar |
| --- | --- |
| Stüdyo ve tasarım akışı | Claude Code Game Studios, Awesome Gamedev Agent Skills, Godogen, OhMyGame, Three.js Game Skills, DSH Game Studio |
| Editör köprüleri (MCP) | MCP for Blender, Unity MCP, Godot AI, Unreal Engine Skills |
| Motor, render ve fizik | Godot, Three.js, Phaser, Rapier, React Three Fiber, postprocessing, three-mesh-bvh |
| Görsel, UI ve ses üretimi | Blender, TRELLIS.2, Blender Skills, glTF-Transform, pixelfx, ACE-Step 1.5, Virality Skills |
| Test ve modlama | Playwright, Universal Modder |

> Bu repo yukarıdaki projelerin hiçbirinin kodunu içermez. Yalnızca onlara bağlantı verir ve ne zaman kullanılacaklarını tarif eder. `assets/web-motoru` bu skill için yazıldı. İçindeki tek alıntı parça olan ACES ton eğrisi (MIT) [`ATIFLAR.md`](assets/web-motoru/ATIFLAR.md) dosyasında belirtilir. Her proje kendi lisansına tabidir. Model ağırlıkları, fontlar, varlıklar ve eklentiler için ayrı koşullar olabilir, bunları kullanacağınız sürümde ayrıca doğrulayın.

## Örnek birleşimler

<p align="center">
  <img src="docs/images/ornek-zincirler.svg" alt="Altı örnek araç zinciri: 2D piksel web oyunu, 3D tarayıcı oyunu, Godot dikey dilimi, Unity/Unreal 3D içerik, hızlı önizleme, yetkili mod" width="100%">
</p>

- **2D piksel web oyunu:** Phaser ile sahne ve girdi, tür rehberi, pixelfx ile atlas, Playwright ile gerçek girdi ve tamamlanan bir tur.
- **3D tarayıcı oyunu:** Three.js (React projelerinde React Three Fiber), gerekiyorsa Rapier fizik, büyük haritada `three-mesh-bvh`, kontrollü efektlerde `postprocessing`, Blender + `glTF-Transform` ile optimize GLB, Playwright ile oynanış ve mobil render testi.
- **Bağımlılıksız küçük 3D oyun:** `assets/web-motoru` kopyası, bölüm ve kural rehberi, yeni kural ve sahne, `node test/all.cjs`, gerekirse iPhone kabuğu.
- **Godot dikey dilimi:** Godogen ya da Claude Code Game Studios ile proje akışı, Godot runtime, sürüm uygunsa Godot AI, uygun backend varsa ACE-Step ile özgün müzik döngüsü.
- **Unity/Unreal'a 3D içerik:** Donanım uygunsa TRELLIS.2 ile erken taslak, Blender Skills ile temizlik, gerekirse Unity MCP ya da Unreal MCP, ardından motor içinde gerçek ölçek kontrolü.
- **Hızlı önizleme:** OhMyGame varlık panosu, DSH Game Studio şablonu, tek HTML ya da WeChat çıktısı.
- **Yetkili mod:** Resmi SDK ya da mod API'si, Universal Modder'dan izinli mod yolu, izole profil ve yedek, temiz kurma ve kaldırma testi.
- **Vitrin görseli ve oyun UI:** Virality Skills (NAAG Studio: `roblox-thumbnails`, `intelfy-vfx`, `roblox-gameplay`, `roblox-ui-packs`) ile üst-alt niş analizi, oyun içi yakalamalardan thumbnail/ikon brief + 300 px okunabilirlik kontrolü ve düzenlenebilir oyun UI ekranı (UI paket kütüphanesi çevrimdışıyken Figma/yerel bileşenlerle).

## Kalite kapıları

<p align="center">
  <img src="docs/images/kalite-kapilari.svg" alt="Altı kalite kapısı: oynanış, erişilebilirlik ve görsel, performans, çevrimiçi/UGC, ekonomi ve satın alma, dağıtım" width="100%">
</p>

Teslimden önce kapsama giren her kapı ayrı kanıtla geçilir: oynanış, erişilebilirlik ve görsel, performans, çevrimiçi/UGC, ekonomi ve satın alma, dağıtım. Masaüstünde alınan iyi bir FPS mobil için kanıt sayılmaz. Yerel paket hazırlamak ile mağazaya göndermek de ayrı işlemlerdir.

## Kurulum

Skill bir klasörden ibarettir. Klonlayıp ajanınızın skill dizinine koymanız yeterli.

**[OpenAI Codex](https://github.com/openai/codex)**

```bash
git clone https://github.com/aliemrebuyukkol/kaderin-oyunu.git ~/.codex/skills/kaderin-oyunu
```

Codex'i yeniden başlattıktan sonra istemde `$kaderin-oyunu` yazarak çağırabilirsiniz. Arayüzdeki görünen ad ve varsayılan istem [`agents/openai.yaml`](agents/openai.yaml) dosyasında tanımlıdır.

**Claude Code**

```bash
git clone https://github.com/aliemrebuyukkol/kaderin-oyunu.git ~/.claude/skills/kaderin-oyunu
```

`SKILL.md` dosyası standart `name` ve `description` ön bilgisini taşıdığından Claude Code'un skill biçimiyle uyumludur. Yeni bir oturumda, açıklamadaki konulara uyan isteklerde otomatik olarak devreye girer.

> Bu repoyu yalnızca skill'in kendi dosyalarıyla sınırlı tutmak isterseniz `docs/` klasörünü silebilirsiniz. Görseller sadece bu README içindir, skill'in çalışması için gerekmez.

## Örnek istemler

```text
$kaderin-oyunu ile Phaser 3 kullanan basit bir 2D platformer prototipi kur ve tarayıcıda Playwright ile test et.
```

```text
Godot 4 projemdeki zıplama hissini iyileştir: değişken zıplama yüksekliği ve giriş tamponu ekle, gerçek girdiyle doğrula.
```

```text
$kaderin-oyunu ile web motorunu kullanarak tek parmakla oynanan, 12 bölümlük bir denge oyunu yap ve iPhone boyunda test et.
```

```text
Oyunuma oyun parası ve kozmetik dükkânı ekle. Parayla alınan hiçbir şey oyunu kolaylaştırmasın.
```

```text
Bu Three.js sahnesine Blender'dan gelen karakter modelini al; ölçek, eksen, pivot ve animasyon kliplerini kontrol et.
```

```text
$kaderin-oyunu ile Roblox oyunum için niş thumbnail analizi yap, oyun içi yakalamalardan thumbnail/ikon briefleri hazırla ve Figma'da düzenlenebilir bir mağaza ekranı kur.
```

## Dosya yapısı

```text
kaderin-oyunu/
├── SKILL.md                    # Giriş noktası: tespit, yönlendirme, 5 adımlı uygulama
├── agents/
│   └── openai.yaml             # Codex arayüz adı, kısa açıklama, varsayılan istem
├── references/
│   ├── tasarim-uretim.md       # Tasarım, tür riskleri, kapsam yönetimi
│   ├── bolum-kural.md          # Kural sözleşmesi, çeşitlilik, zorluk ölçümü
│   ├── ekonomi.md              # Oyun parası, dükkân, cüzdan, satın alma
│   ├── motor-entegrasyon.md    # Motor seçimi, fizik, editör/MCP köprüleri
│   ├── web-motoru.md           # Hazır web motorunun kullanımı
│   ├── gorsel-ses.md           # 2D/3D/ses üretim sözleşmeleri
│   ├── vitrin-ui.md            # Vitrin/thumbnail, ikon ve düzenlenebilir oyun UI
│   ├── test-teslim.md          # Test yöntemleri ve kalite kapıları
│   ├── ios-yayin.md            # iPhone paketi, TestFlight, App Store
│   ├── modlama.md              # Yetkili mod geliştirme
│   └── repo-katalogu.md        # 26 repo: lisans, rol, sabit commit
├── assets/web-motoru/          # Kopyalanacak motor ve örnek oyun
│   ├── engine/                 # Işık, su, malzeme, çizim (oyundan habersiz)
│   ├── game/                   # Örnek oyun: Dere Taşları
│   ├── test/  tools/  iOS/     # Testler, ses ve yayın betikleri, iPhone kabuğu
│   └── BENIOKU.md  ATIFLAR.md
└── docs/images/                # README görselleri
```

## Sınırlar

- Skill özgün oyun kurallarıyla, kullanıcıya ait ya da kullanım izni olan varlıklarla çalışır. Mevcut oyunlardan alınan referanslar renk, ritim, okunabilirlik veya mekanik ilkesi olarak uyarlanır, kopyalanmaz.
- Modlama yalnızca belgelenmiş ve izin verilen yollarla yapılır. Anti-cheat, DRM ya da erişim kontrolünü atlatmak ve yetkisiz çevrimiçi değişiklik yapmak kapsam dışıdır.
- Ücretli API çağrıları, varlıkları dış servise göndermek, gerçek para işlemleri ve yayınlama kullanıcının açık yetkisine bağlıdır.
- Katalogdaki donanım ve sürüm bilgileri (örneğin TRELLIS.2 için Linux ve 24 GB+ NVIDIA VRAM, Godot AI için Godot 4.7+) incelenen revizyonlara aittir. Kurmadan önce güncel upstream belgelerini kontrol edin.

## Lisans

Bu repo için, içindeki web motoru dahil, henüz bir lisans belirlenmedi. Katalogda bağlantı verilen projelerin her biri kendi lisansına tabidir.
