# Test ve teslim

## Oynanabilirliği doğrula

| Hedef | Yöntem | Kanıt |
| --- | --- | --- |
| Tarayıcı | Playwright ve projenin mevcut test düzeni | Gerçek klavye/fare/dokunmatik olayları, açık oyun durumu, kazanma/kaybetme ve yeniden başlatma, sayfa/console hataları, hedef ekran görüntüsü. |
| Three.js | Three.js Game Skills QA reçetesi ve gerekiyorsa Playwright | Canvas görünürlüğü ve oyun durumu birlikte. WebGL/WebGPU desteği, asset yüklemesi, yeniden boyutlandırma ve GPU kaynaklarının temizlenmesi kontrolü. |
| Godot/Unity/Unreal | Motorun projesine ait test ve export komutları, gerektiğinde editör köprüsü | Başsız durum/kurallar testi ve gerçek render veya hedef cihaz çalıştırması. Kurulum yoksa çalıştırma sınırını açıkla. |
| DSH Game Studio | Stüdyo playtest ve export, gerekirse Playwright | Şablona özel otomatik oyuncunun girdi/puan/phase kayıtları, bağımsız tarayıcıda HTML ve hedef gerekiyorsa WeChat geliştirici araçları veya gerçek cihaz. |
| OhMyGame | Stüdyo içi önizleme ve hedef ortamda bağımsız çalıştırma | Proje dışa aktarımı, deterministik senaryo ve hedefin kabul kriteri. Paylaşıma açık link gerekiyorsa yayın yetkisini doğrula. |
| Diğer motorlar ve mağaza iş akışı | Awesome Gamedev Agent Skills'in uygun motor/yayın kılavuzu ve seçili platform dokümanı | Projeye özgü build, dışa aktarılan paket ve desteklenen cihazda yeni kurulum/iyileştirme testi. |

Bir test senaryosunda başlangıç durumunu ve gerekiyorsa seed'i sabitle. Kontrol girdisini gerçek olay olarak uygula. Durum sinyali veya hedef oyun olayı için bekle, süreyi tahmin eden sabit uykuya bel bağlama. Debug kancası kullanılıyorsa yalnızca gözlemlenebilirlik veya deterministik kurulum için kullan ve oyunun girdi işleme yolunu gerçek testte atlama. Canvas ekran görüntüsü ile çarpışma, puan veya kayıt sonucunu birlikte kontrol et. Sentetik ölçümleri ve insan oyun testlerini ayrı tut.

Mobil tarayıcı emülasyonunun ve fiziksel cihaz kontrolünün sonuçlarını ayrı kaydet. Playwright `Touchscreen` tek dokunuşu `tap` ile emüle eder. Kaydırma, basılı tutma veya çoklu dokunma gerektiğinde ilgili girdi yolunu hedef cihazda veya o hareketi desteklediği doğrulanmış bir otomasyonla test et. [Playwright Touchscreen](https://playwright.dev/docs/api/class-touchscreen)

## Önceliğe göre kalite kapıları

- **Oynanış** — başlangıç, kontrol, duraklatma/devam, kazanma/kaybetme, restart. Varsa kontrol cihazı değişimi, pencere odağı kaybı, yeniden bağlantı, kayıt/migration ve çevrimdışı akış. İncelenen değişiklik için en az bir hata veya sınır senaryosu ekle.
- **Erişilebilirlik ve görsel** — okunabilir HUD, menü odak sırası, hedef ekran ve safe area, renk dışı durum işareti, ilgili ses ve hareket ayarları. En az bir temsilî gerçek oyun anında kareyi incele. Oyun UI'ını oynanış boyutunda, vitrin/ikon görsellerini ~300 px okunabilirlikte kontrol et ([vitrin ve oyun UI](vitrin-ui.md)).
- **Performans** — hedef cihaz, çözünürlük, sahne ve test süresini kaydet. Frame pacing, yükleme veya yeniden başlatma süresi, bellek ve varlık boyutunu oyunun bütçesiyle karşılaştır. Web masaüstündeki iyi FPS'yi mobil kanıtı olarak kullanma.
- **Çevrimiçi/UGC, kapsamdaysa** — sunucu otoritesi, oda/oturum, bağlantı kaybı, yeniden katılma, iki istemci, gecikme, yetkisiz istek reddi ve kayıt tutarlılığı. Sohbet/UGC varsa raporlama, engelleme, moderasyon ve veri saklama politikalarını hedef platformda doğrula. Testi yerel, staging veya yetkili ortama sınırla.
- **Ekonomi ve satın alma, kapsamdaysa** — proje yetkisine uygun test ortamı, tekrar eden işlemde tek teslim, restore/geri yükleme, hata ve bağlantı kopması. Kayıt ve ödüller için doğrulanabilir tek otorite oluştur. Gerçek para işlemi için açık yetki gerekir.
- **Dağıtım** — hedef sürüm, paket kimliği, build, bağımlılık/lisans ve atıf, platformun güncel sertifika/imza kuralları, yeni kurulum, gerekiyorsa eski sürümden yükseltme, asset yükleme, mağaza görseli/metni (varsa A/B vitrin testi), gizlilik açıklamaları ve geri dönüş. Yerel paket ile mağaza başvurusu veya canlı yayın ayrı işlemlerdir.

Teslimde oynanabilir dosya veya çalıştırma yolunu, hedef build ve senaryo sonuçlarını, önemli uyumsuzlukları ve kontrol edilemeyen koşulları belirt. Otomatik oyuncu kazandıysa hangi akışın kanıtlandığını yaz. Yalnızca insan gözlemi varsa deneyim genellemesi yapmadan katılımcı ve senaryo sınırını belirt.

Kaynak kartları ve sabit revizyonlar [repo kataloğunda](repo-katalogu.md).
