// Oyun döngüsü: uçuş, konma, kan emme, tehlikeler, yuva, kontroller
import * as T from 'three';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {Boru, damarU, damarUzak} from './efekt.js?v=4';
import {Ev, sokakKur, gokKur, model, rasgele, Q, nefes} from './dunya.js?v=4';
import {insanKur, BOLGE} from './insan.js?v=4';
import {ses} from './ses.js?v=4';
const $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), kis = T.MathUtils.clamp;
const DOK = matchMedia('(pointer:coarse)').matches && navigator.maxTouchPoints > 0;

/* Kayıt */
const ILK = {banka: 0, hiz: 0, sessiz: 0, mide: 0, suru: 0, mahalle: 1, tohum: 7, kalite: 'oto', has: 1, ses: true, toplam: 0};
let D = {...ILK}; try { D = {...ILK, ...JSON.parse(localStorage.getItem('sivrisinek1') || '{}')}; } catch {}
const kaydet = () => { try { localStorage.setItem('sivrisinek1', JSON.stringify(D)); } catch {} };
Q.dusuk = D.kalite == 'dusuk' || (D.kalite == 'oto' && DOK); Q.aniso = Q.dusuk ? 4 : 12;

/* Çizici */
const canvas = $('c'), r = new T.WebGLRenderer({canvas, antialias: false, powerPreference: 'high-performance'});
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.info.autoReset = false;
const PR = () => Math.min(devicePixelRatio || 1, Q.dusuk ? 1.25 : 1.75); let olc = 1;
const sahne = new T.Scene(), cam = new T.PerspectiveCamera(78, 1, .006, 90); cam.rotation.order = 'YXZ'; sahne.add(cam);
sahne.fog = new T.FogExp2(0x0d1018, .014); r.setSize(innerWidth, innerHeight, false); r.setPixelRatio(PR());
const boru = new Boru(r, sahne, cam, Q.dusuk), U = boru.u, zaman = {value: 0};
let govdeY = null; function boyut() { const w = innerWidth, h = innerHeight; cam.aspect = w / h; cam.fov = w < h ? 92 : 76; cam.updateProjectionMatrix(); if (govdeY) govdeY(w < h); r.setPixelRatio(PR() * olc); r.setSize(w, h, false); boru.boyut(w, h, PR() * olc); }
addEventListener('resize', boyut); boyut();

/* Işık havuzu: sayısı sabit kalır, yeri ve gücü değişir (shader yeniden derlenmez) */
const ay = new T.DirectionalLight(0x9db8ff, 1.5); ay.castShadow = true; ay.shadow.mapSize.setScalar(Q.dusuk ? 1024 : 2048); Object.assign(ay.shadow.camera, {left: -22, right: 22, top: 20, bottom: -20, near: 1, far: 70}); ay.shadow.bias = -.0004; ay.shadow.normalBias = .03; ay.shadow.autoUpdate = false; sahne.add(ay, ay.target);
const oda = new T.SpotLight(0xffe0c2, 0, 9, 1.33, .5, 1.6); oda.castShadow = true; oda.shadow.mapSize.setScalar(Q.dusuk ? 512 : 1536); oda.shadow.camera.near = .08; oda.shadow.bias = -.0012; oda.shadow.normalBias = .012; sahne.add(oda, oda.target);
const nokta = (c, m) => { const p = new T.PointLight(c, 0, m, 1.7); sahne.add(p); return p; };
const dolgu = nokta(0xffe6cd, 7), kose = nokta(0xffa65c, 4.5), tvI = nokta(0x86b4ff, 5), sokI = Array.from({length: Q.dusuk ? 1 : 3}, () => nokta(0xffa95e, 15));
sahne.add(new T.HemisphereLight(0x5c6f9c, 0x2a2118, .5)); sahne.add(gokKur());
const pm = new T.PMREMGenerator(r);
let envTamam; const envHazir = new Promise(f => envTamam = f); new RGBELoader().load('assets/gece.hdr', t => { t.mapping = T.EquirectangularReflectionMapping; sahne.environment = pm.fromEquirectangular(t).texture; sahne.environmentIntensity = .55; envTamam(); });

