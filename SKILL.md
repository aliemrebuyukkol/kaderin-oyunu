---
name: kaderin-oyunu
description: Özgün dijital oyunları tasarla, geliştir, iyileştir, test et ve yayına hazırla. Oyun döngüsü, bölüm ve zorluk sistemi, oyun ekonomisi (oyun parası, dükkân, kozmetik, uygulama içi satın alma, ödüllü reklam), motor seçimi, 2D/3D varlıklar, oyun UI, vitrin/thumbnail/ikon, ses, oyun hissi, modlama, oynanabilir derleme, TestFlight ve App Store hazırlığı istendiğinde kullan. Tarayıcıda ve iPhone'da çalışan küçük 3D oyunlar için hazır, test edilmiş bir web motoru ve örnek oyun içerir. Kullanıcı yalnızca "bana bir oyun yap", "bölüm ekle", "oyun çok kolay", "oyundan para kazanmak istiyorum" dese bile kullan. İncelenen 26 oyun geliştirme kaynağını proje ihtiyacına göre birleştir.
---

# Kaderin Oyunu

Oyun işini kullanıcının istediği kapsamda tamamla. Mevcut proje için önce çalıştırma noktası, motor ve sürüm, hedef platform, kaynak varlıklar, kayıt biçimi ve mevcut testleri tespit et. Yeni oyun için oyuncunun yapacağı temel eylemi, kararın sonucunu, başarı/başarısızlık koşulunu, hedef cihazı ve teslim biçimini netleştir. Tek mekanik veya hata düzeltmesinde yalnızca etkilenen akışı incele.

## İhtiyaca göre kaynak seç

- Konsept, kural, bölüm, denge, oyun hissi veya kapsamlı üretim planı → [tasarım ve üretim](references/tasarim-uretim.md).
- Çok bölümlü oyun, yeni kural, çeşitlilik, zorluk ölçümü, otomatik oyuncu → [bölüm ve kural tasarımı](references/bolum-kural.md).
- Oyun parası, dükkân, kozmetik eşya, satın alma, ödüllü reklam → [oyun ekonomisi](references/ekonomi.md).
- Proje iskeleti, motor kararı, hareket, fizik, editör veya MCP → [motor ve entegrasyon](references/motor-entegrasyon.md).
- Sıfırdan küçük 3D web ya da iPhone oyunu, motor kararı buna uygunsa → [web motoru](references/web-motoru.md). `assets/web-motoru` klasörünü projeye kopyala ve rehberi izle, motorun kaynağını baştan sona okuma.
- Sprite, piksel VFX, 3D model, rig, animasyon, müzik veya ses → [görsel ve ses üretimi](references/gorsel-ses.md).
- Oyun UI (HUD, mağaza, envanter), thumbnail, ikon veya vitrin/mağaza görseli → [vitrin ve oyun UI](references/vitrin-ui.md).
- Oynanabilir derleme, cihaz QA, performans, çevrimiçi sistem, mağaza veya yayın hazırlığı → [test ve teslim](references/test-teslim.md).
- iPhone paketi, TestFlight, App Store ürünü ya da inceleme → [iOS paketi ve yayın](references/ios-yayin.md).
- Mevcut bir oyuna yetkili mod → [mod geliştirme](references/modlama.md) ve hedef platformun test bölümü.
- Kaynakların tamamı, kullanım rolleri, lisans ve incelenen revizyonlar → [26 repo kataloğu](references/repo-katalogu.md). Bir araç seçildiğinde ilgili satırdan upstream dokümana geç.

Birden çok konu varsa rehberleri iş sırasıyla aç: kural → bölüm → görüntü ve ses → arayüz → ekonomi → test → yayın. Bir rehberdeki sayı örnek oyundan gelir ve yanında kanıt durumu yazar: ölçülmüş olanı, bot tahminini ve sınanmamış varsayımı kullanıcıya aynı kesinlikle aktarma.

## Kafa Kafaya ile birlikte

Kullanıcı birden çok ajanın tartışmasını veya ortak kararını istiyorsa ve `kafa-kafaya` skill'i kuruluysa toplantıyı onunla başlat. Aşağıdaki **ihtiyaç → kaynak → çıktı → doğrulama** zinciri gündemin iskeleti olur. Zaten bir toplantının içindeysen (`KAFA_TOPLANTIDA` ayarlı) yenisini açma; kendi koltuğundan bu rehberi uygula.

## Uygula

1. Her ihtiyaç için mevcut çözümü değerlendir. Yeni seçimde hedef çıktı, motor/sürüm uyumu, varlığın teslim formatı, donanım, maliyet ve kurulum yükünü tart. Bir ana çalıştırma ortamı seç. Örtüşen stüdyo, motor, fizik ya da editör köprülerinden aynı işi yapacak olanları birlikte ekleme.
2. Kapsamlı işte seçimi bir cümlede kur: **ihtiyaç → kaynak → projeye giren çıktı → doğrulama**. Örneğin pixelfx → alfa kanallı sprite atlası ve pivot bilgisi → Godot animasyonunda hedef FPS, ölçek ve eklem yerinde kontrol. Aracı ancak ihtiyaç doğduğunda çalışma zincirine ekle.
3. Derlenebilir en küçük oynanış diliminde girdi → kural → geri bildirim → bitiş → tekrar oyna akışını kur. Ardından ilgili içerik, sanat, ses ve platform işlerini tamamla. Mevcut projede kayıt uyumluluğunu ve kullanıcı değişikliklerini koru. Yalnızca strateji veya denetim istenirse uygulama kapsamını genişletme.
4. Dış repo, skill ve scriptleri kaynak materyal olarak değerlendir. Kullanacağın revizyonun lisansını, kurulum adımlarını, bağımlılıklarını, izinlerini ve veriyi nereye gönderdiğini kontrol et. Önce mevcut yerel araçları kullan. Ücretli çağrı, proje varlığını dış servise gönderme ve dışarıya yayınlama işlemleri için kullanıcının verdiği yetkiyi kontrol et. Reddedilen veya erişilemeyen araç için alternatif üretim yolu seç.
5. Uygulama ya da test istenmişse kabul kriterini gerçek çalışma ortamında dene. Plan kapsamında çalıştırılacak senaryoyu ve beklenen sonucu yaz. Oyun testinde senaryoya uygun gerçek girdi, durum değişimi ve görünür/işitilir geri bildirim kaydet. Görsel değişimde gerçek kareyi incele. Derlemeyi, otomasyon sonucunu ve insan oyun testini ayrı kanıtlarla raporla. Gerçekleştirilemeyen testin etkisini belirt.

Özgün oyun kuralları ve kullanıcıya ait ya da yetkili varlıklarla çalış. Mevcut oyundan alınan bir referansı renk, ritim, okunabilirlik veya mekanik ilke olarak değerlendir ve kendi tasarımına uyarla. Projeye eklediğin kaynaklar için geçerli atıfları ve dağıtım koşullarını kaydet.
