// Sokak, evler, eşyalar. Hazır modeller assets/ içinden gelir, kalanı burada çizilir.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {yama, Yansima} from './efekt.js?v=14';

// GLTFLoader dokuları <img> ile açsın diye (sandbox'ta blob fetch kapalı olabilir)
try { window.createImageBitmap = undefined; } catch {}
const HAFIF = new Set(['agac', 'sinek', 'sandalye', 'kanepe', 'bitki']), HDOKU = new Set(['asfalt', 'asfalt_n', 'cim', 'hali', 'parke', 'parke_n', 'tugla', 'tugla_n']); // telefon için hafif kopyalar
const GL = new GLTFLoader(), TL = new T.TextureLoader(), onbellek = new Map();
export const model = ad => { if (!onbellek.has(ad)) onbellek.set(ad, GL.loadAsync(`assets/${Q.dusuk && (/^insan/.test(ad) || HAFIF.has(ad)) ? 'h/' : ''}${ad}.glb`)); return onbellek.get(ad); };
export const nefes = () => new Promise(f => setTimeout(f, 0));
const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
export const Q = {dusuk: false, aniso: 8};
const texs = new Map();
export function doku(ad, olcek = 1, renk = true, uz = 'webp') {
  const k = ad + olcek; if (texs.has(k)) return texs.get(k);
  const t = TL.load(`assets/${Q.dusuk && HDOKU.has(ad) ? 'h/' : ''}tex/${ad}.${uz}`); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.setScalar(1 / olcek); t.anisotropy = Q.aniso; if (renk) t.colorSpace = T.SRGBColorSpace; texs.set(k, t); return t;
}
export const rasgele = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const std = o => new T.MeshStandardMaterial(o);
const pbr = (ad, olcek, o = {}, n = ad + '_n', ns = 1) => std({map: doku(ad, olcek), normalMap: doku(n, olcek, false), normalScale: new T.Vector2(ns, ns), ...o});
const isik = (c, g) => std({color: 0, emissive: c, emissiveIntensity: g, roughness: 1});

/* Geometriler (UV'ler metre cinsinden) */
export function kutu(w, h, d) { const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv, s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const k = s[i >> 2]; u.setXY(i, u.getX(i) * k[0], u.getY(i) * k[1]); } return g; }
const yk = (w, h, d, r = .02, s = 3) => { const g = new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01)); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)); if (a > b && a > c) u.setXY(i, p.getZ(i), p.getY(i)); else if (b > c) u.setXY(i, p.getX(i), p.getZ(i)); else u.setXY(i, p.getX(i), p.getY(i)); } return g; };
const sil = (r1, r2, h, s = 20) => new T.CylinderGeometry(r1, r2, h, s);
const torna = (pts, s = 28) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), s);
const boru = (pts, r, s = 24) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), s, r, 8);

/* Aynı malzemeli parçaları tek çizimde birleştirir */
export class Insaat {
  constructor() { this.m = new Map(); this.kutular = []; }
  ekle(mat, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(1, 1, 1)));
    if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g); return g;
  }
  engel(x0, y0, z0, x1, y1, z1) { this.kutular.push([Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)]); }
  kati(mat, g, x, y, z, rx, ry, rz) { const a = this.ekle(mat, g, x, y, z, rx, ry, rz); a.computeBoundingBox(); const b = a.boundingBox; this.engel(b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z); return a; }
  async yavasBitir(grup) { const h = [...this.m]; for (const c of h) { this.m = new Map([c]); this.bitir(grup); await nefes(); } }
  bitir(grup, golge = true, hucre = 0) { // hucre: sokak parçalara bölünür, bakmadığın parça çizilmez
    const gr = []; for (const [mat, l] of this.m) { if (!hucre) { gr.push([mat, l]); continue; } const h = new Map(); for (const g of l) { g.computeBoundingBox(); const b = g.boundingBox, k = b.max.x - b.min.x > hucre * 2 ? 'x' : Math.round((b.min.x + b.max.x) / 2 / hucre) + (b.min.z > 14 ? 'k' : ''); h.has(k) ? h.get(k).push(g) : h.set(k, [g]); } for (const v of h.values()) gr.push([mat, v]); }
    for (const [mat, l] of gr) { const g = l.length > 1 ? mergeGeometries(l) : l[0]; const e = new T.Mesh(g, mat); const say = mat.transparent; e.castShadow = golge && !say && !mat.userData.golgesiz; e.receiveShadow = !say; grup.add(e); } this.m.clear(); return grup; }
}
function lekeMat() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.55, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.MeshBasicMaterial({map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}); }
let LEKE; const leke = (B, x, y, z, w, d) => B.ekle(LEKE ??= lekeMat(), new T.PlaneGeometry(w * 1.35, d * 1.35), x, y, z, -PI / 2);
let HAVUZ; export const isikHavuzu = () => { if (HAVUZ) return HAVUZ; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,190,110,.55)'); g.addColorStop(.4, 'rgba(255,165,80,.2)'); g.addColorStop(1, 'rgba(255,140,50,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return HAVUZ = new T.MeshBasicMaterial({map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3}); };

/* Malzemeler */
let K; export function malzeme() {
  return K ??= {
    ahsap: pbr('ahsap', 1, {roughness: .45}), ahsapK: pbr('ahsap', 1, {roughness: .4, color: 0x8a7568}), beyaz: std({color: 0xe9e6df, roughness: .38}), pvc: std({color: 0xf1f1ee, roughness: .28}),
    metal: std({color: 0xb9bcc0, metalness: 1, roughness: .28}), siyah: std({color: 0x101114, roughness: .35}), demir: std({color: 0x23262a, metalness: .7, roughness: .5}), pirinc: std({color: 0xc99a4e, metalness: 1, roughness: .3}),
    cam: std({color: 0xaec6cf, roughness: .03, metalness: 0, transparent: true, opacity: .16, depthWrite: false, envMapIntensity: 2}), porselen: std({color: 0xf6f4ef, roughness: .16}),
    beton: pbr('siva', 2, {color: 0x8b8a86, roughness: .95}), kaldirim: pbr('kaldirim', 1.6, {roughness: .85}), cim: std({map: doku('cim', 3), color: 0x7f9a6a, roughness: 1}), tugla: pbr('tugla', 2.4, {roughness: .9}), kiremit: pbr('kiremit', 2, {roughness: .8}),
    carsaf: pbr('siva', 2, {color: 0xe8e6ea, roughness: .95, normalMap: doku('kumas_n', .06, false)}), yorgan: std({color: 0x3c5674, roughness: .95, normalMap: doku('kumas_n', .08, false)}), perde: std({color: 0x7d3f3a, roughness: .95, normalMap: doku('kumas_n', .06, false), side: 2}),
    tul: std({map: doku('tul', .9), transparent: true, side: 2, roughness: 1, depthWrite: false}), tel: std({map: doku('tel', .05, true, 'png'), transparent: true, side: 2, roughness: .5, metalness: .5, depthWrite: false, color: 0x9a9a9a}),
    cay: std({color: 0x8c2606, roughness: .05, transparent: true, opacity: .86, emissive: 0x3a0c00, emissiveIntensity: .4}), su: std({color: 0x1d2a2c, roughness: .03}), plastik: std({color: 0x2467a8, roughness: .42}), kirmizi: std({color: 0xa3221c, roughness: .4}), yesil: std({color: 0x3d6b45, roughness: .5}),
    ampul: isik(0xffd9a0, 9), sokakAmpul: isik(0xffb566, 14), led: isik(0xff2412, 7), ledY: isik(0x35ff70, 6), sicak: isik(0xffb768, 1.6), soguk: isik(0x9fc2ff, 1.1)
  };
}

const kopya = (g, yaz) => { const o = g.scene.clone(true); o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); if (m.material.transmission) { m.material.transmission = 0; m.material.transparent = true; m.material.opacity = .22; m.material.depthWrite = false; m.material.roughness = .03; } m.castShadow = !m.material.transparent; m.receiveShadow = true; yaz?.(m); } }); return o; };
const koy = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); return o; };

