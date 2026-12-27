# Kural, bölüm ve zorluk sistemi

Çok bölümlü bir oyunda bölümlerin gerçekten farklı oynanması, hepsinin geçilebilir olması ve bunun elle değil testle kanıtlanması için bu rehberi kullan. Dersler 200 bölümlük, 16 dünyalık bir adım atma oyunundan (bundan sonra "örnek oyun") çıkarıldı. Çalışan küçük örneği [web motorunun](web-motoru.md) içindedir.

Kanıt işaretleri: **[ölçüldü]** testte ya da cihazda görüldü, **[bot]** yalnız benzetim, **[varsayım]** gerçek oyuncuyla sınanmadı.

## İçindekiler

1. Çekirdek eylem
2. Kural sözleşmesi
3. Oyun aileleri ve çeşitlilik
4. Bölüm tarifi ve dizilim
5. İlerleme, yıldız ve bağışlama
6. Zorluğu ölçmek
7. Adalet: çizilen ile yargılanan
8. Yeni kural ekleme sırası

## 1. Çekirdek eylem

- **Zorluğu karardan çıkar, dokunma sayısından değil.** Örnek oyunun ilk sürümünde sağ ve sol ayak sırayla dokunarak atılıyordu ve kullanıcı "çok kolay" dedi. Ayak kendiliğinden ilerleyip oyuncu yalnız yönü ve atlayışı seçince aynı sahne oyun oldu. Yeni bir mekanikte önce şunu sor: oyuncu hiçbir şey yapmazsa ne olur? Cevap "yine geçer" ise eylem daha karar değildir.
- **Boş duran oyuncu bitirememeli.** Bunu test yap: girdi vermeyen koşu her bölümde erken bitsin. Bir bölüm bu testten geçmiyorsa oynanmıyordur.
- **Kuralı saniyeye değil adıma ya da tura bağla.** Dalga, ışık, hareketli engel "üçüncü adımda" değişsin. Mola, düşük kare hızı ve otomatik test o zaman aynı sonucu verir. Geri sayım sayacı koymadan da baskı kurulabilir: sürekli ilerleyen ayak zaten zaman baskısıdır.
- **Sabit adımla hesapla.** Oynanış 1/120 saniyelik sabit adımla ilerlesin, savrulma gibi ivmeli kurallar onu da bölsün. 30, 60 ve 120 karede aynı girdinin aynı yere bastığını test et **[ölçüldü]**.
- **Çok parmaklı harekete tek el seçeneği ekle.** Çift parmak gerektiren eylemde ayarlardan tek elle oynama seçeneği ver, fareyle oynarken kendiliğinden aç.

## 2. Kural sözleşmesi

Her kural tek yerde, tek biçimde tanımlansın. Örnek oyunda bir kural şunları verir:

| Alan | Ne işe yarar |
| --- | --- |
| aile | Çeşitlilik testinin okuduğu oyun türü |
| dizilim | Bir sıraya hangi taşların, engellerin, işaretlerin geleceği. Yalnız verilen zar üretecini kullanır |
| izinli yerler | O sırada basılabilecek kutular. **Oyuncu, otomatik oyuncu, tanıtım karakteri ve testler aynı listeyi okur** |
| yargı | Basılan yerin doğru olup olmadığı ve yanlışsa nedeni |
| çizim ve ses | Görüntü yargının okuduğu aynı sayılardan kurulur |
| tek cümle | Oyuncuya kuralı anlatan metin, bütün dillerde |

**Neden:** Kuralın bilgisi iki yerde durursa er geç ayrılır. Örnek oyunda bütün yeni kurallar, izinli kutuları döndürdükleri için otomatik oyuncu, zorluk ölçümü ve ana sayfadaki karakter tarafından kendiliğinden oynandı.

Seçim kurallarında iki ek şart koy:

