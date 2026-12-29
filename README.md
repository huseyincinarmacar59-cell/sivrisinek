<img src="logo/ikon-512.png" width="120" alt="Sivrisinek logosu">

# Sivrisinek

Birinci şahıs 3D sivrisinek oyunu. Mahalle ilaçlandı, geriye bir sen kaldın. Ev ev gez, damarı bul, kanı em, tokattan kaç, sabah gazetesine çık.

Şu an ilk üç bölüm var: Son sinek, Söylenti, Efsane.

Oyna: https://huseyincinarmacar59-cell.github.io/sivrisinek/

## İki mod

- **Hikaye:** bölümler, görevler, gazete, gece ve gündüz.
- **Tycoon:** hikaye ve görev yok. Birini ısır, evi senin olsun, sinek yerleştir, sürün kan toplasın. Yeni sokaklar aç; oyun kapalıyken de kan birikir.

Her modun kaydı ayrıdır ve tarayıcıda durur, iki eski yedeği de tutulur. Ayarlar'dan dosyaya indirip başka cihazda yükleyebilirsin.

## Gece ve gündüz

- Gece: hikaye, görevler ve altı ev.
- Gündüz: serbest kasma. İnsanlar dışarıda, kan 1.5 kat. Kaldırımda yürüyenler, bahçe çayı, çiçek özü, su birikintilerine yumurta, sürüyü ava yollama. Güneş yorar, yüksekte kuş kapar, bahçe aralarında örümcek ağı var. İstersen atlayıp geceye geçersin.
- Hikaye bitince her biri daha zor olan sonsuz mahalleler açılır.

## Kontroller

| | PC | Telefon ve iPad |
|---|---|---|
| Uçmak | W A S D, E yüksel, Q alçal, Shift hızlan | Sol çubuk, Yüksel, Hızlan |
| Bakmak | Fare | Ekranı kaydır |
| Konmak | Sol tık ya da boşluk | Kon |
| Damar bulmak | Konunca fareyi gezdir, nabzı dinle | Konunca parmağını kaydır |
| Emmek | Sol tıkı basılı tut | Em düğmesini basılı tut |
| Kaçmak | W ya da sağ tık | Uç |

## Bilgisayarda çalıştırmak

Kurulum yok. Klasörde `python -m http.server` çalıştır, tarayıcıda `http://localhost:8000` aç.

## Dosyalar

- `js/oyun.js` döngü, uçuş, damar bulma, yuva, kontroller
- `js/dunya.js` sokak, evler, eşyalar
- `js/gunduz.js` gündüz: güneş, kuş, örümcek, birikintiler, çiçekler
- `js/tycoon.js` Tycoon ekonomisi
- `js/kayit.js` kayıt, yedek, dosyadan yükleme
- `js/insan.js` insanların davranışı, tokat, raket, terlik, sprey
- `js/efekt.js` yansıma, bloom, renk ayarı, deri ve damar çizimi
- `js/ses.js` sesler
- `js/hikaye.js` bölümler, mahalleli, görevler, gazete metinleri
- `js/oyala.js` yüklenirken oynanan küçük sinek
- `assets/h/` telefon için hafif modeller

## Kullanılan hazır içerik

- İnsanlar ve animasyonlar: Microsoft Rocketbox, MIT (`LISANS-Rocketbox.txt`)
- Sivrisinek, koltuk, sandalye, lamba, vazo, fincan, puf, bitki, araba: Khronos glTF Sample Assets, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Sivrisinek: Loïc Norgeot, Geoffrey Marchal, Sketchfab. Mobilyalar: Wayfair. Araba ve diğerleri: Eric Chadwick, Darmstadt Graphics Group. Küçültüldü ve düzenlendi.
- Ağaç: Babylon.js Assets, CC BY 4.0
- Bazı dokular ve oyun motoru: three.js, MIT. Asfalt: Poly Haven, CC0
- Sesler: freesound.org kayıtları, CC0 (jamesrodavidson, therabidfrog, rayjensen, Erik Pritzens, timgormly, kyles, life_interconnected, Mydo1, AlaskaRobotics, keithpeter, urupin)
- Kuş, örümcek ve ağ bu proje için kodla çizildi
- Logo yazı tipi: Outfit, OFL