/* Delikli duvar: eksen 'x' (ön/arka) ya da 'z' (yan). Açıklıklar [a0,a1,y0,y1] */
function duvar(B, mat, eks, a0, a1, h, sabit, kal, acik, engel) {
  const xs = [a0, ...acik.flatMap(o => [o[0], o[1]]), a1].sort((p, q) => p - q);
  const p = (u0, u1, y0, y1) => { if (u1 - u0 < .001 || y1 - y0 < .001) return; const g = eks == 'x' ? kutu(u1 - u0, y1 - y0, kal) : kutu(kal, y1 - y0, u1 - u0), c = (u0 + u1) / 2; const at = g.attributes.uv; const X = eks == 'x' ? c : sabit, Z = eks == 'x' ? sabit : c;
    const n = g.attributes.normal, ps = g.attributes.position; for (let i = 0; i < 24; i++) { if (Math.abs(n.getY(i)) < .5) at.setXY(i, ps.getX(i) + X + ps.getZ(i) + Z, ps.getY(i) + (y0 + y1) / 2); }
    (engel ? B.kati(mat, g, X, (y0 + y1) / 2, Z) : B.ekle(mat, g, X, (y0 + y1) / 2, Z)); };
  for (let i = 0; i < xs.length - 1; i++) { const m = (xs[i] + xs[i + 1]) / 2, o = acik.find(q => m > q[0] && m < q[1]); if (o) { p(xs[i], xs[i + 1], 0, o[2]); p(xs[i], xs[i + 1], o[3], h); } else p(xs[i], xs[i + 1], 0, h); }
}
const HX = 4, HZ = 3.5, H = 2.75, KAL = .24;
const PEN = [-2.6, -.6, .85, 2.15], KAP = [1.35, 2.35, 0, 2.12];
const SIVA = [], BOYA = [0xd9c39a, 0xb9c7c4, 0xd7a88c, 0xc9cbb0, 0xd8d3c8, 0xc2b1c4], ICBOYA = {salon: [0xe6d6b4, 0xc6d0bb], yatak: [0xcdd6df, 0xe3cfc6], mutfak: [0xe7e0cc, 0xcadbdd]};

