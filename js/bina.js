// Kasabanın binaları: gerçek pencere, kapı, merdiven ve aydınlık boşlukları. Dairelerin içi yaklaşınca kurulur.
import * as T from 'three';
import {Insaat, kutu, yk, sil, torna, boru, duvar, malzeme, model, doku, pbr, std, isik, leke, kopya, rasgele, Q, nefes} from './dunya.js?v=11';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI;
export const D = 9.6, CK = 3.4, KAT = 2.9, TAVAN = 2.68, DUV = .24, BY = .16; // bina derinliği, çekirdek eni, kat, tavan, dış duvar, zemin yüksekliği
const ON = 4.4, HOL = 1.3, AR = ON + HOL; // ön odalar, hol, arka odaların başı

/* Yerel çerçevede çizer: eşya kendi duvarına göre tarif edilir, sonra yerine döndürülür */
export class Yer extends Insaat {
  kur(x = 0, y = 0, z = 0, ry = 0) { this.t = new T.Matrix4().makeRotationY(ry).setPosition(x, y, z); return this; }
  ekle(...a) { const g = super.ekle(...a); if (this.t) g.applyMatrix4(this.t); return g; }
  kati(m, g, x, y, z, rx, ry, rz) { const a = this.ekle(m, g, x, y, z, rx, ry, rz); a.computeBoundingBox(); const b = a.boundingBox; super.engel(b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z); return a; }
  engel(...k) { if (this.t) { const b = new T.Box3(V(Math.min(k[0], k[3]), Math.min(k[1], k[4]), Math.min(k[2], k[5])), V(Math.max(k[0], k[3]), Math.max(k[1], k[4]), Math.max(k[2], k[5]))).applyMatrix4(this.t); k = [...b.min, ...b.max]; } super.engel(...k); }
}

/* Daire kalıpları: [ad, tür, x, z, en, derinlik]; z=0 sokak cephesi, x=w merdiven tarafı */
const b = D - AR, m = D - ON;
export const PLAN = {
  '1+1': {w: 8, hx: 2.8, o: [['Salon', 'salon', 0, 0, 4.4, ON], ['Yatak odası', 'yatak', 4.4, 0, 3.6, ON], ['Mutfak', 'mutfak', 0, ON, 2.8, m], ['Hol', 'hol', 2.8, ON, 5.2, HOL], ['Banyo', 'banyo', 2.8, AR, 2.6, b], ['Kiler', 'kiler', 5.4, AR, 2.6, b]]},
  '2+1': {w: 10, hx: 3, o: [['Salon', 'salon', 0, 0, 5.2, ON], ['Yatak odası', 'yatak', 5.2, 0, 4.8, ON], ['Mutfak', 'mutfak', 0, ON, 3, m], ['Hol', 'hol', 3, ON, 7, HOL], ['Banyo', 'banyo', 3, AR, 3, b], ['Genç odası', 'genc', 6, AR, 4, b]]},
  '3+1': {w: 12, hx: 3.2, o: [['Salon', 'salon', 0, 0, 5.6, ON], ['Yatak odası', 'yatak', 5.6, 0, 3.2, ON], ['Ebeveyn odası', 'yatak', 8.8, 0, 3.2, ON], ['Mutfak', 'mutfak', 0, ON, 3.2, m], ['Hol', 'hol', 3.2, ON, 8.8, HOL], ['Banyo', 'banyo', 3.2, AR, 2.8, b], ['Genç odası', 'genc', 6, AR, 3.4, b], ['Büyükler odası', 'genc', 9.4, AR, 2.6, b]]}
};
const PT = {A: [1.5, 1.3, .85], B: [1.1, 1.2, .95], S: [.55, .55, 1.62], K: [.85, 2.1, .02]}; // pencere türleri: en, boy, alttan

