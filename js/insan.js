// İnsanlar: hazır taranmış model + hazır animasyon, üstüne kodla kol hareketi (tokat, raket, terlik, sprey)
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {model, doku} from './dunya.js?v=15';
import {yama} from './efekt.js?v=15';
import {ses} from './ses.js?v=15';
import {kisiOf} from './hikaye.js?v=15';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), sec = l => l[Math.floor(Math.random() * l.length)];
const LAF = {
  tokat: ['Gel buraya gel!', 'Yine mi sen ya!', 'Bu sefer aldım seni.', 'Kaşındırdın be!'], iska: ['Hay ben senin...', 'Kendime vurdum ya!', 'Nereye gitti bu?', 'Uff, acıdı.'], av: ['Kalktım, bittin sen!', 'Raketi getirin!', 'Bu gece ya sen ya ben.'], sprey: ['Al sana ilaç!', 'Bunun kokusu üç gün çıkmaz.'], terlik: ['Terlik geliyor!', 'Anadan kalma yöntem!'], don: ['Gitti galiba...', 'Neyse, yarın bakarız.'], duy: ['Vız mı geldi bir yerden?', 'Dur, bir ses var.', 'Sinek mi o?', 'Yok artık, bu mevsimde mi?'], kov: ['Hoşt, git!', 'Git başımdan ya!', 'Kış kış!', 'Uzak dur be!'], ara: ['Nereye saklandın sen?', 'Çık ortaya çık.', 'Bir yere kondu, duydum.', 'Şu dolabın arkası mı?'], uyku: ['Mmh... git...', 'Beş dakika daha...'], cagir: ['Komşu! Sinek sende mi?', 'Pencereleri kapatın, sinek var!'], koku: ['Kim yaptı onu?', 'Pencereyi açın!', 'Ben değildim!'], dans: ['Bu parça kopar!', 'Hadi hoppa!', 'Ellerini kaldır!'], biyik: ['Şu bıyıklı da kim?', 'Buyur abi, birine mi baktın?'], oldu: ['Oh be!', 'Aldım! Gördün mü?', 'Şimdi uyunur işte.']
};
export const BOLGE = {yuz: {ad: 'Yüz', hiz: 1.7, risk: 1.9}, boyun: {ad: 'Boyun', hiz: 1.5, risk: 1.35}, el: {ad: 'El', hiz: .85, risk: 1.15}, onkol: {ad: 'Ön kol', hiz: 1, risk: .85}, kol: {ad: 'Üst kol', hiz: 1, risk: .7}, bacak: {ad: 'Bacak', hiz: 1.05, risk: .5}};

