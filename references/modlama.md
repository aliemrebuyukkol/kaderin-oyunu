# Mod geliştirme

Universal Modder'ı, kullanıcı oyuna ilişkin yetkili modlama istemişse, motor/sürüm tespiti, belgelenmiş mod API'si ve dağıtım seçenekleri için kaynak olarak kullan. Önce oyunun geliştirici belgelerini, atölye/SDK koşullarını ve hedef sürümünü incele. Açık mod API'si, izin verilen veri dosyası veya kullanıcıya ait proje yolu seç. Universal Modder'ın farklı yetkiler gerektiren örneklerini varsayılan uygulama olarak alma.

1. Oyun sürümü, mod yükleyicisi/SDK, hedef işletim sistemi, modun değişiklik sınırı, gerekli izin ve geri kaldırma yolunu belirle. Anti-cheat, erişim kontrolü, DRM atlatma, hile ve yetkisiz çevrimiçi değişiklik içeren yolları kapsam dışında tut.
2. Ayrı çalışma kopyası veya test kaydı kullan. Mevcut kayıt, config ve mod listesi için güvenli yedek al. Varsayılan profil yerine izole profil seç. Oyun yükleyicisine, süreçlere ya da yayına ilişkin ayrı yetki gerektiren işlemleri kendi yetki sınırında tut.
3. Önce minimum değişikliği test et. Oyunun desteklediği yerel ortamda temiz açılış, modun görünür etkisi, kapanış, kaldırma, temiz yeniden açılış ve gerekiyorsa eski kayıtla uyumluluğu doğrula.
4. Modun kendi kodunu, kullanıcıya ait varlığı veya dağıtımına izin verilen yama biçimini paketle. Hedef oyun dosyalarını, ticari varlıkları, gizli veriyi veya decompile dökümlerini paketten çıkar. Sürüm, bağımlılık, etkinleştirme, kaldırma ve uyumluluk bilgisini teslim et.

Oynanış ve paket doğrulaması için [test ve teslimi](test-teslim.md) kullan. Repo, incelenen revizyon ve lisans [repo kataloğunda](repo-katalogu.md).