/* Ortak malzemeler: hepsi baştan derlenir, içeri girerken takılma olmaz */
let M; export function mal() {
  if (M) return M; const K = malzeme(), kum = (c, n = .07) => std({color: c, roughness: .95, normalMap: doku('kumas_n', n, false)}), sv = (c, n = .5) => pbr('siva', 1.6, {color: c, roughness: .9}, 'siva_n', n);
  return M = {cephe: [0xd9c39a, 0xb9c7c4, 0xd7a88c, 0xc9cbb0, 0xd8d3c8, 0xc2b1b0, 0xaebccb].map(c => pbr('siva', 2.4, {color: c, roughness: .92})), ic: [0xe6d6b4, 0xcdd6df, 0xe7e0cc, 0xc6d0bb, 0xe3cfc6, 0xdedad2].map(c => sv(c, .35)), ortak: sv(0xd5d2c8), tavan: std({color: 0xf2efe8, roughness: .95}),
    parke: [0xc4b3a4, 0x9c8a80, 0xb59a7c].map(c => pbr('parke', 1.9, {roughness: .4, color: c}, 'parke_n', .5)), fayans: pbr('fayans', 1.6, {roughness: .22, color: 0xb9b2a6}), fayansD: pbr('fayans', .8, {roughness: .16, color: 0xcfe0dc}), mozaik: pbr('siva', .8, {color: 0xa8a49a, roughness: .35}, 'siva_n', .1),
    yorgan: [0x3c5674, 0x7a4a3f, 0x5c6b4a, 0x8a7f95].map(c => { const q = kum(c, .08); q.side = 2; return q; }), kumas: [0x6d6257, 0x54606c, 0x7d5a48].map(c => kum(c)), hali: [0xffffff, 0xb9c4d6, 0xd9b9a4].map(c => std({map: doku('hali', 1), color: c, roughness: 1, normalMap: doku('kumas_n', .05, false)})), perde: [0x7d3f3a, 0x5b6b63, 0x8c7a58, 0x4d5a72].map(c => { const q = kum(c, .06); q.side = 2; return q; }),
    mermer: std({color: 0x3b3a3c, roughness: .16}), boyaK: std({color: 0xc9c3b4, roughness: .45}), karton: std({color: 0xa98a63, roughness: .95}), ampulA: isik(0xffd9a0, 9), ampulK: std({color: 0xe8e2d6, roughness: .4}), tvK: std({color: 0x08090b, roughness: .12}),
    kanat: std({color: 0xf1f1ee, roughness: .28}), kapi: std({color: 0xffffff, map: doku('ahsap', 1), roughness: .45}), perdeD: new T.MeshBasicMaterial({color: 0xffffff}), sac: std({color: 0x8d9094, metalness: .6, roughness: .5}), tablo: [std({map: doku('hali', 1.4), roughness: .8}), std({color: 0x54707c, roughness: .8, map: doku('siva', 1)}), std({map: doku('cim', 1), color: 0xa9b7a0, roughness: .8})]};
}
export const tvU = (() => { const c = document.createElement('canvas'); c.width = 320; c.height = 180; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return {cv: c, t}; })(); let tvM; export const tvMat = () => tvM ??= std({color: 0, emissive: 0xffffff, emissiveMap: tvU.t, emissiveIntensity: 1.9, roughness: .2});

/* Hazır modeller bir kez hazırlanır, kopyaları aynı geometriyi ve malzemeyi paylaşır */
const HZ = new Map(); export const hazir = ad => { if (!HZ.has(ad)) HZ.set(ad, model(ad).then(g => kopya(g, m => { if (ad == 'lamba' && (/glass|shade|lamp/i.test(m.material.name) || m.material.transparent)) { m.material.emissive = new T.Color(0xffb060); m.material.emissiveIntensity = .5; m.material.opacity = .9; } }))); return HZ.get(ad); };

/* Yorgan: altında yatan varsa kabarır */
const YG = new Map(); export function yorganGeo(sol, sag, tek) { const k = `${+sol}${+sag}${+tek}`; if (YG.has(k)) return YG.get(k); const en = tek ? 1.16 : 1.86, g = new T.PlaneGeometry(en, 1.62, tek ? 44 : 70, 56), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = -p.getY(i), kb = (c, v) => v ? .35 * Math.exp(-(((X - c) / .36) ** 4)) * (1 - .04 * Math.sin((Z + .81) / 1.62 * PI)) : 0; let y = .6 + (tek ? kb(0, sol) : Math.max(kb(-.42, sol), kb(.42, sag))) + .012 * Math.sin(X * 13 + Z * 6) + .009 * Math.sin(Z * 21 - X * 8) + .006 * Math.sin(X * 37 + Z * 9); const a = Math.abs(X) - (en / 2 - .13); if (a > 0) y -= a * 3.2; const c = Z - .74; if (c > 0) y -= c * 3; p.setXYZ(i, X, y, Z); u.setXY(i, X, Z); } g.computeVertexNormals(); YG.set(k, g); return g; }

