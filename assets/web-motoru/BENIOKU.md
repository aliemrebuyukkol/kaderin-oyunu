# Dere Taşları: web oyun motoru ve örnek oyun

Yalın JavaScript ve WebGL2. Kurulacak paket yoktur, `index.html` doğrudan tarayıcıda açılır.

```bash
python3 pack.py
```

Bu komut her şeyi tek dosyaya koyar: `game.html`. Ağ gerektirmez, iPhone kabuğu da bu dosyayı açar.

**Oynanış:** top taştan taşa kendisi seker. Parmağını sürükleyip ineceği yeri seçersin, dokununca bir taş öteye sıçrar. Bilgisayarda sol ve sağ ok, boşluk, Esc.

## Değiştirmek için

1. Kural: `game/rules.js`, hesap: `game/hop.js`, bölümler: `game/stages.js`
2. Görüntü: `game/lands.js` (zemin), `game/things.js` (nesneler), `game/scene.js` (durumdan sahneye)
3. Metin: `game/words.js` · Dükkân: `game/shop.js` · Kayıt adı: `STORE`, `game/purse.js`
4. Sesler: `tools/build_sounds.py` (numpy ve scipy ister)
5. Kimlik ve sürüm: `Settings.xcconfig`

`engine/` klasörü oyundan habersizdir ve çoğu oyunda değişmez. Her dosyanın başında sözleşmesi yazar. Yeni bir `game/*.js` dosyası eklersen `index.html` içine de satırını ekle.

## Testler

```bash
node test/all.cjs
```

Tarayıcı testleri Playwright ve Chrome kullanır: `PLAYWRIGHT=/yol/playwright-core`, gerekirse `CHROME=/yol/chrome`. Bulunmazsa `NOT RUN` yazar.

## iPhone

Simülatörde denemek için önce `python3 pack.py iOS/Game.html`, sonra Xcode'da `Game` şemasını çalıştır. TestFlight için `Settings.xcconfig` içini doldur, ikonu ekle, `zsh tools/testflight.sh archive` çalıştır. Hesap anahtarı dosyalara yazılmaz, nasıl verileceği `tools/asc.py` başında yazar.

Atıflar: `ATIFLAR.md`.
