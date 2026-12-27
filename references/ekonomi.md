# Oyun ekonomisi ve satın alma

Oyun parası, dükkân, kozmetik eşya, uygulama içi satın alma ya da ödüllü reklam işin içindeyse bu rehberi kullan. Önce kullanıcının gelir ve kitle kararını al: hangi yollar açık (satın alma, reklam, abonelik), bölümler paralı mı, oyun çocuklara mı yönelik. Bu kararlar mimariyi değiştirir ve tahmin edilmez.

**Kanıt durumu.** Aşağıdaki sistem yazıldı, testlerden geçti ve mağaza ürünleri tanımlandı. Örnek oyun bu satırlar yazılırken yayında değildi ve **gerçek alıcısı olmamıştı**. Teknik kurallar sınandı, fiyatların ve oranların sattığı kanıtlanmadı. Kullanıcıya gelir sözü verme. İndirme yoksa iyi dükkân da satmaz: önce trafik ve geri dönüş, sonra fiyat ayarı.

## İçindekiler

1. İlkeler
2. Kazanma ve harcama
3. Eşya kataloğu
4. Ürün listesi
5. Dükkân ekranı
6. Cüzdan
7. App Store ile konuşma
8. Ödüllü reklam
9. Testler
10. Yayın sonrası

## 1. İlkeler

- **Parayla alınan hiçbir şey oyunu kolaylaştırmaz.** Kozmetik satılıyorsa bütün ayakkabıların taban ölçüsü, bütün araçların çarpışma kutusu aynı kalsın. Bunu testle koru. Böylece denge tek kalır ve alıcı olmayan oyuncu cezalandırılmaz.
- **Kimlik satılmaz.** Cinsiyet, ten rengi ve saç bedava seçilir, hiçbir kıyafet cinsiyete kilitlenmez.
- **Baskı kurma.** Rastgele kutu, sahte geri sayım, kayıp ekranında satış penceresi, süresi dolan oyun parası koyma. Bunlar hem oyuncunun güvenini hem mağaza incelemesini zorlar.
- **Sonucu gösteren yer olmalı.** Kozmetiğin değeri görünmesinden gelir. Oyun içi kamera karakterin yalnız ayağını gösteriyorsa şapka satılmaz. Örnek oyunda bu yüzden ana ekranda yürüyen karakter ve bitişte kameranın geri çekildiği bir sahne kuruldu.
- **Satışsız koleksiyon da seçenektir.** Reklam, satın alma ve hesap olmayan oyunlarda yıldız eşikleriyle açılan kozmetik ödüller (ör. kesede biriken taşlar) aynı ölçü ve kuralı koruyarak ilerleme motivasyonu verir.

## 2. Kazanma ve harcama

Tek oyun parası kullan. İki para birimi küçük ekipte iki kat hata demektir.

| Kaynak | Örnek değer | Neden |
| --- | --- | --- |
| Bölümü ilk bitirme | 20 | Ana gelir, bir kez |
| Her yeni yıldız | 10 | Tekrar oynamaya sebep, bir kez |
| Günün bölümü | 40 | Geri dönme sebebi, günde bir kez |
| Tekrar | 3 | Boşa gitmiş hissi vermez ama para basmaz |

Örnek oyunda bütün bölümleri üç yıldızla bitirmek yaklaşık 10.000 verir. Oyun parasıyla alınan eşyanın toplamı 60.900'dür. Yani bedava oyuncu kabaca **altıda birini** yalnız bölümlerden açar, gerisi günlük oyun ya da satın almayla gelir **[varsayım: doğru oran bilinmiyor, yayın sonrası ayarlanacak]**.

Kural: önce kazancın toplamını ve harcamanın toplamını koddan hesaplayan bir test yaz, sonra fiyat koy. Eşya ekledikçe oran sessizce bozulur.

## 3. Eşya kataloğu

- **Kalıp × boya.** Bir model (kalıp) ve sekiz renk yuvası tut. Rengi modele gömme, çizimde ver. Az sayıda kalıptan çok eşya çıkar ve yeni eşya bir satır veri olur.
- **Üç fiyat basamağı yeter** (örnek: 250, 700, 1.500). Basamaklar oyuncunun "bir iki bölüm", "bir akşam", "bir hafta" diye ayırabileceği uzaklıkta olsun.
- **Birkaç eşya baştan bedava** olsun ki dolap boş açılmasın ve giydirme öğrenilsin.
- **Almadan denensin.** Karakter eşyayı dolapta giyer, satın alma sonra gelir.
- **Yalnız parayla alınan eşyayı tema seti olarak topla** ve oyun parasıyla alınanlardan görünür biçimde ayır.
- **Tuval tarayıcıda pahalıysa** kalıbı ilk giyildiğinde kur, açılışta değil.
- **"Her şey" paketi** o günkü listeyi kapsar. Sonradan eklenen eşya kendiliğinden pakete girmesin: kataloğa `later` işareti koy, ürün metnine de yaz.

## 4. Ürün listesi

