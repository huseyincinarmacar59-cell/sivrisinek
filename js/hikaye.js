// Hikaye: bölümler, mahalleli, görevler, gazete. Metinlerin hepsi burada.
export const BOLUM = [null,
  {ad: 'Son sinek', gorev: 3, suru: 2, kan: 20, gazete: ['Mahallede sivrisinek kalmadı', 'Belediyenin ilaçlama aracı dün gece son turunu attı. Yetkililer iddialı: tek bir tane bile yok.', 'Bir tane kaldı.']},
  {ad: 'Söylenti', gorev: 4, uc: 1, kan: 30, gazete: ['Söylenti büyüyor: bir sinek var', 'Kemal, Emre ve Sevda aynı sabah kaşınarak uyandı. Komşu sokak önlemini şimdiden aldı.', 'Seni konuşuyorlar.']},
  {ad: 'Efsane', gorev: 5, kan: 40, gazete: ['Muhtar mahalleyi toplantıya çağırdı', 'Gündemde tek madde var: o sinek. Muhtar Cevat raketini masaya koyarak konuştu.', 'Artık herkes seni bekliyor.']}];
export const SON_GAZETE = ['Efsane durdurulamıyor', 'Muhtar pes etti, belediyeyi aradı. İlaçlama aracı mahalleye geri dönüyor.', 'Direksiyondaki adamı tanıyor gibisin. Devamı yakında.'];
const K = (model, ad, huy, zayif, sir, laf) => ({model, ad, huy, zayif, sir, laf});
export const KISI = [null,
  {salon: K(1, 'Kemal', 'Yerinden kalkmaz, sadece eliyle vurur.', 'boyun', 'Maç bitince televizyonla konuşuyor.', 'İlaçladılar ya, rahat rahat oturuyorum işte.'), yatak: K(2, 'Emre', 'Horlar. Uyanırsa önce terlik, sonra raket.', 'onkol', 'Terliğin tekini hiç bulamıyor.', 'Hmm... sinek yok... ilaçladılar...'), mutfak: K(3, 'Sevda', 'Çayını bırakmaz, kızınca ilaca sarılır.', 'el', 'Simidin susamını sayıyor.', 'Bu yaz hiç sinek yok, çok şükür.'),
    salon2: K(10, 'Hasan', 'Kapüşonlu oturur, raketi koltuğun altında.', 'el', 'Aynı diziyi dördüncü kez izliyor.', 'Pencereyi açık bıraktım, nasılsa sinek yok.'), yatak2: K(11, 'Derya', 'Ceketle uyuyakalmış, uyanınca fena kalkar.', 'boyun', 'Alarmı beş kez erteliyor.', 'Beş dakika daha...'), mutfak2: K(12, 'Gülay', 'İlaç dolabı marketten zengin.', 'yuz', 'Komşunun çayını daha çok beğeniyor.', 'İlaçları kaldırsam mı artık?')},
  {salon: K(4, 'Rıza', 'Uzun kollu giyer. Canı sıkılırsa raketle kalkar.', 'yuz', 'Kemal\'e hiç inanmamıştı.', 'Kemal bir sinek diye tutturdu, uykusuz kalmış adam.'), yatak: K(5, 'Tolga', 'Derin uyur ama terliği hazırdır.', 'kol', 'Uykusunda sinek sayıyor.', 'Sinek... bir tane kalmış...'), mutfak: K(6, 'Nermin', 'İlacı çantasında gezdirir.', 'boyun', 'Sevda\'dan ilacın markasını aldı.', 'Sevda da kaşınıyormuş. Aynı sinek diyorlar.'),
    salon2: K(13, 'Orhan', 'Kolları sıvalı, vurmaya hazır.', 'onkol', 'Söylentiyi ilk o yaydı.', 'Ben gördüm diyorum, kimse inanmıyor.'), yatak2: K(14, 'Murat', 'Kot ceketle uyur, sinek geçirmez sanıyor.', 'yuz', 'Ceketi hiç yıkamadı.', 'Ceket... sinek geçirmez...'), mutfak2: K(15, 'Zeynep', 'Hırkasını çıkarmaz, ilacı masadadır.', 'el', 'Isırıkları deftere yazıyor.', 'Üç ısırık, üç ev. Bir düzen var bunda.')},
  {salon: K(7, 'Muhtar Cevat', 'Ceketini çıkarmaz, raketi elinden bırakmaz.', 'el', 'Sineğe saygı duyuyor, kimseye söylemiyor.', 'Bir sinek için toplantı yaptık, hale bak.'), yatak: K(8, 'Selim', 'Raketi yastığın altında uyur.', 'onkol', 'Raketin pilini her gece değiştiriyor.', 'Muhtar aradı... raket yastığın altında...'), mutfak: K(9, 'Aysel', 'Seni televizyonda görmüş, tanır.', 'yuz', 'Haberi üç kez baştan izledi.', 'Televizyona çıkmış. Bizim sinek bu.'),
    salon2: K(16, 'Şükrü', 'Eski avcı, yelekli. Kolay pes etmez.', 'yuz', 'Seni duvarına asmak istiyor.', 'Kırk yıllık avcıyım, böylesini görmedim.'), yatak2: K(17, 'Cem', 'Eşofmanla yatar, yataktan koşarak kalkar.', 'boyun', 'Rüyasında seni yakalıyor.', 'Yakaladım... yakaladım...'), mutfak2: K(18, 'Filiz', 'Toplantı tutanağını o yazdı.', 'el', 'Tutanakta senden sayın sinek diye söz etmiş.', 'Madde bir: pencereler kapalı duracak.')}];
