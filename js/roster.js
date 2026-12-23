/* Roster: both teams from the Roster tab. Headshots come from assets/headshots
   by player name. A team with none yet is a plain list; once one player has a
   photo, a figure in the right number stands in for the others. */
(function() {
  var players = [], picked = 0, chosen = '', faces = {};   // faces: which teams have a photo
  var wide = matchMedia('(min-width: 900px)');

  // Headshots named "4-laveyra" count too
  function withPhoto(p) {
    var all = window.HEADSHOTS || {}, own = playerSlug(p.name), byNum = p.jersey + '-' + playerSlug(p.name.trim().split(/\s+/).pop());
    if (!all[own] && all[byNum]) all[own] = all[byNum];
    return p;
  }
  function dec(n, d) { return n == null || !isFinite(n) ? '–' : (n < 0 ? '–' : '') + Math.abs(n).toFixed(d).replace(/^0(?=\.)/, d > 2 ? '' : '0'); }
  function hit(s) { return s.attempts ? (s.kills - s.errors) / s.attempts : null; }

  function hasPhoto(p) { return !!(window.HEADSHOTS || {})[playerSlug(p.name)]; }
  function label(p) {
    if (!faces[p.team]) return '<span class="ro-label"><b>' + esc(p.jersey) + '</b><span><strong>' + esc(p.name) + '</strong><small>' + esc([p.role, p.role ? p.year.toLowerCase() : p.year, p.height].filter(Boolean).join(', ')) + '</small></span></span>';
    return '<span class="ro-label">' + (p.jersey ? '<b>' + esc(p.jersey) + '</b>' : '') + '<span><strong>' + twoLines(p.name) + '</strong><small>' +
      [p.role, [p.year, p.height].filter(Boolean).join(', ')].filter(Boolean).map(esc).join('<br>') + '</small></span></span>';
  }
  function card(p, i, tone, pick) {
    var face = (faces[p.team] ? '<span class="ro-frame">' + shotHTML(p, tone) + '</span>' : '') + label(p);
    return '<li>' + (pick ? '<button type="button" class="ro-card" data-p="' + i + '" aria-pressed="false">' + face + '</button>' : '<div class="ro-card">' + face + '</div>') + '</li>';
  }

  function detail(p) {
    var s = p.stats, h = (faces[p.team] ? '<div class="ro-frame">' + shotHTML(p, 'royal') + '</div>' : '') + '<div class="pl-t">' + (p.jersey ? '<b>' + esc(p.jersey) + '</b>' : '') + '<div><h3>' + esc(p.name) + '</h3><p>' +
      esc([p.role, p.year && p.role ? p.year.toLowerCase() : p.year, p.height].filter(Boolean).join(', ')) + '</p></div></div>';
    if (!s) return h + '<p class="pl-none">No stats recorded yet this season.</p>';
    function cells(list) { return list.map(function(x) { return '<div><dt>' + x[0] + '</dt><dd' + (x[2] ? ' class="gold"' : '') + '>' + x[1] + '</dd></div>'; }).join(''); }
    function pct(a, b) { return b ? Math.round(a / b * 100) + '%' : '–'; }
    var setPct = s.setPct == null ? '–' : dec(s.setPct > 1 ? s.setPct / 100 : s.setPct, 3);
    var more = [['Matches', s.gp], ['Sets played', s.sp || '–'], ['Attack attempts', s.attempts], ['Attack errors', s.errors], ['Kill percentage', pct(s.kills, s.attempts)], ['Error percentage', pct(s.errors, s.attempts)],
      ['Serve attempts', s.svcAtt], ['Serve errors', s.svcErr], ['Serve rating', dec(s.sRtg, 2)], ['Set attempts', s.setAtt], ['Set percentage', setPct], ['Serves received', s.srAtt]];
    return h + '<dl class="pl-s">' + cells([['Kills', s.kills], ['Hitting', dec(hit(s), 3), hit(s) >= .25], ['Assists', s.assists], ['Aces', s.aces], ['Blocks', s.blocks], ['Digs', s.digs], ['Serve receive', dec(s.srRtg, 2)]]) + '</dl>' +
      '<p class="pl-n">Totals through ' + numWord(s.gp) + (s.gp === 1 ? ' match.' : ' matches.') + '</p>' +
      '<details class="pl-more"><summary class="link">All the numbers</summary><dl>' + cells(more) + '</dl></details>';
  }

  function pick(i, open) {
    var side = !$('ro-panel').hidden && wide.matches && players[i].team !== 'jv', html = detail(players[i]);
    picked = i;
    Array.prototype.forEach.call(document.querySelectorAll('[data-p]'), function(b) { b.setAttribute('aria-pressed', side && +b.getAttribute('data-p') === i); });
    if (side) $('ro-panel').innerHTML = html;
    else if (open) { $('ro-dialog-in').innerHTML = html; $('ro-dialog').showModal(); $('ro-dialog').scrollTop = 0; }
  }
  document.addEventListener('click', function(e) {
    var b = e.target.closest('[data-p]');
    if (b) { pick(+b.getAttribute('data-p'), true); chosen = players[picked].name; }
    else if (e.target === $('ro-dialog')) $('ro-dialog').close();
  });
  $('ro-close').addEventListener('click', function() { $('ro-dialog').close(); });
  wide.addEventListener('change', function() { if (players.length && !$('ro-panel').hidden) pick(picked); if ($('ro-dialog').open) $('ro-dialog').close(); });

  function draw(rows) {
    players = rows.map(csvRowToPlayer).filter(function(p) { return p.name; }).map(withPhoto)
      .sort(function(a, b) { return (+a.jersey || 999) - (+b.jersey || 999); });
    var V = [], J = [];
    faces = {};
    players.forEach(function(p, i) { if (!p.team) p.team = 'varsity'; (p.team === 'jv' ? J : V).push(i); if (hasPhoto(p)) faces[p.team] = true; });
    var stats = V.some(function(i) { return players[i].stats; });
    $('ro-panel').hidden = $('ro-pick').hidden = !stats;
    $('ro-in').classList.toggle('has-panel', stats);
    function list(id, at, tone, any) {
      $(id).classList.toggle('is-plain', at.length > 0 && !faces[players[at[0]].team]);
      $(id).innerHTML = at.length ? at.map(function(i) { return card(players[i], i, tone, any || players[i].stats); }).join('') : '<li class="ro-say">This roster will be posted after tryouts.</li>';
    }
    list('varsity-grid', V, 'royal', stats);
    list('jv-grid', J, 'navy', false);
    if (!stats) return;
    var best = V[0];
    V.forEach(function(i) { var s = players[i].stats, b = players[best].stats; if (s && (!b || s.kills > b.kills)) best = i; });
    // Fresher stats keep the player someone picked
    players.forEach(function(p, i) { if (p.name === chosen && p.team !== 'jv') best = i; });
    pick(best);
  }
  function say(t) { ['varsity-grid', 'jv-grid'].forEach(function(id) { $(id).innerHTML = '<li class="ro-say" role="status">' + t + '</li>'; }); }

  watchSheet('Roster', function(err, rows) {
    if (err) { say('Could not load the roster. Check your connection and try again.'); return; }
    if (rows.length) { $('ro-note').hidden = true; draw(rows); jump(); return; }
    // Between seasons: the last team, labelled as such
    fetchSheet('Seasons', function(e, seasons) {
      var top = !e && seasonRows(seasons)[0];
      if (!top) { say('The roster will be posted after tryouts.'); return; }
      fetchSeasonTab('Roster', top.Year.trim(), function(e2, old) {
        if (e2) { say('The roster will be posted after tryouts.'); return; }
        $('ro-note').textContent = 'The ' + (+top.Year + 1) + ' roster will be posted after tryouts. Until then, here\'s the ' + top.Year.trim() + ' team.';
        $('ro-note').hidden = false;
        draw(old);
        jump();
      });
    });
  });

  // /roster.html#jv: the list above it has grown since the browser first jumped
  var jumped = false;
  function jump() {
    if (jumped || !/^#(jv|varsity)$/.test(location.hash)) return;
    jumped = true;
    document.querySelector(location.hash).scrollIntoView();
  }
}());