**Eşya çok, mağaza ürünü az.** Her mağaza ürünü ayrı ad, açıklama, fiyat, ülke seçimi ve inceleme resmi ister. 137 eşya için 137 ürün açma. Örnek oyun 22 ürünle çıkıyor:

| Tür | Fiyat bandı (USD) | Not |
| --- | --- | --- |
| Oyun parası, 5 boy | 0,99 – 19,99 | Büyük boyda birim fiyat düşer |
| Başlangıç paketi | 2,99 | Bir kez satılır |
| Tema seti | 3,99 | 4–5 özel parça |
| Özel yol arkadaşı ya da karakter | 1,99 – 2,99 | Tek başına |
| Beklemeden aç bileti | 5,99 | Bütün dünyalar hemen açılır, bedava yolu kapatmaz |
| Büyük paket | 24,99 | O günkü her şey |

- **Kullanıcı onaylamadan ürün ya da fiyat açma.** Ürün kimliği silinse bile yeniden kullanılamaz.
- Ürünleri tek veri dosyasında tut (kimlik, tür, fiyat, iki dilde ad ve açıklama, inceleme notu, inceleme resmi). Oyundaki dükkân listesini ve mağaza listesini bir test karşılaştırsın.
- **Mağazada karşılığı olmayan hiçbir şeyi oyuna yazma.** İncelemede "satın alma çalışmıyor" reddinin en kısa yolu budur.

## 5. Dükkân ekranı

- Fiyatı yalnız mağazanın verdiği yerelleştirilmiş metinle göster. Elle yazılan "$1.99" başka ülkede yanlıştır.
- Fiyatı gelmeyen ürün basılamaz dursun. Fiyatları dükkân açılınca değil **uygulama açılırken** iste.
- Dörtten çok ürün varsa raflara ayır. Alttaki sabit çubuk çentikli telefonda fiyatı örtebilir, gerçek boyutlarda ölç.
- Bekleyen, iptal edilen, engellenen ve başarısız satın almanın ayrı cümlesi olsun. "Bekleyen" (ebeveyn onayı gibi) hata değildir.
- "Satın almaları geri yükle" görünür olsun.
- Tarayıcı ya da deneme sürümünde dükkânın üstüne açıkça "Deneme, gerçek satın alma yok" yaz.

## 6. Cüzdan

Bakiyeyi tek sayı olarak saklamak iki telefonda, yeniden kurulumda ve iadede bozulur. Bunun yerine:

- **Yalnız büyüyen sayaçlar.** Her kurulum kendi `earned` ve `spent` sayısını tutar. Birleştirirken kurulum başına büyük olan alınır, sonra toplanır. İki cihaz hangi sırayla birleşirse birleşsin sonuç aynıdır.
- **Satın almalar işlem numarasıyla küme olarak** durur. Aynı işlem iki kez gelirse bir kez sayılır. İade edilen işlem silinmez, `revoked` işaretlenir ve payı düşülür.
- **Bir kez satılan paket** iki işlemle gelirse bile parası bir kez sayılır.
- **Bakiye eksiye inerse** 0 göster, sonraki kazançla kapansın.
- **Önce yaz, sonra kapat.** Satın alma diske yazılmadan mağaza işlemini bitirme. Yazma başarısızsa işlem açık kalır ve sonraki açılışta yeniden gelir.
- **Bozuk dosyayı silme**, kenara koy ve yenisini aç. Yedekten başka telefona dönen kurulum yeni bir kimlik alsın.
- **Sahiplik kararını web sayfası vermez.** Sayfa yalnız uygulamaya sorar. Sayfadaki kayıt değiştirilse de parayla alınan eşya açılmaz.

[Web motorunun](web-motoru.md) `game/purse.js` ve `iOS/Purse.swift` dosyaları bu modeli uygular, `test/purse.cjs` ikisini aynı senaryolardan geçirip bakiyeleri karşılaştırır.

## 7. App Store ile konuşma

- StoreKit 2: açılışta bitmemiş işlemleri ve sahiplikleri tara, `Transaction.updates` dinleyicisini satın almadan önce kur, doğrulanmamış işlemi sayma.
- Tüketilen ürünün (oyun parası) işlemini cüzdana yazdıktan sonra bitir. Tüketilmeyen ürün geri yüklemeyle yeniden gelir.
- Simülatörde gerçek satın alma denemesine güvenme. Yayından önce TestFlight'ta gerçek bir deneme alımı yap: al, iptal et, sil ve yeniden kur, geri yükle, çevrimdışı dene. Bunu yapmadan "satın alma çalışıyor" deme.
- **Gelir/satış sayacı (RevenueCat gözlemci kipi):** Satış ve sahipliği StoreKit 2 + kendi cüzdanın yönetiyorsa RevenueCat yalnızca satış sayacı olarak yanına bağlanabilir (`purchasesAreCompletedBy: .myApp`, `storeKitVersion: .storeKit2`). İlk satın almaya kadar başlatma ki hiç alım yapmayan oyuncunun verisi dışarı gitmesin; simülatördeki sahte alımları sayma; bağlantı kesintisinde birkaç gecikmeli tekrar (`0, 8, 60 sn`) dene. Eklendiğinde gizlilik etiketinde satın alma geçmişi ve IP'den ülke bilgisini, ayrıca gizlilik sayfası metnini güncellemeyi unutma.
- Yayın ve inceleme tuzakları için [iOS yayın rehberine](ios-yayin.md) geç.

