(function () {
// Maison edition: the hero film, the nav that turns solid, and the settle-in of sections.
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Nav: transparent over the film, solid after it */
const nav = document.querySelector('[data-nav]');
const hero = document.querySelector('[data-hero]');
if (nav && hero) {
  new IntersectionObserver(([e]) => nav.classList.toggle('is-solid', !e.isIntersecting), { rootMargin: '-72px 0px 0px 0px' }).observe(hero);
}

/* Film: loaded only after the page is up, never on Data Saver, slow links or reduced motion */
const film = document.querySelector('[data-film]');
const toggle = document.querySelector('[data-film-toggle]');
const conn = navigator.connection || {};
const slow = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
if (film && !reduce && !slow) {
  const start = () => {
    film.src = matchMedia('(max-width: 43.99rem)').matches ? film.dataset.srcTall : film.dataset.srcWide;
    film.addEventListener('playing', () => { film.classList.add('is-playing'); if (toggle) toggle.hidden = false; }, { once: true });
    film.play().catch(() => {});
  };
  if (document.readyState === 'complete') setTimeout(start, 300);
  else addEventListener('load', () => setTimeout(start, 300), { once: true });

  let held = false, seen = true;
  const sync = () => { if (!film.src) return; (held || !seen || document.hidden) ? film.pause() : film.play().catch(() => {}); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }).observe(film);
  document.addEventListener('visibilitychange', sync);
  if (toggle) toggle.addEventListener('click', () => {
    held = !held; sync();
    const bn = root.dataset.lang === 'bn';
    toggle.setAttribute('aria-label', held ? (bn ? 'ভিডিও চালান' : 'Play the film') : (bn ? 'ভিডিও থামান' : 'Pause the film'));
    toggle.innerHTML = held
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>';
  });
}

/* Sections settle in once */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('[data-rise]').forEach((el) => io.observe(el));

})();
