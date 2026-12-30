// Oyun döngüsü: uçuş, konma, kan emme, tehlikeler, yuva, kontroller
import * as T from 'three';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {Boru, damarU, damarUzak} from './efekt.js?v=15';
import {Ev, sokakKur, gokKur, model, rasgele, Q, nefes, malzeme, isikHavuzu, SIRA2} from './dunya.js?v=15';
import {insanKur, BOLGE} from './insan.js?v=15';
import * as kayit from './kayit.js?v=15';
import * as Y from './tycoon.js?v=15';
import {Gunduz, GUNES, AY, golgede} from './gunduz.js?v=15';
import * as Mo from './modifiye.js?v=15';
import {ses} from './ses.js?v=15';
import {kisiOf, defterK, BOLUM, SON_GAZETE, KISI, TV, GOREV, gorevSec, manset, mansetGun} from './hikaye.js?v=15';
const $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), kis = T.MathUtils.clamp;
const DOK = matchMedia('(pointer:coarse)').matches && navigator.maxTouchPoints > 0;

/* Kayıt */
const ILK = {banka: 0, hiz: 0, sessiz: 0, mide: 0, suru: 0, mahalle: 1, tohum: 7, kalite: 'oto', has: 1, ses: true, toplam: 0, gece: 1, gorev: [], tamam: 0, defter: {}, ip: {}, basladi: false, bitti: false, hortum: 0, zehir: 0, refleks: 0, sonsuz: 0, avda: 0, zaman: 0, takili: {}, parca: {}, gazete: null};
const TYILK = {hat: {}, kralice: 0, depo: 0, acik: 1, sokak: 1, son: 0, gun: false};
let MOD = kayit.sonMod(); const TY = () => MOD == 'tycoon';
const yukleD = () => { const d = {...structuredClone(ILK), ...(TY() ? structuredClone(TYILK) : {}), ...kayit.oku(MOD), ...kayit.ayarOku()}; if (TY()) sokakSec(d, d.sokak); d.mahalle = Math.min(3, d.mahalle); if (!d.gorev.length) d.gorev = gorevSec(d.mahalle, d.gece); d.suru += d.avda; d.avda = 0; if (!Number.isFinite(d.zaman)) d.zaman = 0; if (d.gun && d.zaman < GECE) d.zaman = GECE + 20; return d; };
const GECE = 360, GUN = 240, TAM = GECE + GUN; // saniye: gece 6, gündüz 4 dakika
const tk = id => { const p = Mo.parca(id); return p && D.takili[p.y] == id; };
const sokakSec = (d, n) => { d.sokak = n; d.mahalle = (n - 1) % 3 + 1; d.sonsuz = n - d.mahalle; }; let D;
D = yukleD(); const seviye = () => D.mahalle + D.sonsuz, et = l => 1 - Math.exp(-l * .2); // et: seviye arttıkça azalan verim
const kaydet = () => { if (basladiMi) kayit.yaz(MOD, D); }; let basladiMi = false; // menüdeyken kayda dokunulmaz
Q.dusuk = D.kalite == 'dusuk' || (D.kalite == 'oto' && DOK); Q.aniso = Q.dusuk ? 4 : 12;

/* Çizici */
const canvas = $('c'), r = new T.WebGLRenderer({canvas, antialias: false, powerPreference: 'high-performance'});
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.info.autoReset = false;
const PR = () => Math.min(devicePixelRatio || 1, Q.dusuk ? 1.25 : 1.75); let olc = 1;
const sahne = new T.Scene(), cam = new T.PerspectiveCamera(78, 1, .006, 90); cam.rotation.order = 'YXZ'; sahne.add(cam);
sahne.fog = new T.FogExp2(0x0d1018, .014); r.setSize(innerWidth, innerHeight, false); r.setPixelRatio(PR());
const boru = new Boru(r, sahne, cam, Q.dusuk), U = boru.u, zaman = {value: 0};
let govdeY = null; function boyut() { try { cizildi = ''; } catch {} const w = innerWidth, h = innerHeight; cam.aspect = w / h; cam.fov = w < h ? 92 : 76; cam.updateProjectionMatrix(); if (govdeY) govdeY(w < h); r.setPixelRatio(PR() * olc); r.setSize(w, h, false); boru.boyut(w, h, PR() * olc); }
addEventListener('resize', boyut); boyut();

/* Işık havuzu: sayısı sabit kalır, yeri ve gücü değişir (shader yeniden derlenmez) */
const ay = new T.DirectionalLight(0x9db8ff, 1.5); ay.castShadow = true; ay.shadow.mapSize.setScalar(Q.dusuk ? 1024 : 2048); Object.assign(ay.shadow.camera, {left: -22, right: 22, top: 20, bottom: -20, near: 1, far: 70}); ay.shadow.bias = -.0004; ay.shadow.normalBias = .03; ay.shadow.autoUpdate = false; sahne.add(ay, ay.target);
const oda = new T.SpotLight(0xffe0c2, 0, 9, 1.33, .5, 1.6); oda.castShadow = true; oda.shadow.mapSize.setScalar(Q.dusuk ? 512 : 1536); oda.shadow.camera.near = .08; oda.shadow.bias = -.0012; oda.shadow.normalBias = .012; sahne.add(oda, oda.target);
const nokta = (c, m) => { const p = new T.PointLight(c, 0, m, 1.7); sahne.add(p); return p; };
const dolgu = nokta(0xffe6cd, 7), kose = nokta(0xffa65c, 4.5), tvI = nokta(0x86b4ff, 5), sokI = Array.from({length: Q.dusuk ? 1 : 3}, () => nokta(0xffa95e, 15));
const hemi = new T.HemisphereLight(0x5c6f9c, 0x2a2118, .5); sahne.add(hemi); const gok = gokKur(); sahne.add(gok);
const pm = new T.PMREMGenerator(r);
let geceOrt = null, gunOrt = null, envTamam; const envHazir = new Promise(f => envTamam = f); new RGBELoader().load('assets/gece.hdr', t => { t.mapping = T.EquirectangularReflectionMapping; sahne.environment = pm.fromEquirectangular(t).texture; geceOrt = sahne.environment; sahne.environmentIntensity = .55; envTamam(); });

