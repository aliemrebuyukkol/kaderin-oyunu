# Atıflar

Motorun kodu bu şablon için yazıldı. İçindeki tek alıntı kod parçası aşağıdaki ton eğrisidir. Oyununu dağıtırken bu dosyayı ya da içindeki MIT metnini yanında taşı.

## ACES ton eğrisi uyarlaması

`engine/passes.js` içindeki `curve()`, Stephen Hill'in ACES uyarlamasının sayılarını kullanır. Kaynak: [BakingLab/ACES.hlsl](https://github.com/TheRealMJP/BakingLab/blob/master/BakingLab/ACES.hlsl), MJP ve David Neubelt, MIT. 26 Aralık 2026'da kaynağından okundu.

```text
MIT License

Copyright (c) 2016 MJP

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Yayımlanmış yöntemler

Kod alınmadı, formül kullanıldı:

- Aralıklı gradyan gürültüsü (`ign`): Jorge Jimenez.
- Ortam ışığı için tablo yerine geçen yaklaşım (`light.js`, "split-sum"): Brian Karis, Dimitar Lazarov'un çalışmasından.
- GGX dağılımı ve yüksekliğe bağlı gölgeleme: Walter ve diğerleri, Eric Heitz.

## Varlıklar

- `effects.wav` ve `brook.m4a`, `tools/build_sounds.py` ile formülden üretildi. Örnek ya da indirme yoktur.
- Zemin, malzeme ve gökyüzü dokuları ilk açılışta gölgelendiriciyle boyanır. Şablonda resim dosyası yoktur.
- Yazı tipi olarak cihazın kendi yazı tipi kullanılır. Bir yazı tipi eklersen lisans metnini de ekle.
