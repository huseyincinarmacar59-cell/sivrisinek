// Düz yükleme ekranı: logo, çubuk, yüzde. Açılışta ve mahalle değişirken aynısı çıkar.
window.yukle = {
  basla() {
    this.son?.(); const k = document.createElement('div'); k.id = 'yk'; k.setAttribute('role', 'progressbar'); k.setAttribute('aria-label', 'Yükleniyor'); k.innerHTML = '<img src="logo/logo.svg" alt="Sivrisinek"><i><b></b></i><span>%0</span>'; document.body.append(k);
    const c = k.querySelector('b'), y = k.querySelector('span'); let en = 0; this.son = () => k.remove();
    this.oran = v => { en = Math.max(en, Math.min(1, v || 0)); const n = Math.round(en * 100); c.style.transform = `scaleX(${en})`; y.textContent = `%${n}`; k.setAttribute('aria-valuenow', n); };
    this.bitir = () => new Promise(f => { this.oran(1); setTimeout(() => { k.classList.add('git'); f(); setTimeout(() => k.remove(), 260); }, 220); });
  }
};
