# Görsel ve ses üretimi

## Uygun kaynak ve aktarım

| Gereksinim | Kaynak | İş akışı ve yerel alternatif |
| --- | --- | --- |
| Görsel üslup, sprite, animasyon veya medya üretim planı | Godogen, isteğe bağlı OhMyGame veya DSH Game Studio | Üretim brief'inde silüet, kamera, çözünürlük, teslim formatı ve hakları yaz. Ücret ya da dış servis kısıtlıysa kullanıcı varlığı, editörde el yapımı veya prosedürel görsel seç. |
| Fotoğraf/illüstrasyondan başlangıç 3D mesh ve PBR malzeme | TRELLIS.2 | İncelenen upstream kurulumunda Linux ve en az 24 GB NVIDIA VRAM belirtiliyor. Uygun donanımda izinli görselden GLB adayı üret; Blender'da üretim için temizle. Uygun GPU yoksa Blender'da modelle veya yetkili varlık kullan. |
| Üretime hazır 3D asset | Blender, Blender Skills ve gerekirse MCP for Blender | `blender-director` ile modelleme/UV/materyal/rig/LOD/çarpışma/dışa aktarım görevini seç. Manuel Blender veya mevcut yerel Python aynı dosya sözleşmesini karşılayabilir. |
| glTF 2.0 / GLB sıkıştırma ve optimizasyon | glTF-Transform | `@gltf-transform/cli` veya SDK (`core`, `functions`, `extensions`) ile kullanılmayan düğüm temizliği, dedup, Draco/Meshopt geometri ve WebP/KTX2 doku sıkıştırması uygula. Sıkıştırılmış GLB'yi hedef motorda veya tarayıcıda açıp görsel/animasyon doğruluğunu test et. |
| Piksel efekt, vurgu ve UI animasyonu | pixelfx | Canvas üzerinde prosedürel kullanım veya alfa kanallı PNG ve Aseprite biçimli atlas JSON. Kare sürelerini ve `meta.pixelfx` içindeki pivot/döngü bilgisini hedef motorda uygula. Galeri fontu için ayrı hak koşulunu kontrol et. |
| Web 3D VFX, model ve ses | Three.js Game Skills | İlgili VFX başlangıç paketi ya da model/ses rehberine git. Dış API'ler isteğe bağlıdır, yetkili ya da yerel kaynaklarla da çalış. |
| Orijinal BGM, ambiyans veya müzik döngüsü | ACE-Step 1.5 | Uyumlu yerel backend ve model varyantını seç. Apple Silicon'da MPS yolunu ve bellek gereksinimini, diğer sistemlerde README'deki backend seçeneklerini kontrol et. Boyut, süre ve döngü geçişi için sesi ayrıca düzenle. |
| Mağaza thumbnail, oyun ikonu, Roblox VFX ve oyun UI | Virality Skills ([vitrin ve oyun UI](vitrin-ui.md)) | NAAG Studio API'siyle niş analizi, oyun içi yakalamalardan brief/üretim ve 300 px okunabilirlik kontrolü; Roblox efektleri için `intelfy-vfx` (6.100 efekt, 10 istek/dk, native 3D/flipbook). **Not (27 Aralık 2026):** UI paket kütüphanesi geçici çevrimdışıdır. |
| Koddan tekrar üretilebilir 3D uygulama ikonu | Yerel başsız Blender (`blender -b --factory-startup -P …`) | Oyunun kendi mesh verisini (ör. JSON geometri) Python betiğiyle sahneye koyup 1024 × 1024 PNG ikon üret. Taslakları ayrı dosyalarda tutup 300 px ve ana ekran boyutunda karşılaştır. |

## Üretim sözleşmeleri