export class Bina {
  constructor(no, {p, ry, plan, kat, dukkan = [], boya, tohum, ev = false}) {
    Object.assign(this, {no, plan, kat, dukkan, boya, ev, ry}); this.rnd = rasgele(tohum); this.M = new T.Matrix4().makeRotationY(ry).setPosition(p.x, BY, p.z); this.Mi = this.M.clone().invert(); this.p = V(p.x, 0, p.z);
    this.W = plan.reduce((t, a) => t + PLAN[a].w, 0) + (ev ? 0 : CK); this.h0 = dukkan.length ? 3.6 : KAT; this.H = this.y(kat); this.R = Math.hypot(this.W / 2 + 1.6, D / 2 + 1.6);
    this.cx = ev ? this.W / 2 : -this.W / 2 + PLAN[plan[0]].w; this.daireler = []; this.pencereler = []; this.kapilar = []; this.katKutu = Array.from({length: kat + 2}, () => []); this.saft = !ev && !(kat < 4 && !dukkan.length);
    this.g = new T.Group(); this.g.matrixAutoUpdate = false; this.g.matrix.copy(this.M); this.planKur();
  }
  y(k) { return k <= 0 ? 0 : this.h0 + (k - 1) * KAT; }
  katNo(y) { for (let k = this.kat; k > 0; k--) if (y >= this.y(k) - .1) return k; return 0; }
  dunya(x, y, z, v = V()) { return v.set(x, y, z).applyMatrix4(this.M); }
  yerel(v, o = V()) { return o.copy(v).applyMatrix4(this.Mi); }
  kutuEkle(l) { for (const k of l) for (let i = 0; i < this.katKutu.length; i++) { const a = i ? this.y(i) - .35 : -1, u = i < this.kat ? this.y(i + 1) + .1 : 99; if (k[4] > a && k[1] < u) this.katKutu[i].push(k); } }
  planKur() {
    const W = this.W, r = this.rnd;
    for (let k = 0; k < this.kat; k++) {
      if (k == 0 && this.dukkan.length) { this.plan.forEach((t, s) => { const w = PLAN[t].w, x0 = s ? this.cx + CK : -W / 2, f = {id: `${this.no}-0-${s}`, bina: this, k, s, y: 0, x0, w, ayna: !!s, t: 'dukkan', cesit: this.dukkan[s], h: this.h0 - .22, tohum: r()}; f.odalar = [{ad: this.dukkan[s], tur: 'dukkan', x0, x1: x0 + w, z0: -D / 2, z1: D / 2, f, i: 0}]; this.daireler.push(f); this.kapilar.push({f, tip: 'dukkan', eks: 'x', c: x0 + w / 2, s: D / 2 - .12, w: 1.05, h: 2.2, y: 0, ac: 0, hedef: 0, t: 0, ic: -1}); this.pen(f, f.odalar[0], 'x', x0 + 1.4, -D / 2 + .12, 1, 'S', 1.1); }); continue; }
      this.plan.forEach((t, s) => {
        const P = PLAN[t], x0 = s ? this.cx + CK : -W / 2, f = {id: `${this.no}-${k}-${s}`, bina: this, k, s, y: this.y(k), x0, w: P.w, ayna: !!s, t, h: TAVAN, tohum: r()}, X = px => f.ayna ? x0 + P.w - px : x0 + px; f.X = X; f.hx = P.hx;
        f.odalar = P.o.map(([ad, tur, x, z, w, d], i) => ({ad, tur, i, f, px: x, pz: z, w, d, x0: Math.min(X(x), X(x + w)), x1: Math.max(X(x), X(x + w)), z0: D / 2 - z - d, z1: D / 2 - z})); this.daireler.push(f); const od = n => f.odalar[n], on = f.odalar.filter(o => o.pz == 0), ar = f.odalar.filter(o => o.pz > 0 && o.tur != 'hol');
        const S = on[0]; if (k > 0) { this.pen(f, S, 'x', X(.95), D / 2 - .12, -1, 'K'); this.pen(f, S, 'x', X(S.w - 1.7), D / 2 - .12, -1, 'A'); f.balkon = [X(.95) - 1.0, X(.95) + 1.0]; } else this.pen(f, S, 'x', X(S.w / 2 - .3), D / 2 - .12, -1, 'A');
        for (const o of on.slice(1)) this.pen(f, o, 'x', X(o.px + o.w / 2), D / 2 - .12, -1, 'A'); for (const o of ar) this.pen(f, o, 'x', X(o.px + o.w / 2), -D / 2 + .12, 1, /banyo|kiler/.test(o.tur) ? 'S' : 'B');
        this.pen(f, f.odalar.find(o => o.tur == 'mutfak'), 'z', D / 2 - 7.3, X(0) + (f.ayna ? -.12 : .12), f.ayna ? -1 : 1, 'B'); if (!this.ev && this.saft && this.y(k) > 0) this.pen(f, on[on.length - 1], 'z', D / 2 - 2.2, X(P.w) + (f.ayna ? 0 : 0), f.ayna ? 1 : -1, 'S');
        const c = D / 2 - ON - HOL / 2; this.kapilar.push({f, tip: 'daire', eks: 'z', c, s: X(P.w) + (this.ev ? (f.ayna ? .12 : -.12) : 0), w: .92, h: 2.05, y: f.y, ac: 0, hedef: 0, t: 0, ic: f.ayna ? 1 : -1, alt: r() < .14 ? .055 : 0});
        // iç kapılar
        f.icKapi = []; for (const o of f.odalar) { if (o.tur == 'hol') continue; if (o.tur == 'mutfak') { o.kx = X(P.hx); o.kz = D / 2 - ON - HOL / 2; o.keks = 'z'; } else { o.kx = X(o.tur == 'salon' ? o.w - .62 : o.px + .62); o.kz = o.pz == 0 ? D / 2 - ON : D / 2 - AR; o.keks = 'x'; } const q = {f, oda: o, tip: 'ic', eks: o.keks, c: o.keks == 'x' ? o.kx : o.kz, s: o.keks == 'x' ? o.kz : o.kx, w: .84, h: 2.03, y: f.y, ac: 0, hedef: 0, t: 0, ic: o.keks == 'x' ? (o.pz == 0 ? 1 : -1) : (f.ayna ? 1 : -1)}; o.kapi = q; f.icKapi.push(q); }
      });
      if (!this.ev) { if (this.saft && this.y(k) > 0) this.pen(null, null, 'x', this.cx + CK / 2, D / 2 - 4.2, -1, 'S', 0, k); this.pen(null, null, 'x', this.cx + CK / 2, -D / 2 + .12, 1, 'S', KAT / 2 + (k ? 0 : (this.h0 - KAT) / 2) - .6, k); }
    }
    if (!this.ev) this.kapilar.push({f: null, tip: 'giris', eks: 'x', c: this.cx + CK / 2, s: D / 2 - .12, w: 1.1, h: 2.15, y: 0, ac: 0, hedef: 0, t: 0, ic: -1});
    this.pencereler.forEach((q, i) => { q.i = i; q.id = `${this.no}p${i}`; }); this.kapilar.forEach((q, i) => q.i = i);
  }
  pen(f, oda, eks, c, s, ic, tip, ek = 0, k = f?.k ?? 0) { const [w, h, y] = PT[tip], r = this.rnd; this.pencereler.push({f, oda, eks, c, s, ic, tip, w, h, y: this.y(k) + y + ek, k, ac: 0, hedef: 0, tel: tip == 'S' ? (r() < .3 ? 1 : 0) : tip == 'K' ? (r() < .4 ? 1 : 0) : r() < .52 ? 1 : 0, gev: r() < .16 ? 1 : 0, t: r(), sicak: r(), yan: r() < .5 ? 1 : -1}); }
  delik(eks, s, k) { const y = this.y(k), l = []; for (const q of [...this.pencereler, ...this.kapilar]) if (q.eks == eks && Math.abs(q.s - s) < .05 && q.y >= y - .01 && q.y < y + (k ? KAT : this.h0) - .3 && q.tip != 'ic') l.push([q.c - q.w / 2, q.c + q.w / 2, q.y - y + (q.tip == 'daire' || q.tip == 'giris' || q.tip == 'dukkan' ? 0 : 0), q.y - y + q.h]); return l; }

