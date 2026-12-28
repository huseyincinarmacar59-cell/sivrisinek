// Sesler: gerçek kayıtlar (freesound, CC0; assets/ses), fan, sprey ve elektrik kodla
let A, ana, N, ACIK = true; const B = {}, D = {};
const g = (v, to = ana) => { const n = A.createGain(); n.gain.value = v; n.connect(to); return n; };
const f = (t, fr, q, to) => { const n = A.createBiquadFilter(); n.type = t; n.frequency.value = fr; n.Q.value = q; n.connect(to); return n; };
const dongu = (b, to, rate = 1) => { const s = A.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start(0, Math.random() * b.duration); return s; };
const TEK = ['tokat1', 'tokat2', 'tokat3', 'yudum1', 'gicirti', 'adim1', 'adim2', 'adim3', 'horoz'], DON = ['vizilti', 'cirgir', 'horlama', 'saat', 'tv', 'kuslar'];
const ham = Object.fromEntries([...TEK.map(a => [a, 'mp3']), ...DON.map(a => [a, 'wav'])].map(([a, u]) => [a, fetch(`assets/ses/${a}.${u}`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)]));
const cal = (ad, v = .5, rate = 1, fr = 0) => { if (!A || !B[ad]) return; const s = A.createBufferSource(); s.buffer = B[ad]; s.playbackRate.value = rate; s.connect(fr ? f('lowpass', fr, .4, g(v)) : g(v)); s.start(); };
const r = (a, b) => a + Math.random() * (b - a);
export const ses = {
  async basla() {
    if (A) { A.resume(); return; }
    try { A = new (window.AudioContext || webkitAudioContext)(); } catch { return; }
    ana = A.createGain(); ana.gain.value = ACIK ? .85 : 0; const k = A.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; ana.connect(k); k.connect(A.destination);
    N = A.createBuffer(1, A.sampleRate * 3, A.sampleRate); { const d = N.getChannelData(0); let e = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; e = (e + .04 * w) / 1.04; d[i] = w * .35 + e * 2.2; } }
    D.fan = {g: g(0)}; dongu(N, f('lowpass', 420, .3, D.fan.g));
    await Promise.all(Object.keys(ham).map(async a => { const h = await ham[a]; if (h) B[a] = await A.decodeAudioData(h.slice(0)).catch(() => null); }));
    for (const a of DON) if (B[a]) { const n = g(0); const lp = f('lowpass', a == 'vizilti' ? 3200 : a == 'tv' ? 1500 : 9000, .3, n); D[a] = {g: n, f: lp, s: dongu(B[a], lp, a == 'vizilti' ? 2.3 : 1)}; }
  },
  sustur(v) { ACIK = !v; if (ana) ana.gain.setTargetAtTime(v ? 0 : .85, A.currentTime, .05); },
  kare({hiz, ucuyor, sessiz, disari, hor, fan, tv, saat, gun}) {
    if (!A) return; const t = A.currentTime, s = (n, v, k = .12) => D[n]?.g.gain.setTargetAtTime(v, t, k);
    s('vizilti', ucuyor ? (.05 + Math.min(hiz, 4) * .014) * (1 - sessiz * .13) : 0, .07); D.vizilti?.s.playbackRate.setTargetAtTime(2.15 + Math.min(hiz, 5) * .14, t, .12);
    s('cirgir', gun ? 0 : disari ? .16 : .035, .5); s('kuslar', gun ? (disari ? .16 : .03) : 0, .6); s('horlama', hor * hor * .75, .3); s('fan', fan * .2, .2); s('tv', tv * .13, .3); s('saat', saat * .22, .3);
  },
  nabiz(v) { if (!A) return; const t = A.currentTime; for (const [d, a, h] of [[0, 1, 62], [.16, .65, 50]]) { const k = g(0), o = A.createOscillator(); o.frequency.setValueAtTime(h * 1.7, t + d); o.frequency.exponentialRampToValueAtTime(h, t + d + .07); k.gain.setValueAtTime(.0001, t + d); k.gain.exponentialRampToValueAtTime(Math.max(.001, v * a), t + d + .012); k.gain.exponentialRampToValueAtTime(.0008, t + d + .17); o.connect(k); o.start(t + d); o.stop(t + d + .2); } },
  vur(v = .5, fr = 900, sure = .14, tip = 'lowpass') { if (!A) return; const t = A.currentTime, k = g(0), s = A.createBufferSource(); s.buffer = N; s.connect(f(tip, fr, .5, k)); k.gain.setValueAtTime(.0001, t); k.gain.exponentialRampToValueAtTime(v, t + Math.min(.04, sure * .3)); k.gain.exponentialRampToValueAtTime(.001, t + sure); s.start(t, Math.random()); s.stop(t + sure); },
  ton(a, b, sure, v = .1) { if (!A) return; const t = A.currentTime, k = g(0), o = A.createOscillator(); o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + sure); k.gain.setValueAtTime(.0001, t); k.gain.exponentialRampToValueAtTime(v, t + .015); k.gain.exponentialRampToValueAtTime(.001, t + sure); o.connect(k); o.start(); o.stop(t + sure); },
  tokat() { cal('tokat' + (1 + Math.floor(Math.random() * 3)), .95, r(.82, 1)); }, savur() { this.vur(.16, r(420, 620), .32, 'bandpass'); }, dus() { cal('adim1', .8, .8); }, adim() { cal('adim' + (1 + Math.floor(Math.random() * 3)), .5, r(.9, 1.05)); },
  carp() { for (let i = 0; i < 4; i++) setTimeout(() => this.vur(.4, 3800, .05, 'highpass'), i * r(28, 48)); }, em() { cal('yudum1', .22, r(1.7, 2.1), 2600); }, sis() { this.vur(.2, 4200, .7, 'highpass'); }, tik() { this.vur(.12, 1800, .04, 'bandpass'); }, iyi() { this.ton(520, 540, .3, .07); setTimeout(() => this.ton(780, 800, .4, .06), 90); }, kus() { this.ton(2900, 4300, .09, .05); setTimeout(() => this.ton(3900, 2700, .13, .05), 110); }, horoz() { cal('horoz', .5); }, gicirti() { cal('gicirti', .22, r(.75, .95), 3000); }
};