- **2D** — hedef piksel ölçeği, palet, kare boyutu, pivot, yön, FPS, döngü ve alfa. Atlası gerçek animasyonda kontrol et. Piksel sanatta filtrelemeyi ve tamsayı ölçeği değerlendir. Görsel darbe karesiyle oynanışın vuruş anını eşleştir. Hasar efektini başarılı hasar sonucunda tetikle ve reddedilen çarpışmalarda tekrarlanmadığını doğrula. VFX testinde kenar kırpılması, kontrast ve azaltılmış flaş/hareket varyantını doğrula.
- **3D** — Blender kaynak dosyası ve hedef motorun istediği glTF/GLB veya FBX. Eksen, metre/ölçek, pivot, normal yönü, UV, PBR renk uzayı, rig/klip adları, materyal sayısı, doku bütçesi, LOD ve basitleştirilmiş collider. TRELLIS.2 çıktısını rig'li, optimize veya doğrudan oyuna hazır varsayma. GLB'de dokular ve saydamlık modu dahil gerçek importu dene.
- **Ses ve müzik** — kullanım noktası, süre/tempo, örnekleme hızı, kanal, loop başlangıç ve bitişi, dosya biçimi ve bus. Oyun içi kayıtta döngü dikişi, ani seviye sıçraması, clipping, duraklatma/devam etme ve önemli SFX'in müzik üstünden duyulmasını kontrol et. Ritim oyunu için ses saatini ve hedef cihaz girdi gecikmesini ölç.
- **Teslim** — düzenlenebilir kaynak, motor için dışa aktarım, kullanılan araç ve sürüm, kullanım koşulu ve gereken atıf. Model ağırlıkları, varlığın referansı ve üçüncü taraf font/dokular için geçerli koşulları ayrı incele.

## Kendi motorunda görüntü

[Web motoruyla](web-motoru.md) ya da benzer bir özel çizimle çalışırken öğrenilenler. Görüntüler Chrome ve iOS simülatöründe incelendi, telefonda kare hızı ölçülmedi.

- **Tek ışık modeli, her nesne.** Aynı güneş, gölge, gök yansıması ve sis bütün malzemelerde kullanılsın. Bir nesne kendi ışığını taşıyorsa sahneye yapıştırılmış görünür.
- **Dokuyu grafik işlemcisine boyat.** Zemin rengi, yükseklik ve pürüzlülük ilk açılışta dikişsiz gürültüden boyanır. Dosya küçülür, lisans sorusu çıkmaz.
- **Işık veren gök ile bakılan gök ayrı iştir.** Yalnız ışık için boyanan gök ufukta lekeli görünür.
- **Oyuncunun okuyacağı bilgi son işlemden etkilenmesin.** İşaretler bitmiş resmin üstüne çizilir, kamera hareketinin bulanıklığı çok azaltılır (örnekte %22). Bulanıklık ve parıltı oynanış çizgisini silmemelidir.
- **Suyu fark ettir.** Gerçek su yukarıdan bakınca neredeyse görünmez. Oyunu bitiren suyun yansıması ve kenarı gerçekten daha güçlü olmalı.
- **Hareketi art arda karelerde incele.** Yürüyüş, iz ve titreme tek karede görünmez. 1/60 saniye arayla sekiz kareyi yan yana koy.
- **Bir kalıp, çok eşya.** Renk yuvası ve baskı deseni çizimde verilir. 135 eşyalık dolap böyle kuruldu, ekonomisi [burada](ekonomi.md).

## Formülden ses

Örnek ya da indirme kullanmadan kısa sesler üretirken:

- **Sık duyulan her sesin beş çeşidi** olsun, karışık sırayla çalsın, aynısı art arda gelmesin. Tek adım sesi yirminci adımda sinir bozar.
- **Adım ve çarpmada düz osilatör tonu kullanma.** Oyuncu bunu "bip" diye duyar. Süzülmüş gürültü, kısa ahşap ya da taş gövde titreşimi ve çok hafif bir kuyruk kullan.
- **Doğa sesini çember üstünde üret.** Döngünün başı ve sonu aynı hesapta birleşirse dikiş duyulmaz. Dikişteki sıçramayı sayıyla ölç, 16 saniye iyi bir uzunluktur.
- Çalarken sesin hızını ve yüksekliğini azıcık değiştir, tepeleri düşük tut.
- **Ajan duyamaz.** Kırpılma, ses düzeyi ve dikiş ölçülebilir, güzellik ölçülemez. Bütün sesleri tek dosyada arka arkaya koyup kullanıcıya dinlet, "beğenildi" demeden önce cevabını bekle.
- Kullanıcı müzik dinliyorsa oyunun doğa sesi sussun. Simülatör testlerinde ses kapalı olsun.
- Tanıtım filmi için ses düzeyi hedefi yaklaşık −16 LUFS'tur. Filmi oyunun belirli anlarını sabit adımla ilerleterek çek: her çekim aynı çıkar, kare düşmez.

Örnek birleşim: Yetkili 3D referans → TRELLIS.2 veya el modelleme → Blender Skills ile temizleme ve collider → Godot/Unity/Unreal/Three.js import → gerçek ışık, animasyon ve çarpışma testi. 2D için pixelfx → atlas → mevcut animasyon sistemi → gerçek oyun karesinde vuruş senkronu.

Kaynak kartları ve sabit revizyonlar [repo kataloğunda](repo-katalogu.md).
