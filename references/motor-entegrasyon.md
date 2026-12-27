# Motor ve entegrasyon

## Motoru hedefe göre seç

| Proje durumu | Ana çözüm | Eşleştirme ve sınır |
| --- | --- | --- |
| Mevcut oyun | Mevcut motor ve sürüm | Manifest, kilit dosyası, editör sürümü ve export hedefi esas. Sorun tek katmandaysa motor göçünü kapsam dışında tut. |
| Tarayıcı 2D | Phaser | Kurulu ana sürümü belirle (`v4.3.0` güncel kararlı). Phaser 4 kılavuzlarını (`npx skills add phaser.io` veya yerleşik `skills/`) 4.x projelerde kullan. Mevcut sahne, girdi ve Arcade/Matter akışı yeterliyse fizik katmanını değiştirmenin maliyetine girme. |
| Tarayıcı 3D | Three.js (React projelerinde React Three Fiber) ve gerektiğinde Three.js Game Skills | Görüntü döngüsü, sahne, kamera ve GLB içe alma. React Three Fiber yalnız React tabanlı projelerde seçilir (R3F v8 ↔ React 18, v9 ↔ React 19). Büyük haritada hızlı raycast/çarpışma için `three-mesh-bvh`, tam ekran efektler (bloom/DOF) için `postprocessing` (mobil GPU bütçesi ölçülerek), dinamik fizik gerekiyorsa Rapier ekle. |
| Tarayıcı ve iPhone için bağımlılıksız, bölüm bölüm ilerleyen küçük 3D oyun | [Beceriyle gelen web motoru](web-motoru.md) | Yakın kamera, tek düzlem zemin, kendi yazdığın kural. Hazır ışık, su, gölge, kayıt, dükkân, test ve iPhone kabuğu getirir. Fizik çözücü, model yükleyici ve kemikli animasyon yoktur: bunlar gerekiyorsa Three.js satırını seç. Telefonda hızı ölçülmedi. |
| Bağımsız 2D/3D, editör ve yerel oyun dışa aktarımı | Godot | GDScript/C# tercihini, renderer ve export şablonunu hedef platformla sınayarak seç. Mevcut projede dil karışımını ve hedef platformda C# desteğini sürüme göre doğrula. |
| Unity/Unreal ya da diğer motorlar | Kurulu motorun araç zinciri ve resmi dokümantasyonu | Awesome Gamedev Agent Skills'ten ilgili motor ve disiplin kılavuzunu seç. Unity C# veya Unreal Blueprint/C++ varlık sözleşmelerini koru. Alternatif araştırmasında Godogen motor karşılaştırmasını kullan. |
| Küçük web/WeChat demosu veya stüdyo akışı | DSH Game Studio veya OhMyGame | İstenen şablon, kaynak kod taşınabilirliği, tarayıcı/cihaz ve dışa aktarım yürütme yolu belirleyici. Her ürünün paketini kendi ortamında çalıştır. |

Rapier ayrı bir fizik kütüphanesi. Rust ve web/JS (eski `rapier.js` artık ana `dimforge/rapier` reposunun `typescript/` dizininde) için uygun paket ve 2D/3D çeşidini doğrula. Godot veya Bevy'de ilgili adaptörün sürüm uyumunu ayrıca kontrol et. Tek fizik dünyasını otorite yap. Fizik sabit adımı, render interpolasyonu, collider ölçeği, sensör/katman maskesi ve hızlı nesne tünellemesini test et. Görsel transform ile fizik gövdesi arasında konum ve rotasyonun hangi yönde aktığını yaz. Ağ oyunu için motorun deterministik davrandığını varsaymadan hedef platform ve sürümlerde ölç.

## Editör köprüsü gerektiğinde

| Köprü | Kurulumdan önce ve bağlantıda kontrol | Köprüsüz ilerleme |
| --- | --- | --- |
| MCP for Blender | Blender eklentisi ve MCP istemcisi aynı sürüm/protokolle çalışmalı. Blender sahnesi ve gerekli araç listesiyle salt okunur bağlantıyı doğrula. Sürüme göre GPL-3.0-or-later veya eski MIT koşuluna bak. | Yerel Blender, sürümüyle uyumlu Python veya GUI ve küçük bir `.blend` kopyası. |
| Unity MCP | Unity proje sürümü, editör paketi ve MCP sunucusunu aynı desteklenen kombinasyona bağla (kararlı `v10.4.0`, varsayılan dal `beta`). Aktif proje, sahne ve Console'u oku. Sahne/Prefab değişikliğinde asset GUID ve `.meta` dosyalarını koru. | Unity Editor, projenin batchmode ve test komutları. |
| Godot AI | İncelenen revizyonda (`v4.6.6`, belgeler `docs/README.md` altında) Godot 4.7+ (4.x) ve `uv` gerektiriyor. Eklenti, sunucu, oturum ve yerel editör bağlantısını doğrula. Uygun olmayan sürümde MCP için proje yükseltmesi başlatma. Telemetri ve dosya yetkilerini seçilen yapılandırmada incele. | Yerel Godot çalıştırma, uygun başsız komutlar ve test projesi. Görüntü gerekiyorsa gerçek render. |
| Unreal Engine Skills | Epic deposu Claude Code eklentisidir. Upstream kurulum belgesi Unreal editöründen Codex için MCP yapılandırması üretebiliyor. Claude Code skill/hook paketinin Codex içinde çalışacağını varsaymadan Codex istemcisine MCP bağlantısını ve çalışan ModelContextProtocol + AllToolsets eklentilerini doğrula. Bağlantıyı gerçek editör üzerinde salt okunur aktör listesiyle dene. | Kurulu Unreal Editor, uygun komut satırı ve Automation testleri. |

Editör köprüsünün adı ya da araç listesi canlı bağlantının kanıtı değildir. Bir mutasyondan önce doğru proje ve sahnenin açık olduğunu belirle, geri alınabilir bir örnek üzerinde dene ve editörden kaydedilen sonucu sürüm kontrolünde incele. Köprüleri yalnızca gerektiği makinedeki yerel arayüzle sınırla. Genel script yürütme, dosya taşıma, eklenti indirme ve yayın araçlarını kullanan çağrıları kendi yetki ve kapsamına göre değerlendir.

## Teknik birleşim

Oynanış durumu, girdi ve sunum arasındaki sınırı açık tut. Örneğin 3D web oyununda Three.js sunum, Rapier collider/kuvvet, oyun durumu puan/bitiş, Playwright doğrulama katmanıdır. Blender'dan bir parçayı ölçek, eksen, pivot, animasyon klibi ve materyal sözleşmesiyle içeri al. Android, iOS, konsol ve web derlemelerinde SDK/export desteğini sürüm ve hedefe göre ayrı doğrula. Konsol için yetkili SDK ve donanım, web için tarayıcı grafik API'si, sesin kullanıcı etkileşimiyle açılması ve gerekli sunucu ayarları teslimi etkiler.

Kaynak kartları ve sabit revizyonlar [repo kataloğunda](repo-katalogu.md).