- Erişim içinde **en az bir doğru ve bir yanlış** yer olsun. Tek taş kalan sırada seçim yoktur.
- Doğru olan hep dışarıda ya da hep içeride kalmasın. Oyuncu bakmayı bırakır. Örnek oyunda doğru yerin dışarıda kalma payı %28 ile %72 arasında tutulur **[ölçüldü]**.

Bir önceki basışa cevap veren kurallarda (basınca kayan taş gibi) önceki ayağın **her** olası yerinden devam edilebildiğini dene. Bot hep iyi yere bastığı için bu açığı göstermez.

Metin ya da harf seçtiren kurallarda (ör. yerdeki harflerle kelime yazma) yanlış seçenek yalnızca aksanı farklı aynı harf olmamalıdır (`NFC` normalizasyonu + taban harf ayrımı); kural cümlesindeki hedef kelimeyle sahaya düşen harflerin aynı kaldığını her dilde test et **[ölçüldü]**.

Ortamın kendi huyu varsa (gezen kedi, çizgi silen dalga, kaygan buz, sönen sokak lambası) şu üç adalet kuralını test et **[ölçüldü]**:

- Huy önceden görünür olmalı ve oyuncunun o an istediği atlayışı/hamleyi beklerken değiştirmemeli.
- Hareketli engel geçilemeyecek kadar çok sırayı üst üste kapatmamalı ve oyuncunun durduğu ya da taşın bulunduğu kareye oturmamalı.
- Yanıp sönen ışık saniyede 3'ün çok altında yavaş değişmeli (flaş güvenliği).

## 3. Oyun aileleri ve çeşitlilik

"Farklı görünen" ile "farklı oynanan" aynı şey değildir. Her kurala bir aile ver:

| Aile | Oyuncunun yaptığı iş | Örnek |
| --- | --- | --- |
| D dar yer | Hassas nişan | İnce taşlar, dar kalas |
| K kaçınma | Yol üstündekini görüp sakınma | Uyuyan kedi, ıslak beton |
| S seçme | Doğrusunu ayırt etme | Yalnız beyaza, yalnız gölgeye bas |
| A atlama | Doğru anda ek eylem | Su birikintisi, eksik tahta |
| G görme ve hatırlama | Örtülen ya da sönen bilgiyi akılda tutma | Yaprak altındaki çizgi, yanıp sönen ışık |
| R sürüklenme | Dış etkiyi karşılama | Rüzgâr, buz, yürüyen bant |
| Z zaman kollama | Değişen durumu bekleme | Dalga, ışıklı karolar |

Bunu istek olarak bırakma, test yap:

- Aynı aile art arda en çok 2 bölüm sürer.
- Her dünyada en az 3 aile vardır.
- Art arda iki bölümün **kural + hava + hedef** üçlüsü aynı olamaz.
- Her yeni dünya, daha önce hiç görülmemiş kurallara dayanan bölümler getirir (örnek oyunda en az 8).
- Dünya ritmi: ilk 3 bölümden ikisi yeni kuralı öğretir, 7. bölüm şaşırtır, 12. bölüm ilkinden en az 1,5 kat uzun bir finaldir.

Örnek oyunun 200 bölümündeki dağılım: S 37, K 32, D 31, Z 30, R 30, G 21, A 19.

**Birleştirilmiş bölümler.** Uzun oyunda bıkkınlığı kırmak için iki dünyanın kuralını aynı adımda birleştiren "bayram" bölümleri işe yarar. Her kural çifti birlikte döşenemez, bazı aramalar saniyeler sürer. Çifti önce ölç, sonra yaz. Zaten dar olan hedefin üstüne ikinci tehlike koymak yavaş ve sinir bozucu olan türdür.

## 4. Bölüm tarifi ve dizilim

**Tarif elle, dizilim tohumla.** Bölümün adı, tek cümlesi, kuralı, hedefi, havası, uzunluğu ve temposu elle yazılan veridir. Taşların yeri sabit tohumlu zarla döşenir. Elle yazılan kısım yaratıcılığı, tohum tekrarlanabilirliği sağlar.

Dizilimde uyulacaklar:

