// Builds index.html from src/index.template.html and src/catalogue.json.
//   node tools/build.mjs
// The template carries the page; the catalogue carries the things that change (weaves, the band,
// recent sarees, client photos and words). Edit the JSON, run this, commit index.html.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tpl = await fs.readFile(path.join(ROOT, 'src/index.template.html'), 'utf8');
const cat = JSON.parse(await fs.readFile(path.join(ROOT, 'src/catalogue.json'), 'utf8'));

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const bnDigits = (s) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
const MESSENGER = 'https://m.me/charubd1';

function srcset(img) {
  return img.widths.map((w) => `${img.src}-${w}.webp ${w}w`).join(', ');
}
function picture(img, { sizes, eager = false, cls = '' } = {}) {
  const largest = img.widths[img.widths.length - 1];
  const fallback = img.widths.find((w) => w >= 800) || largest;
  const pos = img.pos ? ` style="object-position: ${img.pos}"` : '';
  const load = eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"';
  const alt = img.alt ? ` alt="${esc(img.alt)}"` : ' alt=""';
  const altBn = img.altBn ? ` data-bn-alt="${esc(img.altBn)}"` : '';
  return `<img${cls ? ` class="${cls}"` : ''} src="${img.src}-${fallback}.webp" srcset="${srcset(img)}" sizes="${sizes}" width="${img.w}" height="${img.h}"${alt}${altBn}${pos}${load}>`;
}

// ---- Hero: strips and prints ----
const weaves = cat.weaves.map((w, i) => {
  const no = i + 1;
  return `
          <div class="weave" data-weave="${w.id}" data-name="${esc(w.name)}" data-name-bn="${esc(w.nameBn)}" data-swatch="${w.swatch.src}-${w.swatch.widths[w.swatch.widths.length - 1]}.webp" data-tint="${w.tint}">
            <input type="radio" name="weave" id="w-${w.id}" value="${w.id}"${i === 0 ? ' checked' : ''}>
            <label class="strip" for="w-${w.id}" style="--i: ${i}">
              <span class="strip__body">
                <span class="strip__name" data-bn="<span>${bnDigits(no)}</span> ${esc(w.shortBn)}"><span>No. ${no}</span> ${esc(w.short)}</span>
                ${picture(w.swatch, { sizes: '48px', eager: true, cls: 'strip__dye' })}
              </span>
            </label>
          </div>`;
}).join('');

const prints = cat.weaves.map((w, i) => `
        <figure class="print" data-w="${w.id}">
          <div class="mat"><div class="photo" data-slot="print-${w.id}" data-alt="${esc(w.print.alt)}">${picture(w.print, { sizes: '(min-width: 75rem) 400px, (min-width: 60rem) 30vw, 92vw', eager: i === 0 })}</div></div>
          <figcaption class="wall">
            <span class="wall__name" data-bn="${esc(w.nameBn)}">${esc(w.name)}</span>
            <span class="wall__home" data-bn="${esc(w.homeBn)}">${esc(w.home)}</span>
            <span class="wall__line" data-bn="${esc(w.lineBn)}">${esc(w.line)}</span>
            <a class="wall__more link" href="${w.album}" target="_blank" rel="noopener" data-bn="ফেসবুকে ${bnDigits(w.albumCount)}টি ছবি দেখুন">See ${w.albumCount} photos on Facebook</a>
          </figcaption>
        </figure>`).join('');

// ---- The band ----
const b = cat.band;
const band = `
<section class="band" aria-label="${esc(b.label)}" data-bn-aria-label="${esc(b.labelBn)}">
  <div class="band__frame">
    ${b.photos.map((p, i) => `<div class="photo band__p${i + 1}" data-slot="band-${i + 1}" data-alt="${esc(p.alt)}">${picture(p, { sizes: p.sizes || '50vw' })}</div>`).join('\n    ')}
  </div>
  <div class="band__plate">
    <div class="container">
      <p class="band__cap"><strong data-bn="${esc(b.titleBn)}">${esc(b.title)}</strong><span data-bn="${esc(b.lineBn)}">${esc(b.line)}</span> <a class="link" href="${b.album}" target="_blank" rel="noopener" data-bn="অ্যালবামটি দেখুন">See the album</a></p>
    </div>
  </div>
</section>`;

