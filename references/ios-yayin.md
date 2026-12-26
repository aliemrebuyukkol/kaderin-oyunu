# iOS paketi, TestFlight ve App Store

Web tabanlı ya da yerel bir oyunu iPhone'a paketlerken, TestFlight'a yüklerken veya App Store'a hazırlarken kullan. Mağaza kuralları değişir: aşağıdakiler Aralık 2026 deneyimidir, göndermeden önce Apple'ın güncel metnini oku.

**Yetki.** Yükleme, ürün ve fiyat açma, mağaza metni gönderme, gizlilik sayfasını yayınlama ve incelemeye gönderme ayrı ayrı kullanıcı onayı ister. "Devam et" bir yükleme onayı değildir. Bir onay sonraki sürümü kapsamaz.

## Web oyununu uygulamaya koymak

- Oyunu tek HTML dosyasına paketleyip `WKWebView` ile yerelden aç. Ağ gerekmez, açılış hızlıdır. [Web motorunun](web-motoru.md) `iOS/` klasöründe hazır bir kabuk vardır.
- **Sayfa ile uygulama arasında dar bir köprü** kur: sayfa sorar, uygulama yanıtlar (`WKScriptMessageHandlerWithReply`). Sayfanın bilmesi gereken değişikliği uygulama tek bir "değişti" çağrısıyla bildirir.
- `webViewWebContentProcessDidTerminate` gelince sayfayı yeniden yükle. Bellek darboğazında iOS sayfanın sürecini kapatır ve ekran boş kalır.
- Çentik ve ana ekran çubuğu payını `env(safe-area-inset-*)` ile al, yatay ekranda iki yanı da dene.
- **SDK 27 ile derlenen uygulama sahne bildirimi (`UIScene`) olmadan iOS 27'de açılışta çöker.** SwiftUI `App` yapısı bunu kendi getirir, eski şablonlarda elle eklenir.
- Yerelde açılan sayfada ses ancak ilk dokunuştan sonra başlar.
- **Simülatör testinde sesi kapat.** Simülatör bilgisayarın hoparlörünü kullanır. Motorun kabuğu simülatörde sesi baştan susturur.

## Test aşamasında gördüğümüz tuzaklar

- Görüntü değişikliğine Chrome'da bakmak yetmez. Gölge karşılaştırmasının hazır yolu (`sampler2DShadow`) simülatördeki Safari'de her yeri gölgede gösterdi, Chrome'da doğruydu.
- Simülatör yeni açıldığında uygulamadaki ilk dokunuş iptal edilebiliyor. Bilgisayar çok yüklüyken de dokunuş kayboluyor. Oyunda hata aramadan önce yükü ölç, tek testi yeniden koş.
- Satın alma yapılmamış temiz telefon gerekiyorsa uygulamayı silmek yetmez, cüzdan iCloud'dan geri gelir. Simülatörü sıfırla.
- Dokunma testlerini kendi açtığın ayrı bir simülatörde çalıştır, kullanıcının simülatörüne dokunma.
- **Her yüklemeden önce bütün bölümleri gerçek çizimle sonuna kadar oynat.** Örnek oyunda üç bölümün bitiş sahnesi donuyordu ve bu sürüm test kullanıcısına gitti. Testler bölümleri oynuyor, ama her bitişin ışığını çizmiyordu.

## TestFlight

1. Derleme numarasını artır. Numara projede birden çok yapılandırmada yazıyorsa hepsinde artır, web motorunda tek yerdedir (`Settings.xcconfig`).
2. Testler, arşiv, imza denetimi, sonra kullanıcı onayı, sonra yükleme.
3. **Diskte arşiv yokken "yüklemeye hazır" deme.**
4. Yüklemeden sonra işlenmesini bekle ve durumu geri oku: sürüm, `VALID`, hangi grupta, şifreleme sorusu.

App Store Connect anahtarı (`.p8`), anahtar kimliği ve yayıncı kimliği komut dosyasına yazılmaz. Ortam değişkeninden okunur, dosya izni yalnız kullanıcıya açık olur. [Web motorunun](web-motoru.md) `tools/testflight.sh` ve `tools/asc.py` dosyaları böyle yazıldı, ama şablonla gerçek bir yükleme henüz yapılmadı.

App Store Connect API ile ürün açarken:

- Betik **önce baksın, eksik olanı eklesin**. Yarıda kesilirse aynı komut kaldığı yerden sürer.
- Ürünün `READY_TO_SUBMIT` olması için ad ve açıklama, fiyat, ülke seçimi **ve** inceleme resmi gerekir. Eksik parça çoğu zaman ülke seçimi ya da resimdir.
- Ad en çok 30, açıklama en çok 55 karakterdir. Göndermeden önce say.
- Bazı adımlar API'de yoktur: gizlilik yanıtları gibi. Kullanıcıya web'de yapacağı adımı kısa bir liste olarak ver.

## İnceleme

- **İlk incelemede uygulama içi ürünlerin hepsi sürümle aynı gönderime eklenir.** Eklenmezse uygulama "ürünler incelemeye gönderilmemiş" diye döner.
- **Gönderimi geri çekmek ürünleri listeden düşürür.** Yeniden gönderirken hepsini tekrar ekle ve listeyi say.
- Mağaza resimlerinde ve önizlemede yalnız oyunda **kazanılarak** elde edilen şeyleri göster. Parayla alınanı gösterirsen metinde parayla olduğu anlaşılmalıdır (2.3.2). Resimde fiyat yazma (2.3.7).
- Önizleme filmi gerçek uygulama ekranıdır (2.3.4). Tanıtım için kurulan sahneler sosyal medyada kullanılabilir, önizlemede kullanılamaz.
- Açıklama metni oyunda ne satıldığını söylesin.
- Gizlilik etiketi uygulamadaki **her** kiti kapsar. Reklam kiti pakette duruyorsa, kapalı da olsa, etiketin konusudur.
- Başka uygulamanın kabuğunu yalnız isim ve renkle değiştirip göndermek benzerlik reddi (4.3) getirir. Özgün mekanik ve içerik göster.
- İnceleme notuna girişe gerek olup olmadığını, satın almaların nerede olduğunu ve varsa reklamın ne zaman çıktığını yaz.

## Mağaza malzemesi

- Metin uzunluklarını ve metindeki sayıları (bölüm sayısı, eşya sayısı) koddan denetleyen bir betik yaz. İçerik değişince metin yanlış kalır.
- Resimleri oyunun kendisinden, her dil için aynı betikle çek. Altyazının oyunun kendi yazısına binmediğini her karede denetle.
- Önizleme filminde süreyi, boyutu, kare hızını, siyah kareyi ve ses düzeyini (sosyal medya için yaklaşık −16 LUFS) ölç.
- Gizlilik sayfasında yazan her cümle doğru olmalı. Örnek: iCloud anahtar-değer kaydının iPhone ayarlarında ayrı bir silme satırı yoktur, oyuncuyu oraya gönderme.

Vitrin kompozisyonu için [vitrin ve oyun UI](vitrin-ui.md), kapılar için [test ve teslim](test-teslim.md), ekonomi için [oyun ekonomisi](ekonomi.md) rehberini kullan. Kaynak kartları ve sabit revizyonlar [repo kataloğunda](repo-katalogu.md).
