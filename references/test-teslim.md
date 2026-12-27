# Test ve teslim

## Oynanabilirliği doğrula

| Hedef | Yöntem | Kanıt |
| --- | --- | --- |
| Tarayıcı | Playwright ve projenin mevcut test düzeni | Gerçek klavye/fare/dokunmatik olayları, açık oyun durumu, kazanma/kaybetme ve yeniden başlatma, sayfa/console hataları, hedef ekran görüntüsü. |
| Three.js | Three.js Game Skills QA reçetesi ve gerekiyorsa Playwright | Canvas görünürlüğü ve oyun durumu birlikte. WebGL/WebGPU desteği, asset yüklemesi, yeniden boyutlandırma ve GPU kaynaklarının temizlenmesi kontrolü. |
| Beceriyle gelen web motoru | `node test/all.cjs` ([motor rehberi](web-motoru.md)) | Kurallar, metinler, cüzdan, gerçek işaretçiyle oyun, her bölümün sonu, 7 telefon boyu. Tarayıcı bulunamazsa çıkan `NOT RUN` satırını rapora aynen yaz. |
| Godot/Unity/Unreal | Motorun projesine ait test ve export komutları, gerektiğinde editör köprüsü | Başsız durum/kurallar testi ve gerçek render veya hedef cihaz çalıştırması. Kurulum yoksa çalıştırma sınırını açıkla. |
| DSH Game Studio | Stüdyo playtest ve export, gerekirse Playwright | Şablona özel otomatik oyuncunun girdi/puan/phase kayıtları, bağımsız tarayıcıda HTML ve hedef gerekiyorsa WeChat geliştirici araçları veya gerçek cihaz. |
| OhMyGame | Stüdyo içi önizleme ve hedef ortamda bağımsız çalıştırma | Proje dışa aktarımı, deterministik senaryo ve hedefin kabul kriteri. Paylaşıma açık link gerekiyorsa yayın yetkisini doğrula. |
| Diğer motorlar ve mağaza iş akışı | Awesome Gamedev Agent Skills'in uygun motor/yayın kılavuzu ve seçili platform dokümanı | Projeye özgü build, dışa aktarılan paket ve desteklenen cihazda yeni kurulum/iyileştirme testi. |

Bir test senaryosunda başlangıç durumunu ve gerekiyorsa seed'i sabitle. Kontrol girdisini gerçek olay olarak uygula. Durum sinyali veya hedef oyun olayı için bekle, süreyi tahmin eden sabit uykuya bel bağlama. Debug kancası kullanılıyorsa yalnızca gözlemlenebilirlik veya deterministik kurulum için kullan ve oyunun girdi işleme yolunu gerçek testte atlama. Canvas ekran görüntüsü ile çarpışma, puan veya kayıt sonucunu birlikte kontrol et. Sentetik ölçümleri ve insan oyun testlerini ayrı tut.