export class Ev {
  constructor(tema, x, seviye, rnd, ad, bolum, cesit, z = 0, sira = 0) {
    Object.assign(this, {tema, x, z, sira, ad, bolum, cesit, seviye, rnd, ic: null, yukleniyor: false, tehlikeler: [], kutular: [], kapiAci: 0, isikAcik: tema != 'yatak'});
    this.g = new T.Group(); this.g.position.set(x, .16, z); this.min = V(x - HX, 0, z - HZ); this.max = V(x + HX, H + .2, z + HZ);
    this.ag = tema == 'yatak' ? 'yirtik' : tema == 'mutfak' ? 'saglam' : (seviye > 2 ? 'yirtik' : null);
    this.delik = [-2.6 + .35 + rnd() * .3, .85 + .28 + rnd() * .6];
    this.disKur();
  }
  ice(p, pay = 0) { return p.x > this.min.x - pay && p.x < this.max.x + pay && p.z > this.min.z - pay && p.z < this.max.z + pay && p.y < this.max.y + pay; }
  disKur() {
    const K = malzeme(), B = new Insaat(), g = this.g, r = this.rnd;
    const bn = Math.floor(r() * BOYA.length), siva = SIVA[bn] ??= pbr('siva', 2.4, {color: BOYA[bn], roughness: .92});
    const o = HZ - KAL / 4, k = KAL / 2;
    duvar(B, siva, 'x', -HX, HX, H + .1, o, k, [PEN, KAP], 1); duvar(B, siva, 'x', -HX, HX, H + .1, -o, k, [], 1);
    duvar(B, siva, 'z', -HZ + k, HZ - k, H + .1, HX - KAL / 4, k, [], 1); duvar(B, siva, 'z', -HZ + k, HZ - k, H + .1, -HX + KAL / 4, k, [], 1);
    B.kati(K.beton, kutu(HX * 2 + .3, .16, HZ * 2 + .3), 0, -.08, 0); B.engel(-HX, H, -HZ, HX, H + .3, HZ);
    // çatı
    const e = .45, yuk = 1.55, L = Math.hypot(HZ + e, yuk), a = Math.atan2(yuk, HZ + e);
    for (const s of [1, -1]) { const q = kutu(HX * 2 + e * 2, .09, L); B.ekle(K.kiremit, q, 0, H + .12 + yuk / 2, s * (HZ + e) / 2, s * a); }
    B.engel(-HX - e, H + .1, -HZ - e, HX + e, H + .3, HZ + e); B.engel(-HX - e, H + .3, -1.8, HX + e, H + 1.6, 1.8);
    const uc = new T.Shape([[-HZ, 0], [HZ, 0], [0, yuk * .9]].map(p => new T.Vector2(...p))); for (const s of [1, -1]) B.ekle(siva, new T.ShapeGeometry(uc), s * (HX - .02), H + .1, 0, 0, s * PI / 2);
    B.ekle(K.ahsapK, kutu(HX * 2 + e * 2, .05, e + .1), 0, H + .09, HZ + e / 2); for (const s of [1, -1]) { B.ekle(K.metal, sil(.06, .06, HX * 2 + e * 2, 10), 0, H + .1, s * (HZ + e + .05), 0, 0, PI / 2); }
    B.ekle(K.metal, sil(.045, .045, H, 10), HX + .06, H / 2, HZ + .06); B.ekle(K.tugla, kutu(.55, 1.2, .55), -2, H + 1.4, -1);
    // çanak anten
    const px = HX - 1; B.ekle(K.metal, sil(.02, .02, 1), px, H + 1.5, 1.2); B.ekle(K.beyaz, torna([[0, 0], [.2, .03], [.36, .1], [.42, .15]]), px, H + 1.95, 1.3, 1.1, 0, 0); 
    // pencere: kasa, mermer denizlik, pancur
    const [x0, x1, y0, y1] = PEN, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0;
    B.ekle(K.beyaz, kutu(w + .3, .06, .42), mx, y0 - .02, HZ - .02);
    for (const s of [0, 1]) { B.kati(K.pvc, kutu(.07, h, .1), s ? x1 - .035 : x0 + .035, my, HZ - .1); B.kati(K.pvc, kutu(w, .07, .1), mx, s ? y1 - .035 : y0 + .035, HZ - .1); }
    B.kati(K.pvc, kutu(.07, h, .08), mx, my, HZ - .1);
    // sağ kanat kapalı cam; sol kanat içeri açık
    const cam = (cx, cz, ry) => { const yy = w / 2 - .1; for (const s of [-1, 1]) { B.ekle(K.pvc, kutu(yy, .06, .05), cx, my + s * (h / 2 - .1), cz, 0, ry); const dx = Math.cos(ry) * (yy / 2 - .03) * s, dz = -Math.sin(ry) * (yy / 2 - .03) * s; B.ekle(K.pvc, kutu(.06, h - .16, .05), cx + dx, my, cz + dz, 0, ry); } B.ekle(K.cam, new T.PlaneGeometry(yy - .1, h - .26), cx, my, cz, 0, ry); };
    cam((mx + x1) / 2, HZ - .1, 0); B.engel(mx, y0, HZ - .12, x1, y1, HZ - .08); cam(x0 + .04, HZ - .1 - w / 4, PI / 2); B.engel(x0 + .01, y0, HZ - w / 2, x0 + .07, y1, HZ - .12);
    if (this.ag) this.agKur(B, x0 + .07, mx - .035, y0 + .07, y1 - .07);
    // kapı
    const kg = new T.Group(); kg.position.set(KAP[0] + .04, 0, HZ - .14); const kb = new Insaat(), kr = pbr('ahsap', 1, {color: [0x9a5a3c, 0x5c7a6a, 0x7d6a58][Math.floor(r() * 3)], roughness: .4});
    kb.ekle(kr, yk(.92, 2.04, .055, .008), .46, 1.03, 0); for (const [y, hh] of [[.5, .7], [1.45, .9]]) for (const q of [.26, .66]) { kb.ekle(kr, yk(.3, hh, .075, .02), q, y, 0); }
    kb.ekle(K.pirinc, sil(.012, .012, .12, 10), .85, 1.02, .06, 0, 0, PI / 2); kb.ekle(K.pirinc, sil(.026, .026, .012, 16), .88, 1.02, .034, PI / 2); kb.bitir(kg); g.add(kg); this.kapi = kg;
    for (const s of [0, 1]) B.kati(K.ahsapK, kutu(.07, 2.12, .3), s ? KAP[1] : KAP[0], 1.06, HZ - .12); B.ekle(K.ahsapK, kutu(1.1, .08, .3), (KAP[0] + KAP[1]) / 2, 2.12, HZ - .12);
    B.ekle(K.beton, kutu(1.5, .1, .7), 1.85, -.05, HZ + .4); B.ekle(K.perde, kutu(.7, .015, .42), 1.85, .008, HZ + .36);
    // kapı lambası
    B.ekle(K.demir, kutu(.1, .16, .1), 2.62, 1.95, HZ + .06); B.ekle(K.ampul, sil(.035, .035, .1, 12), 2.62, 1.83, HZ + .08);
    this.kutular = B.kutular; this.kabuk = B.m;
    this.kapiKutu = [KAP[0], 0, HZ - .17, KAP[1], 2.12, HZ - .1];
    // ev uzaktayken camın arkası sadece sıcak ışık
    this.perdeIsik = new T.Mesh(new T.PlaneGeometry(w, h), isik(this.tema == 'yatak' ? 0x4a6ba0 : 0xffb35c, this.tema == 'yatak' ? .4 : .9)); this.perdeIsik.position.set(mx, my, HZ - .3); g.add(this.perdeIsik);
  }
  agKur(B, x0, x1, y0, y1) {
    const K = malzeme(), sh = new T.Shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => new T.Vector2(...p))), z = HZ - .045;
    this.agN = B.kutular.length; if (this.ag == 'yirtik') {
      const [cx, cy] = this.delik, p = []; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, q = .1 + .045 * (i % 2) + .02 * Math.sin(i * 7); p.push(new T.Vector2(cx + Math.cos(a) * q, cy + Math.sin(a) * q * 1.15)); } sh.holes.push(new T.Path(p));
      for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2, s = [cx + Math.cos(a) * .12, cy + Math.sin(a) * .13, z]; B.ekle(K.demir, boru([s, [s[0] - Math.cos(a) * .02, s[1] - .015, z + .012], [s[0] - Math.cos(a) * .035, s[1] - .035, z + .02]], .0007, 6)); }
      const d = .115; B.engel(x0, y0, z - .01, x1, cy - d, z + .01); B.engel(x0, cy + d, z - .01, x1, y1, z + .01); B.engel(x0, cy - d, z - .01, cx - d, cy + d, z + .01); B.engel(cx + d, cy - d, z - .01, x1, cy + d, z + .01);
    } else B.engel(x0, y0, z - .01, x1, y1, z + .01);
    this.agB = B.kutular.slice(this.agN); this.agM = new T.Mesh(new T.ShapeGeometry(sh), K.tel); this.agM.position.z = z; this.g.add(this.agM); for (const s of [0, 1]) { B.ekle(K.pvc, kutu(.03, y1 - y0, .02), s ? x1 : x0, (y0 + y1) / 2, z); B.ekle(K.pvc, kutu(x1 - x0, .03, .02), (x0 + x1) / 2, s ? y1 : y0, z); }
  }
  /* Matkap ya da roket sinekliği söker; sabah ev sahibi yenisini takar */
  agSok(sok) { if (!this.ag || !!this.sokuk == sok) return; this.sokuk = sok; this.agM.visible = !sok; if (sok) this.kutular = this.kutular.filter(k => !this.agB.includes(k)); else this.kutular.push(...this.agB); }
  get giris() { return this.tema == 'mutfak' ? V(this.x + 1.85, 1.2, this.z + HZ + .3) : this.ag ? V(this.x + this.delik[0], .16 + this.delik[1], this.z + HZ + .3) : V(this.x + (PEN[0] + (PEN[0] + PEN[1]) / 2) / 2, 1.7, this.z + HZ + .3); }

  async yukle(sahne, insanKur) {
    if (this.yukleniyor) return; this.yukleniyor = true;
    const K = malzeme(), ic = new T.Group(), B = new Insaat(), w = HX - KAL, d = HZ - KAL, tema = this.tema, k = KAL / 2;
    const oda = {min: V(this.x - w, .16, this.z - d), max: V(this.x + w, .16 + H, this.z + d)}; this.oda = oda;
    const boya = yama(pbr('siva', 1.6, {color: ICBOYA[tema][this.cesit], roughness: .9}, 'siva_n', .4), {oda}), tav = yama(std({color: 0xf2efe8, roughness: .95, normalMap: doku('siva_n', 2, false), normalScale: new T.Vector2(.25, .25)}), {oda});
    duvar(B, boya, 'x', -w, w, H, HZ - KAL * .75, k, [PEN, KAP]); duvar(B, boya, 'x', -w, w, H, -HZ + KAL * .75, k, []); duvar(B, boya, 'z', -d, d, H, HX - KAL * .75, k, []); duvar(B, boya, 'z', -d, d, H, -HX + KAL * .75, k, []);
    B.ekle(tav, new T.PlaneGeometry(w * 2, d * 2), 0, H - .001, 0, PI / 2);
    // zemin: gerçek yansımalı
    const zm = tema == 'mutfak' ? pbr('fayans', 1.6, {roughness: .22, color: 0xb9b2a6}) : pbr('parke', 1.9, {roughness: .42, color: this.cesit ? 0x9c8a80 : 0xc4b3a4}, 'parke_n', .5);
    const zg = new T.PlaneGeometry(w * 2, d * 2); { const u = zg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w * 2, u.getY(i) * d * 2); }
    const zemin = new T.Mesh(zg, zm); zemin.rotation.x = -PI / 2; zemin.position.y = .004; zemin.receiveShadow = true; ic.add(zemin);
    this.yansimalar = []; const yz = new Yansima(zemin, Q.dusuk ? 256 : 768); this.yansimalar.push(yz); yama(zm, {oda, ref: yz, guc: tema == 'mutfak' ? '1.6' : '1.5', bulanik: tema == 'mutfak' ? '1.2' : '2.4', dag: '.02'});
    for (const [x, z, a, l] of [[0, -d + .01, 0, w * 2], [-w + .01, 0, PI / 2, d * 2], [w - .01, 0, PI / 2, d * 2]]) B.ekle(K.beyaz, kutu(l, .08, .018), x, .04, z, 0, a);
    // tavan lambası + perde + kalorifer
    B.ekle(K.pirinc, sil(.006, .006, .4, 8), 0, H - .2, 0); B.ekle(K.pirinc, torna([[.02, .12], [.05, .1], [.2, 0], [.21, 0], [.05, .12], [.02, .14]]), 0, H - .5, 0); this.ampul = K.ampul.clone(); B.ekle(this.ampul, new T.SphereGeometry(.055, 18, 14), 0, H - .46, 0);
    const tl = (x0, x1, z, m) => { const p = new T.PlaneGeometry(x1 - x0, 1.75, 60, 1), a = p.attributes.position, u = p.attributes.uv; for (let i = 0; i < a.count; i++) { a.setZ(i, Math.sin(a.getX(i) * 46) * .028 + Math.sin(a.getX(i) * 17) * .012); u.setXY(i, u.getX(i) * (x1 - x0) * 1.5, u.getY(i) * 1.75); } p.computeVertexNormals(); B.ekle(m, p, (x0 + x1) / 2, 1.48, z); };
    tl(-1.45, -.5, d - .06, K.tul); tl(-.55, -.15, d - .1, K.perde); tl(-3.15, -2.72, d - .1, K.perde); B.ekle(K.pirinc, sil(.012, .012, 3.3, 10), -1.6, 2.38, d - .1, 0, 0, PI / 2);
    for (let i = 0; i < 16; i++) B.ekle(K.beyaz, yk(.052, .5, .09, .02, 2), -2.1 + i * .062, .38, d - .1); B.engel(-2.15, .1, d - .17, -1.1, .64, d);
    leke(B, -1.6, .008, d - .12, 1.1, .3);
    const ek = async (ad, x, y, z, ry, s, yaz, engel = true) => { const o = koy(kopya(await model(ad), yaz), x, y, z, ry, s); ic.add(o); o.updateMatrixWorld(true); if (engel) { const b = new T.Box3().setFromObject(o); B.engel(b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z); } return o; };
    const cerceve = (x, y, z, ry, w, h, c) => { B.ekle(K.ahsapK, yk(w, h, .03, .008), x, y, z, 0, ry); const n = V(Math.sin(ry), 0, Math.cos(ry)); B.ekle(c, new T.PlaneGeometry(w - .07, h - .07), x + n.x * .017, y, z + n.z * .017, 0, ry); };
    const bardak = (x, y, z) => { B.ekle(K.porselen, torna([[0, .004], [.035, .002], [.052, .01], [.055, .013], [.035, .008], [0, .008]]), x, y, z); B.ekle(K.cam, torna([[.017, .01], [.022, .012], [.024, .03], [.0185, .05], [.021, .07], [.028, .09]]), x, y, z); B.ekle(K.cay, torna([[0, .013], [.02, .014], [.0225, .03], [.017, .05], [.0195, .07], [.0225, .078], [0, .078]]), x, y, z); B.ekle(K.metal, sil(.0015, .0015, .1, 6), x + .035, y + .016, z, 0, .4, PI / 2); };
    const prizTablet = (x, y, z, ry) => { const n = V(Math.sin(ry), 0, Math.cos(ry)); B.ekle(K.pvc, yk(.085, .085, .012, .006), x, y, z, 0, ry); B.ekle(K.beyaz, yk(.05, .075, .045, .014), x + n.x * .028, y + .005, z + n.z * .028, 0, ry); B.ekle(K.cam, sil(.016, .02, .045, 14), x + n.x * .03, y - .045, z + n.z * .03); B.ekle(K.led, new T.SphereGeometry(.004, 10, 8), x + n.x * .052, y + .028, z + n.z * .052); this.tehlikeler.push({tip: 'tablet', p: V(this.x + x + n.x * .1, .16 + y, this.z + z + n.z * .1), r: 1.05}); };
    const vantilator = (x, z, ry) => { const y = 1.12; B.kati(K.beyaz, torna([[0, .03], [.17, .025], [.2, .012], [.2, 0]]), x, 0, z); B.ekle(K.beyaz, sil(.016, .02, y, 14), x, y / 2, z); const f = new T.Group(); f.position.set(x, y, z); f.rotation.y = ry; const b = new Insaat(); b.ekle(K.beyaz, sil(.055, .06, .15, 20), 0, 0, -.08, PI / 2);
      for (const zz of [0, .09]) for (const q of [.07, .13, .19, .215]) b.ekle(K.metal, new T.TorusGeometry(q, q > .2 ? .005 : .0016, 6, 40), 0, 0, zz); for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; for (const zz of [0, .09]) b.ekle(K.metal, sil(.0013, .0013, .16, 5), Math.cos(a) * .137, Math.sin(a) * .137, zz, 0, 0, a + PI / 2); } b.bitir(f);
      const pal = new T.Group(), pb = new Insaat(), pm = std({color: 0x7fb4c9, roughness: .3, transparent: true, opacity: .55}); for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2; pb.ekle(pm, yk(.15, .1, .004, .002, 1).rotateX(.5).translate(.11, 0, 0).rotateZ(a)); } pb.bitir(pal); pal.position.z = .045; f.add(pal); ic.add(f); leke(B, x, .009, z, .45, .45);
      this.fan = {pal, f, p: V(this.x + x, .16 + y, this.z + z), yon: V(Math.sin(ry), 0, Math.cos(ry))}; this.tehlikeler.push({tip: 'fan', ...this.fan}); };
    const tabloRenk = [std({map: doku('hali', 1.4), roughness: .8}), std({color: 0x54707c, roughness: .8, map: doku('siva', 1)}), std({map: doku('cim', 1), color: 0xa9b7a0, roughness: .8})];

    await nefes();
    if (tema == 'salon') {
      const hali = std({map: doku('hali', 1), roughness: 1, normalMap: doku('kumas_n', .05, false)}); B.ekle(hali, new T.BoxGeometry(2, .014, 3), .2, .012, .1);
      await ek('kanepe', 2.55, 0, -.3, -PI / 2, 1, null, false); B.engel(2.12, 0, -1.55, 3.0, .43, .95); B.engel(2.8, 0, -1.6, 3.05, .95, 1.0); for (const s of [-1, 1]) B.engel(2.1, 0, -.3 + s * 1.36, 3.0, .66, -.3 + s * 1.12); leke(B, 2.6, .008, -.3, 1, 2.8);
      B.kati(K.ahsapK, yk(.42, .45, 1.9, .02), -w + .26, .25, -.3); leke(B, -w + .3, .008, -.3, .55, 2);
      for (const s of [-.6, 0, .6]) { B.ekle(K.ahsap, yk(.02, .34, .56, .006), -w + .475, .27, -.3 + s); B.ekle(K.pirinc, new T.SphereGeometry(.012, 10, 8), -w + .495, .27, -.3 + s); }
      B.kati(K.siyah, yk(.045, .78, 1.34, .012), -w + .2, .98, -.3); B.ekle(K.siyah, yk(.2, .02, .5, .008), -w + .24, .49, -.3); B.ekle(K.siyah, kutu(.03, .12, .1), -w + .2, .55, -.3);
      const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180; const tt = new T.CanvasTexture(cv); tt.colorSpace = T.SRGBColorSpace; const ek2 = new T.Mesh(new T.PlaneGeometry(1.29, .73), std({color: 0, emissive: 0xffffff, emissiveMap: tt, emissiveIntensity: 1.9, roughness: .2})); ek2.position.set(-w + .224, .985, -.3); ek2.rotation.y = PI / 2; ic.add(ek2); this.tv = {cv, t: tt, p: V(this.x - w + .7, 1.2, this.z - .3)};
      B.kati(K.ahsap, yk(.6, .035, 1.05, .012), .85, .4, -.3); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.ekle(K.ahsap, sil(.018, .012, .39, 10), .85 + a * .25, .195, -.3 + b * .46); leke(B, .85, .021, -.3, .65, 1.1);
      bardak(.95, .418, -.12); bardak(.72, .418, -.5); B.ekle(K.porselen, torna([[0, .004], [.05, .004], [.09, .04], [.094, .04], [.055, 0], [0, 0]]), .8, .418, -.32); for (let i = 0; i < 9; i++) B.ekle([K.kirmizi, K.yesil, K.pirinc][i % 3], new T.SphereGeometry(.016, 12, 10), .8 + Math.cos(i * 2.4) * .035, .445 + (i % 3) * .008, -.32 + Math.sin(i * 2.4) * .035);
      await ek('lamba', 3.05, 0, -2.45, -PI / 2, .92, m => { if (/glass|shade|lamp/i.test(m.material.name) || m.material.transparent) { m.material.emissive = new T.Color(0xffb060); m.material.emissiveIntensity = 1.4; m.material.opacity = .9; } }, false); this.kose = V(this.x + 2.7, 1.5, this.z - 2.3);
      await ek('bitki', -3.1, 0, 2.35, .6, 1.05); leke(B, -3.1, .009, 2.35, .6, .6); await ek('puf', -.6, .02, 1.55, 0, 1); leke(B, -.6, .022, 1.55, .65, .65);
      // kitaplık
      for (const s of [-1, 1]) B.kati(K.ahsap, kutu(.03, 1.9, .3), -.7 + s * .6, .95, -d + .16); for (let i = 0; i < 6; i++) B.ekle(K.ahsap, kutu(1.2, .025, .3), -.7, .03 + i * .37, -d + .16); B.ekle(K.ahsapK, kutu(1.2, 1.9, .012), -.7, .95, -d + .01); B.engel(-1.3, 0, -d, -.1, 1.9, -d + .31); leke(B, -.7, .008, -d + .2, 1.3, .5);
      const kit = [0x7a2b26, 0x274a5e, 0x9b8045, 0x35523a, 0x5d4a66, 0xb7ab93].map(c => std({color: c, roughness: .7})); for (let i = 0; i < 4; i++) { let x = -1.25; while (x < -.18) { const t = .018 + this.rnd() * .028, hh = .2 + this.rnd() * .11; if (this.rnd() < .9) B.ekle(kit[Math.floor(this.rnd() * 6)], yk(t, hh, .2, .004, 1), x + t / 2, .045 + i * .37 + hh / 2, -d + .16, 0, 0, this.rnd() < .08 ? .12 : 0); x += t + .002; } }
      cerceve(w - .03, 1.75, -.3, -PI / 2, 1.1, .75, tabloRenk[1]); cerceve(1.6, 1.7, -d + .02, 0, .5, .65, tabloRenk[2]); cerceve(-2.3, 1.7, -d + .02, 0, .9, 1.25, tabloRenk[0]);
      if (this.seviye > 1) prizTablet(1.0, .35, -d + .01, 0); if (this.seviye > 2) vantilator(.2, -2.2, .9);
    } else if (tema == 'yatak') {
      // yatak: baş arka duvarda
      B.kati(K.ahsapK, yk(1.72, .26, 2.1, .02), .9, .2, -d + 1.12); B.kati(K.ahsapK, yk(1.76, 1.05, .07, .03), .9, .55, -d + .05); for (const s of [-.42, .42]) B.ekle(std({color: 0x6d6257, normalMap: doku('kumas_n', .07, false), roughness: .95}), yk(.78, .5, .05, .04), .9 + s, .78, -d + .1);
      B.kati(K.carsaf, yk(1.62, .22, 2.0, .07, 5), .9, .44, -d + 1.12); for (const s of [-.4, .4]) { const y = new T.SphereGeometry(.5, 36, 24), p = y.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i) * 2, Y = p.getY(i) * 2, Z = p.getZ(i) * 2, q = (a, e) => Math.sign(a) * Math.abs(a) ** e; p.setXYZ(i, q(X, .6) * .33, q(Y, 1) * .085 * (1 + .06 * Math.sin(X * 9) * Math.cos(Z * 7)), q(Z, .6) * .22); } y.computeVertexNormals(); const u = y.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i), p.getZ(i)); B.ekle(K.carsaf, y, .9 + s, .59, -d + .4); }
      leke(B, .9, .008, -d + 1.15, 1.9, 2.4);
      // yorgan: vücudun üstünden dökülen kumaş
      const yg = new T.PlaneGeometry(1.86, 1.62, 90, 80), yp = yg.attributes.position, yu = yg.attributes.uv; for (let i = 0; i < yp.count; i++) { const X = yp.getX(i), Z = -yp.getY(i); const vx = X - .42; const v = .35 * Math.exp(-((vx / .36) ** 4)) * (1 - .04 * Math.sin((Z + .81) / 1.62 * PI)); let y = .6 + v + .012 * Math.sin(X * 13 + Z * 6) + .009 * Math.sin(Z * 21 - X * 8) + .006 * Math.sin(X * 37 + Z * 9); const k2 = Math.abs(X) - .8; if (k2 > 0) y -= k2 * 3.2; const k3 = Z - .74; if (k3 > 0) y -= k3 * 3; yp.setXYZ(i, X * (k2 > 0 ? .985 : 1), y, Z); yu.setXY(i, X, Z); } yg.computeVertexNormals(); const ym = K.yorgan.clone(); ym.side = 2; if (this.cesit) ym.color.set(0x7a4a3f); B.ekle(ym, yg, .9, 0, -d + 1.66);
      for (const s of [-1, 1]) { B.kati(K.ahsap, yk(.45, .5, .38, .015), .9 + s * 1.18, .25, -d + .22); B.ekle(K.pirinc, new T.SphereGeometry(.012, 10, 8), .9 + s * 1.18, .33, -d + .42); leke(B, .9 + s * 1.18, .008, -d + .25, .5, .5); }
      await ek('lamba', 2.08, .5, -d + .2, .4, .28, m => { if (m.material.transparent || /glass|shade/i.test(m.material.name)) { m.material.emissive = new T.Color(0xffa050); m.material.emissiveIntensity = .9; m.material.opacity = .9; } }, false); this.kose = V(this.x + 2.0, 1.05, this.z - d + .5);
      B.ekle(K.siyah, yk(.075, .006, .155, .003), -.28, .505, -d + .25, 0, .3); bardak(-.4, .5, -d + .15);
      // aynalı dolap: ikinci gerçek yansıma
      B.kati(K.ahsap, yk(.6, 2.15, 2.1, .01), -w + .32, 1.08, -1.2); leke(B, -w + .35, .008, -1.2, .75, 2.3); for (const s of [-.7, .7]) { B.ekle(K.ahsapK, yk(.02, 2.0, .66, .006), -w + .625, 1.08, -1.2 + s); B.ekle(K.pirinc, sil(.008, .008, .2, 10), -w + .645, 1.05, -1.2 + s * .62); }
      const am = std({color: 0x1b1e20, roughness: .02, metalness: .2}), ayna = new T.Mesh(new T.PlaneGeometry(.66, 1.95), am); ayna.position.set(-w + .64, 1.08, -1.2); ayna.rotation.y = PI / 2; ic.add(ayna); const ya = new Yansima(ayna, Q.dusuk ? 256 : 768); this.yansimalar.unshift(ya); yama(am, {ref: ya, ayna: 1, bulanik: '-1.', dag: '0.'});
      const hali = std({map: doku('hali', 1), roughness: 1, color: 0xb9c4d6}); B.ekle(hali, new T.BoxGeometry(2, .014, 1.35), .7, .012, .75); await ek('sandalye', 2.9, 0, 1.2, -1.9, 1); leke(B, 2.9, .009, 1.2, .9, .8);
      cerceve(.9, 1.75, -d + .02, 0, 1.2, .55, tabloRenk[2]); cerceve(w - .02, 1.6, -.4, -PI / 2, .5, .65, tabloRenk[0]);
      prizTablet(-.62, .45, -d + .01, 0); vantilator(2.95, -.35, -2.35); // vantilatör yatağa bakar
    } else {
      // tezgah
      const tz = -d + .31; for (const [x, w2] of [[-2.55, 1.2], [-.62, 1.3], [.68, 1.2]]) { B.ekle(K.beyaz, kutu(w2, .84, .58), x, .48, tz); for (const s of [-.25, .25]) { B.ekle(K.pvc, yk(w2 / 2 - .015, .8, .02, .006), x + s * w2, .48, tz + .3); B.ekle(K.metal, sil(.006, .006, .16, 8), x + s * w2 * .3, .78, tz + .325, 0, 0, PI / 2); } }
      const mer = std({color: 0x3b3a3c, roughness: .16, normalMap: doku('siva_n', 1, false), normalScale: new T.Vector2(.1, .1)}); B.ekle(mer, yk(4.45, .04, .64, .008), -.94, .92, tz + .01); B.engel(-3.2, 0, -d, 1.3, .94, tz + .34); leke(B, -.94, .008, tz + .06, 4.6, .8);
      B.ekle(K.siyah, kutu(.6, .82, .58), -1.62, .47, tz); B.ekle(std({color: 0x17181a, roughness: .08}), yk(.56, .5, .02, .01), -1.62, .45, tz + .3); B.ekle(K.metal, sil(.009, .009, .46, 10), -1.62, .74, tz + .335, 0, 0, PI / 2); for (const [a, b] of [[-.14, -.13], [.14, -.13], [-.14, .13], [.14, .13]]) { B.ekle(K.demir, new T.TorusGeometry(.06, .007, 8, 24), -1.62 + a, .95, tz + b, PI / 2); }
      // çaydanlık
      const ca = (x, y, z, s) => { B.ekle(K.metal, torna([[0, 0], [.09, 0], [.11, .03], [.105, .09], [.075, .12], [.03, .13], [.012, .14], [.014, .16], [0, .165]].map(p => [p[0] * s, p[1] * s])), x, y, z); B.ekle(K.metal, boru([[x + .09 * s, y + .05 * s, z], [x + .15 * s, y + .08 * s, z], [x + .175 * s, y + .125 * s, z]], .011 * s, 10)); B.ekle(K.siyah, boru([[x - .09 * s, y + .1 * s, z], [x - .16 * s, y + .1 * s, z], [x - .15 * s, y + .03 * s, z], [x - .1 * s, y + .03 * s, z]], .009 * s, 14)); }; ca(-1.76, .955, tz - .13, 1.05); ca(-1.76, 1.085, tz - .13, .78);
      B.ekle(K.metal, kutu(.5, .012, .4), .0, .944, tz); B.ekle(K.demir, kutu(.42, .01, .32), .0, .947, tz); B.ekle(K.metal, boru([[0, .94, tz - .22], [0, 1.2, tz - .22], [0, 1.26, tz - .12], [0, 1.18, tz - .06]], .012));
      const fy = pbr('fayans', .8, {roughness: .14, color: 0xcfe0dc}); B.ekle(yama(fy, {oda}), kutu(4.5, .58, .012), -.95, 1.23, -d + .008); for (const x of [-2.75, -.55, .3, 1.0]) { B.kati(K.pvc, yk(.68, .7, .34, .01), x == -2.75 ? x + .2 : x, 1.88, -d + .18); } B.ekle(K.metal, kutu(.6, .1, .45), -1.62, 1.68, -d + .23); B.ekle(K.metal, kutu(.24, .9, .24), -1.62, 2.18, -d + .13);
      B.kati(K.pvc, yk(.7, 1.85, .68, .03), 2.35, .94, -d + .36); B.ekle(K.siyah, kutu(.69, .008, .01), 2.35, 1.3, -d + .7); for (const y of [1.05, 1.55]) B.ekle(K.metal, sil(.012, .012, .35, 10), 2.07, y, -d + .73); leke(B, 2.35, .008, -d + .4, .85, .85); [K.kirmizi, K.yesil, K.plastik].forEach((m, i) => B.ekle(m, yk(.05, .04, .01, .004), 2.3 + i * .11, 1.6 + (i % 2) * .06, -d + .705));
      // masa
      B.kati(K.ahsap, yk(1.35, .035, .85, .015), 1.0, .74, .75); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.ekle(K.ahsap, sil(.028, .02, .73, 12), 1.0 + a * .58, .365, .75 + b * .34); leke(B, 1.0, .009, .75, 1.6, 1.1);
      await ek('sandalye', 1.0, 0, -.12, 0, 1.0, null, false); await ek('sandalye', 1.0, 0, 1.75, PI, 1.0); leke(B, 1.0, .009, 1.7, .8, .7);
      await ek('vazo', 1.3, .757, .8, .5, 1.2, null, false); await ek('fincan', .72, .757, .62, 0, 1, null, false); bardak(1.12, .757, .52); B.ekle(K.porselen, torna([[0, .004], [.09, .004], [.125, .018], [.127, .016], [.09, 0], [0, 0]]), .95, .757, .95);
      for (let i = 0; i < 5; i++) B.ekle(K.pirinc, new T.TorusGeometry(.032, .012, 10, 22), .92 + (i % 3) * .035, .775 + i * .008, .93 + (i % 2) * .04, PI / 2 + i * .1); // simit
      cerceve(w - .02, 1.6, .7, -PI / 2, .6, .8, tabloRenk[0]); prizTablet(-w + .01, .5, 1.0, PI / 2); this.kose = V(this.x - 1.6, 1.5, this.z - d + .6); if (this.seviye > 1) vantilator(-2.6, .2, 1.2);
      await ek('bitki', -3.15, 0, 2.5, 2, .9);
    }
    // duvar saati
    { const z = d - .02; B.ekle(K.siyah, sil(.15, .15, .03, 40), .45, 2.05, z, PI / 2); B.ekle(K.porselen, sil(.135, .135, .034, 40), .45, 2.05, z, PI / 2); B.ekle(K.siyah, kutu(.008, .1, .004), .45, 2.09, z - .02); B.ekle(K.siyah, kutu(.07, .008, .004), .42, 2.05, z - .02); }
    await B.yavasBitir(ic); this.icKutu = B.kutular; this.kutular.push(...B.kutular); const say = 0; this.icKutuSay = say;
    this.insan = await insanKur(this);
    ic.position.copy(this.g.position); ic.updateMatrixWorld(true); this.hamIc = ic;
    this.icMat = new Set(); const mt = o => o.traverse(m => m.isMesh && [].concat(m.material).forEach(q => q.isMeshStandardMaterial && this.icMat.add(q))); mt(ic); mt(this.insan.kok); this.insan.kok.visible = false; this.silindi && this.insan.sil(sahne);
  }
  bosalt(sahne) { this.silindi = true; if (this.ic) { sahne.remove(this.ic); this.insan?.sil(sahne); this.yansimalar?.forEach(y => y.sil()); } sahne.remove(this.g); }
}