/* Oyuncu */
const P = {p: V(), v: V(), yaw: 0, pit: 0, durum: 'uc', kapa: null, n: V(0, 1, 0), karin: 0, can: 100, hortum: 0, ilgi: 0, emiyor: false, kork: 0};
const MIDE = () => Math.round((tk('depo') ? 1.25 : 1) * (10 + Math.min(5, D.mide) * 5 + Math.max(0, D.mide - 5) * 4)), HIZ = () => (1.55 + et(D.hiz) * 1.75) * (tk('baykus') ? .93 : 1) * (tk('depo') ? .95 : 1);
const kosar = () => tus.ShiftLeft || tus.ShiftRight || hizBas, parcaSes = () => (tk('baykus') ? .6 : tk('pervane') ? 1.3 : tk('jet') ? (kosar() ? 1.9 : 1.12) : 1), gurultu = () => (1 - et(D.sessiz) * .6) * parcaSes() + (P.gur ?? 0);
/* Kendi bacakların ve hortumun */
const govde = new T.Group(); cam.add(govde); govdeY = d => govde.position.y = d ? -.0045 : 0; govdeY(innerWidth < innerHeight); const kM = new T.MeshStandardMaterial({color: 0x5a4028, roughness: .55, emissive: 0x2a1a0e, emissiveIntensity: .35}), kanM = new T.MeshStandardMaterial({color: 0x5a1a14, roughness: .3, emissive: 0x300000});
const hort = new T.Mesh(new T.CylinderGeometry(.00016, .00042, .02, 8).rotateX(-Math.PI / 2).translate(0, 0, -.01), kM); hort.position.set(0, -.0082, -.0085); govde.add(hort);
for (const s of [-1, 1]) { const c = new T.CatmullRomCurve3([[.004, -.013, -.007], [.0098, -.0065, -.0125], [.0125, -.0088, -.0185], [.0118, -.0135, -.0235], [.0135, -.015, -.026]].map(q => V(q[0] * s, q[1], q[2]))); const m = new T.Mesh(new T.TubeGeometry(c, 26, .00016, 6), kM); govde.add(m); const a = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.0012, -.0075, -.009], [.0032, -.0045, -.014], [.0062, -.0035, -.019]].map(q => V(q[0] * s, q[1], q[2]))), 14, .00011, 5), kM); govde.add(a); }
const kanatT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, '#fff'); g.addColorStop(.5, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
const kanat = [-1, 1].map(s => { const m = new T.Mesh(new T.PlaneGeometry(.016, .02), new T.MeshBasicMaterial({map: kanatT, color: 0xb9c6d8, transparent: true, opacity: .05, side: 2, depthWrite: false})); m.position.set(s * .0185, .0025, -.0125); govde.add(m); return m; });
let ayna = null, suruler = []; // aynada görünen bedenin ve sürün
const kil = new T.InstancedMesh(new T.CylinderGeometry(.00002, .00005, .008, 4).translate(0, .004, 0).rotateX(.7), new T.MeshStandardMaterial({color: 0x2c1c12, roughness: .7}), 70); kil.visible = false; kil.frustumCulled = false; sahne.add(kil);
const isirik = new T.Mesh(new T.PlaneGeometry(.013, .013), new T.MeshBasicMaterial({map: kanatT, color: 0xa01414, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4})); sahne.add(isirik);
/* Sprey bulutu */
const bulutlar = []; { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); for (let i = 0; i < 44; i++) { const s = new T.Sprite(new T.SpriteMaterial({map: t, transparent: true, depthWrite: false, color: 0xd6dfd0, opacity: 0})); s.visible = false; sahne.add(s); bulutlar.push({s, t: 9, v: V()}); } }
let bi = 0; const sisle = (p, y, koku) => { const b = bulutlar[bi++ % 44]; b.t = 0; b.koku = koku; b.s.material.color.set(koku == 1 ? 0x9fd06a : 0xd6dfd0); b.s.visible = true; b.s.position.copy(p); b.v.copy(y).multiplyScalar(2.6 + Math.random() * 1.8).add(V(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(.6)); };

const gd = new Gunduz(sahne);
/* Mahalle */
let evler = [], sokak = null, mod = 'yukle';
function mahalleKur() {
  for (const e of evler) e.bosalt(sahne); if (sokak) sahne.remove(sokak.g);
  const s = rasgele(D.tohum + seviye() * 101), tema = seviye() == 1 ? ['yatak2', 'mutfak2', 'yatak', 'salon', 'mutfak', 'salon2'] : ['salon', 'yatak', 'mutfak', 'salon2', 'yatak2', 'mutfak2'].map(a => [s(), a]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  const yer = [...tema.map((t, i) => [t, (i - 2.5) * 14, 0]), ['k0', -49, 0], ['k1', 49, 0], ...[...Array(8)].map((_, i) => ['k' + (i + 2), (i - 3.5) * 14, 1])], KT = ['mutfak', 'yatak', 'salon', 'mutfak', 'salon', 'yatak', 'mutfak', 'salon', 'yatak', 'mutfak'];
  evler = yer.map(([t, x, sr]) => { const k = t[0] == 'k' && t.length < 3 ? +t.slice(1) : -1, e = new Ev(k < 0 ? t.replace('2', '') : KT[k], x, seviye(), s, t, D.mahalle, k < 0 ? (t.endsWith('2') ? 1 : 0) : k % 2, sr * SIRA2, sr); sahne.add(e.g); return e; }); sokak = sokakKur(sahne, evler, s, zaman); ay.shadow.needsUpdate = true; golgeH.set(999, 0, 0); gd.kur(sokak, evler); kovaYaz(); isikAyar(20);
}
const golgeH = V(999, 0, 0), kutuB = new T.Box3(), kure = new T.Sphere();
const yuvaPos = () => sokak.yuva;
const kareBekle = () => new Promise(f => window.__test ? setTimeout(f, 0) : requestAnimationFrame(() => f()));
async function odaOrtam(e) { // odanın kendi yansıma küresi; her karede bir yüzü çizilir ki oyun takılmasın
  const rt = new T.WebGLCubeRenderTarget(128, {type: T.HalfFloatType}), c = new T.CubeCamera(.05, 30, rt); c.position.set(e.x + .1, 1.45, e.z + .3); c.coordinateSystem = r.coordinateSystem; c.updateCoordinateSystem(); c.updateMatrixWorld(true);
  for (let i = 0; i < 6; i++) { await kareBekle(); const g = e.ic.visible, h = e.insan.kok.visible; e.ic.visible = true; e.insan.kok.visible = false; ayarla(e, true); const o = r.getRenderTarget(), a = ay.shadow.needsUpdate; ay.shadow.needsUpdate = false; oda.shadow.autoUpdate = false; oda.shadow.needsUpdate = i == 0; r.setRenderTarget(rt, i); r.clear(); r.render(sahne, c.children[i]); r.setRenderTarget(o); ay.shadow.needsUpdate = a; e.ic.visible = g; e.insan.kok.visible = h; }
  await kareBekle(); const t = pm.fromCubemap(rt.texture).texture; for (const m of e.icMat) { m.envMap = t; m.envMapIntensity = 1; } rt.dispose();
}
/* Evleri sen oynarken arkada, parça parça hazırlar: model, doku, shader ayrı ayrı karelere dağılır */
const evUzak = e => Math.hypot(e.x - P.p.x, e.z - P.p.z); let hazirSira = 0, hazirZincir = Promise.resolve(); const hazirla = () => { const s = ++hazirSira; return hazirZincir = hazirZincir.then(() => s == hazirSira && hazirlaIc(s)); };
async function hazirlaIc(s) {
  const l = evler.slice(); while (l.length) { l.sort((a, b) => evUzak(a) - evUzak(b)); if (evler.filter(e => e.hazir).length >= 3) while (evUzak(l[0]) > (Q.dusuk ? 26 : 46)) { await new Promise(f => setTimeout(f, 400)); if (s != hazirSira) return; l.sort((a, b) => evUzak(a) - evUzak(b)); } const e = l.shift(); if (e.yukleniyor) continue;
    try { await e.yukle(sahne, q => insanKur(q, sahne)); if (s != hazirSira || e.silindi) return; const ic = e.hamIc; ic.visible = false; const tx = new Set(); for (const m of e.icMat) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) if (m[k]?.image) tx.add(m[k]); for (const t of tx) { r.initTexture(t); await kareBekle(); if (s != hazirSira) return; }
      e.insan.kok.visible = true; const gr = [ic, e.insan.kok]; ic.visible = true; for (const g of gr) { await r.compileAsync(g, cam, sahne); await kareBekle(); if (s != hazirSira) return; } ic.visible = false; e.insan.kok.visible = false; sahne.add(ic); e.ic = ic; await odaOrtam(e); if (s != hazirSira) return; e.hazir = true; if (G.gun) { gunYeri(e); e.gunde = true; } e.isikAcik = e.tema != 'yatak' || G.gun; ay.shadow.needsUpdate = true; } catch (h) { console.error(h); } }
}
const ucHazir = () => new Promise(f => { const b = Date.now(), k = setInterval(() => { if (evler.filter(e => e.hazir).length >= 3 || Date.now() - b > 45000) { clearInterval(k); f(); } }, 60); }); // üç ev hazırsa başlanır, kalanı arkada gelir
let isikK = 0, aktif = null;
const GECE_R = new T.Color(0x9fb8ff); function ayarla(e, hemen) { // oda ışıklarını en yakın eve taşı
  const h = e?.ic ? 1 : 0; if (!h) { oda.intensity = dolgu.intensity = kose.intensity = tvI.intensity = 0; aktif = null; return; }
  if (aktif != e) { aktif = e; isikK = e.isikAcik ? 1 : 0; oda.position.set(e.x, 2.36, e.z); oda.target.position.set(e.x, 0, e.z + .001); dolgu.position.set(e.x, 1.95, e.z + .2); kose.position.copy(e.kose); if (e.tv) tvI.position.copy(e.tv.p); }
  isikK += ((e.isikAcik ? 1 : 0) - isikK) * (hemen ? 1 : .14); const l = isikK; const tk = e.tema == 'mutfak' ? .62 : 1; oda.intensity = 27 * l * tk; dolgu.intensity = 8.5 * l * tk + (e.tema == 'yatak' ? 9 * (1 - l) : 0); dolgu.color.set(0xffe6cd).lerp(GECE_R, e.tema == 'yatak' ? 1 - l : 0); kose.intensity = e.tema == 'yatak' ? 1.9 : 2.2; tvI.intensity = e.tv ? 2.6 + Math.sin(zaman.value * 7) * .5 + Math.sin(zaman.value * 2.3) * .7 : 0;
  if (e.ampul) e.ampul.emissiveIntensity = 9 * l + .02; for (const m of e.icMat ?? []) m.envMapIntensity = e.tema == 'yatak' ? .6 + .4 * l : 1;
}

/* Çarpışma */
function carp(kutular, ox, oy, oz, R) { let deg = null; for (const b of kutular) { const x = P.p.x - ox, y = P.p.y - oy, z = P.p.z - oz; if (x < b[0] - R || x > b[3] + R || y < b[1] - R || y > b[4] + R || z < b[2] - R || z > b[5] + R) continue; const d = [x - b[0] + R, b[3] + R - x, y - b[1] + R, b[4] + R - y, z - b[2] + R, b[5] + R - z]; let i = 0; for (let k = 1; k < 6; k++) if (d[k] < d[i]) i = k; const e = i >> 1, s = i % 2 ? 1 : -1, ek = 'xyz'[e]; P.p[ek] += s * d[i]; if (P.v[ek] * s < 0) P.v[ek] *= -.15; deg = V(); deg[ek] = s; } return deg; }
let sonYuzey = null, sonYZ = 0, yakinlar = [];
const yakinBul = () => evler.filter(e => e.hazir && (e.insan.disarda ? e.insan.kok.position.distanceTo(P.p) < 5.2 : e.ice(P.p, .2))); // etkileşebileceğin insanlar
function carpisma() {
  let n = null; const R = .022; for (let i = 0; i < 2; i++) { n = carp(sokak.kutular, 0, 0, 0, R) ?? n; for (const e of evler) if (Math.abs(P.p.x - e.x) < 7.5 && Math.abs(P.p.z - e.z) < 8) { n = carp(e.kutular, e.x, .16, e.z, R) ?? n; if (!e.hazir) n = carp([[-4, 0, -3.5, 4, 3, 3.5]], e.x, .16, e.z, R) ?? n; if (e.kapiAci < .25) n = carp([e.kapiKutu], e.x, .16, e.z, R) ?? n; } }
  if (G.gun) n = carp(gd.masalar ?? [], 0, 0, 0, R) ?? n; for (const e of yakinlar) for (const [a, b, ra] of e.insan.govdeler()) { const c = new T.Line3(a, b).closestPointToPoint(P.p, true, V()), d = P.p.clone().sub(c), l = d.length(); if (l < ra + .012) { P.p.copy(c).addScaledVector(d.multiplyScalar(1 / (l || 1)), ra + .012); P.v.multiplyScalar(.9); } }
  if (n) { sonYuzey = n; sonYZ = .25; }
}

/* Damar bulma */
const HORT = .0115, TUT = () => .0014 * (1 + et(D.hortum) * .8); const D2 = {u: 0, v: 0, b0: V(), a: V(), b: V(), uz: 1, yak: 0, damar: false, birak: true, nab: 0, batis: false}; const igne = new T.Mesh(new T.CylinderGeometry(.00013, .0005, 1, 10).translate(0, -.5, 0).rotateX(Math.PI), kM); igne.visible = false; igne.frustumCulled = false; sahne.add(igne);
function damarKur() { cam.updateMatrixWorld(); D2.b0.set(0, 1, 0).applyQuaternion(cam.quaternion).add(V(0, 0, -.5).applyQuaternion(cam.quaternion)); D2.u = D2.v = 0; D2.birak = true; D2.damar = false; D2.nab = .4; D2.altin = Math.random() < (G.gun ? .14 : .05); D2.gordu = false; damarU.dAlt.value = D2.altin ? 1 : 0; P.onceC = null; const s = damarU.dSek.value; do s.set(Math.random() * 3.14, .0006 + Math.random() * .0011, Math.random() * 6.28, (Math.random() < .5 ? -1 : 1) * (.0035 + Math.random() * .0055)); while (damarUzak(0, 0, s) < .003); }
const gezdir = (dx, dy, s) => { if (P.hortum > .1) return; D2.u += dx * s; D2.v -= dy * s; const l = Math.hypot(D2.u, D2.v); if (l > HORT) { D2.u *= HORT / l; D2.v *= HORT / l; } };

/* Konma, emme, uçma */
const ray = new T.Raycaster(); ray.far = .5;
function hedefBul() { if (!yakinlar.length) return null; cam.updateMatrixWorld(); const isin = [[0, 0], [0, -.35], [.3, 0], [-.3, 0], [0, .35], [0, -.8]].map(([x, y]) => { const q = new T.Raycaster(); q.setFromCamera(new T.Vector2(x, y), cam); q.far = x || y ? .28 : .5; return q; }); const l = yakinlar.map(e => [Math.min(...e.insan.govdeler().map(([a, b, ra]) => new T.Line3(a, b).closestPointToPoint(P.p, true, V()).distanceTo(P.p) - ra)), e]).filter(q => q[0] < .34).sort((a, b) => a[0] - b[0]); for (const [, e] of l) { const h = e.insan.konma(isin); if (h) return h; } return null; }
let mesaj = null, mesajT = 0; const soyle = (t, s = 1.8) => { mesaj = t; mesajT = s; };
/* Ekranı boğmamak için: her ipucu birkaç kez gösterilir, sonra susar. Aynı anda tek satır. */
let ipK = null, ipT = 0, ipOn = false; const ogret = (k, t, en = 2) => { if (k != ipK) { ipK = k; ipT = 0; ipOn = (D.ip[k] ?? 0) < en; if (ipOn && en < 50) D.ip[k] = (D.ip[k] ?? 0) + 1; } return ipOn && ipT < 4.5 ? t : ''; };
/* Gece: görevler, çarpan, sayaçlar */
const G = {t: 0, kan: 0, olum: 0, kacti: 0, evler: new Set(), kisi: {}, foto: null, safak: false}; const zincir = new Set(), carpan = () => Math.min(3, 1 + .5 * Math.max(0, zincir.size - 1)) * (G.gun ? 1.5 : 1), deger = () => TY() ? Y.deger(D) : 1;
function olay(ad, n = 1, v = {}) {
  if (ad == 'kan') { G.kan += n; if (TY()) { const h = Y.hat(D, D.sokak, Y.SIRA.indexOf(v.ad)), o = h.kan; h.kan += n; if (o < Y.ISIR && h.kan >= Y.ISIR) { ses.iyi(); soyle(`${kisiOf(D.mahalle, v.ad).ad} artık senin. Yuvadan sinek yerleştir.`, 3.5); } } const k = defterK(D.mahalle, v.ad); D.defter[k] = (D.defter[k] ?? 0) + n; G.kisi[v.ad] = (G.kisi[v.ad] ?? 0) + n; if (!zincir.has(v.ad)) { zincir.add(v.ad); olay('zincir', zincir.size); } if (!G.evler.has(v.ad)) { G.evler.add(v.ad); olay('gece_ev', G.evler.size); } }
  if (ad == 'kacti') { G.kacti++; fotoIste = true; }
  if (G.gun || TY()) return; // gündüz ve tycoon'da görev yok
  for (const g of D.gorev) { if (g.ok) continue; const [metin, hedef, say] = GOREV[g.id], r = say(ad, n, v); if (r == 'sil') g.n = 0; else if (r?.en) g.n = Math.max(g.n, r.en); else g.n += r; if (g.n >= hedef - 1e-6) { g.ok = true; D.tamam++; const o = 4 + seviye() * 2; D.banka += o; ses.iyi(); soyle(`${metin}: tamam, yuvaya ${o} kan`, 3); kaydet(); } }
}
let fotoIste = false; const foto = document.createElement('canvas'); foto.width = 480; foto.height = 270;
const fotoCek = () => { const c = r.domElement, o = 16 / 9, w = Math.min(c.width, c.height * o), h = w / o; foto.getContext('2d').drawImage(c, (c.width - w) / 2, (c.height - h) / 2, w, h, 0, 0, 480, 270); G.foto = true; };
function kon() {
  if (P.durum != 'uc') return; if (tk('matkap') && del()) return;
  if (G.gun) { const s = gd.su.find(q => q.su > .08 && q.yum < 0 && q.p.distanceTo(P.p) < .6); if (s) { if (P.karin < 5) return soyle('Yumurta için karnında 5 kan lazım.'); P.karin -= 5; s.yum = 0; s.e.visible = true; ses.tik(); return soyle(s.golge ? 'Yumurtladın. Gölgede, kurumaz.' : 'Yumurtladın ama güneşte, kuruyabilir.', 2.5); } }
  const h = hedefBul();
  if (h) { if (!h.deri) return soyle('Burası kumaş, çıplak tene kon.'); P.durum = 'ten'; P.kapa = h; P.ilgi = 0; P.v.set(0, 0, 0); h.insan.capa(h, P.kp ??= V(), P.n); kilKur(h); damarKur(); fotoIste = !G.foto; ses.tik(); navigator.vibrate?.(12); return; }
  if (sonYZ > 0) { P.durum = 'duvar'; P.n.copy(sonYuzey); P.v.set(0, 0, 0); ses.tik(); }
}
function kilKur(h) { kil.visible = h.bolge != 'yuz'; const a = V(1, 0, 0).cross(P.n).normalize(), b = P.n.clone().cross(a), m = new T.Matrix4(), q = new T.Quaternion(); P.killar = Array.from({length: 70}, () => { const t = Math.random() * 6.28, d = .006 + Math.sqrt(Math.random()) * .03; return [a.clone().multiplyScalar(Math.cos(t) * d).addScaledVector(b, Math.sin(t) * d).addScaledVector(P.n, -d * d * 13), Math.random() * .8, .6 + Math.random() * .8]; }); P.kilN = P.n.clone(); isirik.material.opacity = 0; }
function uc(it = .8) { if (P.durum == 'uc') return; if (P.durum == 'ag' && it > 0) return cirpin(); P.v.copy(P.n).multiplyScalar(it); if (P.durum == 'ten') P.p.addScaledVector(P.n, .03); P.durum = 'uc'; P.kapa = null; P.emiyor = false; kil.visible = igne.visible = false; hort.visible = true; damarU.dGuc.value = 0; }

/* Örümcek ağı: çırpınarak kurtul */
function cirpin() { if (P.durum != 'ag') return; P.cirp++; ses.vur(.12, 1400, .05); if (P.cirp >= 12) { const a = P.agi; a.var = a.m.visible = false; gd.or.visible = false; P.durum = 'uc'; P.v.set(0, .3, P.agZ * 1.6); P.p.z += P.agZ * .06; } }
/* Ölüm */
const OL = {el: ['Tokatı yedin', 'Avuç içiyle tanıştın. Adam elini pantolonuna siliyor.'], raket: ['Rakete yapıştın', 'Çıt diye bir ses çıktı. O ses sendin.'], terlik: ['Terlik isabet etti', 'Kırk yıllık yöntem, hâlâ çalışıyor.'], ilac: ['İlaç çarptı', 'Bacaklar havada, sırt üstü. Klasik bir son.'], kus: ['Kırlangıç kaptı', 'Bir gagalık atıştırmalık oldun. Yüksekte oyalanma.'], orumcek: ['Örümcek yetişti', 'Akşam yemeği sendin. Ağa takılınca çırpın.'], fan: ['Pervaneye girdin', 'Rüzgâr güzeldi, pervane değildi.']};
function oldur(t) {
  if (mod != 'oyun' || P.dok > 0) return; if (tk('kask') && P.kask && !['ilac', 'kus', 'orumcek'].includes(t)) { P.kask = false; P.dok = .9; P.kork = .9; uc(2); P.v.add(V(Math.random() - .5, .6, Math.random() - .5).multiplyScalar(2)); ses.vur(.5, 700, .2, 'bandpass'); ses.ton(900, 420, .25, .08); navigator.vibrate?.([30, 30, 30]); return; } mod = 'olum'; G.olum++; zincir.clear(); const kayip = P.karin; P.karin = 0; if (P.durum == 'ag') P.durum = 'uc'; gd.or.visible = false; uc(0); const [b, p] = OL[t]; $('olB').textContent = b; navigator.vibrate?.([40, 40, 90]);
  if (TY()) { $('olP').textContent = `${p} Sürün çalışmaya devam ediyor.${kayip > .5 ? ` Karnındaki ${kayip.toFixed(0)} kan gitti.` : ''}`; $('olK').textContent = 'Yeni sinekle devam et'; }
  else if (D.suru > 0) { D.suru--; $('olP').textContent = `${p} Sürüden biri yerine geçti, kalan ${D.suru}.${kayip > .5 ? ` Karnındaki ${kayip.toFixed(0)} kan gitti.` : ''}`; $('olK').textContent = 'Yeni sinekle devam et'; }
  else { const y = Math.floor(D.banka / 2); D.banka -= y; $('olP').textContent = `${p} ${y ? `Yuvadaki kanın yarısı (${y}) gitti. ` : ''}Yumurtlarsan yedeğin olur.`; $('olK').textContent = 'Yeniden doğ'; } kaydet(); suruKur();
  setTimeout(() => { if (mod == 'olum') { birak(); $('olum').hidden = false; $('olK').focus(); } }, 900);
}
function dogur() { const y = yuvaPos(); P.p.set(y.x, y.y + .35, y.z + .1); P.v.set(0, 0, 0); { const e = evler.slice().sort((a, b) => Math.abs(a.x - y.x) - Math.abs(b.x - y.x))[0]; P.yaw = Math.atan2(P.p.x - e.x, P.p.z); } P.pit = 0; P.can = 100; P.durum = 'uc'; P.kork = 0; yuvaCik = true; }

/* Matkap ve roket sinekliği söker, sabaha ya da akşama kadar açık kalır */
function agBul(p, r) { return evler.find(e => e.ag && !e.sokuk && Math.abs(p.z - (e.z + 3.45)) < r && p.x > e.x - 2.75 && p.x < e.x - .4 && p.y > .95 && p.y < 2.5); }
function del() { const e = agBul(P.p, .28); if (!e) return false; e.agSok(true); ses.carp(); ses.vur(.4, 1600, .5, 'bandpass'); P.gur = 1; return true; }
/* Görünme: önünde mi, ne kadar yakın, ışık var mı, arada eşya var mı, kıpırdıyor musun? */
function kapaliMi(e, a, b) { const p = [a.x - e.x, a.y - .16, a.z - e.z], q = [b.x - a.x, b.y - a.y, b.z - a.z]; for (const k of e.icKutu ?? []) { let t0 = .04, t1 = .97; for (let i = 0; i < 3 && t0 < t1; i++) { if (Math.abs(q[i]) < 1e-6) { if (p[i] < k[i] || p[i] > k[i + 3]) t0 = 2; continue; } let u = (k[i] - p[i]) / q[i], v = (k[i + 3] - p[i]) / q[i]; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } if (t0 < t1) return true; } return false; }
function gorunme(e) {
  const I = e.insan, h = I.kp('Head'), d = h.distanceTo(P.p); if (d > 5.6) return 0; const y = P.p.clone().sub(h).normalize(), on = V(0, 0, 1).applyQuaternion(I.kok.quaternion).dot(y); let g = d < .45 && on > -.35 ? 1 : kis((on - (I.durum == 'av' ? -.05 : .12)) * 3, 0, 1) * kis(1.3 - d / 4.6, 0, 1); if (g <= 0) return 0; if (!I.disarda && kapaliMi(e, h, P.p)) return 0;
  g *= I.disarda ? (gunO > .35 ? 1 : .4) : e.isikAcik || gunO > .5 ? 1 : .16; if (P.durum != 'uc') g *= tk('kamuflaj') ? .2 : .38; else if (tk('kamuflaj')) g *= .85; if (tk('biyik')) g *= .6; return g;
}
const hM = {pipet: new T.MeshStandardMaterial({color: 0xe8453a, roughness: .35}), uyusturan: new T.MeshStandardMaterial({color: 0xf0a8c8, roughness: .2}), matkap: new T.MeshStandardMaterial({color: 0xd8dde2, metalness: 1, roughness: .25})}, hortM = () => hM[D.takili.hortum] ?? kM;
/* Saçmalıklar */
const gosteri = {disko: 0, horla: 0}; let ozelT = 0, roketU = null; const yakinEv = r => evler.filter(e => e.hazir && e.insan.kok.position.distanceTo(P.p) < r);
function ozel() {
  const id = D.takili.sacma, p = Mo.parca(id); if (mod != 'oyun' || !p?.sure || P.durum == 'ag') return; if (ozelT > 0) { ses.vur(.08, 300, .05); return; } ozelT = p.sure; const il = V(0, 0, -1).applyEuler(new T.Euler(P.pit, P.yaw, 0, 'YXZ'));
  if (id == 'osuruk') { if (P.durum != 'uc') uc(.4); P.v.copy(il).multiplyScalar(6.5); ses.osur(); for (let i = 0; i < 7; i++) sisle(P.p.clone().addScaledVector(il, -.12), il.clone().negate().multiplyScalar(.5), 1); for (const e of yakinlar) if (!e.insan.yatar) { e.insan.alarm *= .4; e.insan.kad = 0; e.insan.soyle('koku'); } }
  else if (id == 'horlama') { gosteri.horla = 8; ses.horla(); }
  else if (id == 'megafon') { ses.megafon(); for (const e of yakinEv(16)) if (e.insan.durum == 'ev' && !e.insan.vurus && !e.insan.disarda) { e.insan.soyle('duy'); e.insan.alarm = .3; if (!e.insan.sadeceEl) { const o = []; e.insan.kalk(o); e.insan.avT = 12; e.isikAcik = true; } } }
  else if (id == 'disko') { gosteri.disko = 5; ses.disko(5); for (const e of yakinlar) if (e.insan.kok.position.distanceTo(P.p) < 4.5) { e.insan.dans = 5; e.insan.soyle('dans'); } }
  else if (id == 'roket') { roketU ??= Mo.roketModeli(); sahne.add(roketU); roketU.visible = true; roketU.position.copy(P.p).addScaledVector(il, .08); roketU.quaternion.setFromEuler(new T.Euler(P.pit, P.yaw, 0, 'YXZ')); roketU.userData = {v: il.clone().multiplyScalar(6), t: 0}; P.v.addScaledVector(il, -2.2); ses.savur(); ses.vur(.3, 900, .5); P.gur = .8; } navigator.vibrate?.(40);
}
function patla(p) { ses.vur(.7, 260, .5); ses.carp(); for (let i = 0; i < 6; i++) sisle(p, V(Math.random() - .5, .3, Math.random() - .5), 2); P.gur = 1.2; roketU.visible = false; roketU.userData.v = null; }
function ozelKare(dt, t) {
  ozelT = Math.max(0, ozelT - dt); P.dok = Math.max(0, (P.dok ?? 0) - dt); P.gur = Math.max(0, (P.gur ?? 0) - dt * .8); gosteri.horla = Math.max(0, gosteri.horla - dt); gosteri.disko = Math.max(0, gosteri.disko - dt); const h = t * 5.7, a = gosteri.disko > 0 ? .1 : 0; U.renk.value.lerp(new T.Vector3((Math.sin(h) + .3) * a, (Math.sin(h + 2.1) + .3) * a, (Math.sin(h + 4.2) + .3) * a), Math.min(1, dt * 9)); U.gz.value += ((tk('gece') && gunO < .4 && !yakinlar.some(e => e.isikAcik && !e.insan.disarda) ? .55 : 0) - U.gz.value) * Math.min(1, dt * 4);
  const o = roketU?.userData; if (!o?.v) return; o.t += dt; const once = roketU.position.clone(), q = roketU.position; q.addScaledVector(o.v, dt); if (kare % 2 == 0) sisle(once, o.v.clone().multiplyScalar(-.05), 2);
  for (const e of evler) if (e.hazir && e.insan.kok.visible) for (const [a1, b1, r3] of e.insan.govdeler()) if (new T.Line3(a1, b1).closestPointToPoint(q, true, V()).distanceTo(q) < r3 + .05) { patla(q); e.insan.bayil = 5; e.insan.alarm = 0; e.insan.laf = {t: 'Yıldızları görüyorum...', s: 3}; return; }
  const ag = agBul(q, .14); if (ag) { ag.agSok(true); return patla(q); } const p0 = P.p.clone(), v0 = P.v.clone(); P.p.copy(q); let c = carp(sokak.kutular, 0, 0, 0, .01); for (const e of evler) if (Math.abs(q.x - e.x) < 7 && Math.abs(q.z - e.z) < 8) c = carp(e.kutular, e.x, .16, e.z, .01) ?? c; P.p.copy(p0); P.v.copy(v0); if (c || o.t > 2.2) patla(q);
}
/* Kızılötesi: insanların sıcaklığı duvarın arkasından belli olur */
let isiN = null; function isiKare() { const on = tk('kizil') && mod == 'oyun'; if (!isiN) { if (!on) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(90 * 3), 3)); isiN = new T.Points(g, new T.PointsMaterial({map: kanatT, color: 0xff5a1e, size: 1, transparent: true, opacity: .9, depthTest: false, depthWrite: false, blending: T.AdditiveBlending, fog: false})); isiN.frustumCulled = false; isiN.renderOrder = 50; sahne.add(isiN); } isiN.visible = on; if (!on || kare % 3) return; const p = isiN.geometry.attributes.position; let n = 0; for (const e of evler) if (e.hazir && e.insan.kok.position.distanceTo(P.p) < 12) for (const a of ['Head', 'Spine1']) { e.insan.kp(a, kutuB.min); p.setXYZ(n++, kutuB.min.x, kutuB.min.y, kutuB.min.z); } isiN.geometry.setDrawRange(0, n); p.needsUpdate = true; }
/* Birinci şahısta takılı parçadan görünen: pervane üstünde döner, kask siperi ve gözlük kenarı */
let ilkS = null; function ilkSahis(dt) { if (!ilkS) { ilkS = new T.Group(); govde.add(ilkS); const kr = new T.MeshStandardMaterial({color: 0xcfd4da, metalness: 1, roughness: .3}), pv = new T.Group(); pv.name = 'pervane'; pv.position.set(0, .0135, -.013); for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.BoxGeometry(.017, .0002, .0018).translate(.0085, 0, 0), kr); b.rotation.y = i * 2.094; pv.add(b); } const ks = new T.Mesh(new T.TorusGeometry(.0165, .0007, 8, 40, 1.6).rotateZ(.77), new T.MeshStandardMaterial({color: 0x5a1014, roughness: .9, envMapIntensity: .3})); ks.name = 'kask'; ks.position.set(0, -.0012, -.014); const mt = new T.Mesh(new T.ConeGeometry(.0009, .009, 14).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({color: 0xd8dde2, metalness: 1, roughness: .25, flatShading: true})); mt.name = 'matkap'; mt.position.set(0, -.0082, -.021); ilkS.add(pv, ks, mt); } for (const o of ilkS.children) o.visible = tk(o.name) && (o.name != 'matkap' || P.durum == 'uc'); ilkS.children[0].rotation.y += dt * 38; ilkS.children[2].rotation.z += dt * 30; }