/* Oyuncu */
const P = {p: V(), v: V(), yaw: 0, pit: 0, durum: 'uc', kapa: null, n: V(0, 1, 0), karin: 0, can: 100, hortum: 0, ilgi: 0, emiyor: false, kork: 0};
const MIDE = () => 10 + D.mide * 5, HIZ = () => 1.55 + D.hiz * .22;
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
let bi = 0; const sisle = (p, y) => { const b = bulutlar[bi++ % 44]; b.t = 0; b.s.visible = true; b.s.position.copy(p); b.v.copy(y).multiplyScalar(2.6 + Math.random() * 1.8).add(V(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(.6)); };

/* Mahalle */
let evler = [], sokak = null, mod = 'yukle';
function mahalleKur() {
  for (const e of evler) e.bosalt(sahne); if (sokak) sahne.remove(sokak.g);
  const s = rasgele(D.tohum + D.mahalle * 101), tema = D.mahalle == 1 ? ['yatak', 'salon', 'mutfak'] : ['salon', 'yatak', 'mutfak'].map(a => [s(), a]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  evler = tema.map((t, i) => { const e = new Ev(t, (i - 1) * 14, D.mahalle, s); sahne.add(e.g); return e; }); sokak = sokakKur(sahne, evler, s, zaman); ay.shadow.needsUpdate = true; golgeH.set(999, 0, 0); 
}
const golgeH = V(999, 0, 0);
const yuvaPos = () => sokak.yuva;
const kareBekle = () => new Promise(f => window.__test ? setTimeout(f, 0) : requestAnimationFrame(() => f()));
async function odaOrtam(e) { // odanın kendi yansıma küresi; her karede bir yüzü çizilir ki oyun takılmasın
  const rt = new T.WebGLCubeRenderTarget(256, {type: T.HalfFloatType}), c = new T.CubeCamera(.05, 30, rt); c.position.set(e.x + .1, 1.45, .3); c.coordinateSystem = r.coordinateSystem; c.updateCoordinateSystem(); c.updateMatrixWorld(true);
  for (let i = 0; i < 6; i++) { await kareBekle(); const g = e.ic.visible, h = e.insan.kok.visible; e.ic.visible = true; e.insan.kok.visible = false; ayarla(e, true); const o = r.getRenderTarget(), a = ay.shadow.needsUpdate, z = oda.shadow.autoUpdate; ay.shadow.needsUpdate = false; oda.shadow.autoUpdate = i == 0; r.setRenderTarget(rt, i); r.clear(); r.render(sahne, c.children[i]); r.setRenderTarget(o); ay.shadow.needsUpdate = a; oda.shadow.autoUpdate = z; e.ic.visible = g; e.insan.kok.visible = h; }
  await kareBekle(); const t = pm.fromCubemap(rt.texture).texture; for (const m of e.icMat) { m.envMap = t; m.envMapIntensity = 1; } rt.dispose();
}
/* Evleri sen oynarken arkada, parça parça hazırlar: model, doku, shader ayrı ayrı karelere dağılır */
let hazirSira = 0, hazirZincir = Promise.resolve(); const hazirla = () => { const s = ++hazirSira; return hazirZincir = hazirZincir.then(() => s == hazirSira && hazirlaIc(s)); };
async function hazirlaIc(s) {
  const l = evler.slice(); while (l.length) { l.sort((a, b) => Math.abs(a.x - P.p.x) - Math.abs(b.x - P.p.x)); const e = l.shift(); if (e.yukleniyor) continue;
    try { await e.yukle(sahne, q => insanKur(q, sahne)); if (s != hazirSira || e.silindi) return; const ic = e.hamIc; ic.visible = false; const tx = new Set(); for (const m of e.icMat) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap']) if (m[k]?.image) tx.add(m[k]); for (const t of tx) { r.initTexture(t); await kareBekle(); if (s != hazirSira) return; }
      e.insan.kok.visible = true; const gr = [ic, e.insan.kok]; ic.visible = true; for (const g of gr) { await r.compileAsync(g, cam, sahne); await kareBekle(); if (s != hazirSira) return; } ic.visible = false; e.insan.kok.visible = false; sahne.add(ic); e.ic = ic; await odaOrtam(e); if (s != hazirSira) return; e.hazir = true; ay.shadow.needsUpdate = true; } catch (h) { console.error(h); } }
}
let isikK = 0, aktif = null;
function ayarla(e, hemen) { // oda ışıklarını en yakın eve taşı
  const h = e?.ic ? 1 : 0; if (!h) { oda.intensity = dolgu.intensity = kose.intensity = tvI.intensity = 0; aktif = null; return; }
  if (aktif != e) { aktif = e; isikK = e.isikAcik ? 1 : 0; oda.position.set(e.x, 2.36, 0); oda.target.position.set(e.x, 0, .001); dolgu.position.set(e.x, 1.95, .2); kose.position.copy(e.kose); if (e.tv) tvI.position.copy(e.tv.p); }
  isikK += ((e.isikAcik ? 1 : 0) - isikK) * (hemen ? 1 : .14); const l = isikK; const tk = e.tema == 'mutfak' ? .62 : 1; oda.intensity = 27 * l * tk; dolgu.intensity = 8.5 * l * tk; kose.intensity = e.tema == 'yatak' ? 1.5 : 2.2; tvI.intensity = e.tv ? 2.6 + Math.sin(zaman.value * 7) * .5 + Math.sin(zaman.value * 2.3) * .7 : 0;
  if (e.ampul) e.ampul.emissiveIntensity = 9 * l + .02; for (const m of e.icMat ?? []) m.envMapIntensity = e.tema == 'yatak' ? .16 + .84 * l : 1;
}

/* Çarpışma */
function carp(kutular, ox, oy, oz, R) { let deg = null; for (const b of kutular) { const x = P.p.x - ox, y = P.p.y - oy, z = P.p.z - oz; if (x < b[0] - R || x > b[3] + R || y < b[1] - R || y > b[4] + R || z < b[2] - R || z > b[5] + R) continue; const d = [x - b[0] + R, b[3] + R - x, y - b[1] + R, b[4] + R - y, z - b[2] + R, b[5] + R - z]; let i = 0; for (let k = 1; k < 6; k++) if (d[k] < d[i]) i = k; const e = i >> 1, s = i % 2 ? 1 : -1, ek = 'xyz'[e]; P.p[ek] += s * d[i]; if (P.v[ek] * s < 0) P.v[ek] *= -.15; deg = V(); deg[ek] = s; } return deg; }
let sonYuzey = null, sonYZ = 0;
function carpisma() {
  let n = null; const R = .022; for (let i = 0; i < 2; i++) { n = carp(sokak.kutular, 0, 0, 0, R) ?? n; for (const e of evler) if (Math.abs(P.p.x - e.x) < 7.5 && P.p.z < 8) { n = carp(e.kutular, e.x, .16, 0, R) ?? n; if (!e.hazir) n = carp([[-4, 0, -3.5, 4, 3, 3.5]], e.x, .16, 0, R) ?? n; if (e.kapiAci < .25) n = carp([e.kapiKutu], e.x, .16, 0, R) ?? n; } }
  const e = evler.find(q => q.hazir && q.ice(P.p, .5)); if (e) for (const [a, b, ra] of e.insan.govdeler()) { const c = new T.Line3(a, b).closestPointToPoint(P.p, true, V()), d = P.p.clone().sub(c), l = d.length(); if (l < ra + .012) { P.p.copy(c).addScaledVector(d.multiplyScalar(1 / (l || 1)), ra + .012); P.v.multiplyScalar(.9); } }
  if (n) { sonYuzey = n; sonYZ = .25; }
}

/* Damar bulma */
const HORT = .0115; const D2 = {u: 0, v: 0, b0: V(), a: V(), b: V(), uz: 1, yak: 0, damar: false, birak: true, nab: 0, batis: false}; const igne = new T.Mesh(new T.CylinderGeometry(.00013, .0005, 1, 10).translate(0, -.5, 0).rotateX(Math.PI), kM); igne.visible = false; igne.frustumCulled = false; sahne.add(igne);
function damarKur() { cam.updateMatrixWorld(); D2.b0.set(0, 1, 0).applyQuaternion(cam.quaternion).add(V(0, 0, -.5).applyQuaternion(cam.quaternion)); D2.u = D2.v = 0; D2.birak = true; D2.damar = false; D2.nab = .4; const s = damarU.dSek.value; do s.set(Math.random() * 3.14, .0006 + Math.random() * .0011, Math.random() * 6.28, (Math.random() < .5 ? -1 : 1) * (.0035 + Math.random() * .0055)); while (damarUzak(0, 0, s) < .003); }
const gezdir = (dx, dy, s) => { if (P.hortum > .1) return; D2.u += dx * s; D2.v -= dy * s; const l = Math.hypot(D2.u, D2.v); if (l > HORT) { D2.u *= HORT / l; D2.v *= HORT / l; } };

/* Konma, emme, uçma */
const ray = new T.Raycaster(); ray.far = .5;
function hedefBul() { const e = evler.find(q => q.hazir && q.ice(P.p, .2)); if (!e) return null; cam.updateMatrixWorld(); const isin = [[0, 0], [0, -.35], [.3, 0], [-.3, 0], [0, .35], [0, -.8]].map(([x, y]) => { const q = new T.Raycaster(); q.setFromCamera(new T.Vector2(x, y), cam); q.far = x || y ? .28 : .5; return q; }); if (!isin.length) return null; const yakin = e.insan.govdeler().some(([a, b, ra]) => new T.Line3(a, b).closestPointToPoint(P.p, true, V()).distanceTo(P.p) < ra + .34); return yakin ? e.insan.konma(isin) : null; }
let mesaj = null, mesajT = 0; const soyle = (t, s = 1.8) => { mesaj = t; mesajT = s; };
function kon() {
  if (P.durum != 'uc') return; const h = hedefBul();
  if (h) { if (!h.deri) return soyle('Kumaştan emilmez. Çıplak tene kon: kol, el, boyun, yüz.'); P.durum = 'ten'; P.kapa = h; P.ilgi = 0; P.v.set(0, 0, 0); h.insan.capa(h, P.kp ??= V(), P.n); kilKur(h); damarKur(); ses.tik(); navigator.vibrate?.(12); return; }
  if (sonYZ > 0) { P.durum = 'duvar'; P.n.copy(sonYuzey); P.v.set(0, 0, 0); ses.tik(); }
}
function kilKur(h) { kil.visible = h.bolge != 'yuz'; const a = V(1, 0, 0).cross(P.n).normalize(), b = P.n.clone().cross(a), m = new T.Matrix4(), q = new T.Quaternion(); P.killar = Array.from({length: 70}, () => { const t = Math.random() * 6.28, d = .006 + Math.sqrt(Math.random()) * .03; return [a.clone().multiplyScalar(Math.cos(t) * d).addScaledVector(b, Math.sin(t) * d).addScaledVector(P.n, -d * d * 13), Math.random() * .8, .6 + Math.random() * .8]; }); P.kilN = P.n.clone(); isirik.material.opacity = 0; }
function uc(it = .8) { if (P.durum == 'uc') return; P.v.copy(P.n).multiplyScalar(it); if (P.durum == 'ten') P.p.addScaledVector(P.n, .03); P.durum = 'uc'; P.kapa = null; P.emiyor = false; kil.visible = igne.visible = false; hort.visible = true; damarU.dGuc.value = 0; }

/* Ölüm */
const OL = {el: ['Tokatı yedin', 'Avuç içiyle tanıştın. Adam elini pantolonuna siliyor.'], raket: ['Rakete yapıştın', 'Çıt diye bir ses çıktı. O ses sendin.'], terlik: ['Terlik isabet etti', 'Kırk yıllık yöntem, hâlâ çalışıyor.'], ilac: ['İlaç çarptı', 'Bacaklar havada, sırt üstü. Klasik bir son.'], fan: ['Pervaneye girdin', 'Rüzgâr güzeldi, pervane değildi.']};
function oldur(t) {
  if (mod != 'oyun') return; mod = 'olum'; const kayip = P.karin; P.karin = 0; uc(0); const [b, p] = OL[t]; $('olB').textContent = b; navigator.vibrate?.([40, 40, 90]);
  if (D.suru > 0) { D.suru--; $('olP').textContent = `${p} Sürüden biri yerine geçti. Kalan sürü: ${D.suru}. Karnındaki ${kayip.toFixed(1)} kan gitti.`; $('olK').textContent = 'Yeni sinekle devam et'; }
  else { const y = Math.floor(D.banka / 2); D.banka -= y; $('olP').textContent = `${p} Yedek sinek yoktu, yuvadaki kanın yarısı (${y}) gitti. Yumurtla ki sürün olsun.`; $('olK').textContent = 'Yeniden doğ'; } kaydet(); suruKur();
  setTimeout(() => { if (mod == 'olum') { birak(); $('olum').hidden = false; $('olK').focus(); } }, 900);
}
function dogur() { const y = yuvaPos(); P.p.set(y.x, y.y + .35, y.z + .1); P.v.set(0, 0, 0); P.yaw = Math.atan2(P.p.x - evler[1].x, P.p.z - 0) ; P.pit = 0; P.can = 100; P.durum = 'uc'; P.kork = 0; yuvaCik = true; }

/* Yuva */
const YUK = [['hiz', 'Kanat gücü', 'Daha hızlı uçarsın', 5], ['sessiz', 'Sessiz kanat', 'Vızıltın daha geç duyulur', 5], ['mide', 'Büyük mide', 'Tek seferde daha çok kan', 5]], FIY = s => 8 + s * 9 + s * s * 3, YUM = () => 10 + D.suru * 2, MAH = () => 45 * D.mahalle;
let yuvaCik = true;
function yuvaAc() { mod = 'yuva'; birak(); if (P.karin > 0) { D.banka += P.karin; D.toplam += P.karin; P.karin = 0; ses.iyi(); } kaydet(); yuvaYaz(); $('yuva').hidden = false; }
function yuvaYaz() {
  $('yuvaP').textContent = `Yuvada ${D.banka.toFixed(1)} kan var. Mahalle ${D.mahalle}, sürü ${D.suru}.`; const l = $('yuvaL'); l.textContent = '';
  const sat = (b, a, f, dolu, is) => { const d = document.createElement('div'); d.className = 'sr'; const t = document.createElement('div'), h = document.createElement('b'), s = document.createElement('small'), k = document.createElement('button'); h.textContent = b; s.textContent = a; t.append(h, s); k.textContent = dolu ? 'Tamam' : `${f} kan`; k.disabled = dolu || D.banka < f; k.onclick = () => { D.banka -= f; is(); ses.iyi(); kaydet(); if (mod == 'yuva') yuvaYaz(); }; d.append(t, k); l.append(d); };
  for (const [k, b, a, m] of YUK) sat(`${b} ${D[k]}/${m}`, a, FIY(D[k]), D[k] >= m, () => D[k]++);
  sat('Yumurtla', 'Sürüne bir sinek katılır: yedek can olur, yuvaya azar azar kan taşır', YUM(), D.suru >= 12, () => { D.suru++; suruKur(); });
  sat(`Mahalle ${D.mahalle + 1}`, 'Yeni sokak, yeni ev dizilimi, daha çok önlem', MAH(), false, () => { D.mahalle++; yeniMahalle(); });
}
async function yeniMahalle() { $('yuva').hidden = true; $('hud').hidden = true; $('gec').textContent = `Mahalle ${D.mahalle} hazırlanıyor`; $('gec').hidden = false; mod = 'menu'; mahalleKur(); await hazirla(); $('gec').hidden = true; $('hud').hidden = false; dogur(); mod = 'oyun'; soyle(`Mahalle ${D.mahalle}. Buradakiler daha tedbirli.`, 4); al(); }
async function suruKur() { for (const s of suruler) sahne.remove(s.o); suruler = []; const g = await model('suru'); for (const s of suruler) sahne.remove(s.o); suruler = []; for (let i = 0; i < Math.min(D.suru, Q.dusuk ? 5 : 10); i++) { const o = g.scene.clone(true); o.scale.setScalar(.14); sahne.add(o); suruler.push({o, f: i * 2.1, h: V()}); } }

/* Kontroller */
const tus = {}; let kilit = false, cub = V(), emBas = false, hizBas = false, yukBas = false;
const al = () => { canvas.focus({preventScroll: true}); if (!DOK) try { const q = canvas.requestPointerLock?.(); q?.catch?.(() => {}); } catch {} }, birak = () => { if (document.pointerLockElement) document.exitPointerLock(); for (const k in tus) tus[k] = false; emBas = hizBas = yukBas = false; cub.set(0, 0, 0); };
document.addEventListener('pointerlockchange', () => { const k = document.pointerLockElement == canvas; if (kilit && !k && mod == 'oyun') durdur(); kilit = k; });
const bak = (dx, dy, s) => { if (P.durum == 'ten') return gezdir(dx, dy, s * (kilit ? .0085 : .0068) * D.has); P.yaw -= dx * s * D.has; P.pit = kis(P.pit - dy * s * D.has, -1.5, 1.5); };
addEventListener('mousemove', e => { if (kilit && mod == 'oyun') bak(kis(e.movementX, -200, 200), kis(e.movementY, -200, 200), .0021); });
const bas = () => { if (mod != 'oyun') return; if (P.durum == 'uc') kon(); emBas = true; };
addEventListener('keydown', e => { if (e.repeat) { if (e.code == 'Space') e.preventDefault(); return; } if (mod != 'oyun') { if (e.code == 'Escape' && mod == 'yuva') $('yuvaK').click(); return; } tus[e.code] = true; if (e.code == 'Space') { e.preventDefault(); bas(); } if (e.code == 'Escape' && !kilit || e.code == 'KeyP') durdur(); });
addEventListener('keyup', e => { tus[e.code] = false; if (e.code == 'Space') emBas = false; }); addEventListener('blur', () => { if (mod == 'oyun') durdur(); });
let sur = null; canvas.addEventListener('pointerdown', e => { if (mod != 'oyun') return; if (e.pointerType == 'mouse') { if (!kilit) { al(); sur = {id: e.pointerId, x: e.clientX, y: e.clientY}; } if (e.button == 0) bas(); if (e.button == 2) uc(); } else { sur = {id: e.pointerId, x: e.clientX, y: e.clientY}; canvas.setPointerCapture(e.pointerId); } });
canvas.addEventListener('pointermove', e => { if (!sur || e.pointerId != sur.id || kilit || mod != 'oyun') return; bak(e.clientX - sur.x, e.clientY - sur.y, .0052); sur.x = e.clientX; sur.y = e.clientY; });
const kes = e => { if (sur?.id == e.pointerId) sur = null; if (e.pointerType == 'mouse') emBas = false; }; addEventListener('pointerup', kes); addEventListener('pointercancel', kes); canvas.addEventListener('contextmenu', e => e.preventDefault());
{ const c = $('cubuk'), k = c.firstElementChild; let id = null; const git = e => { const b = c.getBoundingClientRect(); let x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } cub.set(x, 0, y); k.style.transform = `translate(${x * 40}px,${y * 40}px)`; }; c.onpointerdown = e => { id = e.pointerId; c.setPointerCapture(id); git(e); }; c.onpointermove = e => e.pointerId == id && git(e); c.onpointerup = c.onpointercancel = () => { id = null; cub.set(0, 0, 0); k.style.transform = ''; };
  const b = (i, f, g) => { const q = $(i); q.onpointerdown = e => { e.preventDefault(); q.setPointerCapture(e.pointerId); f(); }; q.onpointerup = q.onpointercancel = () => g?.(); q.oncontextmenu = e => e.preventDefault(); }; b('bKon', bas, () => emBas = false); b('bUc', () => uc()); b('bHiz', () => hizBas = true, () => hizBas = false); b('bYuk', () => { yukBas = true; uc(); }, () => yukBas = false); }
if (DOK) { document.body.classList.add('dok'); $('dok').hidden = false; }
$('tus').textContent = DOK ? 'Sol çubukla uç, ekranı kaydırıp etrafına bak. Tene yaklaşınca Kon. Parmağını kaydırıp damarı bul, Em ile basılı tut, Uç ile kaç.' : 'Fare ile bak, W A S D ile uç, E yüksel, Q alçal, Shift hızlan. Sol tık ya da boşluk: kon. Konunca fareyle damarı bul, basılı tut: em. Sağ tık ya da W: havalan.';

/* Paneller */
let once = 'menu'; function durdur() { if (mod != 'oyun') return; once = 'oyun'; mod = 'dur'; birak(); $('ayB').textContent = 'Durduruldu'; $('ayK').textContent = 'Oyuna dön'; $('ayar').hidden = false; }
$('durB').onclick = durdur; $('ayarA').onclick = () => { once = 'menu'; $('ayB').textContent = 'Ayarlar'; $('ayK').textContent = 'Kapat'; $('ayar').hidden = false; };
$('ayK').onclick = () => { $('ayar').hidden = true; if (once == 'oyun') { mod = 'oyun'; al(); } }; $('olK').onclick = () => { $('olum').hidden = true; dogur(); mod = 'oyun'; al(); }; $('yuvaK').onclick = () => { $('yuva').hidden = true; yuvaCik = true; P.can = 100; mod = 'oyun'; al(); };
const kalYaz = () => document.querySelectorAll('#kalite button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k == D.kalite)); kalYaz(); document.querySelectorAll('#kalite button').forEach(b => b.onclick = () => { if (D.kalite == b.dataset.k) return; D.kalite = b.dataset.k; kaydet(); location.reload(); });
$('has').value = D.has; $('has').oninput = e => { D.has = +e.target.value; kaydet(); }; let sifirT = 0; $('sifir').onclick = e => { if (!sifirT) { sifirT = setTimeout(() => { sifirT = 0; e.target.textContent = 'İlerlemeyi sıfırla'; }, 3000); e.target.textContent = 'Emin misin? Tekrar bas'; return; } D = {...ILK, kalite: D.kalite, has: D.has}; kaydet(); location.reload(); };
const sesYaz = () => { $('sesB').textContent = D.ses ? 'Ses açık' : 'Ses kapalı'; ses.sustur(!D.ses); }; $('sesB').onclick = () => { D.ses = !D.ses; kaydet(); sesYaz(); }; sesYaz();
$('basla').onclick = () => { ses.basla(); $('menu').hidden = true; $('hud').hidden = false; dogur(); mod = 'oyun'; govde.visible = true; soyle(DOK ? 'Yuvan bu kova. Işığı yanan eve uç.' : 'Yuvan bu kova. Açık pencereye doğru uç.', 5); al(); };

/* İşaretler */
const ISR = [...Array(4)].map(() => { const d = document.createElement('div'); d.className = 'isr'; $('isr').append(d); return d; }); const EVAD = {salon: 'Kolay ev', yatak: 'Yatak odası', mutfak: 'Mutfak'};
let ISY = []; function isaret(d, p, ad, renk) { const q = p.clone().project(cam), u = p.distanceTo(P.p), on = q.z < 1, w = innerWidth, h = innerHeight; let x = q.x, y = q.y; if (!on) { x = -x; y = -y; } const m = Math.max(Math.abs(x) / .88, Math.abs(y) / .74); if (!on || m > 1) { x /= m || 1; y /= m || 1; } let sx = (x + 1) * w / 2, sy = (1 - y) * h / 2; for (const q2 of ISY) if (Math.abs(q2[0] - sx) < 90 && Math.abs(q2[1] - sy) < 38) sy = q2[1] + 40; ISY.push([sx, sy]); const s = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-6px)`; d.style.transform = s; d.style.opacity = u < 1 ? 0 : .92; d.style.setProperty('--r', renk); const t = `${ad} ${u.toFixed(0)} m`; if (d.dataset.t != t) d.textContent = d.dataset.t = t; }

/* Ana döngü */
let uyariK = 0, uyariTip = '', kare = 0, fpsT = 0, fpsN = 0, dusukS = 0, surP = 0;
function guncelle(dt) {
  zaman.value += dt; const t = zaman.value, oyun = mod == 'oyun';
  if (mod == 'menu' || mod == 'yukle') menuKam(t);
  // kapılar ve yakındaki evin içini yükleme
  let yakin = null, yu = 99; for (const e of evler) {
    const d = Math.hypot(Math.max(0, Math.abs(P.p.x - e.x) - 4), Math.max(0, Math.abs(P.p.z) - 3.5)); if (d < yu) { yu = d; yakin = e; }
    if (e.hazir) { const g = d < 13; e.ic.visible = e.insan.kok.visible = g; e.perdeIsik.visible = !g; }
    if (e.tema == 'mutfak') { const f = (t + 4) % 15, h = f < 7 ? 1.05 + Math.sin(t * 1.7) * .06 : 0, on = e.kapiAci; e.kapiAci += (h - e.kapiAci) * Math.min(1, dt * 1.6); if (on < .2 && e.kapiAci >= .2 && d < 3) ses.gicirti(); if (h && !e.ka) { e.ka = 1; } if (!h) e.ka = 0; e.kapi.rotation.y = e.kapiAci; }
    if (e.fan) e.fan.pal.rotation.z += dt * 26; if (e.tv && e.ic?.visible && kare % 9 == 0) tvCiz(e.tv, t);
  }
  ayarla(yakin?.hazir && yu < 13 ? yakin : null); const icEv = evler.find(e => e.ice(P.p)), icerde = !!icEv;
  if (oyun) oyna(dt, t, icEv, yakin);
  // insanlar
  uyariK = Math.max(0, uyariK - dt * 5);
  for (const e of evler) if (e.hazir && e.ic.visible) {
    const buEv = oyun && (e == icEv); const ol = e.insan.guncelle(dt, {p: P.p, v: P.v.length(), ucuyor: P.durum == 'uc', kondu: P.kapa, emiyor: P.emiyor, damar: D2.damar, batis: D2.batis, risk: P.kapa ? BOLGE[P.kapa.bolge].risk : 0, sessiz: D.sessiz, suru: D.suru, icerde: buEv});
    if (ol.uyari && buEv) { uyariK = Math.max(uyariK, ol.uyari.k); uyariTip = ol.uyari.tip; }
    for (const o of ol) { if (o == 'isik') { e.isikAcik = true; ses.tik(); } else if (o == 'sondur') { if (e.tema == 'yatak') e.isikAcik = false; } else if (o == 'iska') P.kork = .4; else if (o.ol) { if (buEv) oldur(o.ol); } else if (o.sis) sisle(o.sis, o.yon); }
  }
  for (const b of bulutlar) if (b.s.visible) { b.t += dt; b.v.multiplyScalar(Math.exp(-dt * 2.2)); b.s.position.addScaledVector(b.v, dt); b.s.scale.setScalar(.12 + Math.min(1.2, b.t * .42)); b.s.material.opacity = .34 * Math.max(0, 1 - b.t / 4.5); if (b.t > 4.5) b.s.visible = false; }
  surP += dt; if (D.suru && surP > 3) { D.banka += D.suru * .05; surP = 0; }
  suruler.forEach((s, i) => { const y = (icerde || mod != 'oyun') ? yuvaPos() : P.p, k = t * .9 + s.f, h = V(y.x + Math.sin(k) * (.35 + i * .05), y.y + .18 + Math.sin(k * 1.7) * .12, y.z + Math.cos(k * 1.1) * (.35 + i * .05)); const e = s.o.position.clone(); s.o.position.lerp(h, Math.min(1, dt * 2.5)); if (s.o.position.distanceTo(h) > 8) s.o.position.copy(h); const v = s.o.position.clone().sub(e); if (v.lengthSq() > 1e-8) s.o.rotation.y = Math.atan2(v.x, v.z) - Math.PI / 2; });
  // dış ışıklar
  const L = sokak.lambalar.slice().sort((a, b) => a.distanceToSquared(P.p) - b.distanceToSquared(P.p)); sokI.forEach((s, i) => { s.position.copy(L[i]); s.intensity += ((icerde ? 0 : 42) - s.intensity) * Math.min(1, dt * 3); });
  if (mod == 'menu' || mod == 'yukle') { const m = menuS?.position ?? P.p; sokI[0].position.set(m.x + .05, m.y + .06, m.z + .06); sokI[0].intensity = .16; if (sokI[1]) { sokI[1].position.set(m.x - .06, m.y + .03, m.z - .06); sokI[1].intensity = .12; } }
  if (golgeH.distanceTo(P.p) > 8) { golgeH.copy(P.p); ay.target.position.set(P.p.x, 0, 4); ay.position.copy(ay.target.position).add(V(-18, 22, 24.8)); ay.shadow.needsUpdate = true; } oda.shadow.autoUpdate = !!aktif && yu < 6;
  U.ic.value += ((icerde ? 1 : 0) - U.ic.value) * Math.min(1, dt * 3); U.t.value = t % 100; U.hiz.value = kis(P.v.length() / 4, 0, 1); U.tehlike.value += (Math.max(uyariK, P.kork) - U.tehlike.value) * Math.min(1, dt * 14); U.zehir.value += (kis((70 - P.can) / 70, 0, 1) - U.zehir.value) * Math.min(1, dt * 4); U.karart.value += ((mod == 'olum' ? .8 : 0) - U.karart.value) * Math.min(1, dt * 5); U.poz.value += ((icerde ? (icEv.isikAcik ? .95 : 2.1) : 1.9) - U.poz.value) * Math.min(1, dt * 2); P.kork = Math.max(0, P.kork - dt);
  const ue = yakin?.hazir ? yakin.insan : null, un = ue ? 1 - kis(ue.kp('Head').distanceTo(P.p) / 5, 0, 1) : 0; ses.kare({hiz: P.v.length(), ucuyor: oyun && P.durum == 'uc', sessiz: D.sessiz, disari: !icerde, hor: ue?.yatar && ue.durum == 'ev' && !ue.vurus ? un : 0, fan: yakin?.fan && yakin.hazir ? kis(1 - yakin.fan.p.distanceTo(P.p) / 4, 0, 1) : 0, saat: yakin?.hazir ? kis(1 - V(yakin.x + .45, 2.05, 3.2).distanceTo(P.p) / 3, 0, 1) : 0, tv: yakin?.tv ? kis(1 - yakin.tv.p.distanceTo(P.p) / 7, 0, 1) : 0});
}
function oyna(dt, t, ev, yakin) {
  sonYZ -= dt; const ileri = V(0, 0, -1).applyEuler(new T.Euler(P.pit, P.yaw, 0, 'YXZ')), sag = V(1, 0, 0).applyEuler(new T.Euler(0, P.yaw, 0)), fz = (tus.KeyW || tus.ArrowUp ? 1 : 0) - (tus.KeyS || tus.ArrowDown ? 1 : 0) - cub.z, fx = (tus.KeyD || tus.ArrowRight ? 1 : 0) - (tus.KeyA || tus.ArrowLeft ? 1 : 0) + cub.x, fy = (tus.KeyE || yukBas ? 1 : 0) - (tus.KeyQ ? 1 : 0);
  P.emiyor = false; let zehir = 0;
  if (P.durum == 'uc') {
    const kos = tus.ShiftLeft || tus.ShiftRight || hizBas, agir = 1 - .22 * P.karin / MIDE(), h = HIZ() * (kos ? 2.1 : 1) * agir * (ev ? .78 : 1.35), ist = V().addScaledVector(ileri, fz).addScaledVector(sag, fx).add(V(0, fy, 0)); if (ist.length() > 1) ist.normalize(); ist.multiplyScalar(h);
    ist.add(V(Math.sin(t * 5.1) * .05, Math.sin(t * 7.3) * .055, Math.cos(t * 4.3) * .05)); P.v.lerp(ist, 1 - Math.exp(-dt * 5.5));
    if (ev?.hazir) for (const q of ev.tehlikeler) if (q.tip == 'fan') { const d = P.p.clone().sub(q.p), on = d.dot(q.yon), yan = d.clone().addScaledVector(q.yon, -on).length(); if (on > 0 && on < 3.2 && yan < .28 + on * .22) P.v.addScaledVector(q.yon, dt * 11 * (1 - on / 3.4)); if (Math.abs(on - .045) < .05 && yan < .2) oldur('fan'); }
    const ad = Math.ceil(P.v.length() * dt / .05) || 1; for (let i = 0; i < ad; i++) { P.p.addScaledVector(P.v, dt / ad); carpisma(); } P.p.x = kis(P.p.x, -26, 26); P.p.y = kis(P.p.y, .03, 9); P.p.z = kis(P.p.z, -11, 16.5);
    cam.position.copy(P.p); cam.rotation.set(P.pit + Math.sin(t * 9) * .002, P.yaw, -fx * .05); P.hortum = Math.max(0, P.hortum - dt * 4); if (P.p.distanceTo(yuvaPos()) > 1) yuvaCik = false; else if (!yuvaCik && P.p.distanceTo(yuvaPos()) < .55) return yuvaAc();
  } else {
    if (fz > .3 || fy > 0) { uc(); return; }
    if (P.durum == 'ten') {
      const k = P.kapa, c = P.kp; k.insan.capa(k, c, P.n); P.p.copy(c).addScaledVector(P.n, .02); const B = BOLGE[k.bolge], S = damarU.dSek.value; if (!emBas) D2.birak = false; const bas = emBas && !D2.birak; D2.batis = false;
      D2.b.copy(D2.b0).addScaledVector(P.n, -D2.b0.dot(P.n)).normalize(); D2.a.crossVectors(D2.b, P.n).normalize(); if (P.hortum < .1) { if (DOK || !kilit) gezdir(cub.x * 100 * dt, cub.z * 100 * dt, .00016); D2.uz = damarUzak(D2.u, D2.v, S); D2.damar = D2.uz < .0014; D2.yak = Math.max(0, 1 - D2.uz / .008); }
      const once2 = P.hortum; P.hortum = kis(P.hortum + dt * (bas ? 5 : -6), 0, 1); if (bas && P.hortum >= 1 && once2 < 1) { if (D2.damar) { ses.nabiz(.5); navigator.vibrate?.(25); } else { D2.batis = true; soyle('Damarı tutmadı. Bırak, hortumu kaydırıp tekrar dene.', 1.6); } }
      D2.nab -= dt; damarU.dNab.value = Math.max(0, damarU.dNab.value - dt * 4); if (D2.nab <= 0) { D2.nab = .95 - D2.yak * .32; ses.nabiz(.05 + D2.yak ** 2 * .55); damarU.dNab.value = 1; if (D2.yak > .55) navigator.vibrate?.(D2.damar ? 22 : 9); }
      if (bas && P.hortum >= 1) { if (P.karin >= MIDE()) soyle('Karnın doldu. Yuvaya dön.', .3); else if (k.insan.kan <= 0) soyle('Bu insanda alacak kan kalmadı, biraz bekle ya da başka eve git.', .3); else { P.emiyor = true; const m = Math.min(dt * (D2.damar ? 1.75 : .3) * B.hiz * (1 + (D.mahalle - 1) * .15), MIDE() - P.karin); P.karin += m; k.insan.kan -= m; P.yut = (P.yut ?? 0) + dt; if (P.yut > (D2.damar ? .42 : 1.1)) { P.yut = 0; ses.em(); } isirik.material.opacity = Math.min(.8, isirik.material.opacity + dt * .3); } }
      const uc2 = c.clone().addScaledVector(D2.a, D2.u).addScaledVector(D2.b, D2.v).addScaledVector(P.n, -(D2.u ** 2 + D2.v ** 2) / .16 + .0005 - .0016 * P.hortum); P.uc = uc2;
      const tg = c.clone().addScaledVector(P.n, .031 - .005 * P.hortum).addScaledVector(D2.b, -.0145).addScaledVector(D2.a, D2.u * .25); cam.position.lerp(tg, Math.min(1, dt * 14)); if (cam.position.distanceTo(tg) > .1) cam.position.copy(tg); const bk = c.clone().addScaledVector(D2.a, D2.u * .45).addScaledVector(D2.b, D2.v * .45), hq = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(cam.position, bk, D2.b)); P.ilgi = Math.min(1, P.ilgi + dt * 3.5); cam.quaternion.slerp(hq, P.ilgi >= 1 ? 1 : Math.min(1, dt * 12));
      cam.updateMatrixWorld(); const kok = V(0, -.0145, -.014).applyMatrix4(cam.matrixWorld), yon = uc2.clone().sub(kok); igne.visible = true; hort.visible = false; igne.position.copy(kok); igne.scale.set(1, yon.length(), 1); igne.quaternion.setFromUnitVectors(V(0, 1, 0), yon.normalize()); igne.material = P.emiyor ? kanM : kM;
      damarU.dMer.value.copy(c); damarU.dA.value.copy(D2.a); damarU.dB.value.copy(D2.b); damarU.dUc.value.set(D2.u, D2.v); damarU.dGuc.value = P.ilgi;
      isirik.position.copy(uc2).addScaledVector(P.n, .0009 + .0016 * P.hortum); isirik.quaternion.setFromUnitVectors(V(0, 0, 1), P.n); if (kil.visible) { const m = new T.Matrix4(), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), P.n), dq = new T.Quaternion().setFromUnitVectors(P.kilN, P.n); P.killar.forEach(([o, a, s], i) => kil.setMatrixAt(i, m.compose(o.clone().applyQuaternion(dq).add(c), q.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a)), V(s, s, s)))); kil.instanceMatrix.needsUpdate = true; }
    } else { cam.position.copy(P.p); cam.rotation.set(P.pit, P.yaw, 0); }
  }
  // ilaç: tablet ve sprey bulutu
  if (ev?.hazir) for (const q of ev.tehlikeler) if (q.tip == 'tablet') { const d = q.p.distanceTo(P.p); if (d < q.r) zehir = Math.max(zehir, (1 - d / q.r) * 30 + 5); } for (const b of bulutlar) if (b.s.visible && b.s.position.distanceTo(P.p) < b.s.scale.x * .5) zehir += 9 * (1 - b.t / 4.5);
  zehir = Math.min(zehir, 40); P.can = kis(P.can + dt * (zehir ? -zehir : 9), 0, 100); if (P.can <= 0) return oldur('ilac');
  // ipucu
  let ip = ''; mesajT -= dt; if (!ev && yakin && !yakin.hazir && yakin.giris.distanceTo(P.p) < 2.4) soyle('Ev hazırlanıyor, bir saniye.', .2); if (kare % 8 == 0) P.yakin = P.durum == 'uc' && ev?.hazir ? ev.insan.yakinBolge(P.p) : null; const tk = DOK ? 'Kon' : 'Sol tık';
  if (mesajT > 0) ip = mesaj; else if (zehir > 4) ip = 'İlaç kokusu! Uzaklaş.'; else if (P.durum == 'ten') ip = P.emiyor ? `${D2.damar ? 'Damardasın, kan hızlı akıyor' : 'Damar değil, az akıyor'}. Kaçmak için ${DOK ? 'Uç' : 'W ya da sağ tık'}.` : D2.damar ? `Damar burada! ${DOK ? 'Em düğmesini' : 'Sol tıkı'} basılı tut.` : D2.yak > .45 ? 'Yaklaştın, nabız güçleniyor.' : `Damarı ara: ${DOK ? 'parmağını ekranda kaydır' : 'fareyi gezdir'}, nabzı dinle.`; else if (P.durum == 'duvar') ip = 'Kondun, burada sesin çıkmaz. İleri basınca havalanırsın.'; else if (P.yakin) ip = `${BOLGE[P.yakin].ad}: ${tk} ile kon`;
  else if (P.karin >= MIDE() * .95) ip = 'Karnın dolu, kovadaki yuvana dön'; else if (!ev && yakin) { const d = yakin.giris.distanceTo(P.p); if (d < 2.4) ip = yakin.tema == 'mutfak' ? (yakin.kapiAci > .4 ? 'Kapı aralık, gir!' : 'Kapı kapalı. Rüzgârda aralanmasını bekle.') : yakin.ag ? 'Sineklik var ama yırtık. Delikten geç.' : 'Pencere açık, sineklik yok. Gir.'; }
  const el = $('ipucu'); if (ip) { if (el.textContent != ip) el.textContent = ip; } el.style.opacity = ip ? 1 : 0;
}
function hud() {
  const s = (i, p, v) => { const e = $(i); if (e.dataset[p] != v) { e.dataset[p] = v; return e; } }; $('tup').firstElementChild.style.height = P.karin / MIDE() * 100 + '%'; const y = `${P.karin.toFixed(1)} / ${MIDE()}`; if ($('kanY').textContent != y) $('kanY').textContent = y; const a = `Yuvada ${D.banka.toFixed(0)}, sürü ${D.suru}`; if ($('kanA').textContent != a) $('kanA').textContent = a; const c = $('can').firstElementChild; c.style.width = P.can + '%'; c.style.background = P.can < 40 ? '#ff5a3c' : '#8fdc6a';
  const ev = evler.find(e => e.hazir && e.ice(P.p)), al = ev ? ev.insan.vurus ? 1 : kis(ev.insan.alarm, 0, 1) : 0, h = $('alr'); h.style.strokeDashoffset = 138.2 * (1 - al); $('nisan').firstElementChild.style.opacity = P.durum == 'ten' ? 0 : 1; h.style.stroke = al > .75 ? '#ff3b30' : '#ffb03a'; $('laf').textContent = ev?.insan.laf?.t ?? '';
  const k = $('kac'); k.style.opacity = mod == 'oyun' && uyariK > .12 ? 1 : 0; k.style.scale = .9 + uyariK * .25; const kt = {terlik: 'TERLİK', sprey: 'İLAÇ', raket: 'RAKET'}[uyariTip] ?? 'KAÇ'; if (k.textContent != kt) k.textContent = kt; if (DOK) { const b = P.durum == 'uc' ? 'Kon' : 'Em'; if ($('bKon').textContent != b) $('bKon').textContent = b; }
  ISY = []; ISR[0].style.visibility = ev && P.karin < MIDE() * .5 ? 'hidden' : ''; isaret(ISR[0], yuvaPos(), 'Yuva', '#3d8fe0'); const dolu = P.karin >= MIDE() * .95; evler.forEach((e, i) => { const d = ISR[i + 1], g = !dolu && !ev; d.style.visibility = g ? '' : 'hidden'; if (g) isaret(d, ev ? e.giris : e.giris, EVAD[e.tema], '#d3202c'); });
}
function tvCiz({cv, t: tx}, t) { const x = cv.getContext('2d'), s = Math.floor(t / 4) % 3; if (s == 0) { x.fillStyle = '#1f7a34'; x.fillRect(0, 0, 320, 180); x.fillStyle = '#2b9142'; for (let i = 0; i < 5; i++) x.fillRect(i * 64 + (t * 14 % 64) - 32, 0, 32, 180); x.strokeStyle = '#dfe'; x.lineWidth = 2; x.beginPath(); x.arc(160 - t * 9 % 60, 90, 34, 0, 7); x.moveTo(160 - t * 9 % 60, 0); x.lineTo(160 - t * 9 % 60, 180); x.stroke(); for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#e8e8e8' : '#c22'; x.fillRect(30 + i * 23 + Math.sin(t * 2 + i * 3) * 14, 35 + (i * 47 % 110) + Math.cos(t * 1.6 + i) * 8, 5, 10); } x.fillStyle = '#fff'; x.beginPath(); x.arc(160 + Math.sin(t * 1.9) * 90, 90 + Math.cos(t * 2.7) * 45, 3, 0, 7); x.fill(); x.fillStyle = '#111c'; x.fillRect(12, 10, 78, 18); x.fillStyle = '#fff'; x.font = 'bold 12px sans-serif'; x.fillText('EV 1  DEP 1', 17, 23); } else { const g = x.createLinearGradient(0, 0, 320, 180); g.addColorStop(0, s == 1 ? '#18407c' : '#6b2c1a'); g.addColorStop(1, s == 1 ? '#0a1530' : '#e0a040'); x.fillStyle = g; x.fillRect(0, 0, 320, 180); x.fillStyle = '#d9a884'; x.beginPath(); x.ellipse(160 + Math.sin(t) * 3, 78, 24, 31, 0, 0, 7); x.fill(); x.fillStyle = '#20242e'; x.fillRect(112, 112, 96, 70); x.fillRect(134, 44, 52, 16); x.fillStyle = '#fff'; x.fillRect(0, 150, 320, 20); x.fillStyle = '#b01'; x.font = 'bold 13px sans-serif'; x.fillText(s == 1 ? 'SON DAKİKA: Sivrisinek sayısı arttı' : 'Az sonra: En iyi terlik atışları', 14, 165); } tx.needsUpdate = true; }

/* Menü kamerası: gerçek sinek modeli kovanın üstünde */
let menuS = null; async function menuKur() { const g = await model('sinek'); menuS = g.scene.clone(true); menuS.scale.setScalar(.2); sahne.add(menuS); ayna = g.scene.clone(true); ayna.scale.setScalar(.35); ayna.visible = false; sahne.add(ayna); }
function menuKam(t) { const y = yuvaPos(); const p = V(y.x - .9, .73, y.z + .55); const g = innerWidth > innerHeight ? 0.0085 : 0; if (menuS) { menuS.visible = true; menuS.position.set(p.x, p.y + Math.sin(t * 2) * .0006, p.z); menuS.rotation.y = -.6 + Math.sin(t * .3) * .25; menuS.position.x += g; } cam.position.set(p.x + Math.sin(t * .2) * .003, p.y + .0035, p.z + .0245); cam.lookAt(p.x, p.y + .001 + (g ? 0 : -.004), p.z); P.p.set(p.x, p.y, p.z + .02); govde.visible = false; }

const fr = new T.Frustum(), fm = new T.Matrix4();
function yansimalar() {
  cam.updateMatrixWorld(); fr.setFromProjectionMatrix(fm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const ev = evler.find(e => e.hazir && e.ice(P.p, .3)), l = ev ? ev.yansimalar : [sokak.yansima]; let n = Q.dusuk ? 1 : 2; for (const e of evler) e.yansimalar?.forEach(y => y.u.refGuc.value = 0); sokak.yansima.u.refGuc.value = 0;
  if (Q.dusuk && kare % 2 && son) { for (const y of son) y.u.refGuc.value = 1; return; } son = []; const gv = govde.visible; govde.visible = false; if (ayna && mod == 'oyun') { ayna.visible = true; ayna.position.copy(P.p); ayna.rotation.set(0, P.yaw + Math.PI / 2, 0); }
  for (const y of l) { if (!n || !y.gorunur(fr, cam)) continue; n--; y.ciz(r, sahne, cam); y.u.refGuc.value = 1; son.push(y); } if (ayna) ayna.visible = false; govde.visible = gv;
} let son = null;
function ciz(dt) {
  if (mod == 'oyun' || mod == 'olum') { const f = P.durum == 'uc'; kanat.forEach((k, i) => { k.visible = f; k.rotation.set(.5 + Math.random() * .9, 0, (i ? -1 : 1) * (.4 + Math.random() * .7)); k.material.opacity = .03 + Math.random() * .05; }); hort.position.z = -.0085 - P.hortum * .003; hort.position.y = -.0082 - P.hortum * .001; hort.rotation.x = -P.hortum * .5 + (P.emiyor ? Math.sin(zaman.value * 22) * .025 : 0); hort.material = P.emiyor ? kanM : kM; if (menuS) menuS.visible = false; }
  r.info.reset(); yansimalar(); oda.shadow.needsUpdate = false; boru.ciz(dt);
}
let onceT = 0; function dongu(ms) {
  requestAnimationFrame(dongu); if (document.hidden) { onceT = ms; return; } const ham = (ms - onceT) / 1000; onceT = ms; const dt = Math.min(ham, .05); kare++;
  if (mod != 'dur' && mod != 'yuva') guncelle(dt); ciz(dt); if (mod == 'oyun') hud();
  if (D.kalite != 'yuksek' && mod == 'oyun' && ham < .25 && zaman.value > 6) { fpsT += ham; fpsN++; if (fpsT > 3) { const f = fpsN / fpsT; fpsT = fpsN = 0; dusukS = f < 42 ? dusukS + 1 : 0; if (dusukS >= 2 && olc > .55) { olc -= .15; dusukS = -1; boyut(); } } }
}

/* Açılış */
(async () => {
  const cu = $('yuk').firstElementChild, ad = (n, s) => cu.style.width = n / s * 100 + '%'; const l = ['sinek', 'agac', 'bitki', 'suru', 'insan1', 'kanepe']; let n = 0; mahalleKur(); await Promise.all(l.map(a => model(a).then(() => ad(++n, l.length + 6)))); await menuKur(); await suruKur();
  const y = yuvaPos(); P.p.copy(y); mod = 'menu'; await envHazir; try { menuKam(0); await r.compileAsync(sahne, cam); } catch {} if (!window.__test) { requestAnimationFrame(dongu); const iz = setInterval(() => ad(l.length + evler.filter(e => e.hazir).length * 2, l.length + 6), 150); await Promise.race([hazirla(), new Promise(f => setTimeout(f, 40000))]); clearInterval(iz); } else hazirla(); ad(1, 1); $('basla').disabled = false; $('basla').textContent = 'Uç'; $('yuk').style.opacity = 0; window.__hazir = 1;
})().catch(e => { console.error(e); $('basla').textContent = 'Yüklenemedi'; $('tus').textContent = 'Oyun açılamadı. Sayfayı yenileyip tekrar dene.'; });
Object.assign(window, {OYUN: {P, D2, damarU, damarUzak, D: () => D, T, evler: () => evler, cam, r, guncelle, ciz, hud, kon, uc, dogur, tus, em: v => emBas = v, mod: v => v ? (mod = v) : mod, sokak: () => sokak, menuS: () => menuS, govde}});
