/* History: every season as a banner, and /history.html?season=2026 for one of them. */
(function() {
  var m = /^(19|20)\d{2}$/.exec(new URLSearchParams(location.search).get('season') || '');
  var empty = {};   // years with nothing but a record, once checked
  if (m) one(m[0]); else list();

  // ── Every season ────────────────────────────────────────────────────────────
  function banner(o) {
    return '<div class="ban' + (o.cls ? ' ' + o.cls : '') + '"' + (o.ask ? ' data-y="' + o.year + '"' : '') + '><a class="ban-o" href="' + o.href + '"><span class="ban-i"><b>' + esc(o.year) + '</b>' +
      '<span class="ban-n' + (o.word ? ' is-word' : o.big.length > 5 ? ' is-long' : '') + '">' + esc(o.big) + '</span>' +
      (o.l1 ? '<strong>' + esc(o.l1) + '</strong>' : '') + (o.l2 ? '<small>' + esc(o.l2) + '</small>' : '') + '<em>' + o.link + '</em></span></a></div>';
  }
  /** A season with only a record in the sheet has no page worth opening: send its banner to MaxPreps. */
  function checkArchive(ban) {
    var yr = ban.getAttribute('data-y'), tabs = ['Schedule', 'Roster', 'News'];
    function point() {
      var a = ban.querySelector('a');
      a.href = MAXPREPS_URL; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.querySelector('em').textContent = 'Look it up on MaxPreps';
    }
    if (empty[yr]) { point(); return; }
    (function look(i) {
      if (i === tabs.length) { empty[yr] = true; point(); return; }
      fetchSeasonTab(tabs[i], yr, function(err) { if (err && err.message !== 'Network error') look(i + 1); });
    }(0));
  }
  function list() {
    onYear(function(y) {
      var seasons = seasonRows(y.seasons), html = '';
      if (!seasons.length && !y.rows.length) {
        $('seasons').innerHTML = '<div class="hi-say"><p class="note" role="status">Season archives are being added. Past results are on MaxPreps in the meantime, and the current season is on the schedule.</p>' +
          '<div class="acts"><a class="btn"' + ext(MAXPREPS_URL) + '>Results on MaxPreps</a><a class="link" href="/schedule.html">See the schedule</a></div></div>';
        return;
      }
      var top = seasons[0];
      // The season being played, until it is archived
      if (y.played.length && (!top || +top.Year < y.year)) {
        var r = schedRecord(y.rows);
        html += banner({ cls: 'is-next', year: y.year, big: r.w + '–' + r.l, l1: y.next ? 'Under way now' : 'Just finished', link: 'See the schedule', href: '/schedule.html' });
      }
      // What comes next hangs first, so the years run newest to oldest
      if (!y.played.length && top) {
        var t = y.events.filter(function(e) { return e.key === 'tryouts'; })[0], yr = y.year && y.year > +top.Year ? y.year : +top.Year + 1;
        html += y.next ? banner({ cls: 'is-next', year: yr, big: 'Up next', word: true, l1: 'Opens ' + monthDay(rowDate(y.next)), l2: capital(oppText(y.next)), link: 'See the schedule', href: '/schedule.html' })
          : t ? banner({ cls: 'is-next', year: yr, big: 'Up next', word: true, l1: 'Tryouts start ' + monthDay(t.d), l2: [t.place, eventStartText(t)].filter(Boolean).join(', '), link: 'See tryout dates', href: '/events.html#tryouts' })
          : banner({ cls: 'is-next', year: yr, big: 'Up next', word: true, l1: 'Tryouts open in early March', link: 'See all events', href: '/events.html' });
      }
      html += seasons.map(function(s, i) {
        var rec = parseRecord(s.Record), here = y.last && !y.last.live && y.last.year === +s.Year && y.last.rows.length;
        return banner({ cls: i ? '' : 'is-top', ask: !here, year: s.Year.trim(), big: rec ? rec.w + '–' + rec.l : 'Season', word: !rec, l1: s.Finish || s.Notes, l2: s.Finish ? s.Notes : '', link: 'Open the ' + s.Year.trim() + ' season', href: '/history.html?season=' + s.Year.trim() });
      }).join('');
      $('seasons').innerHTML = html;
      Array.prototype.forEach.call($('seasons').querySelectorAll('[data-y]'), checkArchive);

      // Only claim a combined record when every archived season has one
      var recs = seasons.map(function(s) { return parseRecord(s.Record); });
      if (recs.length > 1 && recs.every(Boolean)) {
        var w = 0, l = 0;
        recs.forEach(function(r) { w += r.w; l += r.l; });
        $('hi-all').innerHTML = '<b>' + w + '–' + l + '</b><span>combined record over ' + numWord(recs.length) + ' seasons</span>';
        $('hi-all').hidden = false;
      }
    });
  }

  // ── One season ──────────────────────────────────────────────────────────────
  function one(yr) {
    $('season-list').hidden = true;
    $('season-detail').hidden = false;
    $('det-title').textContent = yr + ' season';
    document.title = yr + ' Season Record & Roster — Downingtown East Boys Volleyball';
    var left = 3, any = false, official = false;
    function done(found) {
      if (found) any = true;
      if (--left) return;
      if (!any) { $('det-none').hidden = false; sayNone(); }
      // Everything above it is on the page now, so the address can land
      if (location.hash === '#roster' && !$('roster').hidden) $('roster').scrollIntoView();
      else openPost();
    }
    function sayNone() {
      if (official) $('det-none-t').textContent = 'Only the record is here for ' + yr + '. The match results, roster and recaps haven\'t been added.';
    }
    function record(r) { $('det-record').textContent = r.w + '–' + r.l; }

    fetchSheet('Seasons', function(err, rows) {
      var s = !err && seasonRows(rows).filter(function(r) { return r.Year.trim() === yr; })[0];
      if (!s) return;
      var rec = parseRecord(s.Record);
      if (rec) { official = true; record(rec); sayNone(); }
      var head = s.Finish || s.Notes, text = [SEASON_TEXT[yr] || '', s.Finish && s.Notes ? s.Notes + '.' : ''].filter(Boolean).join(' ');
      if (!head) return;
      $('det-finish').innerHTML = '<div class="wrap hi-fin"><h2>' + esc(head) + '</h2>' + (text ? '<p>' + esc(text) + '</p>' : '') + '</div>';
      $('det-finish').hidden = false;
    });

    fetchSeasonTab('Schedule', yr, function(err, rows) {
      if (err) { done(false); return; }
      if (!official) record(schedRecord(rows));
      var months = [];
      schedSorted(rows).forEach(function(r) {
        var d = rowDate(r), k = months[months.length - 1];
        if (!d) return;
        if (!k || k.m !== d.getMonth()) months.push(k = { m: d.getMonth(), rows: [] });
        k.rows.push('<li><span>' + d.getDate() + '</span><span><strong>' + esc(oppText(r)) + '</strong>' + (isPlayoff(r) ? '<br><small>Playoffs</small>' : isScrim(r) && resultOf(r) ? '<br><small>Scrimmage</small>' : '') + '</span>' +
          (resultOf(r) ? '<b' + (resultOf(r) === 'W' ? ' class="won"' : '') + '>' + esc(resultText(r)) + '</b>' : '<small>' + (matchOff(r) || (isScrim(r) ? 'Scrimmage' : 'No result')) + '</small>') + '</li>');
      });
      $('det-results').innerHTML = '<h2 class="h2">Every result</h2><div class="hi-months">' + months.map(function(k, i) {
        return '<div><h3>' + _MONL[k.m] + '</h3><ul>' + k.rows.join('') + '</ul>' + (i === months.length - 1 && k.rows.length < 7 ? '<img src="/assets/img/block.webp" alt="Cougars go up for a block at the net" width="900" height="1350" loading="lazy" decoding="async">' : '') + '</div>';
      }).join('') + '</div>';
      $('det-results').hidden = false;
      done(true);
    });

    var STATS = [['gp', 'GP'], ['kills', 'Kills'], ['assists', 'Assists'], ['aces', 'Aces'], ['blocks', 'Blocks'], ['digs', 'Digs']];
    function team(name, ps, stats) {
      ps.sort(function(a, b) { return (+a.jersey || 999) - (+b.jersey || 999); });
      return '<div><h2 class="h2">' + name + '</h2><table><thead><tr><th scope="col"><span class="sr">Number</span></th><th scope="col">Name</th><th scope="col">Position</th><th scope="col" class="yr">Year</th>' +
        (stats ? STATS.map(function(s) { return '<th scope="col" class="st">' + s[1] + '</th>'; }).join('') : '') + '</tr></thead><tbody>' +
        ps.map(function(p) {
          return '<tr><td>' + esc(p.jersey) + '</td><th scope="row">' + esc(p.name) + '</th><td>' + esc(p.role) + '</td><td class="yr">' + esc(p.year) + '</td>' +
            (stats ? STATS.map(function(s) { return '<td class="st">' + (p.stats ? p.stats[s[0]] : '–') + '</td>'; }).join('') : '') + '</tr>';
        }).join('') + '</tbody></table></div>';
    }
    fetchSeasonTab('Roster', yr, function(err, rows) {
      var ps = err ? [] : rows.map(csvRowToPlayer).filter(function(p) { return p.name; });
      if (!ps.length) { done(false); return; }
      var V = ps.filter(function(p) { return p.team !== 'jv'; }), J = ps.filter(function(p) { return p.team === 'jv'; }), stats = ps.some(function(p) { return p.stats; });
      $('roster').classList.toggle('has-stats', stats);
      $('roster').innerHTML = '<div class="wrap">' + (V.length ? team('Varsity', V, stats) : '') + (J.length ? team('Junior varsity', J, false) : '') + '</div>';
      $('roster').hidden = false;
      done(true);
    });

    fetchSeasonTab('News', yr, function(err, rows) {
      var posts = err ? [] : newsSorted(rows, yr);
      if (!posts.length) { done(false); return; }
      function draw(all) {
        $('det-recaps').innerHTML = '<h2 class="h2">Recaps</h2>' + (all ? posts : posts.slice(0, 6)).map(function(r) { return recapHTML(r, yr); }).join('') +
          (all || posts.length <= 6 ? '' : '<p><button type="button" class="btn btn-line" id="det-all">Show all ' + posts.length + ' posts</button></p>');
        if ($('det-all')) $('det-all').addEventListener('click', function() { draw(true); document.querySelectorAll('#det-recaps summary')[6].focus(); });
      }
      draw(location.hash.length > 1 && location.hash !== '#roster');
      $('det-recaps').hidden = false;
      done(true);
    });
  }
}());