Mobil tarayıcı emülasyonunun ve fiziksel cihaz kontrolünün sonuçlarını ayrı kaydet. Playwright `Touchscreen` tek dokunuşu `tap` ile emüle eder. Kaydırma, basılı tutma veya çoklu dokunma gerektiğinde ilgili girdi yolunu hedef cihazda ya da CDP `Input.dispatchTouchEvent` (`touchStart`/`touchMove`/`touchEnd`) gibi çoklu teması desteklediği doğrulanmış bir otomasyonla test et; parmak hareket etmeden bırakıldığında istenmeyen atış/tetikleme olmadığını da sına. [Playwright Touchscreen](https://playwright.dev/docs/api/class-touchscreen)

## Çok bölümlü oyunda testin göremediği yerler

Hepsi gerçek bir hatadan sonra eklendi:

- **Her bölümü gerçek çizimle son düğmesine kadar oynat**, bir kez kazanarak, bir kez kaybederek. Kural testi geçen üç bölüm, bitiş sahnesinin ışığında donuyordu ve bu sürüm kullanıcıya gitti.
- **Bir karenin hatası oyunu durdurmasın.** Sıradaki kareyi çizimden önce iste, hatayı say, üst üste üç hatada oyuncuya çıkışı olan bir kart aç. Testte bir kareyi, sonra bütün kareleri bilerek boz.
- **Grafik işlemcisini kaybettir ve geri ver** (`WEBGL_lose_context`). Telefon belleği dolunca bunu kendisi yapar.
- **Testin kendisi yakalıyor mu?** Yeni testi bilerek bozulmuş kodla bir kez çalıştır. Hiç başarısız olmamış test kanıt değildir.
- **Otomatik oyuncu hep doğru basar.** Yanlış basışın, engele en yakın doğru basışın ve bitişin resmine ayrıca bak.
- **Ara telefon boylarını atlama ve WebKit'te de ölç.** Yalnız en küçük ve en büyük telefonu sınamak `874 × 402` ve `912 × 420` gibi ara boylarda taşan kartları kaçırır; ayrıca WebKit harf genişliği Chrome'dan biraz farklıdır, en uzun metin alt kümesini `-pageScript` ile iOS simülatöründe de koş **[ölçüldü]**.
- **Çok dilli bütünlüğü kodla sına:** Tüm dillerde yer tutucular (`{0}`), `Intl.PluralRules` çoğul biçimleri, kod dosyalarına sızmış çevrilmemiş metinler ve harf/rakam kuralları otomatik kontrol edilsin. Tanıtım görseli ve video çekimlerinde fark edilen arayüz kusurlarını gerçek hata sayıp düzelt.
- **Bağımsız testleri yan yana koş**, gerçek saniye ölçenleri tek başına koş. Yüklü bilgisayarda kare süresi ölçümü ve dokunma testi yanlış sonuç verir.
- **Hız karşılaştırmasını sırayla yap:** eski sürüm, yeni sürüm, eski sürüm. Tek ölçüm bilgisayarın o anki yükünü gösterir.
- Görüntü değişikliğini Chrome'dan sonra WebKit'te de aç. iOS'a özgü tuzaklar [iOS paketi ve yayın](ios-yayin.md) rehberinde.

## Önceliğe göre kalite kapıları

- **Oynanış** — başlangıç, kontrol, duraklatma/devam, kazanma/kaybetme, restart. Varsa kontrol cihazı değişimi, pencere odağı kaybı, yeniden bağlantı, kayıt/migration ve çevrimdışı akış. İncelenen değişiklik için en az bir hata veya sınır senaryosu ekle.
- **Erişilebilirlik ve görsel** — okunabilir HUD, menü odak sırası, hedef ekran ve safe area, renk dışı durum işareti, ilgili ses ve hareket ayarları. En az bir temsilî gerçek oyun anında kareyi incele. Oyun UI'ını oynanış boyutunda, vitrin/ikon görsellerini ~300 px okunabilirlikte kontrol et ([vitrin ve oyun UI](vitrin-ui.md)).
- **Performans** — hedef cihaz, çözünürlük, sahne ve test süresini kaydet. Frame pacing, yükleme veya yeniden başlatma süresi, bellek ve varlık boyutunu oyunun bütçesiyle karşılaştır. Web masaüstündeki iyi FPS'yi mobil kanıtı olarak kullanma.
- **Çevrimiçi/UGC, kapsamdaysa** — sunucu otoritesi, oda/oturum, bağlantı kaybı, yeniden katılma, iki istemci, gecikme, yetkisiz istek reddi ve kayıt tutarlılığı. Sohbet/UGC varsa raporlama, engelleme, moderasyon ve veri saklama politikalarını hedef platformda doğrula. Testi yerel, staging veya yetkili ortama sınırla.
- **Ekonomi ve satın alma, kapsamdaysa** — proje yetkisine uygun test ortamı, tekrar eden işlemde tek teslim, restore/geri yükleme, hata ve bağlantı kopması. Kayıt ve ödüller için doğrulanabilir tek otorite oluştur. Gerçek para işlemi için açık yetki gerekir. Senaryo listesi: [oyun ekonomisi](ekonomi.md).
- **Dağıtım** — hedef sürüm, paket kimliği, build, bağımlılık/lisans ve atıf, platformun güncel sertifika/imza kuralları, yeni kurulum, gerekiyorsa eski sürümden yükseltme, asset yükleme, mağaza görseli/metni (varsa A/B vitrin testi), gizlilik açıklamaları ve geri dönüş. Yerel paket ile mağaza başvurusu veya canlı yayın ayrı işlemlerdir. iPhone için [iOS paketi ve yayın](ios-yayin.md).

Teslimde oynanabilir dosya veya çalıştırma yolunu, hedef build ve senaryo sonuçlarını, önemli uyumsuzlukları ve kontrol edilemeyen koşulları belirt. Otomatik oyuncu kazandıysa hangi akışın kanıtlandığını yaz. Yalnızca insan gözlemi varsa deneyim genellemesi yapmadan katılımcı ve senaryo sınırını belirt.

Kaynak kartları ve sabit revizyonlar [repo kataloğunda](repo-katalogu.md).