/* Yürüme klibi gövdeyi ileri taşıyor ve başa dönünce geri atıyordu: ilerleme klipten çıkarılır, insanı oyun yürütür. Dönen değer klibin doğal hızı (m/sn) */
function yerinde(c) { if (c.userData?.adimV) return c.userData.adimV; const k = c.tracks.find(t => t.name == 'Bip01.position'), v = k.values, n = k.times.length, t0 = k.times[0], t1 = k.times[n - 1], d = [0, 1, 2].map(a => a == 1 ? 0 : v[(n - 1) * 3 + a] - v[a]); for (let i = 0; i < n; i++) for (const a of [0, 2]) v[i * 3 + a] -= d[a] * (k.times[i] - t0) / (t1 - t0); return (c.userData ??= {}).adimV = Math.hypot(d[0], d[2]) / 100 / (t1 - t0); }
export class Insan {
  constructor(gltf, o) {
    Object.assign(this, o); this.kok = new T.Group(); this.sahne.add(this.kok); const m = gltf.scene; this.m = m; m.scale.setScalar(.01); this.kok.add(m); m.position.set(0, 0, 0);
    this.kemik = {}; this.agler = [];
    m.traverse(q => { if (q.isBone) this.kemik[q.name.replace('Bip01_', '')] = q; if (q.isSkinnedMesh) { q.castShadow = q.receiveShadow = true; q.boundingSphere = new T.Sphere(V(0, 90, 0), 150); q.computeBoundingSphere = () => {}; this.agler.push(q); if (!q.material.userData.y) { q.material.userData.y = 1; q.material.roughness = q.material.name == 'head' ? .5 : .78; if (q.material.name != 'opacity') yama(q.material, {deri: doku('deri_n', 1, false)}); } } });
    this.mx = new T.AnimationMixer(m); this.kl = {}; for (const c of gltf.animations) { if (c.name == 'walk') this.adimV = yerinde(c); this.kl[c.name] = this.mx.clipAction(c); }
    this.anim = null; this.alarm = 0; this.kan = 25; this.kizgin = 0; this.durum = 'ev'; this.zaman = 0; this.vurus = null; this.agirlik = {L: 0, R: 0}; this.hedef = {L: V(), R: V()}; this.laf = null; this.bakis = 0;
    this.yerlestir(1); this.oyna(this.yatar ? 'idle' : 'sit', 0); this.mx.update(rnd(0, 2)); this.agirAv = 0;
    this.kapak = ['L', 'R'].map(s => { const a = this.kemik[s + 'EyeBlinkTop'], b = this.kemik[s + 'EyeBlinkBottom']; if (!a || !b) return null; a.userData.ac ??= a.position.clone(); return [a, a.userData.ac, a.userData.ac.clone().lerp(b.position, .8)]; }).filter(Boolean); this.goz(this.yatar);
    // eşyalar
    const mt = (c, r = .5, me = 0) => new T.MeshStandardMaterial({color: c, roughness: r, metalness: me});
    this.raket = new T.Group(); const sap = new T.Mesh(new T.CylinderGeometry(.014, .017, .24, 14), mt(0xd8e23a)); sap.position.y = .08; const cem = new T.Mesh(new T.TorusGeometry(.105, .009, 8, 40), mt(0xd8e23a)); cem.position.y = .32; cem.scale.y = 1.25; this.raket.add(sap, cem); this.telM = new T.MeshStandardMaterial({color: 0xaaaaaa, metalness: 1, roughness: .3, emissive: 0x58a0ff, emissiveIntensity: .25}); for (let i = -6; i <= 6; i++) { const x = i * .0155, l = Math.sqrt(Math.max(0, .0104 - x * x)); if (l > .01) { const a = new T.Mesh(new T.CylinderGeometry(.0006, .0006, l * 2.5, 4), this.telM); a.position.set(x, .32, 0); const b = new T.Mesh(new T.CylinderGeometry(.0006, .0006, l * 2, 4), this.telM); b.rotation.z = Math.PI / 2; b.position.set(0, .32 + x * 1.25, 0); this.raket.add(a, b); } } this.raket.visible = false; this.sahne.add(this.raket);
    this.kutu = new T.Group(); const kg = new T.Mesh(new T.CylinderGeometry(.028, .028, .17, 20), mt(0xb8221c, .3, .4)), kb = new T.Mesh(new T.CylinderGeometry(.029, .029, .05, 20), mt(0xf4d03a, .4)), ku = new T.Mesh(new T.CylinderGeometry(.013, .02, .035, 14), mt(0xf2f2f2)); kg.position.y = .02; kb.position.y = .02; ku.position.y = .122; this.kutu.add(kg, kb, ku); this.kutu.visible = false; this.sahne.add(this.kutu);
    this.terlik = new T.Group(); const ta = new T.Mesh(new RoundedBoxGeometry(.1, .025, .27, 3, .012), mt(0x2b4d8c, .8)), tb = new T.Mesh(new T.TorusGeometry(.048, .012, 8, 16, Math.PI), mt(0x7a1f22, .7)); tb.scale.z = 3.5; tb.position.set(0, .008, -.05); this.terlik.add(ta, tb); this.terlik.visible = false; this.sahne.add(this.terlik);
  }
  sil(s) { this.mx.stopAllAction(); s.remove(this.kok, this.raket, this.kutu, this.terlik); }
  oyna(ad, gecis = .4) { if (this.anim == ad) return; const y = this.kl[ad], e = this.kl[this.anim]; y.reset().play(); if (e) { e.crossFadeTo(y, gecis, false); } this.anim = ad; }
  yerlestir(t) { const k = this.kok; if (t >= 1) { k.position.copy(this.ev.p); k.rotation.set(this.yatar ? -Math.PI / 2 : 0, this.ev.ry, 0, 'YXZ'); } }
  goz(kapali) { for (const [a, ac, ka] of this.kapak) a.position.copy(kapali ? ka : ac); }
  /* Yürürken adım hızı ilerleme hızına uyar, ayak kaymaz */
  yuru(v) { this.oyna('walk', .3); this.kl.walk.timeScale = v / this.adimV; }
  /* Gündüz dışarı: 'cay' oturur, 'yol' kaldırımda yürür, 'ic' evde uyanık kalır */
  disariAl(tip, y) { this.gece0 ??= {ev: this.ev, yatar: this.yatar}; this.disarda = tip == 'ic' ? null : tip; this.vurus = null; this.alarm = this.kizgin = 0; this.durum = 'ev'; this.laf = null; this.agirlik.L = this.agirlik.R = 0; this.terlik.visible = false; if (tip != 'ic') { this.ev = {p: y.p.clone(), ry: y.ry}; this.yatar = false; } this.yon = y?.yon ?? 0; this.dur = 0; this.goz(false); this.yerlestir(1); this.oyna(tip == 'yol' ? 'walk' : 'sit', 0); this.kok.updateMatrixWorld(true); }
  iceriAl() { if (!this.gece0) return; this.ev = this.gece0.ev; this.yatar = this.gece0.yatar; this.gece0 = this.disarda = null; this.vurus = null; this.alarm = this.kizgin = 0; this.durum = 'ev'; this.agirlik.L = this.agirlik.R = 0; this.goz(this.yatar); this.yerlestir(1); this.oyna(this.yatar ? 'idle' : 'sit', 0); this.kok.updateMatrixWorld(true); }
  /* Kasabada insanı düzeni taşır: yer, yön ve duruş dışarıdan gelir */
  duzen(p, ry, durus, dt) {
    const yat = durus == 'yat'; if (this.durus != durus) { this.durus = durus; this.yatar = yat; this.goz(yat); this.ev = {p: p.clone(), ry}; if (durus != 'yuru') this.oyna(yat || durus == 'ayak' ? 'idle' : 'sit', .4); } if (durus == 'yuru') this.yuru(1.15); this.ev.p.copy(p); this.ev.ry = ry;
    const k = this.kok, q = new T.Quaternion().setFromEuler(new T.Euler(yat ? -Math.PI / 2 : 0, ry, 0, 'YXZ')), h = Math.min(1, dt * 7); if (k.position.distanceTo(p) > 1.4) { k.position.copy(p); k.quaternion.copy(q); } else { k.position.lerp(p, durus == 'yuru' ? 1 : h); k.quaternion.slerp(q, h); }
  }
  konus() { this.laf = {t: this.kisi.laf, s: 4.2}; }
  kp(ad, v = V()) { return v.setFromMatrixPosition(this.kemik[ad].matrixWorld); }
  soyle(tur) { this.laf = {t: sec(LAF[tur]), s: 2.6}; }