// ---- Recent rail ----
const recent = cat.recent.map((r) => `
      <li>
        <div class="mat"><div class="photo" data-slot="recent-${r.id}" data-alt="${esc(r.img.alt)}">${picture(r.img, { sizes: '(min-width: 60rem) 21vw, 70vw' })}</div></div>
        <div class="item">
          <span class="item__name" data-bn="${esc(r.nameBn)}">${esc(r.name)}</span>
          <span class="item__colour" data-bn="${esc(r.colourBn)}">${esc(r.colour)}</span>
          <a class="link" href="${MESSENGER}" target="_blank" rel="noopener" aria-label="Ask about this ${esc(r.name)}, ${esc(r.colour.toLowerCase())}, on Messenger" data-bn-aria-label="এই ${esc(r.nameBn)} শাড়িটির কথা মেসেঞ্জারে জিজ্ঞেস করুন" data-ask="I would like to ask about this saree:" data-ask-bn="এই শাড়িটির ব্যাপারে জানতে চাই:" data-photo="${r.photo}" data-bn="জিজ্ঞেস করুন">Ask</a>
        </div>
      </li>`).join('');

// ---- Clients ----
const c = cat.clients;
const clients = `
<section class="section" id="clients" aria-labelledby="clients-title">
  <div class="container">
    <div class="head">
      <h2 id="clients-title" data-bn="চারুর সুন্দরীরা">Clients in their চারু sarees</h2>
      <p class="lead"><span data-bn="${esc(c.leadBn)}">${esc(c.lead)}</span> <a class="link" href="${c.album}" target="_blank" rel="noopener" data-bn="সব ${bnDigits(c.albumCount)}টি ছবি দেখুন">See all ${c.albumCount}</a></p>
    </div>
    <div class="clients">
      ${c.photos.map((p, i) => `<div class="photo c${i + 1}" data-slot="client-${i + 1}" data-alt="${esc(p.alt)}">${picture(p, { sizes: i === 0 ? '(min-width: 60rem) 40vw, 92vw' : '(min-width: 60rem) 30vw, 46vw' })}</div>`).join('\n      ')}
    </div>
    <div class="voices">
      ${c.voices.map((v) => `<blockquote class="voice">
        <p data-bn="${esc(v.bn)}">${esc(v.en)}</p>
        <footer data-bn="${esc(v.byBn)}">${esc(v.by)}</footer>
      </blockquote>`).join('\n      ')}
    </div>
  </div>
</section>`;

let html = tpl
  .replace('<!--WEAVES-->', weaves.trim())
  .replace('<!--PRINTS-->', prints.trim())
  .replace('<!--BAND-->', band.trim())
  .replace('<!--RECENT-->', recent.trim())
  .replace('<!--CLIENTS-->', clients.trim());

const first = cat.weaves[0];
html = html
  .replace('data-active="maheshwari"', `data-active="${first.id}"`)
  .replace(/img\/weaves\/maheshwari-swatch-240\.webp/g, `${first.swatch.src}-${first.swatch.widths[first.swatch.widths.length - 1]}.webp`);

await fs.writeFile(path.join(ROOT, 'atelier.html'), html.replace('<link rel="canonical" href="https://www.charu.com.bd/">', '<link rel="canonical" href="https://www.charu.com.bd/atelier.html">'));
console.log(`atelier.html written: ${cat.weaves.length} weaves, ${b.photos.length} band photos, ${cat.recent.length} recent, ${c.photos.length} client photos, ${c.voices.length} voices`);

// ---- Maison edition (index.html) ----
const tiles = cat.weaves.map((w) => `
    <li class="tile" data-rise>
      <a href="${w.album}" target="_blank" rel="noopener" aria-label="${esc(w.name)}, see ${w.albumCount} photos on Facebook" data-bn-aria-label="${esc(w.nameBn)}, ফেসবুকে ${bnDigits(w.albumCount)}টি ছবি">
        <div class="tile__img">${picture(w.print, { sizes: '(min-width: 60rem) 23vw, 46vw' })}</div>
        <div class="tile__name"><b data-bn="${esc(w.nameBn)}">${esc(w.name)}</b><span data-bn="${esc(w.homeBn)}">${esc(w.home)}</span></div>
      </a>
    </li>`).join('');
const luxeTpl = await fs.readFile(path.join(ROOT, 'src/luxe.template.html'), 'utf8');
const luxe = luxeTpl.replace('<!--TILES-->', tiles.trim()).replace('<!--RECENT-->', recent.trim());
await fs.writeFile(path.join(ROOT, 'maison.html'), luxe.replace('<link rel="canonical" href="https://www.charu.com.bd/">', '<link rel="canonical" href="https://www.charu.com.bd/maison.html">').replace(/href="index\.html"/g, 'href="maison.html"'));
console.log(`maison.html written: ${cat.weaves.length} tiles, ${cat.recent.length} recent`);