/* Sokak */
export const SIRA2 = -27; // ikinci sokağın kayması
export function sokakKur(sahne, evler, rnd, zaman) {
  const K = malzeme(), g = new T.Group(), B = new Insaat(), L = 70, ZS = [0, SIRA2]; const out = {g, lambalar: [], kutular: null, agaclar: []};
  // asfalt: ıslak, birikintiler gerçek yansıtır
  const rm = pbr('asfalt', 2.6, {roughness: .9, color: 0x9a9a9e}), rg = mergeGeometries(ZS.map(zo => { const p = new T.PlaneGeometry(L * 2, 6.4), u = p.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * L * 2, u.getY(i) * 6.4); return p.translate(0, -zo, 0); }));
  const yol = new T.Mesh(rg, rm); yol.rotation.x = -PI / 2; yol.position.set(0, 0, 11.2); yol.receiveShadow = true; g.add(yol);
  const bt = TL.load('assets/tex/birikinti.webp'); bt.wrapS = bt.wrapT = T.RepeatWrapping; out.yansima = new Yansima(yol, Q.dusuk ? 256 : 1024); yama(rm, {ref: out.yansima, birikinti: bt, su: doku('su_n', 1, false), zaman, dag: '.05'});
  for (const zo of ZS) { B.ekle(K.kaldirim, kutu(L * 2, .14, 1.8), 0, .05, 7.1 + zo); B.ekle(K.beton, kutu(L * 2, .18, .16), 0, .05, 8.02 + zo); B.ekle(K.kaldirim, kutu(L * 2, .14, 1.8), 0, .05, 15.3 + zo); B.ekle(K.beton, kutu(L * 2, .18, .16), 0, .05, 14.38 + zo); } B.engel(-L, -1, -70, L, 0, 40);
  B.ekle(K.cim, kutu(L * 2, .12, 17), 0, .03, -2.3); B.ekle(K.cim, kutu(L * 2, .12, 30), 0, .03, 6.2 + SIRA2 - 15); for (const e of evler) B.ekle(K.kaldirim, kutu(1.4, .02, 2.5), e.x + 1.85, .1, e.z + 4.95);
  for (const zo of ZS) for (let i = -9; i <= 9; i++) B.ekle(K.beyaz, kutu(2, .004, .1), i * 7, .003, 11.2 + zo);
  // arka bahçe: ilk sıranın evleriyle ikinci sokak arasında, aralarından geçilen çitler, çamaşır ipi, kulübe, sebze
  evler.filter(e => !e.sira).forEach((e, n) => { const z = -9.55; for (const s of [-1, 1]) { const x = e.x + s * 3.1; B.kati(K.ahsapK, kutu(4.2, .06, .05), x, .5, z); B.ekle(K.ahsapK, kutu(4.2, .06, .05), x, .95, z); for (let i = 0; i < 24; i++) B.ekle(K.ahsap, kutu(.13, 1.15 + (i % 3) * .03, .025), x - 2.05 + i * .178, .66, z + .04); B.engel(x - 2.1, 0, z - .05, x + 2.1, 1.2, z + .07); }
    if (n % 2) { for (const s of [-1, 1]) { B.kati(K.ahsapK, sil(.05, .06, 2, 8), e.x + s * 2.4, 1.05, -6.6); B.ekle(K.ahsapK, kutu(.06, .06, .9), e.x + s * 2.4, 2, -6.6); } for (const dz of [-.35, .35]) { B.ekle(K.siyah, sil(.005, .005, 4.8, 4), e.x, 2.02, -6.6 + dz, 0, 0, PI / 2); let x = -2.1; while (x < 1.6) { const w = .35 + rnd() * .7, h = .45 + rnd() * .7; B.ekle([K.beyaz, K.perde, K.carsaf][Math.floor(rnd() * 3)], new T.PlaneGeometry(w, h, 4, 3), e.x + x + w / 2, 2 - h / 2, -6.6 + dz); x += w + .12; } } }
    else { B.kati(K.ahsap, kutu(2, 2, 1.6), e.x - 1.8, 1.09, -7.2); for (const s of [-1, 1]) B.ekle(K.kiremit, kutu(2.3, .06, 1.05), e.x - 1.8, 2.28, -7.2 + s * .47, s * .5); B.ekle(K.ahsapK, kutu(.75, 1.6, .05), e.x - 1.8, .92, -6.38); for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) B.ekle(j % 4 ? K.yesil : K.kirmizi, new T.SphereGeometry(.09 + rnd() * .06, 7, 5), e.x + .6 + j * .32, .17, -7.6 + i * .6); } });
  // bahçe duvarları
  for (const e of evler) for (const [a, b] of [[-6.6, 1.0], [2.7, 6.6]]) { const w = b - a, x = e.x + (a + b) / 2, dz = 6.05 + e.z; B.kati(K.tugla, kutu(w, .62, .2), x, .38, dz); B.ekle(K.beton, yk(w + .06, .07, .28, .015), x, .72, dz); for (let i = 0; i <= w / .14; i++) B.ekle(K.demir, sil(.009, .009, .5, 6), e.x + a + .04 + i * .14, 1.0, dz); B.ekle(K.demir, kutu(w, .025, .03), x, 1.2, dz); }
  // sokak lambaları + ışık havuzu
  for (const zo of ZS) for (const x of [-56, -42, -28, -14, 0, 14, 28, 42, 56]) { B.ekle(K.demir, sil(.05, .08, 5, 12), x, 2.5, (7.7 + zo)); B.ekle(K.demir, boru([[x, 4.9, (7.7 + zo)], [x, 5.3, 8 + zo], [x, 5.4, 8.8 + zo]], .035, 12)); B.ekle(K.demir, yk(.2, .08, .5, .03), x, 5.4, 9 + zo); B.ekle(K.sokakAmpul, kutu(.14, .02, .36), x, 5.355, 9 + zo); B.engel(x - .08, 0, (7.62 + zo), x + .08, 5, 7.78 + zo); B.ekle(isikHavuzu(), new T.PlaneGeometry(11, 9), x, .012, 9.4 + zo, -PI / 2); out.lambalar.push(V(x, 5.1, 9 + zo)); }
  // arka bahçe ve kapı lambaları
  for (const e of evler) if (!e.sira) { const x = e.x + 6.9; B.ekle(K.demir, sil(.025, .035, 2.3, 8), x, 1.2, -9.5); B.ekle(K.sokakAmpul, new T.SphereGeometry(.07, 12, 8), x, 2.4, -9.5); B.ekle(isikHavuzu(), new T.PlaneGeometry(6, 6), x, .1, -9.2, -PI / 2); out.lambalar.push(V(x, 2.35, -9.3)); }
  // direk telleri
  for (const [y, z] of [[6.2, 15.8], [6.4, 16], [6.0, 15.9]]) for (let i = -4; i < 4; i++) B.ekle(K.siyah, boru([[i * 16, y, z], [i * 16 + 8, y - .5, z], [i * 16 + 16, y, z]], .012, 14)); for (let i = -4; i <= 4; i++) { B.ekle(K.ahsapK, sil(.1, .13, 7, 10), i * 16, 3.5, 15.9); B.ekle(K.ahsapK, kutu(.1, .1, 1), i * 16, 6.1, 15.9); }
  // karşı sıra + arka fon
  const cepheler = [0x8d8273, 0x77828a, 0x93796a, 0x80876f, 0x8a8a8a]; out.golgelik = evler.map(e => [e.x - 4.45, .1, e.z - 3.95, e.x + 4.45, 3.2, e.z + 3.95]).concat(evler.map(e => [e.x - 4.45, 3.1, e.z - 1.8, e.x + 4.45, 4.5, e.z + 1.8])); out.tac = [];
  for (let i = -7; i <= 7; i++) { const h = 6 + Math.floor(rnd() * 3) * 3; out.golgelik.push([i * 10 - 4.6, 0, 17, i * 10 + 4.6, h, 24]); const m = pbr('siva', 3, {color: cepheler[Math.floor(rnd() * 5)], roughness: .95}); B.ekle(m, kutu(9.2, h, 7), i * 10, h / 2, 20.5); B.ekle(K.beton, kutu(9.5, .2, 7.3), i * 10, h + .1, 20.5); for (let f = 0; f < h / 3; f++) for (let k = 0; k < 3; k++) { const yan = rnd(); B.ekle(yan < .28 ? K.sicak : yan < .36 ? K.soguk : K.siyah, new T.PlaneGeometry(1.15, 1.3), i * 10 - 3 + k * 3, f * 3 + 1.7, 16.98, 0, PI); B.ekle(K.beyaz, kutu(1.35, .08, .16), i * 10 - 3 + k * 3, f * 3 + 1.0, 16.95); if (rnd() < .3) { B.ekle(K.beton, kutu(2.2, .12, .9), i * 10 - 3 + k * 3, f * 3 + .55, 16.6); for (let q = 0; q < 12; q++) B.ekle(K.demir, sil(.01, .01, .8, 4), i * 10 - 4 + k * 3 + q * .18, f * 3 + 1, 16.18); } } }
  B.engel(-L, 0, 16.9, L, 30, 24); const AR = std({color: 0x76808f, roughness: 1}); for (const s of [-1, 1]) { B.ekle(AR, kutu(6, 14, 84), s * (L - 1), 7, -14); } for (let i = -8; i <= 8; i++) { const h = 5 + rnd() * 6; B.ekle(AR, kutu(8, h, 5), i * 9, h / 2, SIRA2 - 22); for (let k = 0; k < 5; k++) if (rnd() < .5) B.ekle(K.sicak, new T.PlaneGeometry(.8, 1), i * 9 - 3 + k * 1.5, 1.6 + Math.floor(rnd() * h / 3) * 2.6, SIRA2 - 19.48); }
  // yuva: su dolu kova + leğen
  const yx = -7, yz = 6.95; B.ekle(K.plastik, torna([[0, .01], [.13, .01], [.17, .3], [.185, .3], [.185, .315], [.16, .312], [.12, .025], [0, .025]]), yx + 7.9, .12, yz); B.ekle(K.su, new T.CircleGeometry(.162, 30), yx + 7.9, .38, yz, -PI / 2); B.ekle(K.metal, boru([[.72, .42, yz], [.75, .28, yz + .16], [.9, .2, yz + .21], [1.05, .28, yz + .16], [1.08, .42, yz]], .004)); out.yuva = V(.9, .52, yz); out.kovalar = [[.38, .02, 1], [1.4, .05, 1.15], [.62, .42, .8], [1.2, .42, .9]].map(([x, dz, o]) => { const q = new T.Group(), C = new Insaat(); C.ekle(o > 1 ? K.demir : K.plastik, torna([[0, .01], [.13, .01], [.17, .3], [.185, .3], [.185, .315], [.16, .312], [.12, .025], [0, .025]]), 0, 0, 0); C.ekle(K.su, new T.CircleGeometry(.162, 24), 0, .26, 0, -PI / 2); C.bitir(q, true); q.position.set(x, .12, yz + dz); q.scale.setScalar(o); q.visible = false; g.add(q); return q; });
  // çöp konteyneri
  B.kati(K.yesil, yk(1.3, .9, .85, .04), -17.6, .65, 7.2); B.ekle(K.demir, yk(1.36, .06, .9, .02), -17.6, 1.13, 7.2, .06);
  // evlerin dış kabuğu sokakla birlikte çizilir: ev başına ayrı çağrı gitmez
  for (const e of evler) { for (const [mt, l] of e.kabuk) { if (!B.m.has(mt)) B.m.set(mt, []); for (const q of l) B.m.get(mt).push(q.translate(e.x, .16, e.z)); } e.kabuk = null; }
  out.kutular = B.kutular; B.bitir(g, true, 36); sahne.add(g);
  (async () => {
    const a = await model('agac'); const yer = [[0, 1.6], [14, 2.6], [-14, 2.2], [28, 1.2], [-28, 3], [7, -9], [-9, -8.5], [22, -8], [-36, -7], [42, 2.2], [36, -8.2], [-42, 1.6], ...[[0, 2], [14, 1.4], [-14, 2.8], [28, 2.4], [-28, 1.8], [42, 2.8], [-42, 2.4], [7, -7], [-21, -8], [35, -7.5]].map(([x, z]) => [x, z + SIRA2])]; for (const [x, z] of yer) out.tac.push([V(x, 2.9, z), 1.9]);
    // ağaç, araba ve saksılar tek seferde çizilir; yakın ağaç ayrıntılı, uzak ağaç sade
    const cok = (o, l, yaz) => { o.updateMatrixWorld(true); const c = []; o.traverse(m => { if (!m.isMesh || !m.visible) return; const e = new T.InstancedMesh(m.geometry, m.material, l.length); l.forEach((q, i) => e.setMatrixAt(i, q.clone().multiply(m.matrixWorld))); e.castShadow = m.castShadow; e.receiveShadow = true; e.frustumCulled = false; e.userData.k = m.matrixWorld.clone(); g.add(e); c.push(e); yaz?.(e, m); }); return c; }, yerM = (x, y, z, ry, s2 = 1) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s2, s2, s2));
    const agc = yer.map(([x, z]) => ({p: V(x, 1.7, z), m: yerM(x, .5, z, rnd() * 6, .2 + rnd() * .03)})), agM = ['LOD1', 'LOD2'].map(n => { const c = []; a.scene.updateMatrixWorld(true); a.scene.traverse(m => { if (!m.isMesh || !m.name.includes(n)) return; if (m.material.name == 'leaf') { m.material.color.set(0x9fb38a); m.material.side = 2; m.material.shadowSide = 2; } const e = new T.InstancedMesh(m.geometry, m.material, agc.length); e.castShadow = e.receiveShadow = true; e.frustumCulled = false; e.userData.k = m.matrix.clone(); g.add(e); c.push(e); }); return c; }), mt = new T.Matrix4();
    out.agacBak = p => { const yk2 = agc.map(t => t.p.distanceTo(p) < 16); agM.forEach((c, i) => { for (const e of c) { let n = 0; agc.forEach((t, j) => { if (yk2[j] == !i) e.setMatrixAt(n++, mt.multiplyMatrices(t.m, e.userData.k)); }); e.count = n; e.visible = n > 0; e.instanceMatrix.needsUpdate = true; } }); }; out.agacBak(V(0, 1, 7));
    const ar = kopya(await model('araba'), m => { if (/plate|emblem/i.test(m.name)) m.visible = false; m.material.side = 2; }), al = [[-13.5, 0], [22, SIRA2], [-34, SIRA2]].map(([x0, zo]) => { const x = x0 + rnd() * 3; out.kutular.push([x - 2.1, 0, 8.6 + zo, x + 2.1, .75, 10.7 + zo], [x - 1.1, .7, 8.9 + zo, x + 1.1, 1.12, 10.4 + zo]); return yerM(x, 0, 9.6 + zo, PI / 2); }); cok(ar, al);
    cok(kopya(await model('bitki')), evler.map(e => yerM(e.x + 2.95, .12, e.z + 4, rnd() * 6, .95)));
  })();
  return out;
}