- Her sıra bir öncekinden **ulaşılabilir** olsun. Döşerken basılabilecek her iyi yerin bir devamı var mı diye bak, yoksa önceki sırayı yeniden döşe. Yalnız "bir çözüm var" demek yetmez: oyuncu doğru basıp çıkmaza girerse oyun haksızdır.
- **Aramayı oyuncuya bekletme.** Örnek oyunda bir bölümün döşenmesi bilgisayarda 2,1 saniye sürdü ve başlatma dokunuşu dondu **[ölçüldü]**. Çözüm: hangi denemenin tuttuğunu derleme sırasında dosyaya yaz, oyunda yalnız o denemeyi oynat. Kural değişince bu dosyanın eskidiğini bir test söylesin.
- Yeni her bölümün **ilk açılış süresini** ölç.
- Kayıtlı bölümleri değiştirme. Yeniden düzenleme (refactor) öncesinde eski dizilimleri dosyaya al, sonrasında taş taş aynı kaldığını test et.

**Sunucusuz günlük bölüm ve paylaşılabilir kod.**

- **Günün bölümü** yalnızca yerel tarihten ve sabit tohumdan üretilirse sunucu gerekmez ve o gün herkeste aynı çıkar. Yaz saati (DST) geçişinde gün atlamadığını, art arda günlerin tekrara düşmediğini ve yayımlanmış ilk günlerin sabit kaldığını testle kilitle: üretim işlevi değişirse yayımlanmış günlerin sözü bozulur **[ölçüldü]**.
- **Paylaşılabilir bölüm kodu** ile oyuncu çizimi sunucusuz paylaşılır: dizilimi, ortamı ve yıldız sayısını sesli harfsiz, karışan karakterlersiz kısa bir koda (ör. 6 işaret + hata denetimi) sıkıştır. Ad ya da serbest yazı taşımadığı için UGC moderasyon ve gizlilik yükü doğmaz. Gelen mesajın içinden kodu ayıklamayı ve yanlış tuşlanan kodların geçersiz sayıldığını test et **[ölçüldü]**.
- Oyuncunun çizdiği ya da kodla açtığı bölümlerin yıldızları kendi ayrı anahtarında dursun, ana dünyaların ilerlemesine karışmasın.

**İçerik üretim ritmi.** Önce tek bir örnek dünyayı baştan sona bitir, kullanıcıya oynat, sonra çoğalt. Örnek oyunda 12 bölümlük ilk dünya bütün sistemi zorladı, kalan 188 bölüm aynı sözleşmeyle yazıldı.

## 5. İlerleme, yıldız ve bağışlama

