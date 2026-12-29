// Kayıt: her mod ayrı anahtarda, iki eski yedekle birlikte. Hiçbir yerde silme yok.
const K = 'sivri.', ESKI = 'sivrisinek1', AYAR = ['kalite', 'has', 'ses']; const al = k => { try { return localStorage.getItem(k); } catch { return null; } };
const koy = (k, v) => { localStorage.setItem(k, v); };
const coz = s => { try { const o = JSON.parse(s); return o && typeof o == 'object' && !Array.isArray(o) && Number.isFinite(o.banka) && Number.isFinite(o.toplam) ? o : null; } catch { return null; } };
const yedek = {}; let kapali = false; export let hata = false;
export function oku(m) {
  const ham = al(K + m), o = coz(ham); if (o) return o; if (ham) try { koy(`${K}${m}.bozuk`, ham); } catch {}
  for (const k of [`${K}${m}.y1`, `${K}${m}.y2`, ...(m == 'hikaye' ? [ESKI] : [])]) { const y = coz(al(k)); if (y) return y; } return null;
}
export function yaz(m, D) {
  if (kapali) return; try {
    const once = al(K + m); if (Date.now() - (yedek[m] ?? 0) > 3e5 && coz(once)) { const y1 = al(`${K}${m}.y1`); if (y1) koy(`${K}${m}.y2`, y1); koy(`${K}${m}.y1`, once); yedek[m] = Date.now(); }
    koy(K + m, JSON.stringify(D)); hata = false;
  } catch { hata = true; }
}
export const ayarOku = () => { let a = {}; try { a = JSON.parse(al(K + 'ayar') ?? al(ESKI) ?? '{}') ?? {}; } catch {} return Object.fromEntries(AYAR.filter(k => a[k] !== undefined).map(k => [k, a[k]])); };
export const ayarYaz = D => { try { koy(K + 'ayar', JSON.stringify(Object.fromEntries(AYAR.map(k => [k, D[k]])))); } catch {} };
export const sonMod = v => { if (v) try { koy(K + 'mod', v); } catch {} return al(K + 'mod') == 'tycoon' ? 'tycoon' : 'hikaye'; };
/* Aynı mod başka sekmede açılırsa bu sekme yazmayı bırakır, yoksa eski kayıt yenisini ezer */
export const izle = (m, f) => addEventListener('storage', e => { if (!kapali && e.key == K + m() && e.newValue) { kapali = true; f(); } });
export const kalici = () => { try { navigator.storage?.persist?.().catch(() => {}); } catch {} };
export const dosya = () => new Blob([JSON.stringify({oyun: 'sivrisinek', tarih: new Date().toISOString(), acik: oku('acik'), hikaye: oku('hikaye'), tycoon: oku('tycoon')})], {type: 'application/json'});
export function yukle(metin) {
  let o; try { o = JSON.parse(metin); } catch { return null; } if (o?.oyun != 'sivrisinek') return null; const l = ['acik', 'hikaye', 'tycoon'].filter(m => coz(JSON.stringify(o[m] ?? null))); if (!l.length) return null;
  for (const m of l) { yedek[m] = 0; yaz(m, o[m]); } kapali = true; return l;
}