/* Yuva */
const YUK = [['hiz', 'Kanat gücü', 'Daha hızlı uçarsın', 20], ['sessiz', 'Sessiz kanat', 'Vızıltın daha geç duyulur', 20], ['mide', 'Büyük mide', 'Tek seferde daha çok kan', 20], ['hortum', 'İnce hortum', 'Kan hızlı akar, damarı tutmak kolaylaşır', 20], ['refleks', 'Sıyrılma', 'Vuruşlar sana daha yavaş gelir', 20], ['zehir', 'Zehre direnç', 'Tablet, ilaç ve güneş daha az yorar', 20]], FIY = s => Math.round(8 + s * 8 + s * s * 2.2), YUM = () => 10 + D.suru * 2;
let yuvaCik = true, sekme = 'gelistir';
const azKaldi = () => { if (TY()) { const l = Y.SIRA.map((a, i) => [kisiOf(D.mahalle, a).ad, Y.fiyat(D, D.sokak, i), Y.hat(D, D.sokak, i)]), h = l.filter(q => q[2].kan >= Y.ISIR).sort((a, b) => a[1] - b[1])[0]; if (!h) return 'Birini ısır, evi senin olsun'; const k = h[1] - D.banka - P.karin * carpan() * deger(); return k > 0 ? `${h[0]} için ${Y.sayi(k)} kan` : `Yuvada ${Y.sayi(D.banka)} kan`; } const l = YUK.filter(([k, , , m]) => D[k] < m).map(([k, b]) => [b, FIY(D[k])]); if (D.suru < 30) l.push(['Yumurta', YUM()]); const [b, f] = l.sort((a, c) => a[1] - c[1])[0] ?? ['', 0], k = Math.ceil(f - D.banka - P.karin * carpan()); return !b ? '' : k > 0 ? `${b} için ${k} kan` : `${b} hazır`; };
function yuvaAc() { mod = 'yuva'; birak(); if (P.karin > 0) { const m = P.karin * carpan() * deger(); D.banka += m; D.toplam += m; olay('depo', m); P.karin = 0; mesajT = 0; ses.iyi(); } zincir.clear(); kaydet(); yuvaYaz(); $('yuva').hidden = false; }
/* Atölye: parça alınır, takılır. Dokunduğun parça hemen sineğin üstünde görünür */
let atS = 'kanat', atD = null, atDon = -.7, atT = 0, takim = null;
const parcaF = p => TY() ? Math.round(p.f * Math.max(1, deger()) * 6) : p.f;
function atolyeAc() { mod = 'yuva'; birak(); $('atM').textContent = ''; atD = null; $('yuva').hidden = true; $('hud').hidden = true; $('atolye').hidden = false; atYaz(true); $('atolye').focus({preventScroll: true}); }
function atYaz(bas) {
  $('atB').textContent = `${TY() ? Y.sayi(D.banka) : Math.floor(D.banka)} kan`; $('atS').replaceChildren(...Mo.YUVA.map(([k, a]) => { const b = el('button', '', a); b.setAttribute('aria-pressed', k == atS); b.onclick = () => { atS = k; atD = null; atYaz(true); }; return b; })); const l = $('atL'), kay = l.scrollLeft; l.replaceChildren(); const al2 = f => { D.banka -= f; ses.iyi(); };
  const kart = (ad, a, e, dug, is, o = {}) => { const b = el('button', 'al', dug); b.disabled = !!o.kapali; b.onclick = q => { q.stopPropagation(); is(); kaydet(); atYaz(); }; const k = el('div', 'pk' + (o.tak ? ' tak' : '') + (o.sec ? ' sec' : ''), el('b', '', ad), el('p', '', a), e ? el('small', '', e) : '', b); if (o.dene) k.onclick = () => { if (atD == o.dene) return; atD = o.dene; atT = 0; ses.tik(); l.querySelectorAll('.pk').forEach(q => q.classList.toggle('sec', q == k)); takYaz(); }; l.append(k); };
  for (const p of Mo.PARCA) if (p.y == atS) { const var2 = D.parca[p.id], t = D.takili[p.y] == p.id; kart(p.ad, p.a, [p.e, p.sure ? (DOK ? 'Düğmeyle kullanılır' : 'F tuşuyla kullanılır') : ''].filter(Boolean).join(' · '), t ? 'Çıkar' : var2 ? 'Tak' : `${TY() ? Y.sayi(parcaF(p)) : p.f} kan`, () => { if (t) delete D.takili[p.y]; else { if (!var2) { al2(parcaF(p)); D.parca[p.id] = 1; } D.takili[p.y] = p.id; ozelT = 0; } atD = null; atT = 0; ses.vur(.2, 1400, .08, 'bandpass'); }, {kapali: !var2 && D.banka < parcaF(p), tak: t, sec: atD == p.id, dene: p.id}); }
  l.scrollLeft = bas ? 0 : kay; takYaz(); okYaz(); $('atS').querySelector('[aria-pressed=true]')?.scrollIntoView({inline: 'center', block: 'nearest'});
}
const takYaz = () => { if (takim) Mo.giydir(takim, D.takili, atD); }, okYaz = () => { const l = $('atL'), m = l.scrollWidth - l.clientWidth; $('atSol').disabled = l.scrollLeft < 4; $('atSag').disabled = l.scrollLeft > m - 4; $('atSol').hidden = $('atSag').hidden = m < 8; };
$('atL').addEventListener('scroll', okYaz, {passive: true}); addEventListener('resize', okYaz); const kaydir = y => $('atL').scrollBy({left: y * Math.max(220, $('atL').clientWidth * .7), behavior: 'smooth'}); $('atSol').onclick = () => kaydir(-1); $('atSag').onclick = () => kaydir(1);
/* Fare tekerleği yatay listeleri sağa sola kaydırır */
document.addEventListener('wheel', e => { const l = e.target.closest?.('.yatay'); if (!l || Math.abs(e.deltaX) > Math.abs(e.deltaY) || l.scrollWidth <= l.clientWidth + 2) return; l.scrollLeft += e.deltaY; e.preventDefault(); }, {passive: false});
$('atK2').onclick = () => { $('atolye').hidden = true; $('hud').hidden = false; atD = null; takYaz(); ozYaz(); if (menuS) menuS.visible = false; mod = 'yuva'; cizildi = ''; yuvaYaz(); $('yuva').hidden = false; };
function tezgah(t, dik, u) { const y = yuvaPos(), p = V(y.x - .9, .7365, y.z + .55); menuS.visible = true; menuS.position.copy(p); menuS.rotation.set(0, atDon, 0); govde.visible = false; const x = innerWidth > innerHeight; cam.position.set(p.x, p.y + u * .3, p.z + u * (x ? 1 : 1.25)); cam.lookAt(p.x, p.y + dik, p.z); cam.updateMatrixWorld(); Mo.kipirda(takim, .016, t); }
function atolyeKare(dt) { zaman.value += dt; atT += dt; atDon += dt * (surD ? 0 : .3); const z = Math.min(1, atT / .45), e = 1 - (1 - z) ** 3; tezgah(zaman.value, innerWidth > innerHeight ? -.0072 : -.0078, .0285 - .0025 * e); if (atT < .6) menuS.position.y += Math.sin(Math.min(1, atT / .4) * Math.PI) * .0012; oda.intensity = dolgu.intensity = kose.intensity = tvI.intensity = 0; const m = menuS.position, c = V().copy(cam.position).sub(m); sokI.forEach((s, i) => { s.position.copy(m).addScaledVector(c, i ? .5 : .9).add(i == 1 ? V(.02, .03, .02) : V(-.01, .025, -.01)); s.color.set(i ? 0xff9a6a : 0xfff0dc); s.intensity = (i ? .02 : .05) * (1.5 - gunO * .7); }); U.ic.value = 0; U.gz.value = 0; U.renk.value.set(0, 0, 0); U.karart.value += -U.karart.value * Math.min(1, dt * 6); U.poz.value += ((1.85 - .8 * gunO) - U.poz.value) * Math.min(1, dt * 4); U.tehlike.value = U.hiz.value = 0; }
let surD = false; canvas.addEventListener('pointerdown', e => { if (mod == 'yuva' && !$('atolye').hidden) { surD = {x: e.clientX}; canvas.setPointerCapture(e.pointerId); } }); canvas.addEventListener('pointermove', e => { if (surD) { atDon += (e.clientX - surD.x) * .011; surD.x = e.clientX; } }); for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, () => surD = false);
const ozYaz = () => { const p = Mo.parca(D.takili.sacma), b = $('ozel'); b.hidden = !p?.sure; if (p?.sure) { $('ozA').textContent = p.dug; $('ozF').hidden = DOK; } }; $('ozel').onpointerdown = e => { e.preventDefault(); e.stopPropagation(); ozel(); };
const el = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; for (const q of k) e.append(q); return e; };
const gorevListe = () => { const u = el('ul', 'gor'); for (const g of D.gorev) { const [m, h] = GOREV[g.id], l = el('li', g.ok ? 'ok' : '', m); if (!g.ok && h > 1) l.append(el('span', '', `${Math.floor(g.n)}/${h}`)); u.append(l); } return u; };
const sartlar = () => { const B = BOLUM[D.mahalle], uc = ['salon', 'yatak', 'mutfak'].every(t => D.defter[`${D.mahalle}-${t}`] >= 1); return [[`${B.gorev} görev`, Math.min(D.tamam, B.gorev), B.gorev], B.suru && ['sürü', Math.min(D.suru, B.suru), B.suru], B.uc && ['üç evi de ısır', uc ? 1 : 0, 1], ['kan', Math.min(B.kan, Math.floor(D.banka)), B.kan]].filter(Boolean); };
let hkKay = '', hkX = 0; function yuvaYaz() {
  sekmeler(); if (TY()) return tyYaz();
  $('yuvaP').textContent = `Yuvada ${D.banka.toFixed(0)} kan, sürüde ${D.suru} sinek${D.avda ? `, ${D.avda} tanesi avda` : ''}`; $('yuvaS').hidden = !D.gazete; $('yuvaS').textContent = D.gazete?.yeni ? 'Yeni gazeteyi oku' : 'Gazeteyi oku'; const l = $('yuvaL'); l.textContent = ''; document.querySelectorAll('#sekme button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s == sekme));
  if (sekme == 'gelistir') {
    const sat = (b, a, f, dolu, is) => { const k = el('button', '', dolu ? 'Tamam' : `${f} kan`); k.disabled = dolu || D.banka < f; k.onclick = () => { D.banka -= f; is(); ses.iyi(); kaydet(); if (mod == 'yuva') yuvaYaz(); }; l.append(el('div', 'sr', el('div', '', el('b', '', b), el('small', '', a)), k)); };
    for (const [k, b, a, m] of YUK) sat(`${b} ${D[k]}/${m}`, a, FIY(D[k]), D[k] >= m, () => D[k]++); sat('Yumurtla', 'Yedek can olur, yuvaya azar azar kan taşır', YUM(), D.suru >= 30, () => { D.suru++; olay('yumurta'); suruKur(); });
  } else if (sekme == 'suru') {
    const m = D.suru; l.append(el('h3', '', D.avda ? `${D.avda} sinek avda` : 'Sürüyü ava yolla'), el('p', '', D.avda ? 'Akşam kanla dönecekler. Yolda birkaçı eksilebilir.' : G.gun ? `Giden her sinek akşama yaklaşık ${3 + seviye()} kan getirir, onda biri dönmeyebilir. Avdayken sana yedek olamazlar.` : 'Sürü sadece gündüz ava çıkar. Gece yanında durur, ölürsen yerine geçer.'));
    if (G.gun && !D.avda) for (const [a, n] of [['Yarısını yolla', Math.floor(m / 2)], ['Hepsini yolla', m]]) { const k = el('button', '', `${a} (${n})`); k.disabled = !n; k.onclick = () => { D.suru -= n; D.avda = n; ses.tik(); kaydet(); suruKur(); yuvaYaz(); }; k.style.margin = '0 8px 8px 0'; l.append(k); }
    if (G.gun) l.append(el('h3', '', 'Birikintiler'), el('p', '', `${gd.su.filter(q => q.yum >= 0).length} yumurta büyüyor. Karnında 5 kan varken bir su birikintisine kon. Gölgedekiler kurumaz.`));
  } else if (sekme == 'gorev') {
    l.append(el('h3', '', `Gece ${D.gece}`), gorevListe()); const s = sartlar(), hazir = s.every(q => q[1] >= q[2]), son = D.mahalle >= 3; l.append(el('h3', '', son ? 'Hikayenin sonu' : `Bölüm ${D.mahalle + 1}: ${BOLUM[D.mahalle + 1].ad}`));
    if (D.bitti) { const f = 40 + D.sonsuz * 25, k = el('button', 'ana', `Sonsuz mahalle ${D.sonsuz + 1}: ${f} kan`); k.disabled = D.banka < f; k.onclick = () => { D.banka -= f; D.sonsuz++; bolumeGit(true); }; l.append(el('p', '', 'İlaçlama aracı yolda, devamı yakında. O gelene kadar yeni sokaklar var: her biri daha zor, kanı daha bol.'), k); } else { const c = el('div', 'sart'); for (const [a, n, h] of s) c.append(el('div', n >= h ? 'ok' : '', el('span', '', a), el('b', '', `${n}/${h}`), el('i', '', ''))), c.lastChild.style.setProperty('--n', n / h); const k = el('button', 'ana', son ? 'Bölümü bitir' : 'Bölüme geç'); k.disabled = !hazir; k.onclick = bolumGec; l.append(c, k); if (hazir) l.prepend(...[...l.children].slice(-3)); }
  } else for (let b = 1; b <= D.mahalle + 1; b++) for (const t of b > D.mahalle ? Y.SIRA.slice(6) : Object.keys(KISI[b])) { const k = b > D.mahalle ? kisiOf(D.mahalle, t) : KISI[b][t], n = D.defter[b > D.mahalle ? `0-${t}` : `${b}-${t}`] ?? 0; const d = el('div', 'kisi', el('b', '', n >= 1 ? k.ad : 'Henüz ısırmadın'), el('span', '', n >= 1 ? `${n.toFixed(0)} kan` : '')); d.append(el('small', '', n < 1 ? '' : [k.huy, n >= 6 ? `Zayıf noktası: ${BOLGE[k.zayif].ad.toLowerCase()}.` : `Zayıf noktası ${Math.ceil(6 - n)} kan sonra.`, n >= 20 ? k.sir : ''].filter(Boolean).join(' '))); l.append(d); }
  const yt = el('div', 'yatay kl'), q = l.querySelectorAll(':scope>.sr, :scope>.kisi'); if (q.length) { const x = hkKay == sekme ? hkX : 0; yt.append(...q); l.append(yt); yt.scrollLeft = x; yt.onscroll = () => { hkKay = sekme; hkX = yt.scrollLeft; }; }
}
const SEK = {hikaye: [['gelistir', 'Geliştir'], ['gorev', 'Görevler'], ['suru', 'Sürü'], ['defter', 'Defter']], tycoon: [['evler', 'Evler'], ['sen', 'Sen'], ['yuvam', 'Yuva'], ['sokak', 'Mahalleler']]}; let sekMod = '';
function sekmeler() { const l = SEK[MOD]; if (!l.some(q => q[0] == sekme)) sekme = l[0][0]; if (sekMod == MOD) return; sekMod = MOD; $('sekme').replaceChildren(...l.map(([k, a]) => { const b = el('button', '', a); b.dataset.s = k; b.onclick = () => { sekme = k; yuvaYaz(); $('yuvaL').scrollTop = 0; }; return b; })); }
/* Tycoon yuvası: satırlar bir kez kurulur, sayılar yarım saniyede bir yerinde tazelenir */
let taze = [], adet = 1; const tazele = () => { $('yuvaP').textContent = `${Y.sayi(D.banka)} kan, dakikada ${Y.sayi(Y.gelir(D))}`; for (const f of taze) f(); };
let tyKay = '', tyX = 0; function tyYaz() {
  const l = $('yuvaL'), kay = l.scrollTop; l.textContent = ''; taze = []; $('yuvaS').hidden = true; document.querySelectorAll('#sekme button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s == sekme));
  const al2 = (f, is) => { if (D.banka < f) return; D.banka -= f; is(); ses.iyi(); kaydet(); tyYaz(); };
  const sat = (b, a, f, is, bit) => { const k = el('button', '', bit ? 'Tamam' : `${Y.sayi(f)} kan`); k.onclick = () => al2(f, is); taze.push(() => k.disabled = bit || D.banka < f); l.append(el('div', 'sr', el('div', '', el('b', '', b), el('small', '', a)), k)); };
  if (sekme == 'evler') {
    const s = el('div', 'sec ad', ...[[1, '1 sinek'], [10, '10 sinek'], [0, 'En çok']].map(([n, a]) => { const b = el('button', '', a); b.setAttribute('aria-pressed', adet == n); b.onclick = () => { adet = n; tyYaz(); }; return b; })); l.append(s);
    Y.SIRA.forEach((ad, i) => { const h = Y.hat(D, D.sokak, i), k = kisiOf(D.mahalle, ad).ad; if (h.kan < Y.ISIR) return l.append(el('div', 'sr kapali', el('div', '', el('b', '', k), el('small', '', h.kan > 0 ? `Biraz daha em: ${Y.sayi(h.kan)} / ${Y.ISIR} kan` : 'Önce kendin ısır, sonra sinek yerleştir')), el('span', '', 'Kapalı')));
      const n0 = h.n, hd = Y.sonrakiBasamak(n0), kc = el('small', '', n0 ? `${n0} sinek, dakikada ${Y.sayi(Y.hatGelir(D, D.sokak, i))} kan` : 'İlk sineği yerleştir'), cb = el('i', 'cb'), b = el('button'); if (hd) { const o = Y.oncekiBasamak(n0); cb.style.setProperty('--n', (n0 - o) / (hd - o)); cb.title = `${hd} sinekte kazanç iki katı`; }
      const kac = () => adet || Y.enCok(D, D.sokak, i); b.onclick = () => { const q = kac(); al2(Y.fiyat(D, D.sokak, i, q), () => h.n += q); }; taze.push(() => { const q = kac(), f = Y.fiyat(D, D.sokak, i, q), y = `+${q}: ${Y.sayi(f)} kan`; if (b.textContent != y) b.textContent = y; b.disabled = D.banka < f; }); l.append(el('div', 'sr', el('div', '', el('b', '', k), kc, ...(hd ? [cb, el('small', 'hd', `${hd} sinekte iki katı`)] : [])), b)); });
  } else if (sekme == 'sen') { l.append(el('p', '', `Kendi topladığın kan yuvada ${Y.sayi(deger())} katına sayılıyor. Sürün büyüdükçe artar.`)); for (const [k, b, a, m] of YUK) sat(`${b} ${D[k]}/${m}`, a, Y.kisiselF(D[k]), () => D[k]++, D[k] >= m); }
  else if (sekme == 'yuvam') { sat(`Kraliçe ${D.kralice}`, `Bütün evlerin kazancı ${Y.sayi(Y.kralice(D))} kat. Sonraki: ${Y.sayi(Y.kralice(D) * 1.3)} kat`, Y.kraliceF(D), () => { D.kralice++; kovaYaz(); }); sat(`Depo ${D.depo}/${Y.DEPO}`, `Oyun kapalıyken ${Y.kapasite(D)} saate kadar yarı hızla kan birikir`, Y.depoF(D), () => D.depo++, D.depo >= Y.DEPO); l.append(el('p', '', `Süründe ${Y.toplamSinek(D)} sinek var, bugüne kadar ${Y.sayi(D.toplam)} kan toplandı.`)); }
  else { for (let s = D.acik; s >= 1; s--) { const b = el('button', '', s == D.sokak ? 'Buradasın' : 'Git'); b.disabled = s == D.sokak; b.onclick = () => sokagaGit(s); l.append(el('div', 'sr', el('div', '', el('b', '', `${s}. mahalle`), el('small', '', `Dakikada ${Y.sayi(Y.sokakGelir(D, s))} kan`)), b)); }
    const f = Y.sokakF(D), tam = () => Y.hepsiAcik(D), b = el('button', 'ana', `${D.acik + 1}. mahalleyi aç: ${Y.sayi(f)} kan`); b.onclick = () => { if (D.banka < f || !tam()) return; D.banka -= f; D.acik++; sokagaGit(D.acik); }; taze.push(() => b.disabled = !tam() || D.banka < f); l.prepend(b, el('p', '', tam() ? 'Eski mahalleler çalışmaya devam eder.' : `Önce ${D.acik}. mahallede en az altı eve sinek yerleştir.`)); }
  const yt = el('div', 'yatay kl'); yt.append(...l.querySelectorAll(':scope>.sr')); l.append(yt); tazele(); yt.scrollLeft = tyKay == sekme ? tyX : 0; yt.onscroll = () => { tyKay = sekme; tyX = yt.scrollLeft; };
}
async function sokagaGit(n) { sokakSec(D, n); kaydet(); await mahalleYukle(); geceBasla(); gunAyar(D.zaman >= GECE); ucusa(); soyle(`${n}. mahalle`, 3); }
/* Sürü saniyede bir kan getirir; uzun ara verilmişse toplu gelir */
let sonYaz = 0; setInterval(() => { if (!TY() || !basladiMi) return; const u = Y.isle(D, Date.now()); if (u > 1) soyle(`Sen yokken sürün ${Y.sayi(u)} kan topladı.`, 4); if (mod == 'yuva') tazele(); if (Date.now() - sonYaz > 1e4) { sonYaz = Date.now(); kaydet(); } }, 500);
const kovaYaz = () => sokak.kovalar?.forEach((k, i) => k.visible = TY() && D.kralice >= [1, 3, 6, 10][i]);
/* Gazete: hikaye ve gece sonu buradan anlatılır */
function gazeteAc([baslik, alt, dip], ust, dugme, devam, gorevler, ikinci) { const k2 = $('gzK2'); k2.hidden = !ikinci; if (ikinci) { k2.textContent = ikinci[0]; k2.onclick = () => { $('gazete').hidden = true; ikinci[1](); }; } mod = 'gazete'; birak(); $('gzU').textContent = ust; $('gzB').textContent = baslik; $('gzA').textContent = alt; $('gzD').textContent = dip ?? ''; $('gzF').replaceChildren(foto); $('gzG').replaceChildren(...(gorevler ? [el('b', '', 'Bu gece'), gorevListe()] : [])); const k = $('gzK'); k.textContent = dugme; k.onclick = () => { $('gazete').hidden = true; devam(); }; for (const p of ['yuva', 'olum', 'ayar']) $(p).hidden = true; $('gazete').hidden = false; $('gazete').scrollTop = 0; k.focus({preventScroll: true}); }
/* Gündüz ve gece arasında geçiş: ışık, gökyüzü, insanların yeri */
const kanMax = () => 25 + D.mide * 1.5; function gunYeri(e) { const i = e.insan, y = gd.yer; if (!y) return; const s = {salon: 0, mutfak: 1, salon2: 2, k2: 3, k4: 4, k7: 5}[e.ad]; if (s != null && y[s]) i.disariAl('cay', y[s]); else if (e.tema == 'yatak') { const a = e.cesit, k = e.x * .6; i.disariAl('yol', {p: V(k + (a ? 12 : -10), .12, e.z + (a ? 15.3 : 7.4)), ry: 0, yon: a ? -1 : 1}); } else i.disariAl('ic'); for (const m of i.agler) { const q = m.material; q.userData.oda ??= q.envMap; if (i.disarda) q.envMap = null; q.userData.dis = !!i.disarda; } }
function gunOrtam() { if (gunOrt) return; const s = new T.Scene(), m = new T.Mesh(gok.geometry, gok.material); m.frustumCulled = false; s.add(m); const rt = new T.WebGLCubeRenderTarget(128, {type: T.HalfFloatType}), c = new T.CubeCamera(.1, 100, rt); s.add(c); c.update(r, s); gunOrt = pm.fromCubemap(rt.texture).texture; rt.dispose(); }
/* Zaman durmadan akar: gece 6, gündüz 4 dakika. Güneş ve ay gökyüzünde döner, ışık yavaş yavaş değişir */
const yum = (a, b, x) => { x = kis((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, r1 = new T.Color(), r2 = new T.Color(), kar = (c, a, b, g) => c.copy(r1.set(a)).lerp(r2.set(b), g), AY0 = AY.clone(), GUN0 = GUNES.clone(); let gunO = 0, ortG = null;
function isikAyar(z) {
  const gn = z >= GECE, p = gn ? (z - GECE) / GUN : z / GECE, y = Math.sin(p * Math.PI) * (gn ? 1 : -1), g = yum(-.05, .26, y), gece = 1 - yum(-.2, -.05, y), saf = Math.max(0, 1 - Math.abs(y - .03) / .3), u = gok.material.uniforms, K = malzeme(); gunO = g;
  GUNES.set(-Math.cos(p * Math.PI) * .85, Math.max(.12, Math.sin(p * Math.PI) * .95), .55).normalize(); if (!gn) GUNES.set(p < .5 ? .85 : -.85, .12, .55).normalize(); AY.copy(AY0);
  const dir = gece > .5 ? AY : GUNES; u.gun.value = g; u.safak.value = saf * .95; u.ay.value.copy(dir); U.gun.value = g; const o = g > .4; if (o && !gunOrt) { const e = [u.gun.value, u.safak.value, u.ay.value.clone()]; u.gun.value = 1; u.safak.value = 0; u.ay.value.copy(GUN0); gunOrtam(); u.gun.value = e[0]; u.safak.value = e[1]; u.ay.value.copy(e[2]); }
  sahne.environment = o ? gunOrt : geceOrt; sahne.environmentIntensity = o ? .2 + 1.05 * yum(.4, 1, g) : .8 - .4 * yum(0, .4, g); if (gece > .5) { ay.color.set(0x9db8ff); ay.intensity = 2 * yum(.5, 1, gece); } else { kar(ay.color, 0xff9a5c, 0xfff0d4, yum(.1, .6, y)); ay.intensity = 4.8 * g; } isikDir = dir;
  kar(hemi.color, 0x6a7fb2, 0xbcd4f2, g); kar(hemi.groundColor, 0x332a22, 0x8a8068, g); hemi.intensity = .95 + .95 * g; kar(sahne.fog.color, 0x0d1018, 0xc3d3e2, g); if (saf > 0) sahne.fog.color.lerp(r1.set(0xb98a72), saf * .35 * g); sahne.fog.density = .012 - .0065 * g;
  const l = g < .5; K.sokakAmpul.emissiveIntensity = l ? 14 : 0; K.sokakAmpul.color.set(l ? 0 : 0xbdbab0); K.ampul.emissiveIntensity = l ? 9 : .3; K.sicak.emissiveIntensity = 1.6 - 1.48 * g; K.soguk.emissiveIntensity = 1.1 - 1 * g; isikHavuzu().visible = l; for (const e of evler) e.perdeIsik.material.emissiveIntensity = (e.tema == 'yatak' ? .4 : .9) * (1 - g) + .08 * g;
}
let isikDir = AY;
/* Gece ile gündüz arasında herkesin yeri değişir. Gözünün önündeki insan yer değiştirmez, sen başka yere bakınca ya da uzaklaşınca geçer */
function gunAyar(g, hemen = true) { if (hemen && g != (D.zaman >= GECE)) D.zaman = g ? GECE + 20 : 0; G.gun = g; gd.g.visible = g; gd.sifirla(); P.golge = false; golgeH.set(999, 0, 0); for (const e of evler) { e.agSok?.(false); if (hemen) yerDegis(e); } isikAyar(D.zaman); }
function yerDegis(e) { if (!e.hazir) return; const g = G.gun; if (g) gunYeri(e); else { e.insan.iceriAl(); for (const m of e.insan.agler) { const q = m.material; if (q.userData.oda) q.envMap = q.userData.oda; q.userData.dis = false; } } e.isikAcik = e.tema != 'yatak' || g; e.gunde = g; }
function yerBak() { for (const e of evler) if (e.hazir && !!e.gunde != G.gun) { const i = e.insan; if (i.vurus || i.durum != 'ev' || P.kapa?.insan == i || e.ice(P.p, .3)) continue; const u = i.kok.position.distanceTo(P.p); if (u < 5 || u < 30 && i.kok.visible && fr.intersectsSphere(kure.set(i.kok.position, 1.2))) continue; yerDegis(e); } }
/* Zaman ilerler; gece gündüze dönünce oyun durmaz, gazete yuvaya bırakılır */
function zamanAk(dt) {
  const once = D.zaman >= GECE; D.zaman = (D.zaman + dt) % TAM; const simdi = D.zaman >= GECE; if (once == simdi) return; P.kask = true;
  if (!TY()) { const en = Object.entries(G.kisi).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'yatak'; let dip = '', m; if (simdi) { m = manset(G, kisiOf(D.mahalle, en).ad); D.gece++; D.gorev = gorevSec(D.mahalle, D.gece, D.gorev.map(g => g.id)); } else { m = mansetGun(G); if (D.avda) { let n = 0, k = 0; for (let i = 0; i < D.avda; i++) if (Math.random() < .9) { n++; k += (3 + seviye()) * (.7 + Math.random() * .6); } dip = `Sürüden ${n} sinek ${Math.round(k)} kanla döndü.${D.avda - n ? ` ${D.avda - n} tanesi dönemedi.` : ''}`; D.suru += n; D.banka += k; D.avda = 0; suruKur(); } } D.gazete = {b: m[0], a: m[1], d: dip, u: simdi ? `${D.gece - 1}. gecenin sabahı` : 'Akşam baskısı', yeni: 1}; if (mod == 'oyun' && !G.foto) fotoIste = true; soyle(simdi ? 'Sabah oldu. Gazete yuvada, istersen oku.' : 'Akşam oldu, lambalar yanıyor.', 3.5); }
  else { D.gun = simdi; if (!simdi) D.gece++; }
  Object.assign(G, {t: 0, kan: 0, olum: 0, kacti: 0, kisi: {}}); G.evler.clear(); for (const e of evler) if (e.insan) e.insan.kan = kanMax(); D.gun = simdi; if (simdi) ses.horoz(); gunAyar(simdi, false); kaydet(); if (mod == 'yuva' && $('atolye').hidden) yuvaYaz();
}
const geceBasla = () => { Object.assign(G, {t: 0, kan: 0, olum: 0, kacti: 0, kisi: {}, foto: null, safak: false}); G.evler.clear(); zincir.clear(); mesajT = 0; for (const e of evler) if (e.insan) { e.insan.kan = kanMax(); e.insan.alarm = 0; } };
const ucusa = () => { $('hud').hidden = false; dogur(); govde.visible = true; mod = 'oyun'; P.karin = 0; al(); };
/* Bölüm kapağı için sokağın fotoğrafı */
function sokakFoto() { const p = cam.position.clone(), q = cam.quaternion.clone(), g = govde.visible, m = menuS?.visible, z = U.poz.value; govde.visible = false; if (menuS) menuS.visible = false; U.poz.value = G.gun ? .9 : 7; U.karart.value = U.tehlike.value = U.zehir.value = 0; cam.position.set(-9 + D.mahalle * 4, 2.1, 13.4); cam.lookAt(6, 1.5, 0); cam.updateMatrixWorld(); boru.ciz(0); fotoCek(); cam.position.copy(p); cam.quaternion.copy(q); govde.visible = g; if (menuS) menuS.visible = m; U.poz.value = z; }
async function mahalleYukle() { $('yuva').hidden = true; $('hud').hidden = true; yukle.basla(); mod = 'menu'; mahalleKur(); const iz = setInterval(() => yukle.oran(evler.filter(e => e.hazir).length / 3 * .8 + .15), 120); hazirla(); await ucHazir(); clearInterval(iz); sokakFoto(); await yukle.bitir(); }
async function bolumeGit(sonsuz) { D.gece++; D.gorev = gorevSec(D.mahalle, D.gece); kaydet(); await mahalleYukle(); geceBasla(); gunAyar(D.zaman >= GECE); if (sonsuz) { ucusa(); soyle(`Sonsuz mahalle ${D.sonsuz}`, 3); } else bolumAc(); }
async function bolumGec() { const son = D.mahalle >= 3; D.banka -= BOLUM[D.mahalle].kan; D.tamam = 0; if (son) { D.bitti = true; kaydet(); sokakFoto(); return gazeteAc(SON_GAZETE, 'Son baskı', 'Avlanmaya devam', ucusa); }
  D.mahalle++; return bolumeGit(); }
const bolumAc = () => gazeteAc(BOLUM[D.mahalle].gazete, `Bölüm ${D.mahalle}: ${BOLUM[D.mahalle].ad}`, 'Uç', () => { D.basladi = true; kaydet(); ucusa(); }, true);
$('yuvaS').onclick = () => { const g = D.gazete; if (!g) return; g.yeni = 0; $('yuva').hidden = true; gazeteAc([g.b, g.a, g.d], g.u, 'Yuvaya dön', () => { mod = 'yuva'; yuvaYaz(); $('yuva').hidden = false; }); };
$('yuvaM').onclick = () => atolyeAc();
async function suruKur() { for (const s of suruler) sahne.remove(s.o); suruler = []; const g = await model('suru'); for (const s of suruler) sahne.remove(s.o); suruler = []; for (let i = 0; i < Math.min(D.suru, Q.dusuk ? 5 : 10); i++) { const o = g.scene.clone(true); o.scale.setScalar(.14); sahne.add(o); suruler.push({o, f: i * 2.1, h: V()}); } }

/* Kontroller */
const tus = {}; let kilit = false, cub = V(), emBas = false, hizBas = false, yukBas = false;
const al = () => { canvas.focus({preventScroll: true}); if (!DOK) try { const q = canvas.requestPointerLock?.(); q?.catch?.(() => {}); } catch {} }, birak = () => { if (document.pointerLockElement) document.exitPointerLock(); for (const k in tus) tus[k] = false; emBas = hizBas = yukBas = false; cub.set(0, 0, 0); };
document.addEventListener('pointerlockchange', () => { const k = document.pointerLockElement == canvas; if (kilit && !k && mod == 'oyun') durdur(); kilit = k; });
const bak = (dx, dy, s) => { if (P.durum == 'ten') return gezdir(dx, dy, s * (kilit ? .0085 : .0068) * D.has); P.yaw -= dx * s * D.has; P.pit = kis(P.pit - dy * s * D.has, -1.5, 1.5); };
addEventListener('mousemove', e => { if (kilit && mod == 'oyun') bak(kis(e.movementX, -200, 200), kis(e.movementY, -200, 200), .0021); });
const bas = () => { if (mod != 'oyun') return; if (P.durum == 'ag') return cirpin(); if (P.durum == 'uc') kon(); emBas = true; };
addEventListener('keydown', e => { if (e.repeat) { if (e.code == 'Space') e.preventDefault(); return; } if (mod != 'oyun') { if (e.code == 'Escape' && mod == 'yuva') $($('atolye').hidden ? 'yuvaK' : 'atK2').click(); return; } tus[e.code] = true; if (P.durum == 'ag' && /^(Key[WASDEQ]|Arrow)/.test(e.code)) cirpin(); if (e.code == 'KeyF') ozel(); if (e.code == 'Space') { e.preventDefault(); bas(); } if (e.code == 'Escape' && !kilit || e.code == 'KeyP') durdur(); });
addEventListener('keyup', e => { tus[e.code] = false; if (e.code == 'Space') emBas = false; }); addEventListener('blur', () => { if (mod == 'oyun') durdur(); });
let sur = null; canvas.addEventListener('pointerdown', e => { if (mod != 'oyun') return; if (e.pointerType == 'mouse') { if (!kilit) { al(); sur = {id: e.pointerId, x: e.clientX, y: e.clientY}; } if (e.button == 0) bas(); if (e.button == 2) uc(); } else { sur = {id: e.pointerId, x: e.clientX, y: e.clientY}; canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener('pointermove', e => { if (!sur || e.pointerId != sur.id || kilit || mod != 'oyun') return; bak(e.clientX - sur.x, e.clientY - sur.y, .0052); sur.x = e.clientX; sur.y = e.clientY; });
const kes = e => { if (sur?.id == e.pointerId) sur = null; if (e.pointerType == 'mouse') emBas = false; }; addEventListener('pointerup', kes); addEventListener('pointercancel', kes); canvas.addEventListener('contextmenu', e => e.preventDefault());
{ const c = $('cubuk'), k = c.firstElementChild; let id = null; const git = e => { const b = c.getBoundingClientRect(); let x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (P.durum == 'ag' && Math.hypot(cub.x - x, cub.z - y) > .7) cirpin(); cub.set(x, 0, y); k.style.transform = `translate(${x * 40}px,${y * 40}px)`; }; c.onpointerdown = e => { id = e.pointerId; c.setPointerCapture(id); git(e); }; c.onpointermove = e => e.pointerId == id && git(e); c.onpointerup = c.onpointercancel = () => { id = null; cub.set(0, 0, 0); k.style.transform = ''; };
  const b = (i, f, g) => { const q = $(i); q.onpointerdown = e => { e.preventDefault(); q.setPointerCapture(e.pointerId); f(); }; q.onpointerup = q.onpointercancel = () => g?.(); q.oncontextmenu = e => e.preventDefault(); }; b('bKon', bas, () => emBas = false); b('bUc', () => uc()); b('bHiz', () => hizBas = true, () => hizBas = false); b('bYuk', () => { yukBas = true; uc(); }, () => yukBas = false); }
if (DOK) { document.body.classList.add('dok'); $('dok').hidden = false; }
$('tus').textContent = DOK ? 'Sol çubukla uç, ekranı kaydırıp etrafına bak. Tene yaklaşınca Kon. Parmağını kaydırıp damarı bul, Em ile basılı tut, Uç ile kaç.' : 'Fare ile bak, W A S D ile uç, E yüksel, Q alçal, Shift hızlan. Sol tık ya da boşluk: kon. Konunca fareyle damarı bul, basılı tut: em. Sağ tık ya da W: havalan.';

/* Paneller */
let once = 'menu'; function durdur() { if (mod != 'oyun') return; once = 'oyun'; mod = 'dur'; birak(); $('ayB').textContent = 'Durduruldu'; $('ayK').textContent = 'Oyuna dön'; $('menuyeB').hidden = false; $('ayar').hidden = false; }
$('durB').onclick = () => durdur(); $('ayarA').onclick = () => { once = 'menu'; $('ayB').textContent = 'Ayarlar'; $('ayK').textContent = 'Kapat'; $('menuyeB').hidden = true; $('ayar').hidden = false; };
$('ayK').onclick = () => { $('ayar').hidden = true; if (once == 'oyun') { mod = 'oyun'; al(); } }; $('olK').onclick = () => { $('olum').hidden = true; dogur(); mod = 'oyun'; al(); }; $('yuvaK').onclick = () => { $('yuva').hidden = true; govde.visible = true; mesajT = 0; yuvaCik = true; P.can = 100; mod = 'oyun'; al(); };
const kalYaz = () => document.querySelectorAll('#kalite button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k == D.kalite)); kalYaz(); document.querySelectorAll('#kalite button').forEach(b => b.onclick = () => { if (D.kalite == b.dataset.k) return; D.kalite = b.dataset.k; kayit.ayarYaz(D); kaydet(); location.reload(); });
$('has').value = D.has; $('has').oninput = e => { D.has = +e.target.value; kayit.ayarYaz(D); }; 
/* Kaydı dosyaya al, dosyadan geri yükle */
$('kayI').onclick = () => { kaydet(); const a = document.createElement('a'); a.href = URL.createObjectURL(kayit.dosya()); a.download = `sivrisinek-kayit-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4e3); };
let secilen = null; $('kayY').onclick = () => { if (secilen) { if (kayit.yukle(secilen)) location.reload(); return; } $('kayF').click(); };
$('kayF').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const m = await f.text(); let o = null; try { o = JSON.parse(m); } catch {} if (o?.oyun != 'sivrisinek') { $('kayN').textContent = 'Bu dosya Sivrisinek kaydı değil.'; return; } secilen = m; $('kayN').textContent = `${new Date(o.tarih).toLocaleString('tr-TR')} tarihli kayıt gelecek, şimdiki kaydın yedekte kalacak.`; $('kayY').textContent = 'Onayla'; };
$('menuyeB').onclick = menuye;
const sesYaz = () => { $('sesB').textContent = D.ses ? 'Açık' : 'Kapalı'; ses.sustur(!D.ses); }; $('sesB').onclick = () => { D.ses = !D.ses; kayit.ayarYaz(D); sesYaz(); }; sesYaz();
/* Giriş: iki mod, iki ayrı kayıt */
function kartYaz() {
  const h = kayit.oku('hikaye'), b = h ? Math.min(3, h.mahalle) : 1; $('khB').textContent = h?.bitti ? SON_GAZETE[0] : BOLUM[b].gazete[0]; $('khD').textContent = !h?.basladi ? 'Yeni oyun' : h.bitti ? `Hikaye bitti${h.sonsuz ? `, sonsuz mahalle ${h.sonsuz}` : ''}` : `Bölüm ${b}: ${BOLUM[b].ad}, gece ${h.gece}`;
  const t = {...structuredClone(TYILK), ...kayit.oku('tycoon')}, g = Y.gelir(t); $('ktD').textContent = !t.basladi ? 'Yeni oyun' : `${t.acik}. mahalle, ${Y.toplamSinek(t)} sinek`; $('ktB').textContent = !t.basladi ? 'Sürünü kur' : `${Y.sayi(t.banka)} kan`; $('ktG').textContent = g ? `dakikada ${Y.sayi(g)}` : 'ısır, yerleştir, büyüt';
}
async function modAc(m) {
  ses.basla(); kayit.kalici(); $('menu').hidden = true; const e = [seviye(), D.mahalle, D.tohum].join(); if (m != MOD || !basladiMi) { MOD = kayit.sonMod(m); MOD = m; D = yukleD(); kalYaz(); } basladiMi = true;
  if ([seviye(), D.mahalle, D.tohum].join() != e) await mahalleYukle(); kovaYaz(); if (TY()) D.suru = Math.min(30, Y.toplamSinek(D)); await suruKur(); govde.visible = true; geceBasla(); gunAyar(D.zaman >= GECE); P.kask = true; ozelT = 0; ozYaz(); takYaz();
  if (!TY()) { if (!D.basladi) { sokakFoto(); bolumAc(); } else ucusa(); return; }
  const u = D.basladi ? Y.isle(D, Date.now()) : 0, yeni = !D.basladi; D.basladi = true; D.son = Date.now(); kaydet();
  if (u > 1) { $('hud').hidden = false; dogur(); mod = 'gazete'; $('olB').textContent = 'Sen yokken'; $('olP').textContent = `Sürün ${Y.sayi(u)} kan topladı. Yuvada şimdi ${Y.sayi(D.banka)} kan var.`; $('olK').textContent = 'Avlanmaya çık'; $('olum').hidden = false; $('olK').focus(); } else { ucusa(); if (yeni) soyle('Bir eve gir, birini ısır. O ev senin olsun.', 5); }
}
/* Oyundan girişe dönüş: karnındaki kan yuvaya sayılır, hiçbir şey boşa gitmez */
function menuye() { if (P.durum == 'ag') P.durum = 'uc'; uc(0); gd.or.visible = false; D.banka += P.karin * deger(); P.karin = 0; kaydet(); for (const p of ['ayar', 'hud', 'yuva', 'olum']) $(p).hidden = true; basladiMi = false; $('atolye').hidden = true; { const z = D.zaman; gunAyar(false); D.zaman = 20; isikAyar(20); D.zaman = z; } zincir.clear(); mesajT = 0; mod = 'menu'; kartYaz(); $('menu').hidden = false; }
$('kHikaye').onclick = () => modAc('hikaye'); $('kTycoon').onclick = () => modAc('tycoon'); addEventListener('pagehide', kaydet); document.addEventListener('visibilitychange', () => { if (document.hidden) kaydet(); });
kayit.izle(() => basladiMi ? MOD : '', () => { birak(); mod = 'gazete'; $('sekP').hidden = false; }); $('sekK').onclick = () => location.reload();

/* İşaretler */
const ISR = [...Array(2)].map(() => { const d = document.createElement('div'); d.className = 'isr'; $('isr').append(d); return d; }); 
let ISY = []; function isaret(d, p, ad, renk) { const q = p.clone().project(cam), u = p.distanceTo(P.p), on = q.z < 1, w = innerWidth, h = innerHeight; let x = q.x, y = q.y; if (!on) { x = -x; y = -y; } const m = Math.max(Math.abs(x) / .88, Math.abs(y) / .74); if (!on || m > 1) { x /= m || 1; y /= m || 1; } let sx = (x + 1) * w / 2, sy = (1 - y) * h / 2; for (const q2 of ISY) if (Math.abs(q2[0] - sx) < 90 && Math.abs(q2[1] - sy) < 38) sy = q2[1] + 40; ISY.push([sx, sy]); const s = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-6px)`; d.style.transform = s; d.style.opacity = u < 1 ? 0 : .92; d.style.setProperty('--r', renk); const t = on && Math.abs(q.x) < .2 && Math.abs(q.y) < .3 ? ad : ''; if (d.dataset.t != t) d.textContent = d.dataset.t = t; }

/* Ana döngü */
let kacOn = false, uyariK = 0, uyariTip = '', kare = 0, fpsT = 0, fpsN = 0, dusukS = 0, surP = 0;
function guncelle(dt) {
  zaman.value += dt; const t = zaman.value, oyun = mod == 'oyun';
  if (mod == 'menu' || mod == 'yukle') menuKam(t);
  // kapılar ve yakındaki evin içini yükleme
  let yakin = null, yu = 99; for (const e of evler) {
    const d = Math.hypot(Math.max(0, Math.abs(P.p.x - e.x) - 4), Math.max(0, Math.abs(P.p.z - e.z) - 3.5)); if (d < yu) { yu = d; yakin = e; }
    if (e.hazir) { const g = d == 0 || d < 13 && P.p.z - e.z > 2.2 && fr.intersectsBox(kutuB.set(e.min, e.max)); e.ic.visible = g; e.insan.kok.visible = e.insan.disarda ? fr.intersectsSphere(kure.set(e.insan.kok.position, 1.9)) && e.insan.kok.position.distanceTo(P.p) < 32 : g; e.perdeIsik.visible = !g && d >= 13; }
    if (e.tema == 'mutfak') { const f = (t + 4) % 15, h = f < 7 ? 1.05 + Math.sin(t * 1.7) * .06 : 0, on = e.kapiAci; e.kapiAci += (h - e.kapiAci) * Math.min(1, dt * 1.6); if (on < .2 && e.kapiAci >= .2 && d < 3) ses.gicirti(); if (h && !e.ka) { e.ka = 1; } if (!h) e.ka = 0; e.kapi.rotation.y = e.kapiAci; }
    if (e.fan) e.fan.pal.rotation.z += dt * 26; if (e.tv && e.ic?.visible && kare % 9 == 0) tvCiz(e.tv, t);
  }
  let tenEv = null; ayarla(yakin?.hazir && yu < 13 ? yakin : null); const icEv = evler.find(e => e.ice(P.p)), icerde = !!icEv;
  if (oyun) {
    G.t += dt; zamanAk(dt); if (kare % 2 == 0) isikAyar(D.zaman); if (kare % 15 == 0) { yerBak(); sokak.agacBak?.(P.p); }
    if (G.gun) gunOyna(dt, t, icerde);  if (mod != 'oyun') return;
    if (icEv != G.ev) { G.ev = icEv; G.evT = 0; if (icEv) olay('eve_girdi'); } if (icEv?.hazir) { G.evT += dt; const i = icEv.insan; if (!G.gun && G.evT > 5 && G.evT - dt <= 5 && !i.laf && i.durum == 'ev' && !G['laf' + D.gece + icEv.ad]) { G['laf' + D.gece + icEv.ad] = 1; i.konus(); } }
    // konduğun insan senden önce hareket eder, yoksa kamera bir kare geride kalıp vücudun içine giriyor
    if (P.durum == 'ten') { tenEv = evler.find(e => e.insan == P.kapa.insan) ?? null; if (tenEv) { tenEv.insan.kok.visible = true; insanKare(tenEv, dt); } if (mod != 'oyun') return; }
    oyna(dt, t, icEv, yakin); if (mod != 'oyun') return;
  }
  yakinlar = oyun ? yakinBul() : [];
  // insanlar
  uyariK = Math.max(0, uyariK - dt * 5); if (oyun) ozelKare(dt, t); isiKare();
  for (const e of evler) if (e != tenEv && e.hazir && (e.ic.visible || e.insan.disarda || e.insan.durum != 'ev')) insanKare(e, dt);
  for (const b of bulutlar) if (b.s.visible) { b.t += dt; b.v.multiplyScalar(Math.exp(-dt * 2.2)); b.s.position.addScaledVector(b.v, dt); b.s.scale.setScalar(.12 + Math.min(1.2, b.t * .42)); b.s.material.opacity = .34 * Math.max(0, 1 - b.t / 4.5); if (b.t > 4.5) b.s.visible = false; }
  surP += dt; if (TY()) { const n = Math.min(30, Y.toplamSinek(D)); if (n != D.suru && surP > 1) { const o = Math.min(10, D.suru); D.suru = n; surP = 0; if (Math.min(10, n) != o) suruKur(); } } else if (D.suru && surP > 3) { D.banka += D.suru * .05 * (1 + D.sonsuz * .1); surP = 0; }
  suruler.forEach((s, i) => { const y = (icerde || mod != 'oyun') ? yuvaPos() : P.p, k = t * .9 + s.f, h = V(y.x + Math.sin(k) * (.35 + i * .05), y.y + .18 + Math.sin(k * 1.7) * .12, y.z + Math.cos(k * 1.1) * (.35 + i * .05)); const e = s.o.position.clone(); s.o.position.lerp(h, Math.min(1, dt * 2.5)); if (s.o.position.distanceTo(h) > 8) s.o.position.copy(h); const v = s.o.position.clone().sub(e); if (v.lengthSq() > 1e-8) s.o.rotation.y = Math.atan2(v.x, v.z) - Math.PI / 2; });
  // dış ışıklar
  const L = sokak.lambalar.slice().sort((a, b) => a.distanceToSquared(P.p) - b.distanceToSquared(P.p)); sokI.forEach((s, i) => { s.position.copy(L[i]); s.intensity += ((icerde || gunO > .5 ? 0 : 48) - s.intensity) * Math.min(1, dt * 3); });
  if (mod == 'menu' || mod == 'yukle') { const m = menuS?.position ?? P.p; sokI[0].position.set(m.x + .05, m.y + .06, m.z + .06); sokI[0].intensity = .16; if (sokI[1]) { sokI[1].position.set(m.x - .06, m.y + .03, m.z - .06); sokI[1].intensity = .12; } }
  if (golgeH.distanceTo(P.p) > 8 || kare % 90 == 0 || G.gun && !icerde && kare % (yakinlar.length ? 4 : 12) == 0) { golgeH.copy(P.p); ay.target.position.set(P.p.x, 0, P.p.z < -8 ? SIRA2 + 5 : 4); ay.position.copy(ay.target.position).addScaledVector(isikDir, 40); ay.shadow.needsUpdate = true; } oda.shadow.autoUpdate = false; oda.shadow.needsUpdate = !!aktif && aktif.ic.visible && kare % (icerde ? 2 : 6) == 0;
  U.ic.value += ((icerde ? 1 : 0) - U.ic.value) * Math.min(1, dt * 3); U.t.value = t % 100; U.hiz.value = kis(P.v.length() / 4, 0, 1); U.tehlike.value += (Math.max(uyariK, P.kork) - U.tehlike.value) * Math.min(1, dt * 14); U.zehir.value += ((P.zehirli ? kis((70 - P.can) / 70, 0, 1) : 0) - U.zehir.value) * Math.min(1, dt * 4); U.karart.value += ((mod == 'olum' ? .8 : 0) - U.karart.value) * Math.min(1, dt * 5); U.poz.value += ((icerde ? (icEv.isikAcik ? 1.1 : 3 * (tk('gece') ? 1.25 : 1)) : 2.35 * (tk('gece') && gunO < .4 ? 1.25 : 1) - 1.2 * gunO + (G.gun ? .35 * (1 - P.can / 100) : 0)) - U.poz.value) * Math.min(1, dt * 2); P.kork = Math.max(0, P.kork - dt);
  const ue = yakin?.hazir ? yakin.insan : null, un = ue ? 1 - kis(ue.kp('Head').distanceTo(P.p) / 5, 0, 1) : 0; ses.kare({hiz: P.v.length(), ucuyor: oyun && P.durum == 'uc', sessiz: et(D.sessiz) * 5.6, disari: !icerde, hor: ue?.yatar && ue.durum == 'ev' && !ue.vurus ? un : 0, fan: yakin?.fan && yakin.hazir ? kis(1 - yakin.fan.p.distanceTo(P.p) / 4, 0, 1) : 0, saat: yakin?.hazir ? kis(1 - V(yakin.x + .45, 2.05, yakin.z + 3.2).distanceTo(P.p) / 3, 0, 1) : 0, gun: gunO > .4, tv: yakin?.tv ? kis(1 - yakin.tv.p.distanceTo(P.p) / 7, 0, 1) : 0});
}
/* Bir insanın bir karesi: hareket, fark etme ve vuruş */
function insanKare(e, dt) {
    const buEv = yakinlar.includes(e); if (!buEv && e.insan.durum == 'ev' && !(e.insan.disarda == 'yol' && e.insan.kok.visible) && (kare + evler.indexOf(e)) % 4) return; // uzaktaki insan dörtte bir hızda hesaplanır
    const zk = P.kapa && P.kapa.bolge == P.kapa.insan.kisi.zayif; const ol = e.insan.guncelle(buEv || e.insan.durum != 'ev' || e.insan.disarda == 'yol' && e.insan.kok.visible ? dt : dt * 4, {p: P.p, v: P.v.length(), ucuyor: P.durum == 'uc', kondu: P.kapa, emiyor: P.emiyor, damar: D2.damar, batis: D2.batis, risk: P.kapa ? BOLGE[P.kapa.bolge].risk * (zk ? .75 : 1) : 0, sessiz: et(D.sessiz) * 5.6, refleks: et(D.refleks) * 14, gun: G.gun, kanMax: kanMax(), suru: Math.min(12, D.suru), icerde: buEv, gor: buEv && P.durum != 'ten' ? (kare % 3 ? e.sonG ?? 0 : e.sonG = gorunme(e)) : 0, gur: gurultu(), yuru: false, biyik: tk('biyik'), uyku: gosteri.horla > 0 ? .3 : 1, parca: parcaSes(), agri: tk('uyusturan') ? .75 : tk('pipet') ? 1.15 : 1});
    if (ol.uyari && buEv) { uyariK = Math.max(uyariK, ol.uyari.k); uyariTip = ol.uyari.tip; }
    for (const o of ol) { if (o == 'cagir') { for (const k of evler) if (k != e && k.hazir && k.z == e.z && Math.abs(k.x - e.x) < 15 && k.insan.durum == 'ev') { k.insan.alarm = Math.max(k.insan.alarm, .3); k.uyar = 90; } } else if (o == 'isik') { e.isikAcik = true; ses.tik(); } else if (o == 'sondur') { if (e.tema == 'yatak') e.isikAcik = false; } else if (o == 'tepki') { if (buEv) olay('tepki'); if (e.insan.disarda == 'cay') for (const k of yakinlar) if (k != e && k.insan.disarda == 'cay' && !k.insan.vurus && k.insan.kp('Spine2').distanceTo(P.p) < 1.15) k.insan.alarm = Math.max(k.insan.alarm, .5); } else if (o.kacti) { if (buEv) olay('kacti', 1, {tip: o.kacti}); } else if (o == 'iska') P.kork = .4; else if (o.ol) { if (buEv) oldur(o.ol); } else if (o.sis) sisle(o.sis, o.yon); }
}
function gunOyna(dt, t, icerde) {
  const ol = gd.guncelle(dt, t, {p: P.p, icerde, oyun: P.durum != 'ag'}); if (ol.tehlike) { uyariK = Math.max(uyariK, ol.tehlike * .9); uyariTip = 'kus'; }
  if (kare % 6 == 0) P.golge = icerde || golgede(P.p, sokak); if (P.enerji > 0) P.enerji -= dt;
  for (const o of ol) { if (o == 'yakaladi') return oldur('kus'); if (o == 'oz') { P.enerji = 14; P.can = 100; ses.em(); ses.iyi(); if ((D.ip.oz ?? 0) < 3) { D.ip.oz = (D.ip.oz ?? 0) + 1; soyle('Çiçek özü: kısa süre daha hızlısın.', 2.5); } } if (o == 'catladi' && TY()) { const l = Y.SIRA.map((a, i) => [a, Y.hat(D, D.sokak, i)]).filter(q => q[1].kan >= Y.ISIR), q = l[Math.floor(Math.random() * l.length)]; if (q) { q[1].n++; ses.iyi(); soyle(`Yumurta çatladı. ${kisiOf(D.mahalle, q[0]).ad}: ${q[1].n} sinek.`, 2.2); } } else if (o == 'catladi') { D.suru++; suruKur(); ses.iyi(); soyle(`Yumurta çatladı, sürü ${D.suru}.`, 2.2); } if (o == 'kurudu') soyle('Bir birikinti kurudu, yumurtalar gitti.', 2.2); if (o.ag && P.durum == 'uc') { P.durum = 'ag'; P.agi = o.ag; P.agT = 0; P.cirp = 0; P.agZ = Math.sign(P.p.z - P.v.z * .1 - o.ag.p.z) || 1; P.v.set(0, 0, 0); ses.vur(.3, 500, .15); navigator.vibrate?.(30); } }
}
function oyna(dt, t, ev, yakin) {
  sonYZ -= dt; const ileri = V(0, 0, -1).applyEuler(new T.Euler(P.pit, P.yaw, 0, 'YXZ')), sag = V(1, 0, 0).applyEuler(new T.Euler(0, P.yaw, 0)), fz = (tus.KeyW || tus.ArrowUp ? 1 : 0) - (tus.KeyS || tus.ArrowDown ? 1 : 0) - cub.z, fx = (tus.KeyD || tus.ArrowRight ? 1 : 0) - (tus.KeyA || tus.ArrowLeft ? 1 : 0) + cub.x, fy = (tus.KeyE || yukBas ? 1 : 0) - (tus.KeyQ ? 1 : 0);
  P.emiyor = false; let zehir = 0;
  if (P.durum == 'ag') { P.agT += dt; const s = Math.sin(t * 40) * .002 * Math.min(1, P.cirp / 4); cam.position.set(P.p.x + s, P.p.y + s * .6, P.agi.p.z + P.agZ * .05); cam.rotation.set(P.pit, P.yaw, s * 4); gd.orumcekGel(P.agi, P.p, kis(P.agT / 6.5, 0, 1), t); uyariK = Math.max(uyariK, kis(P.agT / 6.5 - .35, 0, .8)); uyariTip = 'ag'; if (P.agT > 6.5) return oldur('orumcek'); }
  else if (P.durum == 'uc') {
    const kos = tus.ShiftLeft || tus.ShiftRight || hizBas, agir = 1 - .22 * P.karin / MIDE(), h = HIZ() * (kos ? (tk('jet') ? 2.9 : 2.1) : 1) * agir * (ev ? .78 : 1.35) * (P.enerji > 0 ? 1.35 : 1) * (G.gun && P.can < 45 ? .5 + .5 * P.can / 45 : 1), ist = V().addScaledVector(ileri, fz).addScaledVector(sag, fx).add(V(0, fy, 0)); if (ist.length() > 1) ist.normalize(); if (tk('pervane')) ist.y += fy * .35; ist.multiplyScalar(h);
    ist.add(V(Math.sin(t * 5.1) * .05, Math.sin(t * 7.3) * .055, Math.cos(t * 4.3) * .05)); P.v.lerp(ist, 1 - Math.exp(-dt * 5.5));
    if (ev?.hazir) for (const q of ev.tehlikeler) if (q.tip == 'fan') { const d = P.p.clone().sub(q.p), on = d.dot(q.yon), yan = d.clone().addScaledVector(q.yon, -on).length(); if (on > 0 && on < 3.2 && yan < .28 + on * .22) P.v.addScaledVector(q.yon, dt * 11 * (1 - on / 3.4)); if (Math.abs(on - .045) < .05 && yan < .2) oldur('fan'); }
    const ad = Math.ceil(P.v.length() * dt / .05) || 1; for (let i = 0; i < ad; i++) { P.p.addScaledVector(P.v, dt / ad); carpisma(); } P.p.x = kis(P.p.x, -60, 60); P.p.y = kis(P.p.y, .03, 9); P.p.z = kis(P.p.z, -42, 16.5);
    cam.position.copy(P.p); cam.rotation.set(P.pit + Math.sin(t * 9) * .002, P.yaw, -fx * .05); P.hortum = Math.max(0, P.hortum - dt * 4); if (P.p.distanceTo(yuvaPos()) > 1) yuvaCik = false; else if (!yuvaCik && P.p.distanceTo(yuvaPos()) < .55) return yuvaAc();
  } else {
    if (fz > .3 || fy > 0) { uc(); return; }
    if (P.durum == 'ten') {
      const k = P.kapa, c = P.kp; k.insan.capa(k, c, P.n); if (P.onceC) cam.position.add(c).sub(P.onceC); (P.onceC ??= V()).copy(c); // yürüyen insanla birlikte gider
      P.p.copy(c).addScaledVector(P.n, .02); const B = BOLGE[k.bolge], S = damarU.dSek.value; if (!emBas) D2.birak = false; const bas = emBas && !D2.birak; D2.batis = false;
      D2.b.copy(D2.b0).addScaledVector(P.n, -D2.b0.dot(P.n)).normalize(); D2.a.crossVectors(D2.b, P.n).normalize(); if (P.hortum < .1) { if (DOK || !kilit) gezdir(cub.x * 100 * dt, cub.z * 100 * dt, .00016); D2.uz = damarUzak(D2.u, D2.v, S); D2.damar = D2.uz < TUT(); if (D2.damar && D2.altin && !D2.gordu) { D2.gordu = true; ses.iyi(); soyle('Altın damar!', 1.6); } D2.yak = Math.max(0, 1 - D2.uz / .008); }
      const once2 = P.hortum; P.hortum = kis(P.hortum + dt * (bas ? 5 : -6), 0, 1); if (bas && P.hortum >= 1 && once2 < 1) { if (D2.damar) { ses.nabiz(.5); navigator.vibrate?.(25); olay('damar'); } else { D2.batis = true; olay('iskala'); } }
      D2.nab -= dt; damarU.dNab.value = Math.max(0, damarU.dNab.value - dt * 4); if (D2.nab <= 0) { D2.nab = .95 - D2.yak * .32; ses.nabiz(.05 + D2.yak ** 2 * .55); damarU.dNab.value = 1; if (D2.yak > .55) navigator.vibrate?.(D2.damar ? 22 : 9); }
      if (bas && P.hortum >= 1) { if (P.karin >= MIDE()) soyle('Karnın doldu. Yuvaya dön.', .3); else if (k.insan.kan <= 0) soyle('Bunda kan kalmadı, başka eve git.', .3); else { P.emiyor = true; const m = Math.min(dt * (D2.damar ? (D2.altin ? 5 : 1.75) : .15) * (1 + et(D.hortum) * 1.6) * (tk('pipet') ? 1.3 : 1) * B.hiz * (1 + (seviye() - 1) * .15) * (k.bolge == k.insan.kisi.zayif ? 1.4 : 1), MIDE() - P.karin); P.karin += m; const ke = evler.find(e => e.insan == k.insan); olay('kan', m, {tema: ke.tema, ad: ke.ad, bolge: k.bolge, uyuyor: k.insan.yatar && k.insan.durum == 'ev', zayif: k.bolge == k.insan.kisi.zayif}); k.insan.kan -= m; P.yut = (P.yut ?? 0) + dt; if (P.yut > (D2.damar ? .42 : 1.1)) { P.yut = 0; ses.em(); } isirik.material.opacity = Math.min(.8, isirik.material.opacity + dt * .3); } }
      const uc2 = c.clone().addScaledVector(D2.a, D2.u).addScaledVector(D2.b, D2.v).addScaledVector(P.n, -(D2.u ** 2 + D2.v ** 2) / .16 + .0005 - .0016 * P.hortum); P.uc = uc2;
      const tg = c.clone().addScaledVector(P.n, .031 - .005 * P.hortum).addScaledVector(D2.b, -.0145).addScaledVector(D2.a, D2.u * .25); cam.position.lerp(tg, Math.min(1, dt * 14)); if (cam.position.distanceTo(tg) > .1) cam.position.copy(tg); const dis = cam.position.clone().sub(c).dot(P.n); if (dis < .02) cam.position.addScaledVector(P.n, .02 - dis); const bk = c.clone().addScaledVector(D2.a, D2.u * .45).addScaledVector(D2.b, D2.v * .45), hq = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(cam.position, bk, D2.b)); P.ilgi = Math.min(1, P.ilgi + dt * 3.5); cam.quaternion.slerp(hq, P.ilgi >= 1 ? 1 : Math.min(1, dt * 12));
      cam.updateMatrixWorld(); const kok = V(0, -.0145, -.014).applyMatrix4(cam.matrixWorld), yon = uc2.clone().sub(kok); igne.visible = true; hort.visible = false; igne.position.copy(kok); igne.scale.set(1, yon.length(), 1); igne.quaternion.setFromUnitVectors(V(0, 1, 0), yon.normalize()); igne.material = P.emiyor ? kanM : hortM();
      damarU.dMer.value.copy(c); damarU.dA.value.copy(D2.a); damarU.dB.value.copy(D2.b); damarU.dUc.value.set(D2.u, D2.v); damarU.dGen.value = tk('kizil') ? .00013 : .000042; damarU.dGuc.value = P.ilgi;
      isirik.position.copy(uc2).addScaledVector(P.n, .0009 + .0016 * P.hortum); isirik.quaternion.setFromUnitVectors(V(0, 0, 1), P.n); if (kil.visible) { const m = new T.Matrix4(), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), P.n), dq = new T.Quaternion().setFromUnitVectors(P.kilN, P.n); P.killar.forEach(([o, a, s], i) => kil.setMatrixAt(i, m.compose(o.clone().applyQuaternion(dq).add(c), q.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a)), V(s, s, s)))); kil.instanceMatrix.needsUpdate = true; }
    } else { cam.position.copy(P.p); cam.rotation.set(P.pit, P.yaw, 0); }
  }
  // ilaç: tablet ve sprey bulutu
  if (ev?.hazir) for (const q of ev.tehlikeler) if (q.tip == 'tablet') { const d = q.p.distanceTo(P.p); if (d < q.r) zehir = Math.max(zehir, (1 - d / q.r) * 30 + 5); } for (const b of bulutlar) if (b.s.visible && !b.koku && b.s.position.distanceTo(P.p) < b.s.scale.x * .5) zehir += 9 * (1 - b.t / 4.5);
  zehir = Math.min(zehir, 40) * (1 - et(D.zehir) * .7); P.zehirli = zehir > 0; const gunes = G.gun && gunO > .6 && !P.golge && P.durum != 'ag'; P.can = zehir ? kis(P.can - dt * zehir, 0, 100) : gunes ? Math.max(Math.min(P.can, 12), P.can - dt * 4.4 * (1 - et(D.zehir) * .5)) : kis(P.can + dt * 11, 0, 100); if (P.can <= 0) return oldur('ilac');
  // ipucu
  let ip = ''; mesajT -= dt;  if (kare % 8 == 0) P.yakin = P.durum == 'uc' ? yakinlar.map(e => e.insan.yakinBolge(P.p)).find(Boolean) ?? null : null; const tkA = DOK ? 'Kon' : 'Sol tık';
  const basT = DOK ? 'Em düğmesini' : 'Sol tıkı', kac = DOK ? 'Uç' : 'W ya da sağ tık'; ipT += dt;
  if (mesajT > 0) { ip = mesaj; ipK = null; } else if (zehir > 4) ip = ogret('ilac', 'İlaç kokusu! Uzaklaş.', 99);
  else if (P.durum == 'ag') ip = ogret('ag3', DOK ? 'Ağa takıldın! Düğmelere üst üste bas.' : 'Ağa takıldın! A ve D tuşlarına üst üste bas.', 99); else if (G.gun && P.can < 45 && !P.golge) ip = ogret('gunes', 'Güneş yoruyor, gölgeye gir.', 4); else if (G.gun && P.durum == 'uc' && P.karin >= 5 && gd.su.some(q => q.su > .08 && q.yum < 0 && q.p.distanceTo(P.p) < .8)) ip = ogret('su', `Su birikintisi. ${tkA} ile yumurtla, 5 kan.`, 4);
  else if (P.durum == 'ten') ip = P.emiyor ? (D2.damar ? ogret('em', `Damardasın. Halka dolmadan kaç: ${kac}.`, 3) : ogret('yanlis', 'Damar değil. Bırak, hortumu kaydırıp yeniden dene.', 5)) : D2.damar ? ogret('damar', `Damar burada. ${basT} basılı tut.`, 3) : D2.yak > .45 ? '' : ogret('ara', `Damarı ara: ${DOK ? 'parmağını kaydır' : 'fareyi gezdir'}, nabzı dinle.`, 3);
  else if (P.durum == 'duvar') ip = ogret('duvar', 'Kondun, burada sesin çıkmaz.', 2); else if (P.yakin) ip = ogret('kon', `Tene yaklaştın. ${tkA} ile kon.`, 4);
  else if (P.karin >= MIDE() * .95) ip = ogret('dolu', 'Karnın dolu, mavi noktaya, yuvana dön.', 3); else if (!G.gun && !ev && yakin && yakin.giris.distanceTo(P.p) < 2.4) ip = yakin.tema == 'mutfak' ? ogret('kapi', 'Kapı rüzgârda aralanınca gir.', 3) : yakin.ag ? ogret('ag', 'Sineklik yırtık, delikten geç.', 3) : ogret('acik', 'Pencere açık, gir.', 1); else ip = ogret('bos', '', 0);
  if (yakinlar.some(e => e.insan.laf) && !(mesajT > 0) && zehir <= 4) ip = ''; // biri konuşurken ipucu susar
  const el = $('ipucu'); if (ip) { if (el.textContent != ip) el.textContent = ip; } el.style.opacity = ip ? 1 : 0;
}
function hud() {
  { const oz = Mo.parca(D.takili.sacma); if (oz?.sure) $('ozel').style.setProperty('--d', 1 - ozelT / oz.sure); const sa = D.zaman < GECE ? (20 + D.zaman / GECE * 10) % 24 : 6 + (D.zaman - GECE) / GUN * 14, y = `${String(Math.floor(sa)).padStart(2, '0')}.${String(Math.floor(sa % 1 * 6) * 10).padStart(2, '0')}`; if ($('saat').textContent != y) $('saat').textContent = y; }
  const s = (i, p, v) => { const e = $(i); if (e.dataset[p] != v) { e.dataset[p] = v; return e; } }; $('tup').firstElementChild.style.height = P.karin / MIDE() * 100 + '%'; const y = `${P.karin.toFixed(P.karin < 10 ? 1 : 0)} / ${MIDE()}`; if ($('kanY').textContent != y) $('kanY').textContent = y; const cr = Math.round(carpan() * deger() * 10) / 10, cy = cr > 1 ? `x${TY() ? Y.sayi(cr) : cr}` : ''; if ($('car').textContent != cy) { $('car').textContent = cy; $('car').hidden = !cy; } const a = azKaldi(); if ($('kanA').textContent != a) $('kanA').textContent = a; const c = $('can').firstElementChild; c.style.width = P.can + '%'; c.style.background = P.can < 40 ? '#ff5a3c' : '#8fdc6a';
  const ev = evler.find(e => e.hazir && e.ice(P.p)), al = Math.max(0, ...yakinlar.map(e => e.insan.vurus ? 1 : kis(e.insan.alarm, 0, 1))), h = $('alr'); h.style.strokeDashoffset = 138.2 * (1 - al); $('nisan').firstElementChild.style.opacity = P.durum == 'ten' ? 0 : 1; h.style.stroke = al > .75 ? '#ff3b30' : '#ffb03a'; $('laf').textContent = yakinlar.find(e => e.insan.laf)?.insan.laf.t ?? '';
  const k = $('kac'); if (uyariK > .12 && !kacOn) { kacOn = true; D.ip.kac = (D.ip.kac ?? 0) + 1; } if (uyariK <= .01) kacOn = false; k.style.opacity = mod == 'oyun' && uyariK > .12 && D.ip.kac <= 5 ? 1 : 0; k.style.scale = .9 + uyariK * .25; const kt = {terlik: 'TERLİK', sprey: 'İLAÇ', raket: 'RAKET', kus: 'KUŞ', ag: 'ÇIRPIN'}[uyariTip] ?? 'KAÇ'; if (k.textContent != kt) k.textContent = kt; if (DOK) { const b = P.durum == 'uc' ? 'Kon' : 'Em'; if ($('bKon').textContent != b) $('bKon').textContent = b; }
  // en fazla iki nokta: yuva (kan varsa) ve sıradaki ev
  ISY = []; const kanli = P.karin > MIDE() * .5, dolu = P.karin >= MIDE() * .95; ISR[0].style.visibility = kanli || G.safak && !TY() ? '' : 'hidden'; isaret(ISR[0], yuvaPos(), 'Yuva', '#3d8fe0');
  const sir = evler.filter(e => !zincir.has(e.ad)).map(e => [e, G.gun && e.hazir && e.insan.disarda ? e.insan.kp('Head').add(V(0, .3, 0)) : e.giris]).sort((a, b) => a[1].distanceTo(P.p) - b[1].distanceTo(P.p))[0]; ISR[1].style.visibility = !ev && !dolu && sir && P.durum == 'uc' ? '' : 'hidden'; if (sir) isaret(ISR[1], sir[1], kisiOf(D.mahalle, sir[0].ad).ad, '#d3202c');
}
function tvCiz({cv, t: tx}, t) { const x = cv.getContext('2d'), s = Math.floor(t / 4) % 3; if (s == 0) { x.fillStyle = '#1f7a34'; x.fillRect(0, 0, 320, 180); x.fillStyle = '#2b9142'; for (let i = 0; i < 5; i++) x.fillRect(i * 64 + (t * 14 % 64) - 32, 0, 32, 180); x.strokeStyle = '#dfe'; x.lineWidth = 2; x.beginPath(); x.arc(160 - t * 9 % 60, 90, 34, 0, 7); x.moveTo(160 - t * 9 % 60, 0); x.lineTo(160 - t * 9 % 60, 180); x.stroke(); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#e8e8e8' : '#c22'; x.fillRect(30 + i * 23 + Math.sin(t * 2 + i * 3) * 14, 35 + (i * 47 % 110) + Math.cos(t * 1.6 + i) * 8, 5, 10); } x.fillStyle = '#fff'; x.beginPath(); x.arc(160 + Math.sin(t * 1.9) * 90, 90 + Math.cos(t * 2.7) * 45, 3, 0, 7); x.fill(); x.fillStyle = '#111c'; x.fillRect(12, 10, 78, 18); x.fillStyle = '#fff'; x.font = 'bold 12px sans-serif'; x.fillText('EV 1  DEP 1', 17, 23); } else { const g = x.createLinearGradient(0, 0, 320, 180); g.addColorStop(0, s == 1 ? '#18407c' : '#6b2c1a'); g.addColorStop(1, s == 1 ? '#0a1530' : '#e0a040'); x.fillStyle = g; x.fillRect(0, 0, 320, 180); x.fillStyle = '#d9a884'; x.beginPath(); x.ellipse(160 + Math.sin(t) * 3, 78, 24, 31, 0, 0, 7); x.fill(); x.fillStyle = '#20242e'; x.fillRect(112, 112, 96, 70); x.fillRect(134, 44, 52, 16); x.fillStyle = '#fff'; x.fillRect(0, 150, 320, 20); x.fillStyle = '#b01'; x.font = 'bold 13px sans-serif'; x.fillText(TV[D.mahalle][s - 1], 14, 165); } tx.needsUpdate = true; }

/* Menü kamerası: gerçek sinek modeli kovanın üstünde */
let menuS = null; async function menuKur() { const g = await model('sinek'); menuS = g.scene.clone(true); menuS.scale.setScalar(.2); sahne.add(menuS); takim = Mo.takimKur(); menuS.add(takim); takYaz(); ayna = g.scene.clone(true); ayna.scale.setScalar(.35); ayna.visible = false; sahne.add(ayna); }
function menuKam(t) { const y = yuvaPos(); const p = V(y.x - .9, .73, y.z + .55); const g = innerWidth > innerHeight ? 0.0125 : 0; if (menuS) { menuS.visible = true; menuS.position.set(p.x, p.y + Math.sin(t * 2) * .0006, p.z); menuS.rotation.y = -.6 + Math.sin(t * .3) * .25; menuS.position.x += g; } cam.position.set(p.x + Math.sin(t * .2) * .003, p.y + .0035, p.z + .0245); cam.lookAt(p.x, p.y + .001 + (g ? 0 : -.0085), p.z); P.p.set(p.x, p.y, p.z + .02); govde.visible = false; }

const fr = new T.Frustum(), fm = new T.Matrix4();
function yansimalar() {
  cam.updateMatrixWorld(); fr.setFromProjectionMatrix(fm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const ev = evler.find(e => e.hazir && e.ice(P.p, .3)), l = ev ? ev.yansimalar : [sokak.yansima]; let n = Q.dusuk ? 1 : 2; for (const e of evler) e.yansimalar?.forEach(y => y.u.refGuc.value = 0); sokak.yansima.u.refGuc.value = 0;
  if (Q.dusuk && kare % 2 && son) { for (const y of son) y.u.refGuc.value = 1; return; } son = []; const gz = G.gun && !ev ? [gd.g, ...evler.flatMap(e => e.hazir ? [e.ic, ...(e.insan.kok.position.distanceTo(P.p) > 9 ? [e.insan.kok] : [])] : [])].filter(o => o.visible) : []; gz.forEach(o => o.visible = false); const gv = govde.visible; govde.visible = false; if (ayna && mod == 'oyun') { ayna.visible = true; ayna.position.copy(P.p); ayna.rotation.set(0, P.yaw + Math.PI / 2, 0); }
  for (const y of l) { if (!n || !y.gorunur(fr, cam)) continue; const ay2 = ev && y == l[0] && l.length > 1; if (ay2 && y.mesh.getWorldPosition(kutuB.min).distanceTo(P.p) > 5.5) continue; n--; if (ay2 || !y.taze || kare % 2) { y.ciz(r, sahne, cam); y.taze = true; } y.u.refGuc.value = 1; son.push(y); } if (ayna) ayna.visible = false; govde.visible = gv; gz.forEach(o => o.visible = true);
} let son = null;
function ciz(dt) {
  if (mod == 'oyun' || mod == 'olum') { const f = P.durum == 'uc'; kanat.forEach((k, i) => { k.visible = f; k.rotation.set(.5 + Math.random() * .9, 0, (i ? -1 : 1) * (.4 + Math.random() * .7)); k.material.opacity = .03 + Math.random() * .05; }); hort.position.z = -.0085 - P.hortum * .003; hort.position.y = -.0082 - P.hortum * .001; hort.rotation.x = -P.hortum * .5 + (P.emiyor ? Math.sin(zaman.value * 22) * .025 : 0); hort.material = P.emiyor ? kanM : hortM(); ilkSahis(dt); if (menuS) menuS.visible = false; }
  r.info.reset(); yansimalar(); boru.ciz(dt); if (fotoIste) { fotoIste = false; fotoCek(); }
}
let onceT = 0, cizildi = ''; function dongu(ms) {
  requestAnimationFrame(dongu); if (document.hidden) { onceT = ms; return; } const ham = (ms - onceT) / 1000; onceT = ms; const dt = Math.min(ham, .05); kare++;
  if (mod == 'yuva') zamanAk(dt); if (mod == 'yuva' && !$('atolye').hidden) { cizildi = ''; isikAyar(D.zaman); atolyeKare(dt); } else if (mod == 'dur' || mod == 'yuva' || mod == 'gazete') { if (cizildi == mod) return; cizildi = mod; } else { cizildi = ''; guncelle(dt); } ciz(dt); // panel açıkken ekran kartı dinlenir
  if (mod == 'oyun') hud();
  if (D.kalite != 'yuksek' && mod == 'oyun' && ham < .25 && zaman.value > 6) { fpsT += ham; fpsN++; if (fpsT > 3) { const f = fpsN / fpsT; fpsT = fpsN = 0; dusukS = f < 42 ? dusukS + 1 : 0; if (dusukS >= 2 && olc > .55) { olc -= .15; dusukS = -1; boyut(); } } }
}

/* Açılış: düz yükleme ekranı, bitince menü gelir */
(async () => {
  const l = ['sinek', 'agac', 'bitki', 'suru', 'insan' + KISI[D.mahalle].salon.model, 'kanepe']; let n = 0; const ad = () => yukle.oran((n + Math.min(3, evler.filter(e => e.hazir).length) * 3) / (l.length + 10)); mahalleKur(); await Promise.all(l.map(a => model(a).then(() => { n++; ad(); }))); await menuKur(); await suruKur();
  const y = yuvaPos(); P.p.copy(y); mod = 'menu'; await envHazir; try { menuKam(0); await r.compileAsync(sahne, cam); } catch {} n++; ad();
  if (!window.__test) { requestAnimationFrame(dongu); const iz = setInterval(ad, 120); hazirla(); await ucHazir(); clearInterval(iz); } else hazirla();
  kartYaz(); for (const k of ['kHikaye', 'kTycoon']) $(k).disabled = false; $('menu').hidden = false; await yukle.bitir(); $(TY() ? 'kTycoon' : 'kHikaye').focus({preventScroll: true}); window.__hazir = 1;
})().catch(e => { console.error(e); yukle.son?.(); $('menu').hidden = false; $('kartlar').hidden = true; $('basla').hidden = false; $('basla').onclick = () => location.reload(); $('tus').textContent = 'Oyun açılamadı. Bağlantını kontrol et.'; });
Object.assign(window, {OYUN: {MOD: () => MOD, Y, kayit, modAc, menuye, kaydet, sokagaGit, G, gd, gunAyar, cirpin, zamanAk, isikAyar, yerBak, atolyeAc, atolyeKare, atYaz, ozel, gosteri, Mo, tk, gorunme, hedefBul, oldur, kare1: () => kare++, evUzak, ozT: v => ozelT = v, sek: v => { atS = v; atYaz(true); }, don: v => atDon = v, ozYaz, takYaz, gunO: () => gunO, U, yakinlar: () => yakinlar, olay, bolumGec, yuvaAc, yuvaYaz, sekme: v => { sekme = v; yuvaYaz(); }, P, D2, damarU, damarUzak, D: () => D, T, evler: () => evler, cam, r, guncelle, ciz, hud, kon, uc, dogur, tus, em: v => emBas = v, mod: v => v ? (mod = v) : mod, sokak: () => sokak, menuS: () => menuS, govde}});
