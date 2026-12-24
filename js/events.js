/* Events: the Events tab and every match, together. The page rebuilds itself
   from today's date, so finished events drop out and the next one moves up. */
(function() {
  var matches = null, extras = null;   // null = that tab hasn't reported yet
  var failed = {}, all = [], filter = 'all', view = 'list', month = null;

  // ── Filters. Links like /events.html#open-gym open one kind ─────────────────
  function hashToKey(hash) {
    var h = (hash || '').replace(/^#/, '').toLowerCase().replace(/[^a-z]/g, '');
    if (!h) return 'all';
    for (var i = 0; i < EVENT_TYPES.length; i++) {
      var t = EVENT_TYPES[i], th = t.hash.replace(/-/g, '');
      // accept singular/plural either way: #tryout, #open-gyms, #meeting …
      if (h === th || h + 's' === th || h === th + 's' || h === t.key) return t.key;
    }
    return 'all';
  }
  function typeOf(key) { return EVENT_TYPES.filter(function(t) { return t.key === key; })[0]; }

  function drawChips() {
    var have = {};
    all.forEach(function(e) { have[e.key] = true; });
    var list = EVENT_TYPES.filter(function(t) { return have[t.key] || t.key === filter; });
    $('ev-chips').innerHTML = !all.length && filter === 'all' ? '' : [{ key: 'all', chip: 'All' }].concat(list).map(function(t) {
      return '<button type="button" data-key="' + t.key + '" aria-pressed="' + (t.key === filter) + '">' + t.chip + '</button>';
    }).join('');
  }
  $('ev-chips').addEventListener('click', function(e) {
    var b = e.target.closest('[data-key]');
    if (!b) return;
    filter = b.getAttribute('data-key');
    var t = typeOf(filter);
    try { history.replaceState(null, '', t ? '#' + t.hash : location.pathname + location.search); } catch (err) {}
    draw();
    var again = $('ev-chips').querySelector('[data-key="' + filter + '"]');
    if (again) again.focus();
  });
  window.addEventListener('hashchange', function() { filter = hashToKey(location.hash); draw(); });

  // ── List or month ───────────────────────────────────────────────────────────
  function setView(v) {
    view = v;
    $('ev-view-list').setAttribute('aria-pressed', v === 'list');
    $('ev-view-month').setAttribute('aria-pressed', v === 'month');
    $('ev-list-view').hidden = v !== 'list';
    $('ev-month-view').hidden = v !== 'month';
    draw();
  }
  $('ev-view-list').addEventListener('click', function() { setView('list'); });
  $('ev-view-month').addEventListener('click', function() { setView('month'); });

  // ── Wording ─────────────────────────────────────────────────────────────────
  function timePlace(e) { return [eventTimeText(e), placeText(e.place)].filter(Boolean).join(' '); }
  function stop(s) { return s && !/[.!?]$/.test(s) ? s + '.' : s; }
  function directions(e) {
    if (e.key === 'match' && !e.address) return '';
    return '<a class="link"' + ext(mapsURL(e.address || DE_GYM_ADDRESS)) + '>Get directions</a>';
  }
  function alsoOn(g) {
    var rest = g.slice(1);
    if (!rest.length) return '';
    var shown = rest.slice(0, 6).map(function(e) { return rest.length < 4 ? dayLong(e.d) : monthDay(e.d); });
    if (rest.length > 6) shown.push(numWord(rest.length - 6) + ' more');
    return 'Also on ' + andList(shown) + ', same time and place.';
  }

  function nextHTML(g) {
    var e = g[0], on = eventPhase(e) === 'on', days = daysBetween(today0(), e.d), when = days === 0 ? 'today' : days === 1 ? 'tomorrow' : dayLong(e.d);
    var lead = on ? 'On now' : e.key === 'match' ? capital(when) : g.length > 1 ? 'Next one is ' + when : capital(when);
    return '<section class="wrap ev-next"><div class="ev-next-in"><div class="ev-next-t"><h2 class="big">' + esc(e.name) + '</h2>' +
      '<p class="ev-when">' + lead + (timePlace(e) ? '<br>' + (on && e.key === 'match' ? 'Started at ' : '') + esc(timePlace(e)) : '') + '</p>' +
      ([e.key === 'match' ? e.address : '', eventWho(e), e.notes, alsoOn(g)].filter(Boolean).length
        ? '<p class="ev-also">' + [e.key === 'match' ? stop(e.address) : '', eventWho(e), stop(e.notes), alsoOn(g)].filter(Boolean).map(esc).join(' ') + '</p>' : '') +
      '<div class="acts">' + addCalHTML('Add to calendar', g.slice(on ? 1 : 0).map(calFromEvent)) + directions(e) +
      (e.key === 'match' ? '<a class="link"' + ext(DE_HUDL_URL) + '>Watch ' + (on ? 'live ' : '') + 'on Hudl</a>' : '') + '</div></div>' +
      '<img src="/assets/img/five.webp" alt="Five Cougars pose arm in arm in the gym" width="1300" height="867" decoding="async"></div></section>';
  }

  function tryoutsHTML(g) {
    var m = g[0].d.getMonth(), same = g.every(function(e) { return e.d.getMonth() === m; });
    var times = g.every(function(e) { return timePlace(e) === timePlace(g[0]); });
    return '<section class="on-gold"><div class="wrap try-in"><div class="try-t"><h2>' + (same ? _MONL[m] + '<br>tryouts' : 'Tryouts') + '</h2>' +
      '<strong>' + esc(times ? timePlace(g[0]) : placeText(g[0].place)) + '</strong>' +
      '<p>' + (g[0].notes ? esc(stop(g[0].notes)) + ' ' : '') + 'Open to every Downingtown East student. No club experience required.</p>' +
      '<div class="acts">' + addCalHTML(g.length > 1 ? 'Add ' + (g.length === 2 ? 'both' : 'all ' + numWord(g.length)) + ' days' : 'Add to calendar', g.map(calFromEvent), 'btn btn-navy') +
      '<a class="link"' + ext(REMIND_URL) + '>Join the Remind list</a></div></div>' +
      '<ul class="try-d' + (g.length > 3 ? ' is-many' : '') + '">' + g.map(function(e) {
        return '<li>' + (daysBetween(today0(), e.d) === 0 ? 'Today' : _DOWL[e.d.getDay()]) + (same ? '' : ', ' + _MONL[e.d.getMonth()]) + '<b>' + e.d.getDate() + '</b>' + (times ? '' : '<small>' + esc(eventTimeText(e)) + '</small>') + '</li>';
      }).join('') + '</ul></div></section>';
  }

  /** told: the page already says who open gym is for, above this row. */
  function rowHTML(g, told) {
    var e = g[0], who = told ? '' : eventWho(e);
    if (e.off) {
      return '<article class="ev-row is-off"><div><b>' + monthDay(e.d) + '</b>' + _DOWL[e.d.getDay()] + '</div><div><h3>' + esc(e.name) + '</h3><p>' +
        [e.off + (g.length > 1 ? ', and also on ' + andList(g.slice(1).map(function(x) { return monthDay(x.d); })) : '') + '.', stop(e.notes)].filter(Boolean).map(esc).join(' ') + '</p></div></article>';
    }
    return '<article class="ev-row"><div><b>' + monthDay(e.d) + '</b>' + _DOWL[e.d.getDay()] + '</div><div><h3>' + esc(e.name) + '</h3><p>' +
      [stop(timePlace(e)), who, stop(e.notes), alsoOn(g)].filter(Boolean).map(esc).join(' ').replace(/\.$/, g.length > 1 || who || e.notes ? '.' : '') + '</p></div>' +
      '<div class="acts">' + (e.key === 'match' && e.row && !isHomeRow(e.row) && e.address ? '<a class="link"' + ext(mapsURL(e.address)) + '>Directions</a>' : '') + addCalHTML('Add to calendar', g.map(calFromEvent), 'link') + '</div></article>';
  }

  function drawList(list) {
    var ahead = eventsUpcoming(list, true), real = ahead.filter(function(e) { return !e.off; })[0];
    // What was called off before the next real event is said at the top; the rest keep their row
    var early = ahead.filter(function(e) { return e.off && (!real || eventSortValue(e) <= eventSortValue(real)); });
    var up = eventGroups(ahead.filter(function(e) { return early.indexOf(e) < 0; }));
    var html = early.length ? '<div class="wrap ev-off"><p class="off-say">' + esc(offSay(early)) + '</p></div>' : '';
    if (!up.length) {
      var t = typeOf(filter), any = eventsUpcoming(all).length;
      html += '<div class="wrap ev-say"><p class="note" role="status">' + (t ? 'No ' + t.chip.toLowerCase() + ' on the calendar right now.' : 'Nothing is on the calendar right now.') +
        ' New dates go here as soon as they\'re set, and out on Remind.</p><div class="acts"><a class="btn"' + ext(REMIND_URL) + '>Join the Remind list</a>' +
        (t && any ? '<button type="button" class="link" id="ev-all">Show every event</button>' : '<a class="link" href="/schedule.html">See the match schedule</a>') + '</div></div>';
    } else {
      var trial = up.filter(function(g) { return g[0].key === 'tryouts' && !g[0].off; })[0];
      var first = up[0] === trial ? null : up[0];
      html += (first ? nextHTML(first) : '') + (trial ? tryoutsHTML(trial) : '');
      var rest = up.filter(function(g) { return g !== first && g !== trial; });
      if (rest.length) html += '<section class="wrap ev-rest"><h2 class="h2">After that</h2>' + rest.map(function(g) { return rowHTML(g, !!first && !!eventWho(first[0])); }).join('') + '</section>';
    }
    $('ev-list').innerHTML = html;
    var b = $('ev-all');
    if (b) b.addEventListener('click', function() { $('ev-chips').querySelector('[data-key="all"]').click(); });

    var past = eventsSorted(list.filter(function(e) { return eventPhase(e) === 'over'; })).reverse().slice(0, 30);
    $('ev-past').hidden = !past.length;
    $('ev-past-list').innerHTML = past.map(function(e) {
      return '<li><b>' + dayLong(e.d) + '</b><span>' + esc([e.name + (e.result || e.off ? ', ' + (e.result || e.off).toLowerCase() : ''), e.notes].filter(Boolean).join('. ')) + '</span></li>';
    }).join('');
  }

  // ── Month ───────────────────────────────────────────────────────────────────
  function first(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
  function drawMonth(list) {
    var today = today0(), up = eventsUpcoming(list)[0];
    if (!month) month = first(up ? up.d : today);
    var lo = first(today), hi = first(today);
    all.forEach(function(e) { if (first(e.d) < lo) lo = first(e.d); if (first(e.d) > hi) hi = first(e.d); });
    $('ev-prev').disabled = month <= lo;
    $('ev-later').disabled = month >= hi;
    $('ev-month-t').textContent = _MONL[month.getMonth()] + ' ' + month.getFullYear();

    var by = {}, here = eventsSorted(list.filter(function(e) { return first(e.d) - month === 0; }));
    here.forEach(function(e) { (by[e.d.getDate()] = by[e.d.getDate()] || []).push(e); });
    var html = '', n = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    for (var c = -month.getDay(); c < n; c += 7) {
      html += '<tr>';
      for (var k = 0; k < 7; k++) {
        var day = c + k + 1;
        if (day < 1 || day > n) { html += '<td class="out"></td>'; continue; }
        var ev = by[day], isToday = new Date(month.getFullYear(), month.getMonth(), day) - today === 0;
        html += '<td class="' + (ev ? 'is-on has-' + eventLook(ev.filter(function(e) { return !e.off; })[0] || ev[0]) : '') + (isToday ? ' is-today' : '') + '"><b>' + day + '</b>' + (ev || []).map(function(e) {
          return '<span class="mon-e is-' + eventLook(e) + '"><b>' + esc(e.name) + '</b><small>' + esc(e.result || e.off || eventStartText(e)) + '</small></span>';
        }).join('') + '</td>';
      }
      html += '</tr>';
    }
    $('ev-grid').innerHTML = '<table class="mon"><thead><tr>' + _DOWL.map(function(d) { return '<th scope="col" abbr="' + d + '">' + d.slice(0, 1) + '<span>' + d.slice(1) + '</span></th>'; }).join('') + '</tr></thead><tbody>' + html + '</tbody></table>' +
      (here.length ? agendaHTML(here.map(function(e) { return { d: e.d, name: e.name, look: eventLook(e), sub: '<span>' + esc(e.result || e.off || timePlace(e)) + '</span>' }; }))
        : '<p class="ev-none">Nothing on the calendar this month yet.</p>');
  }
  function step(n) { month = new Date(month.getFullYear(), month.getMonth() + n, 1); draw(); }
  $('ev-prev').addEventListener('click', function() { step(-1); });
  $('ev-later').addEventListener('click', function() { step(1); });

  // ── Draw ────────────────────────────────────────────────────────────────────
  function draw() {
    if (matches === null || extras === null) return;
    if (failed.Schedule && failed.Events) {
      $('ev-list').innerHTML = '<div class="wrap ev-say"><p class="note" role="status">Could not load the events. Check your connection and try again.</p></div>';
      return;
    }
    all = matches.concat(extras);
    drawChips();
    var list = filter === 'all' ? all : all.filter(function(e) { return e.key === filter; });
    if (view === 'month') drawMonth(list); else drawList(list);
  }
  filter = hashToKey(location.hash);
  watchSheet('Schedule', function(err, rows) { failed.Schedule = !!err; matches = err ? [] : rows.map(eventFromMatch).filter(Boolean); draw(); });
  watchSheet('Events', function(err, rows) { failed.Events = !!err; extras = err ? [] : rows.map(eventFromRow).filter(Boolean); draw(); });
}());