- **Üç yıldız üç ayrı beceri olsun:** sona ulaşmak, bölümün hedefini tutturmak, yeterince kusursuz adım. "Hatasız bitir" gibi ilk yıldızın aynısı olan hedef koyma. Yıldızları bit maskesi olarak sakla ki sırayla değil ayrı ayrı kazanılabilsin.
- **Bir zor bölüm yolu kapatmasın.** Sıradaki 3 bölüm açık olsun. Dünyalar toplam yıldızın yarısıyla açılsın (örnek oyunda dolu dünya başına 36 yıldızdan 18'i).
- **Yeni dünyanın ilk bölümü bir hatayı bağışlasın**, bir kez bitirilene kadar. İlk bölümde botların bitirme oranı %55'ten %87'ye çıktı **[bot]**.
- **Fiyat ya da eşik değişince eski hakkı koru.** Araya bölüm eklemek sonraki dünyaların yıldız bedelini yükseltir. Daha önce açılmış ya da oynanmış dünya açık kalmalıdır. Bunu taşıma koduna ve teste yaz.
- **Kaybı kısa tut.** Yanlış basışta neden yandığını tek cümleyle göster, yeniden deneme tek dokunuş olsun.

## 6. Zorluğu ölçmek

Otomatik oyuncu iki iş görür, karıştırma:

1. **Kusursuz oyuncu** her bölümün bitirilebildiğini ve üç yıldızın alınabildiğini kanıtlar.
2. **İnsan benzeri botlar** (acemi, orta, dikkatli) zorluğu tahmin eder. Tepki gecikmesi, nişan hatası ve parmağın hareket süresi verilir, bölüm başına en az 100 koşu yapılır.

Botları güvenilir tutmak için:

- Bot, elinin titremesi kadar taşın kenarından uzağa nişan alsın. Örnek oyunda bot sabit 2,5 cm içeriye nişan aldığı için fazla karamsar sayı üretti: düzeltince %38 görünen bölüm %55 oldu **[bot]**.
- Sis, gece, örtülen görüntü ve hafıza botlarda kolay görünür. Bu bölümler insana sayının gösterdiğinden zordur.
- Bot sayısını kullanıcıya "benzetim" diye söyle. Gerçek oyuncunun yorumu her zaman üstündür.
- Bir bölümü kolaylaştırmak için **önce taşı genişlet ya da tempoyu yavaşlat**. Sırayı oyuncunun doğal adımından uzun yapmak kolaylaştırmaz, zorlaştırır **[bot]**.
- **Yapay rakip ve maç dengesi:** Maç kipinde yapay rakibin becerisi yer başına tek bir sabit sayı olsun; skora göre gizlice değişmesin (gizli dengeleme/lastik bant yok). Eşit eller arasında yüzlerce maç benzetimiyle başlama ya da ev avantajının adil kaldığını ölç **[bot]**.

## 7. Adalet: çizilen ile yargılanan

- **Engel yargılandığı büyüklükte çizilsin.** Modeli yargı yarıçapına ölçekleyen tek bir işlev kullan ve bütün türleri testte karşılaştır. Örnek oyunda yengeç ve balık önce iki kat geniş çizilmişti **[ölçüldü]**.
- **Otomatik oyuncuyla çekilen resim hatayı göstermez**, çünkü bot hep iyi basar. Her yeni kural için üç resim daha çek: yanlış basış, engele en yakın doğru basış, bitiş sahnesi.
- **Nesneler karakterin içinden geçmesin**, sıra yargılandıktan sonra da. Yuvarlanan ve alçak nesneler için ayağın yolunda olup olmadığını soran ortak bir işlev kullan.
- **Oynanış çizgisi görüntü için feda edilmez.** Işık ya da doku değiştiğinde çizginin zeminden farkı eski sürümün altına düşmesin. Sayı olarak ölç.
- **Çizgi, işaret ve su zeminin kendi malzemesi olsun**, üstüne konan ayrı bir resim değil. Üstüne konan çizgi ayakkabının ve yaprağın üstünden geçer; örnek oyunda kullanıcının ilk şikâyetlerinden biri buydu.
- **Yönü ters çeviren kurallar** yalnız girdinin girişinde uygulansın. Yargı hep gerçek yeri görsün, yoksa iki kez ters çevrilir.

## 8. Yeni kural ekleme sırası

1. Ailesini ve tek cümlesini yaz. Cümle bir satıra sığmıyorsa kuralı sadeleştir.
2. Dizilimi ve izinli yerleri yaz, kusursuz botla bitir.
3. Boş duran oyuncunun kaldığını, seçimde yanlışın da erişimde olduğunu test et.
4. Çizimi aynı sayılardan kur. Yanlış basış, en yakın doğru basış ve bitiş resimlerine bak.
5. İnsan benzeri botla zorluğu ölç, gerekirse genişliği ya da tempoyu ayarla.
6. Hareket varsa art arda karelerde izle, durağan resim yetmez.
7. Çeşitlilik testini çalıştır, açılış süresini ölç.

Tasarım ve kapsam kararları için [tasarım ve üretim](tasarim-uretim.md), kanıt biçimi için [test ve teslim](test-teslim.md) rehberine geç. Kaynak kartları ve sabit revizyonlar [repo kataloğunda](repo-katalogu.md).
