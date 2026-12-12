(function () {

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MESSENGER = 'https://m.me/charubd1';

/* ---------- Language: English in the markup, Bangla in data-bn, chosen once and remembered ---------- */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
const ATTRS = ['aria-label', 'alt', 'title'];
const originals = new WeakMap();
const titleEn = document.title;

const BN_FONTS = 'https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400&family=Noto+Serif+Bengali:wght@300;400&display=swap';
function loadBnFonts() {
  if (document.querySelector('link[data-bn-fonts]')) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BN_FONTS; l.dataset.bnFonts = ''; document.head.appendChild(l);
}
function applyLang(lang) {
  const bn = lang === 'bn';
  if (bn && !document.querySelector('link[href*="Noto+Sans+Bengali"]')) loadBnFonts();
  root.lang = bn ? 'bn' : 'en';
  root.dataset.lang = bn ? 'bn' : 'en';
  document.querySelectorAll('[data-bn]').forEach((el) => {
    if (!originals.has(el)) originals.set(el, el.innerHTML);
    el.innerHTML = bn ? el.dataset.bn : originals.get(el);
  });
  ATTRS.forEach((a) => {
    const camel = a.replace(/(^|-)([a-z])/g, (_, __, c) => c.toUpperCase());
    const bnKey = 'bn' + camel;
    const enKey = 'en' + camel;
    document.querySelectorAll(`[data-bn-${a}]`).forEach((el) => {
      if (!(enKey in el.dataset)) el.dataset[enKey] = el.getAttribute(a) || '';
      el.setAttribute(a, bn ? el.dataset[bnKey] : el.dataset[enKey]);
    });
  });
  document.title = bn ? (document.querySelector('meta[name="title-bn"]') || {}).content || document.title : titleEn;
  document.querySelectorAll('[data-lang-toggle]').forEach((b) => b.setAttribute('aria-pressed', String(bn)));
  syncBuybar();
}

function initLang() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  const saved = store.get('charu-lang');
  const lang = fromUrl === 'bn' || fromUrl === 'en' ? fromUrl : saved || 'en';
  if (lang === 'bn') applyLang('bn');
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = root.dataset.lang === 'bn' ? 'en' : 'bn';
      store.set('charu-lang', next);
      applyLang(next);
    });
  });
}

/* ---------- Toast ---------- */
const toastEl = document.querySelector('[data-toast]');
let toastTimer = 0;
function toast(msgEn, msgBn) {
  if (!toastEl) return;
  toastEl.textContent = root.dataset.lang === 'bn' ? msgBn : msgEn;
  toastEl.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 4200);
}

/* ---------- Ask on Messenger: copy the exact photo link, then open the chat ---------- */
function askText(el) {
  const bn = root.dataset.lang === 'bn';
  const link = el.dataset.photo ? ' ' + el.dataset.photo : '';
  const what = bn ? (el.dataset.askBn || '') : (el.dataset.ask || '');
  return (bn ? 'আসসালামু আলাইকুম আপু, ' : 'Hello চারু, ') + what + link;
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-ask]');
  if (!a) return;
  const text = askText(a);
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(
      () => toast('Message copied. Paste it in the chat with your name, address and phone.', 'মেসেজ কপি হয়েছে। চ্যাটে পেস্ট করে নাম, ঠিকানা আর ফোন নম্বর দিন।'),
      () => {},
    );
  }
  if (!a.getAttribute('href')) { e.preventDefault(); window.open(MESSENGER, '_blank', 'noopener'); }
});

/* ---------- The weave chooser (radios; CSS :has does the work, this adds the air and the bar) ---------- */
const counter = document.querySelector('[data-counter]');
const buybar = document.querySelector('[data-buybar]');
let air = null;

function currentWeave() {
  const input = counter && counter.querySelector('input[name="weave"]:checked');
  return input ? input.closest('[data-weave]') : null;
}
function syncBuybar() {
  if (!buybar) return;
  const w = currentWeave();
  if (!w) return;
  const bn = root.dataset.lang === 'bn';
  const name = buybar.querySelector('[data-buybar-name]');
  const swatch = buybar.querySelector('[data-buybar-swatch]');
  const ask = buybar.querySelector('[data-ask]');
  if (name) name.textContent = bn ? w.dataset.nameBn : w.dataset.name;
  if (swatch) { swatch.src = w.dataset.swatch; }
  if (ask) {
    ask.dataset.ask = `do you have ${w.dataset.name} sarees in stock?`;
    ask.dataset.askBn = `${w.dataset.nameBn} শাড়ি কি স্টকে আছে?`;
  }
}
function onWeave() {
  const w = currentWeave();
  if (!w) return;
  counter.dataset.active = w.dataset.weave;
  counter.querySelectorAll('.print').forEach((p) => p.classList.toggle('is-shown', p.dataset.w === w.dataset.weave));
  if (air && w.dataset.tint) {
    const colour = getComputedStyle(root).getPropertyValue(w.dataset.tint).trim();
    if (colour) air.tint(colour);
  }
  syncBuybar();
}
if (counter) {
  counter.addEventListener('change', (e) => { if (e.target.name === 'weave') onWeave(); });
}

/* ---------- Sticky buy bar: shown once the hero has scrolled away, hidden at the footer ---------- */
if (buybar) {
  const hero = document.querySelector('[data-hero]');
  const foot = document.querySelector('[data-foot]');
  let heroGone = false, footIn = false;
  const set = () => buybar.classList.toggle('is-on', heroGone && !footIn);
  if (hero) new IntersectionObserver(([e]) => { heroGone = !e.isIntersecting; set(); }, { threshold: 0.05 }).observe(hero);
  if (foot) new IntersectionObserver(([e]) => { footIn = e.isIntersecting; set(); }).observe(foot);
}

/* ---------- The one reveal: the hero settles once fonts are in ---------- */
function settle() { root.classList.add('is-settled'); }
if (document.fonts && document.fonts.ready) {
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(settle);
} else settle();

/* ---------- Start ---------- */
initLang();
const canvas = document.querySelector('[data-air]');
if (canvas) {
  try { air = window.startAir ? window.startAir(canvas, { reduce }) : null; } catch { air = null; }
}
onWeave();

})();