// ---- Motion edition (motion.html): HyperFrames weave film, Remotion lookbook band, scroll-driven reveals ----
{
  const names = cat.weaves.map((w) => `<span>${esc(w.name)}</span>`).join('');
  let m = luxe
    .replace('<link rel="canonical" href="https://www.charu.com.bd/">', '<link rel="canonical" href="https://www.charu.com.bd/motion.html">')
    .replace('<link rel="stylesheet" href="css/luxe.css">', '<link rel="stylesheet" href="css/luxe.css">\n<link rel="stylesheet" href="css/motion.css">')
    .replace(/media\/poster-1600\.webp/g, 'media/weaves-poster-1600.webp').replace(/media\/poster-720\.webp/g, 'media/weaves-poster-720.webp')
    .replace('class="hero" data-hero', 'class="hero hero--film" data-hero')
    .replace('data-src-wide="media/hero-1600.mp4" data-src-tall="media/hero-720.mp4"', 'data-src-wide="media/weaves-1920.mp4" data-src-tall="media/weaves-1080x1350.mp4"')
    .replace('<section class="weaves"', `<div class="ribbon" aria-hidden="true"><div class="ribbon__track">${names}${names}</div></div>\n\n<section class="weaves"`);
  const reel = `<section class="reel" aria-labelledby="reel-title">
  <video muted loop playsinline preload="none" poster="media/poster-1600.webp" data-reel data-src-wide="media/hero-1600.mp4" data-src-tall="media/hero-720.mp4" aria-hidden="true"></video>
  <div class="reel__cap"><h2 id="reel-title" data-bn="মহেশ্বরী সিল্ক, ব্লক প্রিন্ট">Maheshwari silk, block printed</h2><a href="https://www.facebook.com/media/set/?set=a.1133000018979969&amp;type=3" target="_blank" rel="noopener" data-bn="অক্টোবর ২০২৫ অ্যালবাম দেখুন">See the October 2025 album</a></div>
</section>`;
  m = m.replace(/<section class="spread"[\s\S]*?<\/section>/, reel);
  m = m.replace('<script src="js/luxe.js" defer></script>', '<script src="js/luxe.js" defer></script>\n<script src="js/motion.js" defer></script>');
  m = m.replace('<a href="atelier.html" data-bn="অ্যাটেলিয়ার সংস্করণ">Atelier edition</a>', '<a href="index.html" data-bn="মেইসন সংস্করণ">Maison edition</a> <a href="atelier.html" data-bn="অ্যাটেলিয়ার সংস্করণ">Atelier edition</a>');
  await fs.writeFile(path.join(ROOT, 'motion.html'), m.replace(/href="index\.html"/g, 'href="maison.html"').replace(/ ?<a href="motion\.html"[^>]*>Motion edition<\/a>/, ' <a href="index.html" data-bn="স্টুডিও সংস্করণ">Studio edition</a>'));
  console.log('motion.html written');
}


// ---- Studio edition (studio.html): the maison page with a sharper (upscaled) film and soft background music ----
{
  const musicBtn = '<div class="music-wrap"><button class="music" type="button" data-music aria-pressed="false"><span class="music__bars" aria-hidden="true"><i></i><i></i><i></i></span><span data-music-label>Music</span></button></div>\n      ';
  let st = luxe
    .replace('<link rel="canonical" href="https://www.charu.com.bd/">', '<link rel="canonical" href="https://www.charu.com.bd/">')
    .replace('<link rel="stylesheet" href="css/luxe.css">', '<link rel="stylesheet" href="css/luxe.css">\n<link rel="stylesheet" href="css/studio.css">')
    .replace(/media\/poster-1600\.webp/g, 'media/studio-poster-1600.webp').replace(/media\/poster-720\.webp/g, 'media/studio-poster-720.webp')
    .replace('data-src-wide="media/hero-1600.mp4" data-src-tall="media/hero-720.mp4"', 'data-src-wide="media/studio-1600.mp4" data-src-tall="media/studio-720.mp4"')
    .replace('<button class="lang"', musicBtn + '<button class="lang"')
    .replace('<aside class="buybar"', '<audio data-music-audio data-src="media/music/sitar.m4a" loop preload="none"></audio>\n<aside class="buybar"')
    .replace('<script src="js/luxe.js" defer></script>', '<script src="js/luxe.js" defer></script>\n<script src="js/music.js?v=2" defer></script>')
    .replace(/<a href="motion\.html"[^>]*>Motion edition<\/a> /, '<a href="index.html" data-bn="মেইসন সংস্করণ">Maison edition</a> <a href="motion.html" data-bn="মোশন সংস্করণ">Motion edition</a> ');
  await fs.writeFile(path.join(ROOT, 'index.html'), st.replace(/href="index\.html"/g, 'href="maison.html"'));
  console.log('index.html (studio) written');
}
