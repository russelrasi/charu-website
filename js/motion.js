(function () {
  // The lookbook reel: loads only when it nears the screen, plays only while seen.
  var v = document.querySelector('[data-reel]');
  var conn = navigator.connection || {};
  if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches || conn.saveData) return;
  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        if (!v.src) v.src = matchMedia('(max-width: 43.99rem)').matches ? v.dataset.srcTall : v.dataset.srcWide;
        v.play().catch(function () {});
      } else v.pause();
    });
  }, { rootMargin: '200px 0px' }).observe(v);
})();
