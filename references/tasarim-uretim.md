# Tasarım ve üretim

## Kaynak seçimi

| İhtiyaç | Seçim | Oyun projesine giren çıktı |
| --- | --- | --- |
| Fikirden prototipe ve üretim planına geçiş | Claude Code Game Studios | Prototip sınırı, risk sıralaması, tasarım kararları, kabul kriterleri, üretim ve test planı. Claude Code komutları ve hook'ları kendi ortamına özgüdür. |
| Motor, disiplin, tür veya yayın iş akışı hakkında hedefli derinleşme | Awesome Gamedev Agent Skills | İlgili motor, disiplin, tür ve workflow kılavuzu. Önce proje motorunu ve sürümünü doğrula. |
| Küçük ekipte motor seçimi, başsız kare/video yakalama ve varlık planı | Godogen | `engine-guide` ile uygulanabilir teknik başlangıç, `asset-gen` ile maliyet ve varlık ihtiyaçlarına göre üretim yolu. |
| Görsel varlık panosu, canlı önizleme ve stüdyo içi oynatma | OhMyGame | Projeye taşınabilir kod ve varlıklar. Bağımsız çalışma alanında bir örnek içe/dışa aktarımı dene, bulut ve barındırma koşullarını kontrol et. |
| Hızlı web oyunu, tek HTML ya da WeChat hedefi | DSH Game Studio | Şablondan oynanabilir web prototipi, yerel otomatik oyun testi ve uygun platform dışa aktarımı. Şablonun girdi, oyun kuralı ve performans kapsamını doğrula. |
| Three.js tabanlı hedefli web oyun geliştirme | Three.js Game Skills | İhtiyaç kadar oynanış, görüntü, kullanıcı deneyimi, fizik, VFX veya QA reçetesi. Motor kararını [motor kılavuzundan](motor-entegrasyon.md) ver. |

## Oyunu tanımla ve riski ölç

- Oyuncu rolü, esas fiil, anlamlı seçim, bedel/ödül, tekrar oynama sebebi, bitiş ve toparlanmayı bir kısa tasarım özetiyle somutlaştır. Eylem → değişen durum → algılanabilir geri bildirim bağına her temel kuralda bak.
- Tür riskine göre önce bir örnek tasarla. Platformer için atlayış yayı, değişken yükseklik ve sınır durumda giriş tamponu. Bulmacada kuralın öğretildiği ilk örnek, geri alma ve çözülebilirlik. Roguelike için seed ile yeniden üretilebilen üretim. Ritim oyununda zamanlama farkı ve kalibrasyon. Anlatıda seçim koşulu, metin anahtarı ve ulaşılabilir dallar. Strateji/simülasyonda eylemlerin okunabilirliği ve ekonomik darboğaz. Türün gerektirdiği diğer ayrıntılar için katalogdan ilgili kılavuzu seç.
- Prototipte en belirsiz davranışı ölç. Dikey dilimde bir tam seansı gerçek girdiyle bitir, yeni oyuncu için ilk kontrol ipucunu ve kaybetme/yeniden deneme akışını doğrula. Prototip teknik olarak güçlenmeden içerik üretimini büyütme.
- Seviyeler için öğret → güvenli pratik → değişken baskı → birleşik sınama düzenini değerlendir. Oyuncunun nerede yanıldığını ayırabilmek için her oynanış değişikliğinin ölçümünü kayıt et. Bot koşuları, seed simülasyonu ve insan oyuncu gözlemi farklı soruları yanıtlar. Oyun çok bölümlüyse ya da zorluk ve çeşitlilik ölçülecekse [bölüm ve kural tasarımı](bolum-kural.md) rehberini aç.
- Erişilebilirlikte girdi yeniden eşleme veya eşdeğer eylem, renk dışı uyarı, metin kontrastı, görsel/işitsel işaretlerin eşdeğeri, titreşim/hareket ve ses kontrollerini oyunun türüne göre doğrula. Mobilde başparmak erişimini, güvenli alanı ve duraklatma/devam etme davranışını gerçek cihazda dene.
- Sadece kapsam gerektiriyorsa ilerleme, kayıt, ekonomi veya canlı operasyon ekle. Kayıtta şema sürümü, güvenli yazma, eski kayıt ve hata senaryosu. Ekonomide kaynak/gider dengesi, tek seferlik ödüllerin tekrarlanabilir işlemlerden ayrımı, açık fiyat ve adil rekabet. Oyun parası, dükkân ya da satın alma varsa [oyun ekonomisi](ekonomi.md) rehberini aç. Çevrimiçi sistem ve yayın için [test ve teslimi](test-teslim.md) kullan.

## Kullanıcının ilk tepkisini tasarım verisi say

Uzun bir projede yön en çok kullanıcının iki üç cümlelik yorumuyla değişti. Aşağıdakiler 200 bölümlük bir oyundan, yorumdan çıkan ilke biçiminde:

| Yorum | Asıl neden | Yapılan |
| --- | --- | --- |
| "Çok kolay" | Oyuncunun kararı yoktu, yalnız sırayla dokunuyordu | Karakter kendiliğinden ilerledi, oyuncuya yön ve atlayış kaldı |
| "Çizgiler her şeyin üstünden geçiyor" | Oynanış çizgisi ayrı bir katmandı | Çizgi zeminin malzemesi oldu |
| "Menü ve düğmeler çok kötü" | Kartlar süsle doluydu, hangi düğmenin iş yaptığı belli değildi | İki malzemeli arayüz ([vitrin ve oyun UI](vitrin-ui.md)) |
| "Sesler korkunç" | Kısa sesler tek tondan üretilmişti | Süzülmüş gürültü ve ahşap gövde, her sesin beş çeşidi ([görsel ve ses](gorsel-ses.md)) |
| "Bazı bölüm sonlarında donuyor" | Testler bölümü oynuyor, bitiş sahnesini çizmiyordu | Her bölüm gerçek çizimle sonuna kadar oynatıldı ([test ve teslim](test-teslim.md)) |

Yorumu kelimesi kelimesine uygulamadan önce nedenini bul. "Çok kolay" için hızı artırmak sorunu çözmezdi.

## Kapsamı yönet

**Çoğaltmadan önce ince dilim.** Bir dünya, bir set eşya ve bir gerçek satın alma yolu baştan sona bitsin, kullanıcı telefonda oynasın, sonra içerik partiler hâlinde büyüsün. Her parti kendi sürümü ve yorumuyla kapanır.

Her büyük iş dilimine oynanabilir kabul kriteri, bağımlılık, durum ve kanıt ekle. Örneğin “ilk bölümü tamamla” için doğma, hareket, hedef, kazanma, yeniden başlama ve kontrol cihazı tanımlı olsun. Kod odaklı projede varlık panosu opsiyoneldir. Stüdyo aracı kullanan projede kaynak kod, düzenlenebilir varlık ve çalıştırılabilir paket için sahiplik ve aktarım biçimini erken kanıtla. İki stüdyo ürününü aynı proje durumunun sahibi yapma.

Kaynak kartları ve sabit revizyonlar [repo kataloğunda](repo-katalogu.md).
