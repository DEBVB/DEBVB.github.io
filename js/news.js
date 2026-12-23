/* News: the newest post leads, the rest open on click. */
var _landed = false;
watchSheet('News', function(err, rows) {
  function say(html) { $('nw').innerHTML = '<div class="wrap nw-say"><p class="note" role="status">' + html + '</p><div class="acts"><a class="btn" href="/history.html">See past seasons</a><a class="link"' + ext('https://instagram.com/deastboysvb') + '>Follow on Instagram</a></div></div>'; }
  $('nw-note').hidden = true;
  if (err) { say('Could not load the news. Check your connection and try again.'); return; }
  var posts = newsSorted(rows);
  if (!posts.length) { say('No news yet. Recaps go up here once the season is under way, and past seasons have their own pages.'); return; }

  // In season the latest match leads, and a team notice from the last three
  // weeks sits beside the title. Otherwise the newest post leads.
  function age(r) { var x = newsDate(r); return x ? daysBetween(x, today0()) : 999; }
  var match = posts.filter(function(r) { return hasScore(r) && age(r) <= 21; })[0], top = match || posts[0], d = newsDate(top);
  var whole = false, info = match && posts.filter(function(r) { return newsType(r) === 'info' && age(r) <= 21; })[0], notice = !hasScore(top);
  if (info) {
    whole = String(info.Body || '').length <= 220;
    $('nw-note').innerHTML = '<strong>' + esc(newsTitle(info)) + '.</strong> ' + (whole ? paras(info.Body) : '<a class="link" href="#' + postId(info) + '">Read more</a>');
    $('nw-note').hidden = false;
  }
  // When fresher news lands, posts someone has open stay open
  var open = Array.prototype.map.call($('nw').querySelectorAll('.rc[open]'), function(x) { return x.id; });
  var rest = posts.filter(function(r) { return r !== top && !(whole && r === info); }), all = rest.every(hasScore);
  $('nw').innerHTML = '<article class="nw-lead" id="' + postId(top) + '"><div class="nw-top"><img src="/assets/img/spike.webp" alt="A Cougars hitter swings at the net in front of the home crowd" width="1067" height="1600" decoding="async">' +
    '<div class="nw-card on-white"><h2>' + esc(newsTitle(top)) + '</h2><p>' + (d ? dayLong(d) : esc(top.Date)) + (hasScore(top) && top.Opponent && newsTitle(top).indexOf(top.Opponent) < 0 ? ' against ' + esc(top.Opponent) : '') + '</p>' + (notice ? '<div class="nw-c">' + paras(top.Body) + '</div>' : setsHTML(top)) + '</div></div>' +
    (notice ? '<div class="nw-gap"></div>' : '<div class="wrap nw-b"><div>' + (paras(top.Body) || '<p>The full recap goes up soon.</p>') + '</div>' + statsHTML(top) + '</div>') + '</article>' +
    '<section class="wrap nw-old">' + (rest.length ? '<h2 class="h2">' + (all ? 'Earlier matches' : 'Earlier news') + '</h2>' + rest.map(function(r) { return recapHTML(r); }).join('') : '') +
    '<p class="nw-end"><a class="link" href="/history.html">Recaps from past seasons</a></p></section>';
  open.forEach(function(id) { if ($(id)) $(id).open = true; });
  if (!_landed) _landed = openPost();
});