export const TV = [null, ['SON DAKİKA: Sivrisinek sorunu bitti', 'Az sonra: Rahat uykunun sırları'], ['Mahallede sinek iddiası', 'Uzman: Tek sinek de ısırır'], ['SON DAKİKA: O sinek hâlâ kayıp', 'Canlı yayın: Muhtarın toplantısı']];
/* Görevler. say(olay, miktar, v): eklenecek sayı, 'sil' = baştan, {en: n} = en yüksek değer */
export const GOREV = {
  yumurta: ['Yumurtla, sürüne bir sinek kat', 1, a => a == 'yumurta' ? 1 : 0], uckisi: ['Bir gecede üç evden de kan al', 3, (a, n) => a == 'gece_ev' ? {en: n} : 0], muhtar: ['Muhtar Cevat\'tan 4 kan al', 4, (a, n, v) => a == 'kan' && v.tema == 'salon' ? n : 0],
  horla: ['Uyuyan adamdan 6 kan al', 6, (a, n, v) => a == 'kan' && v.uyuyor ? n : 0], yuz: ['Birini yüzünden ısır, 3 kan al', 3, (a, n, v) => a == 'kan' && v.bolge == 'yuz' ? n : 0], boyun: ['Boyundan 4 kan al', 4, (a, n, v) => a == 'kan' && v.bolge == 'boyun' ? n : 0],
  tokat: ['Tokattan 2 kez kaç', 2, (a, n, v) => a == 'kacti' && v.tip == 'el' ? 1 : 0], terlik: ['Uçan terlikten kaç', 1, (a, n, v) => a == 'kacti' && v.tip == 'terlik' ? 1 : 0], raket: ['Raketten kaç', 1, (a, n, v) => a == 'kacti' && v.tip == 'raket' ? 1 : 0], sprey: ['Sıkılan ilaçtan sağ çık', 1, (a, n, v) => a == 'kacti' && v.tip == 'sprey' ? 1 : 0],
  damar: ['Hiç ıskalamadan 3 damar tut', 3, a => a == 'damar' ? 1 : a == 'iskala' ? 'sil' : 0], zincir: ['Yuvaya dönmeden 3 evden em', 3, (a, n) => a == 'zincir' ? {en: n} : 0], depo: ['Yuvaya tek seferde 15 kan getir', 1, (a, n) => a == 'depo' && n >= 15 ? 1 : 0],
  sessiz: ['Kimse vurmadan bir evden 7 kan al', 7, (a, n) => a == 'kan' ? n : a == 'tepki' || a == 'eve_girdi' ? 'sil' : 0], mutfak: ['Mutfaktan 5 kan kaçır', 5, (a, n, v) => a == 'kan' && v.tema == 'mutfak' ? n : 0], zayif: ['Birini zayıf noktasından ısır', 3, (a, n, v) => a == 'kan' && v.zayif ? n : 0]};
export function gorevSec(bolum, gece, onceki = []) { const hk = [null, 'yumurta', 'uckisi', 'muhtar'][bolum], h = Object.keys(GOREV).filter(k => !['yumurta', 'uckisi', 'muhtar'].includes(k) && !onceki.includes(k) && !(bolum == 1 && ['depo', 'raket', 'sprey'].includes(k) && gece < 2)); let s = gece * 7919 + bolum * 104729; const r = n => { s = (s * 16807 + 11) % 2147483647; return s % n; }; const l = [hk]; while (l.length < 3) { const k = h.splice(r(h.length), 1)[0]; l.push(k); } return l.map(id => ({id, n: 0, ok: false})); }
/* Geceye göre manşet */
export function manset(g, ad) {
  if (g.olum >= 3) return [`Sinek ${g.olum} kez öldürüldü, hâlâ yaşıyor`, 'Mahalleli şaşkın: "Ezdik, zapladık, terlikledik. Sabah yine oradaydı."'];
  if (g.kacti >= 5) return [`Bir gecede ${g.kacti} vuruş, sıfır sinek`, `En çok ${ad} yoruldu. Komşular sabaha kadar tokat sesi duydu.`];
  if (g.kan >= 30) return ['Mahalleli uyuyamadı', `Toplam kayıp ${Math.round(g.kan)} damla. Kaşıntı kremi eczanede tükendi.`];
  if (g.evler >= 3) return ['Üç ev, tek şüpheli', 'Isırıklar aynı elden, daha doğrusu aynı hortumdan çıkmış.'];
  if (g.kan < 3) return ['Sakin bir gece', 'Mahalle deliksiz uyudu. Pencere önünde hafif bir vızıltı duyulduğu söyleniyor.'];
  return [`${ad} bütün gece kaşındı`, 'Komşular sivilce dedi, kendisi ısrarcı: "Sinek vardı, gördüm."'];
}

export function mansetGun(g) {
  if (g.olum >= 2) return ['Gündüz avı pahalıya patladı', `Sokakta ${g.olum} sinek ölüsü bulundu. Görgü tanığı: "Güpegündüz geldi."`];
  if (g.kan >= 25) return ['Güpegündüz ısırık', 'Bahçede çay içenler masadan kaşınarak kalktı. Çay soğudu, kaşıntı sıcak.'];
  if (g.kan >= 8) return ['Kaldırımda esrarengiz tokat sesleri', 'Yoldan geçenler kendi kendine vuruyordu. Sebebi belli.'];
  return ['Güneşli, sakin bir gün', 'Kırlangıçlar alçaktan uçtu, çaylar rahat içildi.'];
}