export function gokKur() {
  const m = new T.ShaderMaterial({side: T.BackSide, depthWrite: false, uniforms: {ay: {value: V(-.45, .55, .62).normalize()}, safak: {value: 0}, gun: {value: 0}}, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform vec3 ay;uniform float safak,gun;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.062,.055,.07),vec3(.006,.011,.03),pow(y,.45));c+=vec3(.10,.055,.025)*exp(-y*9.);
      vec3 g=floor(v*170.);float s=h(g);c+=step(.9965,s)*smoothstep(.5,.1,length(fract(v*170.)-.5))*vec3(.8,.9,1.)*(s-.9965)*300.*smoothstep(.05,.3,y);
      float m=dot(v,ay);vec3 q=v-ay;float di=smoothstep(.99935,.9995,m);c+=di*vec3(3.,2.9,2.6)*(.55+.45*n(q*90.));c+=vec3(.25,.3,.42)*pow(max(m,0.),220.)*.5+vec3(.05,.065,.1)*pow(max(m,0.),14.);
      float b=n(v*vec3(3.,7.,3.)+4.)*.6+n(v*vec3(7.,16.,7.))*.4;b=smoothstep(.5,.85,b)*smoothstep(0.,.25,y);c=mix(c,vec3(.03,.036,.055)+vec3(.12,.14,.18)*pow(max(m,0.),6.),b*.75);c=mix(c,mix(vec3(.95,.46,.22),vec3(.12,.2,.42),pow(y,.38))*.62,safak*.85);if(gun>0.){float u=max(v.y,0.);vec3 g2=mix(vec3(.72,.82,.92),vec3(.13,.34,.72),pow(u,.55));vec3 cv=v/(v.y+.12);float bl=n(vec3(cv.xz*1.5,2.))*.55+n(vec3(cv.xz*3.4,5.))*.3+n(vec3(cv.xz*8.,9.))*.15;bl=smoothstep(.5,.78,bl)*smoothstep(.02,.2,v.y);g2=mix(g2,vec3(1.,.99,.97)*(.82+.3*bl),bl*.85);float m2=dot(v,ay);g2+=vec3(1.,.9,.7)*(pow(max(m2,0.),900.)*9.+pow(max(m2,0.),12.)*.16);if(v.y<0.)g2=mix(g2,vec3(.3,.31,.28),smoothstep(0.,-.12,v.y));g2=mix(g2,mix(vec3(.98,.5,.24),vec3(.25,.33,.6),pow(u,.4))*.85,safak*.8);c=mix(c,g2*.92,gun);}gl_FragColor=vec4(c,1.);}`});
  const s = new T.Mesh(new T.SphereGeometry(50, 32, 20), m); s.frustumCulled = false; s.renderOrder = -10; return s;
}
