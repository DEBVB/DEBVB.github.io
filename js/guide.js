/* Guides: a link to a folded part opens it, printing opens everything, and wide
   tables scroll from the keyboard. */
(function() {
  function reveal() {
    var el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    var box = el && el.closest('details');
    if (!box || box.open) return;
    box.open = true;
    el.scrollIntoView();
  }
  addEventListener('hashchange', reveal);
  document.addEventListener('click', function(e) {
    var a = e.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) reveal();
  });
  reveal();
  // A table wider than the phone scrolls sideways. Let Tab reach it, so the arrow keys can move it.
  function reach() {
    document.querySelectorAll('.gd-table').forEach(function(t) {
      if (t.scrollWidth <= t.clientWidth) { t.removeAttribute('tabindex'); t.removeAttribute('role'); t.removeAttribute('aria-label'); return; }
      t.tabIndex = 0;
      t.setAttribute('role', 'region');
      t.setAttribute('aria-label', 'Table, scrolls sideways');
    });
  }
  reach();
  addEventListener('load', reach);
  addEventListener('resize', reach);
  var opened = [];
  addEventListener('beforeprint', function() {
    opened = [].slice.call(document.querySelectorAll('.article details:not([open])'));
    opened.forEach(function(d) { d.open = true; });
  });
  addEventListener('afterprint', function() { opened.forEach(function(d) { d.open = false; }); });
}());