  /* İki kemikli kol: omuz ve dirsek, bilek hedefe gelecek şekilde döner */
  kol(y, hedef, w) {
    if (w < .01) return; const u = this.kemik[y + '_UpperArm'], f = this.kemik[y + '_Forearm'], h = this.kemik[y + '_Hand']; this.m.updateWorldMatrix(true, true);
    const S = this.kp(y + '_UpperArm'), E = this.kp(y + '_Forearm'), H = this.kp(y + '_Hand'), a = S.distanceTo(E), b = E.distanceTo(H), tg = H.clone().lerp(hedef, w), d = tg.clone().sub(S), L = T.MathUtils.clamp(d.length(), .12, a + b - .004); d.normalize();
    const go = V(0, 0, 1).applyQuaternion(this.kok.quaternion), yan = V(y == 'L' ? 1 : -1, 0, 0).applyQuaternion(this.kok.quaternion), asa = V(0, -1, 0).applyQuaternion(this.kok.quaternion);
    let pol = E.clone().sub(S).multiplyScalar(1 / a).add(yan.multiplyScalar(.7)).add(asa.multiplyScalar(.5)).addScaledVector(go, -.1); pol.addScaledVector(d, -pol.dot(d)).normalize();
    const c = (a * a + L * L - b * b) / (2 * a * L), E2 = S.clone().addScaledVector(d, a * c).addScaledVector(pol, a * Math.sqrt(Math.max(0, 1 - c * c))), H2 = S.clone().addScaledVector(d, L);
    const dondur = (k, v1, v2) => { const q = new T.Quaternion().setFromUnitVectors(v1.normalize(), v2.normalize()), p = k.parent.getWorldQuaternion(new T.Quaternion()); k.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p)); k.updateWorldMatrix(false, true); };
    dondur(u, E.clone().sub(S), E2.clone().sub(S)); const E3 = this.kp(y + '_Forearm'), H3 = this.kp(y + '_Hand'); dondur(f, H3.sub(E3), H2.clone().sub(E3));
  }
  elUcu(y) { const h = this.kp(y + '_Hand'), p = this.kp(y + '_Finger2'); return h.lerp(p, .9); }
  /* Deri mi, hangi bölge? */
  bolge(ad) { ad = ad.replace('Bip01_', ''); if (/UpperArm|Clavicle/.test(ad)) return 'kol'; if (/Forearm/.test(ad)) return 'onkol'; if (/Hand|Finger/.test(ad)) return 'el'; if (/Calf/.test(ad)) return 'bacak'; if (/Neck/.test(ad)) return 'boyun'; if (/Head|Eye|Lip|Mouth|Cheek|Nose|Jaw|Brow|brow|Masseter|Caninus|Tongue/.test(ad)) return 'yuz'; return null; }
  derimi(mat, uv) { const im = mat.map.image; if (!im) return true; if (!mat.userData.pk) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(im, 0, 0, 256, 256); mat.userData.pk = x.getImageData(0, 0, 256, 256).data; } const t = uv.clone(); mat.map.transformUv(t); const i = ((Math.min(255, t.y * 256 | 0)) * 256 + Math.min(255, t.x * 256 | 0)) * 4, d = mat.userData.pk, [r, g, b] = [d[i], d[i + 1], d[i + 2]]; return r > 85 && r - b > 28 && r > g + 14 && g > b - 6; }

  /* Bütün noktaları bir kez hesaplar, ışınları düz dizide arar: hazır raycast'ten kat kat hızlı */
  konma(isinlar) {
    let en = null; const v = V(), hazir = this.agler.map(m => { const n = m.geometry.attributes.position.count, p = m.userData.wp ??= new Float32Array(n * 3); for (let i = 0; i < n; i++) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); p[i * 3] = v.x; p[i * 3 + 1] = v.y; p[i * 3 + 2] = v.z; } return [m, p, m.geometry.index.array]; });
    for (const r of isinlar) { const o = r.ray.origin, d = r.ray.direction; let ek = r.far; for (const [m, p, ix] of hazir) for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2], e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2];
      const hx = d.y * e2z - d.z * e2y, hy = d.z * e2x - d.x * e2z, hz = d.x * e2y - d.y * e2x, det = e1x * hx + e1y * hy + e1z * hz; if (det < 1e-12) continue;
      const sx = o.x - p[a], sy = o.y - p[a + 1], sz = o.z - p[a + 2], u = (sx * hx + sy * hy + sz * hz) / det; if (u < 0 || u > 1) continue; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, w = (d.x * qx + d.y * qy + d.z * qz) / det; if (w < 0 || u + w > 1) continue; const t = (e2x * qx + e2y * qy + e2z * qz) / det;
      if (t > 0 && t < ek) { ek = t; const uv = m.geometry.attributes.uv, A = ix[i], B = ix[i + 1], C = ix[i + 2]; en = {object: m, face: {a: A, b: B, c: C}, point: o.clone().addScaledVector(d, t), uv: new T.Vector2(uv.getX(A) * (1 - u - w) + uv.getX(B) * u + uv.getX(C) * w, uv.getY(A) * (1 - u - w) + uv.getY(B) * u + uv.getY(C) * w)}; } } if (en) break; }
    if (!en) return null;
    const {a, b, c} = en.face, m = en.object, g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; let bi = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(a, k); if (w > bw) { bw = w; bi = si.getComponent(a, k); } }
    const bol = this.bolge(m.skeleton.bones[bi].name); const p = [a, b, c].map(i => m.localToWorld(m.getVertexPosition(i, V()))), bar = T.Triangle.getBarycoord(en.point, ...p, V()) ?? V(1 / 3, 1 / 3, 1 / 3);
    const deri = bol && (m.material.name == 'head' || this.derimi(m.material, en.uv)); return {m, i: [a, b, c], bar, bolge: bol, deri, insan: this};
  }
  capa(k, p, n) { const q = k.i.map(i => k.m.localToWorld(k.m.getVertexPosition(i, V()))); p.set(0, 0, 0).addScaledVector(q[0], k.bar.x).addScaledVector(q[1], k.bar.y).addScaledVector(q[2], k.bar.z); n.copy(q[1].sub(q[0]).cross(q[2].sub(q[0])).normalize()); }
  /* Deride yürüme: çevredeki üçgenler bir kez seçilir, her adımda yalnız onlar hesaplanır */
  yamaKur(p, r = .12) { const v = V(), l = []; for (const m of this.agler) { if (m.material.name == 'opacity') continue; const n = m.geometry.attributes.position.count, w = m.userData.wp ??= new Float32Array(n * 3), ix = m.geometry.index.array, t = []; for (let i = 0; i < n; i++) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); w[i * 3] = v.x; w[i * 3 + 1] = v.y; w[i * 3 + 2] = v.z; } for (let i = 0; i < ix.length; i += 3) for (let k = 0; k < 3; k++) { const a = ix[i + k] * 3; if (Math.abs(w[a] - p.x) < r && Math.abs(w[a + 1] - p.y) < r && Math.abs(w[a + 2] - p.z) < r) { t.push(ix[i], ix[i + 1], ix[i + 2]); break; } } if (t.length) l.push([m, t]); } return l; }
  yuzeyBul(yama, o, d, far) {
    const ry = new T.Ray(o, d), h = V(); let en = null, ek = far; for (const [m, t] of yama) { const kv = new Map(), al = i => { let q = kv.get(i); if (!q) { q = m.getVertexPosition(i, V()).applyMatrix4(m.matrixWorld); kv.set(i, q); } return q; }; for (let i = 0; i < t.length; i += 3) { const a = al(t[i]), b = al(t[i + 1]), c = al(t[i + 2]); if (!ry.intersectTriangle(a, b, c, true, h)) continue; const u = h.distanceTo(o); if (u < ek) { ek = u; en = {m, i: [t[i], t[i + 1], t[i + 2]], p: h.clone(), u: [a, b, c]}; } } }
    if (!en) return null; const {m, i} = en, g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, uv = g.attributes.uv; let bi = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i[0], k); if (w > bw) { bw = w; bi = si.getComponent(i[0], k); } }
    const bar = T.Triangle.getBarycoord(en.p, ...en.u, V()) ?? V(1 / 3, 1 / 3, 1 / 3), bolge = this.bolge(m.skeleton.bones[bi].name), q = new T.Vector2(uv.getX(i[0]) * bar.x + uv.getX(i[1]) * bar.y + uv.getX(i[2]) * bar.z, uv.getY(i[0]) * bar.x + uv.getY(i[1]) * bar.y + uv.getY(i[2]) * bar.z); return {m, i, bar, bolge, deri: !!bolge && (m.material.name == 'head' || this.derimi(m.material, q)), insan: this};
  }
  /* İpucu için ucuz tahmin: en yakın uzuv */
  yakinBolge(p) { let ad = null, u = .3; const L = [['yuz', 'Neck', 'Head'], ['onkol', 'L_Forearm', 'L_Hand'], ['onkol', 'R_Forearm', 'R_Hand'], ['el', 'L_Hand', 'L_Finger2'], ['el', 'R_Hand', 'R_Finger2'], ['kol', 'L_UpperArm', 'L_Forearm'], ['kol', 'R_UpperArm', 'R_Forearm']]; for (const [n, a, b] of L) { const d = new T.Line3(this.kp(a), this.kp(b)).closestPointToPoint(p, true, V()).distanceTo(p); if (d < u) { u = d; ad = n; } } return ad; }
  govdeler() { const a = (x, y, r) => [this.kp(x), this.kp(y), r], l = [a('Pelvis', 'Neck', .14), a('Neck', 'Head', .07)]; const h = this.kp('Head'), n = this.kp('Neck'); l.push([h, h.clone().add(h.clone().sub(n).normalize().multiplyScalar(.09)), .095]); for (const s of ['L', 'R']) l.push(a(s + '_UpperArm', s + '_Forearm', .042), a(s + '_Forearm', s + '_Hand', .032), a(s + '_Thigh', s + '_Calf', .075), a(s + '_Calf', s + '_Foot', .05)); return l; }

  /* o: {p, v, ucuyor, kondu(konma kaydı|null), emiyor, sessiz, suru, icerde} → olay döndürür */
  guncelle(dt, o) {
    if (this.acik && (this.dans > 0 || this.bayil > 0 || this.poz)) { const r = this.eglen(dt); if (r) return r; }
    const olay = []; this.zaman += dt; if (this.laf && (this.laf.s -= dt) <= 0) this.laf = null; if (!o.emiyor) this.kan = Math.min(o.kanMax ?? 25, this.kan + dt * .12);
    const uyanik = !this.yatar || this.durum != 'ev', bas = this.kp('Head'), ud = bas.distanceTo(o.p), bende = o.kondu?.insan == this;
    if (this.acik) this.farkA(dt, o, olay, ud, bende, uyanik); else {
    // fark etme: vızıltı kulağa yaklaştıkça, ısırık her zaman
    const kiz = (this.sadeceEl ? 1 : 1.15) * Math.min(2.6, 1 + (this.seviye - 1) * .12) * (o.gun ? 1.35 : 1), yum = 1 - o.suru * .025; let art = 0;
// saniyede dolan pay: yanında uçmak 1/20, hızlı uçmak 1/10, damardan emmek 1/20, ıskalamak 1/9 (ön kol, kolay ev)
    if (o.icerde && o.ucuyor) art += (.004 + o.v * .0385) * T.MathUtils.clamp((1.1 - ud) / .6, 0, 1) * (1 - o.sessiz * .14);
    if (bende) art += (o.emiyor ? (o.damar ? .059 : .125) * o.risk : .01) * (1 - o.sessiz * .1); this.alarm += art * kiz * yum * dt; if (!bende && art < .005) this.alarm -= dt * .27; this.alarm = Math.max(0, this.alarm) + (o.batis && bende ? .04 : 0);
    }
    if (this.alarm >= 1 && !this.vurus && this.durum != 'gecis' && o.icerde && ud < (this.acik ? 3.4 : 2.6)) {
      this.alarm = 0; olay.push('tepki'); this.kizgin++; const k = this.kizgin;
      if (this.acik) { // önce eliyle vurur; kurtulup yine rahatsız edersen kalkıp arar
        if (this.sadeceEl || this.disarda || k == 1 || bende || this.durum != 'ev') { this.tokatla(o, bende); this.kalkar = k > 1 && !this.sadeceEl && !this.disarda && this.durum == 'ev'; } else this.kalkCagir(olay);
      } else if (this.sadeceEl || this.disarda || k % 3 == 1 || ud < .7 && k % 3 != 0) this.tokatla(o, bende); else if (this.kind == 'raket' && k % 3 == 2) this.terlikAt(o); else if (this.durum == 'ev') this.kalk(olay);
    }
    if (this.kalkar && !this.vurus) { this.kalkar = false; if (o.icerde && !bende && this.durum == 'ev' && !this.disarda) this.kalkCagir(olay); }
    if (this.disarda == 'yol') { this.dur = this.vurus ? 1.2 : Math.max(0, this.dur - dt); if (this.dur > 0) this.oyna('idle', .25); else { this.yuru(1.18); const k = this.kok, on = V(0, 0, 1).applyQuaternion(k.quaternion).x * this.yon; k.position.x += this.yon * 1.18 * Math.max(0, on) * dt; if (Math.abs(k.position.x) > 52) { this.yon = -Math.sign(k.position.x); } k.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(0, this.yon * Math.PI / 2, 0)), Math.min(1, dt * 3)); } }
    // ayakta av
    if (this.durum == 'av') this.acik ? this.avA(dt, o, olay, ud) : this.avla(dt, o, olay);
    if (this.durum == 'gecis') { const g = this.gc; g.t += dt / g.s; const k = g.t >= 1 ? 1 : g.t * g.t * (3 - 2 * g.t); this.kok.position.lerpVectors(g.p0, g.p1, k); this.kok.position.y += Math.sin(k * Math.PI) * .06; this.kok.quaternion.slerpQuaternions(g.q0, g.q1, k); if (g.t >= 1) { this.durum = g.son; if (g.son == 'ev') { this.kizgin = 0; this.alarm = 0; } } }
    if (!this.sadeceEl && this.durum == 'ev' && this.anim == 'sit' && Math.random() < dt * .04) { this.oyna('look', .5); this.lk = 6; } if (this.lk && (this.lk -= dt) <= 0) { this.lk = 0; if (this.anim == 'look') this.oyna('sit', .5); }
    this.mx.update(dt); this.kok.updateMatrixWorld(true);
    // baş sivrisineği izler
    const izle = uyanik && o.icerde && !bende && (this.acik ? this.alarm > .2 && !(this.kayip > 1) : this.alarm > .3 || this.durum == 'av') ? 1 : 0; this.bakis += (izle - this.bakis) * Math.min(1, dt * 3); if (this.bakis > .02) { const h = this.kemik.Head, hp = this.kp('Head'), ile = V(0, 0, 1).applyQuaternion(this.kok.quaternion), ist = o.p.clone().sub(hp).normalize(); if (ile.dot(ist) > .1) { const q = new T.Quaternion().slerp(new T.Quaternion().setFromUnitVectors(ile, ist), this.bakis * .55), p = h.parent.getWorldQuaternion(new T.Quaternion()); h.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p)); } }
    this.vurusIsle(dt, o, olay, bende);
    for (const y of ['L', 'R']) this.kol(y, this.hedef[y], this.agirlik[y]);
    this.kok.updateMatrixWorld(true); this.esya(dt, o, olay); return olay;
  }
  /* Açık dünyada fark etme. Önce kulak kabartır, sonra eliyle kovalar, en son peşine düşer. o.gor: ne kadar görünüyorsun, o.gur: ne kadar ses çıkarıyorsun, o.aci: ısırığın acısı */
  farkA(dt, o, olay, ud, bende, uyanik) {
    const g = uyanik ? o.gor : 0, kl = T.MathUtils.clamp; this.gordu = g > .06; const kiz = (this.sadeceEl ? 1 : 1.15) * Math.min(2.6, 1 + (this.seviye - 1) * .12) * (1 - o.suru * .025), uy = uyanik ? 1 : o.uyku; let art = 0;
    // saniyede dolan pay (kolay ev, ön kol): yanında uçmak 1/20, hızlı uçmak 1/10, damardan emmek 1/10, ıskalamak 1/4,5. Sesi 1 metreden yakında duyulur, uzaktan görmez
    if (o.icerde && !bende && o.ucuyor) art += (.004 + o.v * .0385) * kl((1.1 - ud) / .6, 0, 1) * (1 - o.sessiz * .14) * o.parca * uy;
    if (bende) art += (o.emiyor ? (o.damar ? .118 : .25) * o.risk * o.agri : .01) * (1 - o.sessiz * .1) * uy;
    this.alarm += art * kiz * dt + (o.batis && bende ? .04 : 0); if (!bende && art < .005) this.alarm -= dt * .27; this.alarm = kl(this.alarm, 0, 1.2); if (this.durum != 'ev') return;
    this.kad ??= 0; if (this.alarm < .1) this.kad = 0; else if (this.alarm > .24 && this.kad < 1) { this.kad = 1; if (o.biyik && uyanik && g > .02) this.soyle('biyik'); else if (Math.random() < .7) this.soyle(uyanik ? 'duy' : 'uyku'); if (this.anim == 'sit') { this.oyna('look', .5); this.lk = 5; } }
    else if (this.alarm > .58 && this.kad < 2 && !this.vurus) { this.kad = 2; if (uyanik) this.soyle('kov'); }
  }
  /* Ayakta av: görürse üstüne gelir, kaybederse son gördüğü yere bakar, sonra odayı dolaşıp arar */
  avA(dt, o, olay, ud) {
    this.avT -= dt; const gor = o.icerde && (this.gordu || o.ucuyor && ud < 1 && o.v * o.gur > .45), k = this.kok, a = this.alan, kl = T.MathUtils.clamp; this.gz ??= o.p.clone(); if (gor) { this.gz.copy(o.p); this.kayip = 0; this.arH = null; } else this.kayip += dt;
    if ((this.kayip > 13 || this.avT < 0 && this.kayip > 2.5 || this.avT < -6) && !this.vurus) { this.gz = this.arH = null; this.kad = 0; return this.yat(olay); }
    if (this.kayip > 1.6 && (!this.arH || (this.arB -= dt) < 0)) { const ilk = !this.arH; this.arB = rnd(1.8, 3); this.arH = ilk ? this.gz.clone() : this.dunya(rnd(a[0], a[1]), 0, rnd(a[2], a[3])).setY(k.position.y + rnd(.6, 2.1)); if (!ilk && Math.random() < .45) this.soyle('ara'); this.gz.copy(this.arH); }
    const h = this.gz, lp = this.yerel(h), w = this.dunya(kl(lp.x, a[0], a[1]), 0, kl(lp.z, a[2], a[3])), dx = w.x - k.position.x, dz = w.z - k.position.z, d = Math.hypot(dx, dz), yak = Math.hypot(h.x - k.position.x, h.z - k.position.z), ac = Math.atan2(h.x - k.position.x, h.z - k.position.z) + (this.kayip > 1.6 && d < .4 ? Math.sin(this.zaman * 1.9) * 1.1 : 0);
    k.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(0, ac, 0)), Math.min(1, dt * 4)); const hz = (this.kayip > 1.6 ? .75 : 1.05) + this.seviye * .06;
    if (d > .15 && yak > .55 && !this.vurus) { this.ad = (this.ad ?? 0) + dt; if (this.ad > .53) { this.ad = 0; ses.adim(k.position); } const q = Math.min(d, hz * dt); k.position.x += dx / d * q; k.position.z += dz / d * q; this.yuru(hz); } else this.oyna('idle', .3); k.position.y += ((this.zeminY ?? .165) - k.position.y) * Math.min(1, dt * 6);
    this.bekle -= dt; if (gor && this.bekle < 0 && !this.vurus && yak < (this.kind == 'sprey' ? 1.8 : 1.25)) { this.bekle = rnd(1, 1.9); this.vurus = {tip: this.kind, y: 'R', t: 0, kur: (this.kind == 'sprey' ? .6 : .52) * (1 + (o.refleks ?? 0) * .045), p: o.p.clone(), vurdu: 0}; if (this.kind == 'raket') ses.savur(); }
  }
  /* Disko ve bayılma: akıl kapalı, beden oynar */
  eglen(dt) {
    const m = this.m; this.zaman += dt; if (this.laf && (this.laf.s -= dt) <= 0) this.laf = null; this.alarm = 0; this.kad = 0; this.vurus = null; this.terlik.visible = false; this.poz = 1; const z = this.zaman, w = this.agirlik;
    if (this.dans > 0) { this.dans -= dt; const s = Math.sin(z * 6.4); m.position.y = this.yatar ? 0 : Math.abs(s) * .045; m.rotation.y = this.yatar ? 0 : Math.sin(z * 3.2) * .55; m.rotation.z = this.yatar ? 0 : s * .05; this.mx.update(dt * .4); this.kok.updateMatrixWorld(true); const yk = V(0, 1, 0), il = V(0, 0, 1).applyQuaternion(this.kok.quaternion); for (const y of ['L', 'R']) { const yn = y == 'L' ? 1 : -1, yan = V(yn, 0, 0).applyQuaternion(this.kok.quaternion); w[y] += (1 - w[y]) * Math.min(1, dt * 5); const u = (Math.sin(z * 6.4 + (yn > 0 ? 0 : Math.PI)) + 1) / 2; this.hedef[y].copy(this.kp(y + '_UpperArm')).addScaledVector(yan, .2).addScaledVector(yk, -.05 + u * .5).addScaledVector(il, .22); this.kol(y, this.hedef[y], w[y]); } this.kok.updateMatrixWorld(true); return []; }
    if (this.bayil > 0) { this.bayil -= dt; this.goz(true); const h = this.yatar ? 0 : .3; m.rotation.x += (h - m.rotation.x) * Math.min(1, dt * 3); m.rotation.y = m.rotation.z = m.position.y = 0; w.L += -w.L * Math.min(1, dt * 5); w.R += -w.R * Math.min(1, dt * 5); this.mx.update(dt * .15); this.kok.updateMatrixWorld(true); if (this.bayil <= 0) { this.goz(this.yatar); this.alarm = .4; } return []; }
    m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); this.poz = 0; this.goz(this.yatar && this.durum == 'ev'); return null;
  }
  el(o, bende) { if (bende) { const k = o.kondu.m.skeleton.bones, a = o.kondu, n = k[a.m.geometry.attributes.skinIndex.getComponent(a.i[0], 0)].name; if (/_L_/.test(n) && /Arm|arm|Hand|Finger/.test(n)) return 'R'; if (/_R_/.test(n) && /Arm|arm|Hand|Finger/.test(n)) return 'L'; } return this.kp('L_UpperArm').distanceTo(o.p) < this.kp('R_UpperArm').distanceTo(o.p) ? 'L' : 'R'; }
  tokatla(o, bende) { this.ref = 1 + (o.refleks ?? 0) * .045; const y = this.el(o, bende); this.vurus = {tip: 'el', y, t: 0, kur: (this.sadeceEl ? .85 : .72) * this.ref, p: o.p.clone(), r: .1, vurdu: 0}; if (Math.random() < .5) this.soyle('tokat'); ses.savur(); }
  terlikAt(o) { this.vurus = {tip: 'terlik', y: 'R', t: 0, kur: .75, p: o.p.clone(), vurdu: 0}; this.terlik.visible = true; this.terlikV = null; this.soyle('terlik'); }
  kalk(olay) { this.durum = 'gecis'; this.gc = {t: 0, s: 1.5, p0: this.kok.position.clone(), q0: this.kok.quaternion.clone(), p1: this.ayakta.clone(), q1: new T.Quaternion(), son: 'av'}; this.oyna('idle', 1); this.avT = 15 + this.seviye * 2; this.kayip = 0; this.bekle = 1; this.soyle(this.kind == 'sprey' ? 'sprey' : 'av'); olay.push('isik'); }
  kalkCagir(olay) { this.kalk(olay); olay.push('cagir'); this.laf = {t: sec(LAF.cagir), s: 2.6}; }
  yat(olay) { this.durum = 'gecis'; const q = new T.Quaternion().setFromEuler(new T.Euler(this.yatar ? -Math.PI / 2 : 0, this.ev.ry, 0, 'YXZ')); this.gc = {t: 0, s: 1.6, p0: this.kok.position.clone(), q0: this.kok.quaternion.clone(), p1: this.ev.p.clone(), q1: q, son: 'ev'}; this.oyna(this.yatar ? 'idle' : 'sit', 1); this.soyle('don'); olay.push('sondur'); }
  avla(dt, o, olay) {
    this.avT -= dt; this.kayip = o.icerde ? 0 : this.kayip + dt; if ((this.avT < 0 || this.kayip > 4) && !this.vurus) return this.yat(olay);
    const k = this.kok, a = this.alan, lp = this.yerel ? this.yerel(o.p) : o.p; let hx = T.MathUtils.clamp(lp.x, a[0], a[1]), hz = T.MathUtils.clamp(lp.z, a[2], a[3]); if (this.yerel) { const w = this.dunya(hx, 0, hz); hx = w.x; hz = w.z; } const dx = hx - k.position.x, dz = hz - k.position.z, d = Math.hypot(dx, dz), yak = Math.hypot(o.p.x - k.position.x, o.p.z - k.position.z);
    const ac = Math.atan2(o.p.x - k.position.x, o.p.z - k.position.z); k.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(0, ac, 0)), Math.min(1, dt * 4));
    if (o.icerde && d > .12 && yak > .55 && !this.vurus) { this.ad = (this.ad ?? 0) + dt; if (this.ad > .53) { this.ad = 0; ses.adim(k.position); } const hz2 = Math.min(1.9, .95 + this.seviye * .06), h = Math.min(d, hz2 * dt); k.position.x += dx / d * h; k.position.z += dz / d * h; this.yuru(hz2); } else this.oyna('idle', .3); k.position.y += ((this.zeminY ?? .165) - k.position.y) * Math.min(1, dt * 6);
    this.bekle -= dt; if (o.icerde && this.bekle < 0 && !this.vurus && yak < (this.kind == 'sprey' ? 1.8 : 1.25)) { this.bekle = rnd(1.0, 1.9); this.vurus = {tip: this.kind, y: 'R', t: 0, kur: (this.kind == 'sprey' ? .6 : .5) * (1 + (o.refleks ?? 0) * .045), p: o.p.clone(), vurdu: 0}; if (this.kind == 'raket') ses.savur(); }
  }
  vurusIsle(dt, o, olay, bende) {
    const v = this.vurus, w = this.agirlik; const av = this.durum == 'av';
    if (!v) { for (const y of ['L', 'R']) { const h = av && y == 'R' ? .75 : 0; w[y] += (h - w[y]) * Math.min(1, dt * 5); } if (av) { const s = this.kp('R_UpperArm'), d = (this.acik && this.gz ? this.gz : o.p).clone().sub(s).normalize(); this.hedef.R.copy(s).addScaledVector(d, .38).add(V(0, .02, 0)); } return; }
    v.t += dt; const y = v.y, S = this.kp(y + '_UpperArm'), dir = o.p.clone().sub(S).normalize(), kalk = v.t / v.kur;
    if (v.t < v.kur) { // kurulma: el kalkar, hedefi son ana kadar izler
      if (kalk < (this.acik ? .74 : .82) && (!this.acik || this.gordu || bende)) v.p.copy(o.p); const geri = v.p.clone().sub(S).normalize(); const yuk = v.tip == 'el' && !bende ? .16 : .2; w[y] += (1 - w[y]) * Math.min(1, dt * 9);
      const h = v.tip == 'el' ? v.p.clone().add(V(0, yuk, 0)).addScaledVector(V(0, 0, 1).applyQuaternion(this.kok.quaternion), .14) : v.tip == 'sprey' ? S.clone().addScaledVector(geri, .45) : S.clone().addScaledVector(geri, .16).add(V(0, .34, 0)); this.hedef[y].lerp(h, Math.min(1, dt * 11)); if (w[y] < .15) this.hedef[y].copy(this.kp(y + '_Hand'));
      olay.uyari = {k: kalk, tip: v.tip};
    } else {
      const s = v.t - v.kur, vur = .1;
      if (v.tip == 'sprey') { this.hedef[y].copy(S).addScaledVector(dir, .46); if (!v.vurdu) { v.vurdu = 1; ses.sis(); } if (s < .7) olay.push({sis: this.elUcu(y).addScaledVector(dir, .12), yon: dir.clone()}); if (s > .95) { this.vurus = null; if (S.distanceTo(o.p) < 2.4) olay.push({kacti: 'sprey'}); } return; }
      const uz = v.tip == 'raket' ? .36 : .085, hd = v.p.clone().addScaledVector(v.p.clone().sub(S).normalize(), -uz); this.hedef[y].lerp(hd, Math.min(1, s / vur)); w[y] = 1;
      if (s >= vur && !v.vurdu) {
        v.vurdu = 1;
        if (v.tip == 'terlik') { const p = this.elUcu(y), t = p.distanceTo(o.p) / 5.2; this.terlikV = o.p.clone().sub(p).multiplyScalar(1 / t).add(V(0, .5 * 5 * t, 0)); this.terlik.position.copy(p); this.terlikT = 0; ses.savur(); }
        else { const er = S.distanceTo(v.p) < (v.tip == 'raket' ? 1.08 : .78), kac = v.p.distanceTo(o.p); if (v.tip == 'el') { if (er && bende || S.distanceTo(v.p) < .75 && Math.random() < .5) ses.tokat(); else ses.savur(); } if (er && kac < (v.tip == 'raket' ? .16 : .115)) { olay.push({ol: v.tip}); this.soyle('oldu'); if (v.tip == 'raket') ses.carp(); else ses.tokat(); } else { olay.push('iska'); if (kac < .7) olay.push({kacti: v.tip}); if (Math.random() < .55) this.soyle('iska'); } }
      }
      if (s > .38) { w[y] += (0 - w[y]) * Math.min(1, dt * 7); if (s > .8) this.vurus = null; }
    }
  }
  esya(dt, o, olay) {
    const av = this.durum == 'av', y = 'R'; for (const [e, g] of [[this.raket, av && this.kind == 'raket'], [this.kutu, av && this.kind == 'sprey']]) { e.visible = g; if (g) { const h = this.elUcu(y), s = this.kp('R_Forearm'), d = (e == this.kutu ? V(0, 1, 0) : h.clone().sub(s).normalize().lerp(V(0, 1, 0), .15).normalize()); e.position.copy(h); e.quaternion.setFromUnitVectors(V(0, 1, 0), d); } }
    this.telM.emissiveIntensity = this.vurus?.tip == 'raket' ? 3 : .3;
    if (this.terlik.visible) { if (this.terlikV) { this.terlikT += dt; this.terlikV.y -= 5 * dt; this.terlik.position.addScaledVector(this.terlikV, dt); this.terlik.rotation.x += dt * 11; this.terlik.rotation.y += dt * 4; if (this.terlik.position.distanceTo(o.p) < .13) { olay.push({ol: 'terlik'}); ses.tokat(); this.terlikV = null; } else if (this.terlik.position.y < .2 || this.terlikT > 1.6) { this.terlik.position.y = Math.max(.19, this.terlik.position.y); this.terlik.rotation.x = 0; this.terlikV = null; this.terlikT = 0; this.yerde = 3; ses.dus(); if (o.icerde) olay.push({kacti: 'terlik'}); } } else if (this.yerde > 0) { if ((this.yerde -= dt) <= 0) this.terlik.visible = false; } else if (this.vurus?.tip == 'terlik') { this.terlik.position.copy(this.elUcu('R')); } else this.terlik.visible = false; }
  }
}
export async function insanKur(ev, sahne) {
  const t = ev.tema, kisi = kisiOf(ev.bolum, ev.ad), g = await model('insan' + kisi.model), x = ev.x, z = ev.z;
  return new Insan(g, {sahne, kisi, acik: true, yerel: v => v.clone(), dunya: (x, y, z) => V(x, .165, z), seviye: ev.seviye, sadeceEl: ev.ad == 'salon' && ev.seviye == 1, kind: t == 'mutfak' ? 'sprey' : 'raket', yatar: t == 'yatak',
    ev: t == 'salon' ? {p: V(x + 2.42, .16, z - .32), ry: -Math.PI / 2} : t == 'yatak' ? {p: V(x + 1.32, .16 + .69, z - 1.33), ry: 0} : {p: V(x + 1.0, .16, z - .02), ry: 0},
    ayakta: t == 'yatak' ? V(x + 2.35, .165, z - .2) : t == 'salon' ? V(x + 1.5, .165, z + 1.35) : V(x - .6, .165, z - .5), alan: t == 'yatak' ? [x - 2.3, x + 2.4, z - .1, z + 2.7] : t == 'salon' ? [x - 2.2, x + 1.8, z + 1, z + 2.7] : [x - 2.4, x - .1, z - 1.9, z + 2.6]});
}