  /* Kabuk: duvarlar, döşemeler, çatı. Uzaktan da görünür; ayrıntı ayrı grupta. */
  async kabuk() {
    const K = malzeme(), Z = mal(), B = new Yer(), A = new Yer(), sv = Z.cephe[this.boya], W = this.W, X0 = -W / 2, X1 = W / 2, H = this.H, cx = this.cx, r = this.rnd;
    for (let k = 0; k < this.kat; k++) {
      const y = this.y(k), h = (k ? KAT : this.h0), dl = (e, s) => this.delik(e, s, k); B.kur(0, y, 0); A.kur(0, y, 0);
      const vit = k == 0 && this.dukkan.length ? this.daireler.filter(f => f.t == 'dukkan').flatMap(f => [[f.x0 + .5, f.x0 + f.w / 2 - .75, .45, 2.5], [f.x0 + f.w / 2 + .75, f.x0 + f.w - .5, .45, 2.5]]) : [];
      duvar(B, sv, 'x', X0, X1, h, D / 2 - .12, DUV, [...dl('x', D / 2 - .12), ...vit], 1); duvar(B, sv, 'x', X0, X1, h, -D / 2 + .12, DUV, dl('x', -D / 2 + .12), 1); for (const s of [X0 + .12, X1 - .12]) duvar(B, sv, 'z', -D / 2 + DUV, D / 2 - DUV, h, s, DUV, dl('z', s), 1);
      for (const v of vit) { const c = (v[0] + v[1]) / 2, w = v[1] - v[0]; A.ekle(K.cam, new T.PlaneGeometry(w, 2.05), c, 1.475, D / 2 - .1); B.engel(v[0], .45, D / 2 - .12, v[1], 2.5, D / 2 - .08); for (const x of [v[0], c, v[1]]) A.ekle(K.demir, kutu(.05, 2.05, .07), x, 1.475, D / 2 - .1); for (const q of [.47, 2.48]) A.ekle(K.demir, kutu(w, .05, .07), c, q, D / 2 - .1); }
      if (!this.ev) { for (const s of [cx, cx + CK]) duvar(B, Z.ortak, 'z', -D / 2 + DUV, D / 2 - DUV, h, s, .2, dl('z', s), 1); duvar(B, Z.ortak, 'x', cx + .1, cx + CK - .1, h, D / 2 - 4.2, .16, k == 0 ? [[cx + .9, cx + CK - .9, 0, 2.4]] : dl('x', D / 2 - 4.2), 1); }
      // döşeme: çekirdeğin önü aydınlık, arkası merdiven boşluğu
      const dos = (a, b2, z0, z1, m2 = K.beton) => { const x0 = Math.max(a, X0 + .1), x1 = Math.min(b2, X1 - .1), y0 = Math.max(z0, -D / 2 + .1), y1 = Math.min(z1, D / 2 - .1); B.kati(m2, kutu(x1 - x0, .2, y1 - y0), (x0 + x1) / 2, -.1, (y0 + y1) / 2); }; if (this.ev) dos(X0, X1, -D / 2, D / 2); else { dos(X0, cx, -D / 2, D / 2); dos(cx + CK, X1, -D / 2, D / 2); if (k == 0) dos(cx, cx + CK, -D / 2, D / 2); else { dos(cx, cx + CK, D / 2 - 5.9, D / 2 - 4.12); if (k == 1 || !this.saft) dos(cx, cx + CK, D / 2 - 4.12, D / 2); } }
      if (k) A.ekle(K.beyaz, kutu(W + .06, .1, .05), 0, -.02, D / 2 + .02); await nefes();
    }
    // çatı
    B.kur(0, H, 0); A.kur(0, H, 0); const cat = (a, b2, z0, z1) => { const x0 = Math.max(a, X0 + .02), x1 = Math.min(b2, X1 - .02), y0 = Math.max(z0, -D / 2 + .02), y1 = Math.min(z1, D / 2 - .02); B.kati(K.beton, kutu(x1 - x0, .22, y1 - y0), (x0 + x1) / 2, 0, (y0 + y1) / 2); };
    if (this.saft) {
      cat(X0, cx, -D / 2, D / 2); cat(cx + CK, X1, -D / 2, D / 2); cat(cx, cx + CK, -D / 2, D / 2 - 4.12); cat(cx, cx + CK, D / 2 - .24, D / 2); for (const s of [-1, 1]) { B.kati(sv, kutu(W, .75, .16), 0, .375, s * (D / 2 - .08)); B.kati(sv, kutu(.16, .75, D - .32), s * (W / 2 - .08), .375, 0); } B.ekle(K.beton, kutu(W + .1, .06, .26), 0, .77, D / 2 - .08); B.ekle(K.beton, kutu(W + .1, .06, .26), 0, .77, -D / 2 + .08);
      for (const s of [cx, cx + CK]) B.kati(sv, kutu(.14, .55, 4), s, .35, D / 2 - 2.15); B.kati(sv, kutu(CK, .55, .14), cx + CK / 2, .35, D / 2 - 4.2);
      this.varil = V(X0 + 2.2, .11 + .62, -2.4); A.kati(K.plastik, torna([[.3, 0], [.33, .06], [.3, .3], [.33, .6], [.33, .7], [.31, .7], [.31, .62], [0, .62]], 24), X0 + 2.2, .11, -2.4); A.ekle(K.su, new T.CircleGeometry(.305, 24), X0 + 2.2, .74, -2.4, -PI / 2); for (const [x, z] of [[X0 + 4, -3.4], [X1 - 2.4, -3]]) { A.kati(Z.sac, yk(1.1, 1.0, 1.1, .05), x, .75, z); for (const [a, c] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) A.ekle(K.demir, sil(.02, .02, .3, 6), x + a * .45, .2, z + c * .45); }
      A.kati(K.tugla, kutu(.6, 1.5, .6), X1 - 4, .8, 1.5); for (const x of [X0 + 5.6, X1 - 5.2]) { A.ekle(K.metal, sil(.02, .02, 1.3), x, .7, 2.6); A.ekle(K.beyaz, torna([[0, 0], [.2, .03], [.36, .1], [.42, .15]]), x, 1.3, 2.7, 1.1); } A.ekle(K.metal, sil(.012, .012, 2.6, 6), X1 - 7, 1.4, -1); for (let i = 0; i < 5; i++) A.ekle(K.metal, sil(.006, .006, .9 - i * .12, 5), X1 - 7, 2 + i * .14, -1, 0, 0, PI / 2);
    } else { const e = .5, yk2 = D * .27; cat(X0, X1, -D / 2, D / 2); const p = [[X0 - e, -D / 2 - e], [X1 + e, -D / 2 - e], [X1 + e, D / 2 + e], [X0 - e, D / 2 + e]].map(([x, z]) => V(x, .1, z)), s = V(X0 + D / 2.2, yk2 + .1, 0), t = V(X1 - D / 2.2, yk2 + .1, 0), yz = (...n) => { const g = new T.BufferGeometry().setFromPoints(n), a = n[1].clone().sub(n[0]).normalize(), nr = n[1].clone().sub(n[0]).cross(n[2].clone().sub(n[0])).normalize(), c = nr.clone().cross(a), u = []; for (const q of n) u.push(q.clone().sub(n[0]).dot(a), q.clone().sub(n[0]).dot(c)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); B.ekle(K.kiremit, g); }; yz(p[0], s, t, p[0], t, p[1]); yz(p[2], t, s, p[2], s, p[3]); yz(p[1], t, p[2]); yz(p[3], s, p[0]); B.ekle(K.ahsapK, kutu(W + 2 * e, .05, D + 2 * e), 0, .08, 0); B.engel(X0 - e, .1, -D / 2 - e, X1 + e, .9, D / 2 + e); B.engel(X0 + 2, .9, -2.4, X1 - 2, 1.8, 2.4); A.ekle(K.tugla, kutu(.55, 1.6, .55), X0 + 3, 2, -1.2); }
    await nefes(); this.ayrinti(A, r); this.kutuEkle(B.kutular); const uz = new T.Group(), yk3 = new T.Group(); this.uzakG = uz; this.yakinG = yk3; await B.yavasBitir(uz); this.kutuEkle(A.kutular); await A.yavasBitir(yk3); this.g.add(uz, yk3); this.kanatKur(); this.durumla(true);
  }
  ayrinti(A, r) {
    const K = malzeme(), Z = mal(); A.kur(); for (const q of this.pencereler) { if (q.eks == 'x' && q.tip != 'K' && Math.abs(q.s) > 4) A.ekle(K.beyaz, kutu(q.w + .24, .05, .34), q.c, q.y - .03, q.s + (q.s > 0 ? .06 : -.06)); if (q.eks == 'z') A.ekle(K.beyaz, kutu(.3, .05, q.w + .2), q.s, q.y - .03, q.c); const [a, c] = [q.w, q.h]; for (const s of [-1, 1]) { A.ekle(K.pvc, q.eks == 'x' ? kutu(.05, c, .12) : kutu(.12, c, .05), q.eks == 'x' ? q.c + s * (a / 2 - .025) : q.s, q.y + c / 2, q.eks == 'x' ? q.s : q.c + s * (a / 2 - .025)); A.ekle(K.pvc, q.eks == 'x' ? kutu(a, .05, .12) : kutu(.12, .05, a), q.eks == 'x' ? q.c : q.s, q.y + (s > 0 ? c - .025 : .025), q.eks == 'x' ? q.s : q.c); } if (/A|B/.test(q.tip)) A.ekle(K.pvc, q.eks == 'x' ? kutu(.06, c, .1) : kutu(.1, c, .06), q.eks == 'x' ? q.c : q.s, q.y + c / 2, q.eks == 'x' ? q.s : q.c); }
    for (const f of this.daireler) if (f.balkon) { const [a, c] = f.balkon, w = c - a + .8, x = (a + c) / 2, z = D / 2 + .6; A.kur(0, f.y, 0); A.kati(K.beton, kutu(w, .16, 1.2), x, -.08, z); for (let i = 0; i <= w / .13; i++) A.ekle(K.demir, sil(.008, .008, .95, 5), x - w / 2 + .02 + i * .13, .48, z + .57); for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) A.ekle(K.demir, sil(.008, .008, .95, 5), x + s * (w / 2 - .02), .48, D / 2 + .1 + i * .14); A.ekle(K.demir, kutu(.04, .04, 1.15), x + s * (w / 2 - .02), .97, z); } A.ekle(K.demir, kutu(w, .04, .04), x, .97, z + .57); f.balP = V(x - .3, f.y, z - .1);
      if (r() < .45) { A.ekle(K.beyaz, sil(.004, .004, w, 4), x, 1.75, z + .4, 0, 0, PI / 2); let q = x - w / 2 + .2; while (q < x + w / 2 - .4) { const en = .25 + r() * .3, by = .35 + r() * .45, g = new T.PlaneGeometry(en, by, 6, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 14 + q) * .02); g.computeVertexNormals(); A.ekle([K.tul, Z.yorgan[0], Z.yorgan[1], Z.yorgan[2], Z.perde[3]][Math.floor(r() * 5)], g, q + en / 2, 1.74 - by / 2, z + .4); q += en + .06; } }
      if (r() < .4) for (let i = 0; i < 3; i++) { A.kati(K.tugla, torna([[0, 0], [.09, 0], [.12, .18], [.1, .18], [0, .16]], 14), x - w / 2 + .3 + i * .3, 0, z + .4); for (let j = 0; j < 7; j++) A.ekle(K.yesil, new T.ConeGeometry(.025, .22, 5), x - w / 2 + .3 + i * .3 + Math.cos(j * 2.4) * .05, .27, z + .4 + Math.sin(j * 2.4) * .05, Math.sin(j) * .5, 0, Math.cos(j) * .5); } }
    A.kur(); for (const f of this.daireler) if (f.t != 'dukkan' && r() < .35) { const x = f.X(f.odalar[1].px + .7), z = D / 2 + .2; A.kati(K.beyaz, yk(.8, .55, .3, .03), x, f.y + 2.45, z); A.ekle(K.demir, sil(.2, .2, .02, 20), x + .12, f.y + 2.45, z + .16, PI / 2); }
    if (!this.ev) { A.kati(K.beton, kutu(CK - .2, .12, 1.1), this.cx + CK / 2, 2.55, D / 2 + .55); A.ekle(K.ampul, sil(.05, .05, .06, 12), this.cx + CK / 2, 2.46, D / 2 + .4); A.ekle(K.metal, sil(.05, .05, this.H, 8), this.cx - .3, this.H / 2, -D / 2 - .06); A.ekle(K.kirmizi, yk(.32, .22, .02, .01), this.cx + .3, 1.6, D / 2 + .01); }
    if (this.dukkan.length) { const x = this.W / 2; for (const f of this.daireler) if (f.t == 'dukkan') { const g = new T.PlaneGeometry(f.w - 1, 1.5, 1, 1); A.ekle(Z.perde[Math.floor(r() * 4)], g, f.x0 + f.w / 2, 2.78, D / 2 + .65, -PI / 2 + .32); f.tab = [f.x0 + f.w / 2, 3.18, D / 2 + .03, Math.min(5, f.w - 2)]; } }
    if (this.ev) { const f = this.daireler[0], x = f.X(f.w); A.ekle(K.beton, kutu(1.1, .1, 1.4), x + .6, -.06, D / 2 - ON - HOL / 2); A.ekle(K.ampul, sil(.04, .04, .1, 10), x + .1, 2.3, D / 2 - ON - 1.5); }
  }

  /* Oynayan parçalar: pencere kanadı, cam, sineklik, perde arkası, kapı */
  kanatKur() {
    const K = malzeme(), Z = mal(), F = new Insaat(); for (const s of [0, 1]) { F.ekle(Z.kanat, kutu(.09, 1, 1), s ? .955 : .045, .5, 0); F.ekle(Z.kanat, kutu(1, .055, 1), .5, s ? .9725 : .0275, 0); } const gr = new T.Group(); F.bitir(gr); const cer = gr.children[0].geometry, cam = new T.PlaneGeometry(1, 1).translate(.5, .5, 0), tel = new T.PlaneGeometry(1, 1).translate(.5, .5, 0); { const u = tel.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * .75, u.getY(i) * 1.3); }
    const KP = new Insaat(); KP.ekle(Z.kapi, kutu(1, 1, 1), .5, .5, 0); for (const [y, h] of [[.25, .34], [.7, .42]]) for (const x of [.28, .72]) KP.ekle(Z.kapi, yk(.34, h, 1.4, .02, 1), x, y, 0); const kg = new T.Group(); KP.bitir(kg);
    const n = this.pencereler.reduce((t, q) => t + (/A|B/.test(q.tip) ? 2 : 1), 0), im = (g, m2, c, a = 1) => { const q = new T.InstancedMesh(g, m2, c); q.castShadow = a; q.receiveShadow = true; q.frustumCulled = false; return q; };
    this.i = {cer: im(cer, Z.kanat, n), cam: im(cam, K.cam, n, 0), tel: im(tel, K.tel, this.pencereler.length, 0), per: im(new T.PlaneGeometry(1, 1), Z.perdeD, this.pencereler.length, 0), kap: im(kg.children[0].geometry, Z.kapi, this.kapilar.length)}; this.yakinG.add(this.i.cer, this.i.cam, this.i.tel, this.i.kap); this.uzakG.add(this.i.per); this.i.per.receiveShadow = false;
    const c = new T.Color(); this.kapilar.forEach((q, i) => this.i.kap.setColorAt(i, c.set(q.tip == 'ic' ? 0xe2d9c8 : q.tip == 'giris' ? 0x5d6a72 : [0x8a5236, 0x6b4630, 0x4f5f55][i % 3])));
  }
  /* Pencere ve kapıların matrisleri + çarpışma kutuları */
  durumla(hepsi) {
    const O = new T.Matrix4(), Rq = new T.Quaternion(), S = V(), e = V(0, 1, 0), c = new T.Color(); this.dyn = []; let j = 0; const sifir = new T.Matrix4().makeScale(0, 0, 0), kut = (q, u0, u1, y0, y1, w0 = -.03, w1 = .03) => { if (u1 - u0 > .001 && y1 - y0 > .001) this.dyn.push(q.eks == 'x' ? [q.c + u0, y0, q.s + w0, q.c + u1, y1, q.s + w1] : [q.s + w0, y0, q.c + u0, q.s + w1, y1, q.c + u1]); };
    for (const q of this.pencereler) {
      const cift = /A|B/.test(q.tip), w = cift ? q.w / 2 : q.w, y0 = q.y, y1 = q.y + q.h, th = q.eks == 'x' ? 0 : -PI / 2, yn = q.yan, hazir = !q.f || q.f.hazir;
      const yaz = (u, yon, ac, i) => { Rq.setFromAxisAngle(e, th + (yon < 0 ? PI : 0) + ac); const p = q.eks == 'x' ? V(q.c + u, q.y, q.s) : V(q.s, q.y, q.c + u); O.compose(p, Rq, S.set(w, q.h, .045)); this.i.cer.setMatrixAt(i, O); O.compose(p, Rq, S.set(w, q.h, 1)); this.i.cam.setMatrixAt(i, O); };
      // kanat menteşesi yn tarafındaki dış kenarda, içeri açılır
      const ic = q.eks == 'x' ? q.ic : q.ic, aci = q.ac * 1.45 * (q.eks == 'x' ? 1 : -1) * (yn < 0 ? 1 : -1) * -ic; yaz(yn < 0 ? -q.w / 2 : q.w / 2, yn < 0 ? 1 : -1, aci, j++); if (cift) yaz(yn < 0 ? q.w / 2 : -q.w / 2, yn < 0 ? -1 : 1, 0, j++);
      if (cift) yn < 0 ? kut(q, 0, w, y0, y1) : kut(q, -w, 0, y0, y1); const a = yn < 0 ? -q.w / 2 : q.w / 2 - w, b2 = a + w, uc = w * (1 - Math.min(1, 1.2 * Math.sin(q.ac * 1.45))); if (!hazir) kut(q, a, b2, y0, y1); else if (yn < 0) kut(q, a, a + uc, y0, y1); else kut(q, b2 - uc, b2, y0, y1);
      if (q.tel) { O.compose(q.eks == 'x' ? V(q.c + a, q.y, q.s - ic * .07) : V(q.s - ic * .07, q.y, q.c + (q.eks == 'x' ? a : b2 - 0)), Rq.setFromAxisAngle(e, q.eks == 'x' ? 0 : PI / 2), S.set(w, q.h - (q.gev ? .065 : 0), 1)); if (q.gev) O.elements[13] += .065; this.i.tel.setMatrixAt(q.i, O); const g = q.gev && !q.tik ? .065 : 0; kut(q, a, b2, y0 + g, y1, -ic * .07 - .01, -ic * .07 + .01); } else this.i.tel.setMatrixAt(q.i, sifir);
      if (q.tik && !q.tel) kut(q, a, b2, y0, y1);
      if (hazir) this.i.per.setMatrixAt(q.i, sifir); else { O.compose(q.eks == 'x' ? V(q.c, q.y + q.h / 2, q.s + ic * .1) : V(q.s + ic * .1, q.y + q.h / 2, q.c), Rq.setFromAxisAngle(e, q.eks == 'x' ? (ic > 0 ? PI : 0) : (ic > 0 ? -PI / 2 : PI / 2)), S.set(q.w, q.h, 1)); this.i.per.setMatrixAt(q.i, O); } this.i.per.setColorAt(q.i, c.set(q.isik ? (q.f?.tohum > .8 ? 0x9fc2ff : 0xffc27a) : 0x15181d).multiplyScalar(q.isik ? 1.5 : 1 + 3 * (this.gun ?? 0)));
    }
    this.kapilar.forEach((q, i) => { const th = q.eks == 'x' ? 0 : -PI / 2, aci = q.ac * 1.5 * (q.eks == 'x' ? 1 : -1) * -q.ic; Rq.setFromAxisAngle(e, th + aci); const alt = q.alt ?? 0; O.compose(q.eks == 'x' ? V(q.c - q.w / 2, q.y + alt, q.s) : V(q.s, q.y + alt, q.c - q.w / 2), Rq, S.set(q.w, q.h - alt, .045)); if (q.tip == 'ic' && !q.f.hazir) this.i.kap.setMatrixAt(i, sifir); else this.i.kap.setMatrixAt(i, O); const uc = q.w * (1 - Math.min(1, 1.2 * Math.sin(q.ac * 1.5))), hz = q.tip == 'giris' || q.f?.hazir; if (!hz) kut(q, -q.w / 2, q.w / 2, q.y, q.y + q.h); else if (q.tip != 'ic' || q.ac < .3) kut(q, -q.w / 2, -q.w / 2 + uc, q.y + (q.tik ? 0 : alt), q.y + q.h); });
    for (const k in this.i) { this.i[k].instanceMatrix.needsUpdate = true; } this.i.per.instanceColor.needsUpdate = true;
  }

  /* Merdiven boşluğu */
  async cekirdekKur() {
    if (this.ev || this.cek) return; this.cek = new T.Group(); this.g.add(this.cek); const K = malzeme(), Z = mal(), B = new Yer(), cx = this.cx, z1 = D / 2 - 5.9, zo = -D / 2 + 1.29, m2 = 8; B.kur(0, 0, 0);
    for (let k = 0; k < this.kat; k++) { const y = this.y(k), dy = (k + 1 < this.kat ? this.y(k + 1) : 0) - y; const pl = (w, d2, x, yy, z, m3 = Z.mozaik) => { const g = new T.PlaneGeometry(w, d2), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * d2); B.ekle(m3, g, x, yy, z, -PI / 2); }; pl(CK - .2, 1.7, cx + CK / 2, y + .006, D / 2 - 5.05); if (!k) { pl(CK - .2, 3.9, cx + CK / 2, .006, D / 2 - 2.2); pl(CK - .2, 3.4, cx + CK / 2, .005, -D / 2 + 1.95); for (let i = 0; i < 8; i++) B.ekle(K.metal, yk(.28, .2, .06, .01), cx + .14, 1.2 + (i % 2) * .24, 1.4 + (i >> 1) * .32, 0, PI / 2); } B.ekle(Z.ampulK, torna([[.1, 0], [.09, -.05], [0, -.08]], 16), cx + CK / 2, y + (k ? KAT : this.h0) - .22, D / 2 - 5.05);
      if (dy <= 0) continue; const st = (z1 - zo) / m2; for (let i = 0; i < m2; i++) { B.kati(Z.mozaik, kutu(CK / 2 - .14, dy / 2 / m2, st), cx + CK / 4 + .04, y + dy / 2 / m2 * (i + .5), z1 - st * (i + .5)); B.kati(Z.mozaik, kutu(CK / 2 - .14, dy / 2 / m2, st), cx + CK * .75 - .04, y + dy / 2 + dy / 2 / m2 * (i + .5), zo + st * (i + .5)); }
      B.kati(Z.mozaik, kutu(CK - .2, .14, 1.05), cx + CK / 2, y + dy / 2 - .07, -D / 2 + .765); for (let i = 0; i <= m2; i++) { B.ekle(K.demir, sil(.009, .009, .85, 5), cx + CK / 2 - .06, y + dy / 2 / m2 * i + .45, z1 - st * i); B.ekle(K.demir, sil(.009, .009, .85, 5), cx + CK / 2 + .06, y + dy / 2 + dy / 2 / m2 * i + .45, zo + st * i); } const kl = (y0, z0, y2, z2, x) => B.ekle(K.ahsapK, boru([[x, y0, z0], [x, (y0 + y2) / 2, (z0 + z2) / 2], [x, y2, z2]], .022, 6)); kl(y + .88, z1, y + dy / 2 + .88, zo, cx + CK / 2 - .06); kl(y + dy / 2 + .88, zo, y + dy + .88, z1, cx + CK / 2 + .06); await nefes(); }
    this.kutuEkle(B.kutular); await B.yavasBitir(this.cek);
  }
}
