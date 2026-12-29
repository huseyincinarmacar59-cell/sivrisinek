// Tycoon: ekonomi. Ekran işi oyun.js'te, burada sadece hesap var.
export const SIRA = ['salon', 'yatak', 'mutfak', 'salon2', 'yatak2', 'mutfak2', 'k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8', 'k9'], ISIR = 3, BASAMAK = [10, 25, 50, 100, 150, 200, 250, 300, 400, 500];
const no = (sokak, i) => (sokak - 1) * 6 + (i < 6 ? i : 1 + (i - 6) * .45), ART = 1.13;
export const hat = (D, sokak, i) => D.hat[`${sokak}-${i}`] ??= {n: 0, kan: 0};
const kat = n => 2 ** BASAMAK.filter(b => n >= b).length;
export const sonrakiBasamak = n => BASAMAK.find(b => n < b) ?? null, oncekiBasamak = n => BASAMAK.filter(b => n >= b).pop() ?? 0;
export const kralice = D => 1.3 ** D.kralice, kapasite = D => 2 + D.depo; // saat
const birim = j => 1.2 * 1.9 ** j, taban = j => 6 * 2.45 ** j;
export const hatGelir = (D, sokak, i, n = hat(D, sokak, i).n) => birim(no(sokak, i)) * n * kat(n) * kralice(D); // dakikada
export const sokakGelir = (D, s) => SIRA.reduce((t, _, i) => t + hatGelir(D, s, i), 0);
export const gelir = D => { let t = 0; for (let s = 1; s <= D.acik; s++) t += sokakGelir(D, s); return t; };
export const fiyat = (D, sokak, i, adet = 1) => { const n = hat(D, sokak, i).n; let t = 0; for (let k = 0; k < adet; k++) t += Math.ceil(taban(no(sokak, i)) * ART ** (n + k)); return t; };
export const enCok = (D, sokak, i) => { const n = hat(D, sokak, i).n; let t = 0, k = 0; while (k < 500) { t += Math.ceil(taban(no(sokak, i)) * ART ** (n + k)); if (t > D.banka) break; k++; } return Math.max(1, k); };
export const kraliceF = D => Math.round(90 * 5.5 ** D.kralice), depoF = D => Math.round(150 * 4 ** D.depo), DEPO = 10;
export const sokakF = D => Math.round(taban(no(D.acik + 1, 0)) * 9), hepsiAcik = D => SIRA.filter((_, i) => hat(D, D.acik, i).n > 0).length >= 6;
export const kisiselF = s => Math.round((8 + s * 8 + s * s * 2.2) * 1.35 ** s);
/* Kendi topladığın kan, sürünün gelirine göre değerlenir: elle avlanmak hiç boşa gitmez */
export const deger = D => Math.round((1 + gelir(D) * .05) * 10) / 10;
export const toplamSinek = D => Object.values(D.hat).reduce((t, h) => t + h.n, 0);
/* Geçen süreyi işler. Uzun ayrılıkta yarı hız ve depo sınırı var. Saat geri alınırsa kazanç yok, kayıp da yok. */
export function isle(D, simdi) {
  const s = Math.max(0, (simdi - (D.son || simdi)) / 1000); D.son = simdi; if (!s) return 0;
  const uzak = s > 90, k = gelir(D) / 60 * (uzak ? Math.min(s, kapasite(D) * 3600) * .5 : s); D.banka += k; D.toplam += k; return uzak ? k : 0;
}
const EK = ['', ' bin', ' mn', ' mr', ' tr', ' kt', ' kn', ' sx', ' sp', ' ok', ' no'];
export function sayi(n) { if (n < 10) return (Math.floor(n * 10 + 1e-6) / 10).toLocaleString('tr-TR'); let e = 0; while (n >= 999.5 && e < EK.length - 1) { n /= 1000; e++; } if (n >= 1e4) return n.toExponential(1).replace('.', ',') + EK[e]; return (e && n < 100 ? Math.floor(n * 10 + 1e-6) / 10 : Math.floor(n + 1e-6)).toLocaleString('tr-TR') + EK[e]; }
