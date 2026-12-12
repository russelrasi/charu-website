(function () {
  // Soft background music, on by default (starts on the visitor's first interaction); pressing the button turns it off.
  // While the music plays, a small picker under the button switches between the candidate tracks.
  var btn = document.querySelector('[data-music]');
  var audio = document.querySelector('[data-music-audio]');
  var picker = document.querySelector('[data-music-picker]');
  if (!btn || !audio) return;
  var KEY = 'charu-music', TKEY = 'charu-track', TARGET = 0.06, fade = 0;
  var tracks = picker ? [].slice.call(picker.querySelectorAll('[data-track]')) : [];
  var current = null; try { current = sessionStorage.getItem(TKEY); } catch (e) {}
  if (!current && tracks.length) current = tracks[0].dataset.track;
  function mark() { tracks.forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.track === current)); }); }
  function label(on) {
    var bn = document.documentElement.dataset.lang === 'bn';
    btn.querySelector('[data-music-label]').textContent = on ? (bn ? 'সংগীত বন্ধ' : 'Music off') : (bn ? 'সংগীত' : 'Music');
    btn.setAttribute('aria-pressed', String(on));
    btn.classList.toggle('is-on', on);
    if (picker) picker.hidden = !on;
  }
  function ramp(to, ms, done) {
    cancelAnimationFrame(fade);
    var from = audio.volume, t0 = performance.now();
    (function step(now) {
      var k = Math.min(1, (now - t0) / ms);
      audio.volume = Math.min(1, Math.max(0, from + (to - from) * k));
      if (k < 1) fade = requestAnimationFrame(step); else if (done) done();
    })(t0);
  }
  function src() { return current ? 'media/music/' + current + '.m4a' : audio.dataset.src; }
  function play() {
    if (audio.getAttribute('src') !== src()) audio.src = src();
    audio.volume = 0;
    audio.play().then(function () { ramp(TARGET, 2000); label(true); mark(); }).catch(function () { label(false); });
  }
  function stop() { label(false); ramp(0, 500, function () { audio.pause(); }); }
  btn.addEventListener('click', function () {
    var on = audio.paused;
    try { sessionStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
    on ? play() : stop();
  });
  tracks.forEach(function (t) {
    t.addEventListener('click', function () {
      if (t.dataset.track === current && !audio.paused) return;
      current = t.dataset.track; try { sessionStorage.setItem(TKEY, current); } catch (e) {}
      mark(); ramp(0, 400, function () { audio.pause(); play(); });
    });
  });
  var wasOn = false;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { wasOn = !audio.paused; if (wasOn) audio.pause(); }
    else if (wasOn) audio.play().catch(function () {});
  });
  document.querySelectorAll('[data-lang-toggle]').forEach(function (b) { b.addEventListener('click', function () { setTimeout(function () { label(!audio.paused); }, 0); }); });
  label(false); mark();
  // On by default: browsers only let audio start after the visitor's first interaction,
  // so the music starts on the first tap, click, key press or scroll. Until then nothing is downloaded.
  // Pressing the button turns it off for the rest of the visit (sessionStorage 'off').
  var saved = null; try { saved = sessionStorage.getItem(KEY); } catch (e) {}
  if (saved !== 'off') {
    var START = ['pointerdown', 'keydown', 'touchstart', 'wheel'];
    var start = function (e) {
      if (e && btn.contains(e.target)) return;
      if (e && picker && picker.contains(e.target)) return;
      if (!audio.paused) return;
      START.forEach(function (n) { document.removeEventListener(n, start, true); });
      play();
    };
    START.forEach(function (n) { document.addEventListener(n, start, true); });
  }
})();
