<img src="logo/ikon-512.png" width="120" alt="Sivrisinek logosu">

# Sivrisinek

Birinci şahıs 3D sivrisinek oyunu. Bir kasaba, 40 bina, 405 kişi ve sen. Nereye nasıl girileceğini kimse söylemez.

Oyna: https://huseyincinarmacar59-cell.github.io/sivrisinek/

## İki mod

- **Açık dünya:** yuvarlak bir kasaba. Evlere kendi yolunu bul, kan em, çatıdaki yuvana götür, sineğine parça tak: jet motoru, matkap, kask, disko topu, sahte bıyık ve dahası. İnsanlar seni adım adım fark eder, kaybedince arar.
- **Tycoon:** hikaye ve görev yok. Birini ısır, evi senin olsun, sinek yerleştir, sürün kan toplasın. Yeni sokaklar aç; oyun kapalıyken de kan birikir.

Her modun kaydı ayrıdır ve tarayıcıda durur, iki eski yedeği de tutulur. Ayarlar'dan dosyaya indirip başka cihazda yükleyebilirsin.

## Kontroller

| | PC | Telefon ve iPad |
|---|---|---|
| Uçmak | W A S D, E yüksel, Q alçal, Shift hızlan | Sol çubuk, Yüksel, Hızlan |
| Bakmak | Fare | Ekranı kaydır |
| Konmak | Sol tık ya da boşluk | Kon |
| Tende yürümek (açık dünya) | W A S D | Sol çubuk |
| Damar bulmak (Tycoon) | Konunca fareyi gezdir, nabzı dinle | Konunca parmağını kaydır |
| Emmek | Sol tıkı basılı tut, bastıkça derine iner | Em düğmesini basılı tut |
| Saçma parça | F | Sağdaki düğme |
| Kaçmak | Sağ tık ya da E (Tycoon'da W da olur) | Uç |

## Bilgisayarda çalıştırmak

Kurulum yok. Klasörde `python -m http.server` çalıştır, tarayıcıda `http://localhost:8000` aç.

## Dosyalar

- `js/oyun.js` döngü, uçuş, damar bulma, yuva, kontroller
- `js/kasaba.js` açık dünya: yollar, insanların günü, çarpışma
- `js/modifiye.js` sineğe takılan parçalar
- `js/bina.js` binalar, pencereler, kapılar, merdivenler
- `js/daire.js` dairelerin ve dükkanların içi
- `js/dunya.js` Tycoon sokağı, evler, ortak malzemeler
- `js/gunduz.js` gündüz: güneş, kuş, örümcek, birikintiler, çiçekler
- `js/tycoon.js` Tycoon ekonomisi
- `js/kayit.js` kayıt, yedek, dosyadan yükleme
- `js/insan.js` insanların davranışı, tokat, raket, terlik, sprey
- `js/efekt.js` yansıma, bloom, renk ayarı, deri ve damar çizimi
- `js/ses.js` sesler
- `js/hikaye.js` mahalleli ve metinler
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
