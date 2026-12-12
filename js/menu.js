(function () {
  // Phone menu. The icon opens a full-screen panel with the section links. On phones the Music
  // and language controls move into the panel so the top bar stays uncluttered; on wider
  // screens they go back to where they were. The buttons themselves are moved, not copied,
  // so the scripts that already listen to them keep working.
  var btn = document.querySelector('[data-menu-btn]');
  var menu = document.querySelector('[data-menu]');
  var tools = document.querySelector('[data-menu-tools]');
  var close = document.querySelector('[data-menu-close]');
  if (!btn || !menu) return;

  var mq = window.matchMedia('(max-width: 43.99rem)');

  // Remember each control's original place so it can go back on wide screens.
  function collect() {
    var items = [];
    var music = document.querySelector('.music-wrap');
    var lang = document.querySelector('[data-lang-toggle]');
    if (music) items.push(music);
    if (lang) items.push(lang);
    return items;
  }
  var items = collect();
  var homes = items.map(function (el) { return { el: el, parent: el.parentNode, next: el.nextSibling }; });

  function toPanel() {
    if (!tools) return;
    homes.forEach(function (h) { tools.appendChild(h.el); });
  }
  function toHome() {
    homes.slice().reverse().forEach(function (h) {
      if (h.next && h.next.parentNode === h.parent) h.parent.insertBefore(h.el, h.next);
      else h.parent.appendChild(h.el);
    });
  }
  function sync() { mq.matches ? toPanel() : toHome(); }
  sync();
  if (mq.addEventListener) mq.addEventListener('change', sync); else mq.addListener(sync);

  function set(open) {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open && close) close.focus();
    if (!open) btn.focus();
  }
  btn.addEventListener('click', function () { set(menu.hidden); });
  if (close) close.addEventListener('click', function () { set(false); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) set(false); });
})();
