/* Guides: a link to a folded part opens it, and printing opens everything. */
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
  var opened = [];
  addEventListener('beforeprint', function() {
    opened = [].slice.call(document.querySelectorAll('.article details:not([open])'));
    opened.forEach(function(d) { d.open = true; });
  });
  addEventListener('afterprint', function() { opened.forEach(function(d) { d.open = false; }); });
}());