## 8. Ödüllü reklam

- **Yalnız oyuncu isterse.** Düğmeye basılmadan reklam başlamaz, zorunlu araya girme yoktur.
- Uygulama "hazır" demedikçe düğmeyi hiç gösterme. Basınca açılmayan reklam düğmesi, düğme olmamasından kötüdür.
- Ödülü yalnız **sonuna kadar izlenen** film verir. İptal ve hata ayrı durumlardır. Kapanış bildirimi hiç gelmeyen reklam için üst zaman aşımı (ör. 300 sn) koy; 12 saniyeden geç gelen reklam yanıtını da çöpe atma, bir sonraki istek için sakla.
- Günlük üst sınır koy (örnek: 8). Uygun yerler: bir kez devam etme, bitişte kazancı ikiye katlama, özel eşyayı bir bölümlüğüne ödünç alma.
- Reklamla devam edilen bölüm rekor yazmasın, yalnız "bitirdin" yıldızını versin.
- Reklam kitini ancak ilk istekte başlat ve kişiselleştirmeyi/takibi başlatmadan önce kapat. Hiç reklam izlemeyen oyuncunun verisi hiçbir yere gitmez.
- **İzin penceresi sözüne sadık kalsın:** Arayüz "yalnızca izninle başlar" diyorsa reklam SDK'sı seçimden önce başlatılmamalı; onay ve ret durumlarının ikisini de simülatörde sına **[ölçüldü]**.
- **Kimlik yoksa derleme dursun:** Reklam kimliğinin `.env` ya da yapılandırmadan okunmaması yüzünden uygulamanın sessizce reklamsız yayına gitmesi gerçek bir tuzaktır **[ölçüldü]**. Reklamlı sürümde kimlik eksikse derleme başarısız olsun.
- Kendi gerçek reklamını izlemek yasaktır. TestFlight, simülatör, hata ayıklama derlemesi (`DEBUG`), `sandboxReceipt` veya `embedded.mobileprovision` varsa test reklamı kullan; yalnız App Store sürümünde gerçek reklam iste. Yayından sonra ilk iş panelden gerçek gösterim geldiğini doğrula, yoksa makbuz ayrımı yanlış çalışıyor olabilir ve oyun sessizce gelir üretmez.
- **SDK çakışmasına dikkat:** Reklam SDK'sı ile analiz SDK'sının (ör. Unity Ads 4.22 ile Google Analytics 12.19–13.2) soğuk açılışta aynı anda kimlik istemesi iş parçacığı yarışıyla uygulamayı düşürebilir **[ölçüldü]**. Gerekmeyen analiz SDK'sını çıkar; ikisi birlikteyse başlatmayı sırala ve soğuk açılışı tekrarlı test et.
- **Reklam kitinin bedeli yalnız boyut değildir:** gizlilik etiketi, yaş soruları ve inceleme de ağırlaşır. İlk sürümde reklam kapalı kalacaksa kiti de çıkar. Yayın sonrasında reklam ağında `app-ads.txt`, mağaza kimliği (Store ID) bağlantısı ve ödeme profili tamamlanmadan ödeme alınamaz.

## 9. Testler

| Senaryo | Beklenen |
| --- | --- |
| Aynı işlem iki kez gelir | Bir kez sayılır |
| Geri yükleme | Oyun parası vermez, eşyayı geri verir |
| İade | Eşya ve parası düşer, bakiye 0'ın altında görünmez |
| İki kurulum farklı sırayla birleşir | Aynı bakiye |
| Yazma başarısız | İşlem kapanmaz |
| Kazanç ve fiyat toplamı | Tasarladığın oranda |
| Oyundaki ürün listesi ile mağaza listesi | Birebir aynı |
| Sayfadan sahte sahiplik | Uygulama tarafında geçersiz |

Uygulama tarafındaki cüzdanı telefon açmadan sınayabilirsin: Swift dosyasını bilgisayarda derleyip komut satırı testi çalıştır. Motorda hazır örneği vardır.

## 10. Yayın sonrası

İlk 14 gün şu sırayla bak: kurulum sayısı, 1. ve 7. gün dönüş, ödeyen oranı, hangi ürün satıyor. Dönüş düşükse ilk 20 bölümü, kurulum düşükse vitrini ve tanıtımı, dönüş iyi ama satış yoksa fiyat ve dükkânı düzelt. Yeni içerik bundan sonra gelir. Aynı anda tek şeyi değiştir, yoksa neyin işe yaradığı anlaşılmaz.

Bölüm ve zorluk için [bölüm ve kural tasarımı](bolum-kural.md), dükkân ekranının görünüşü için [vitrin ve oyun UI](vitrin-ui.md). Kaynak kartları ve sabit revizyonlar [repo kataloğunda](repo-katalogu.md).
