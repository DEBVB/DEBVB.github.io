/* Home: picks what to lead with from the time of year, then fills the page
   from the sheet. YEAR and the drawing helpers come from js/site.js. */
(function() {
  function show(id, html) { var el = $(id); if (html != null) el.innerHTML = html; el.hidden = false; }
  function hide(id) { $(id).hidden = true; }
  function btn(href, text, cls) { return '<a class="' + (cls || 'btn') + '"' + (/^http/.test(href) ? ext(href) : ' href="' + href + '"') + '>' + text + '</a>'; }
  function at(r) { var t = matchTime(r); return dayLong(rowDate(r)) + (t ? ' at ' + t : ''); }

  var REMIND_SAY = 'Remind is where we send schedule updates and announcements.';

  /** True in season, and for six weeks after the last tryout with no more coming. */
  function tryoutsOver(y) {
    var all = y.allEvents.filter(function(e) { return e.key === 'tryouts' && !e.off; });
    return y.inSeason || !eventsUpcoming(all).length && all.some(function(e) { return daysBetween(e.d, today0()) <= 45; });
  }

  /** True once the first tryout day has started, for two weeks. */
  function tryoutsBegan(y) {
    return y.allEvents.some(function(e) { return e.key === 'tryouts' && !e.off && eventPhase(e) !== 'ahead' && daysBetween(e.d, today0()) < 14; });
  }

  /** The post about a match, or undefined. Posts are often dated a day or two after it. */
  function recapOf(m) {
    function plain(s) { return String(s || '').toLowerCase().replace(/[^a-z]/g, ''); }
    var opp = plain(m.Opponent);
    return newsSorted(news || []).filter(function(r) {
      var d = newsDate(r), off = d ? Math.abs(daysBetween(rowDate(m), d)) : 99, who = plain(r.Opponent);
      return hasScore(r) && (off === 0 || off <= 2 && who && (opp.indexOf(who) === 0 || who.indexOf(opp) === 0));
    })[0];
  }

  // ── What to lead with ───────────────────────────────────────────────────────
  function lead(y) {
    var today = today0(), n = y.next, last = y.played[0], due = y.due;
    if (y.inSeason) {
      var day = n && rowDate(n) - today === 0, then = n ? 'Next up is ' + oppText(n) + ' on ' + at(n) + '.' : 'Any playoff matches go here as soon as they\'re set.';
      if (day && matchPhase(n) === 'on') {
        var here = matchWhere(n);
        return { t: oppText(n), a: (isScrim(n) ? 'Scrimmage on now' : 'On now') + (isHomeRow(n) ? ' in our gym' : '') + '<br>Started at ' + matchTime(n), b: noZip(here),
          acts: btn(DE_HUDL_URL, 'Watch live on Hudl') + (here ? btn(mapsURL(here), 'Get directions', 'link') : '') };
      }
      if (due && !day && (!n || daysBetween(rowDate(due), today) <= 1) && !(last && rowDate(last) > rowDate(due))) {
        return { t: 'Final score coming', a: capital(oppText(due)) + ', ' + dayLong(rowDate(due)), b: then,
          acts: btn('/schedule.html', 'See every result') + btn(DE_HUDL_URL, 'Watch on Hudl', 'link') };
      }
      if (last && !day && daysBetween(rowDate(last), today) <= 1) {
        var rc = recapOf(last);
        return { t: resultText(last), a: capital(oppText(last)) + ', ' + dayLong(rowDate(last)),
          b: then,
          acts: (rc && rc.Body ? btn('/news.html#' + postId(rc), 'Read the recap') : btn('/schedule.html', 'See every result')) + btn(DE_HUDL_URL, 'Watch on Hudl', 'link') };
      }
      if (n) {
        var addr = matchWhere(n), d0 = daysBetween(today, rowDate(n));
        return { t: oppText(n),
          a: (day ? (isHomeRow(n) ? 'Match day in our gym' : 'Match day') : isScrim(n) ? 'Next up is a scrimmage' : isPlayoff(n) ? 'Playoffs' : 'Next match is') + '<br>' +
             (day ? 'Today' + (matchTime(n) ? ' at ' + matchTime(n) : '') : d0 === 1 ? 'Tomorrow' + (matchTime(n) ? ' at ' + matchTime(n) : '') : at(n)),
          b: noZip(addr),
          acts: btn(DE_HUDL_URL, day ? 'Watch live on Hudl' : 'Watch on Hudl') + (addr ? btn(mapsURL(addr), 'Get directions', 'link') : '') +
            addCalHTML('Add to calendar', [calFromMatch(n)], 'link') };
      }
      if (!last) return null;
      return { t: y.last.record.w + '–' + y.last.record.l + ' this season', a: 'Last match<br>' + esc(resultText(last)) + ' ' + esc(oppText(last)),
        b: 'Any playoff matches go here as soon as they\'re set.', acts: btn('/schedule.html', 'See every result') + btn('/news.html', 'Read the recaps', 'link') };
    }

    var tr = y.events.filter(function(e) { return e.key === 'tryouts'; });
    var e = y.events.filter(function(x) { return x.key !== 'practice' && x.key !== 'meeting'; })[0];
    // Whatever families can come to next: an open gym leads until the week of
    // tryouts, or until the first match is three weeks off
    var big = tr[0] ? tr[0].d : n ? addDays(rowDate(n), -14) : null;
    if (e && e.key !== 'tryouts' && (!big || (e.d < big && daysBetween(today, big) > 7))) return leadEvent(y, e);
    if (tr.length) {
      var first = tr[0], when = placeText(first.place) + (eventTimeText(first) ? ',<br>' + eventTimeText(first) : '');
      var began = tryoutsBegan(y);
      var soon = daysBetween(today, first.d), many = tr.length > 1;
      return { t: began ? 'Tryouts are on' : soon === 0 ? 'Tryouts start today' : many ? 'Tryouts start ' + monthDay(first.d) : 'Tryouts are ' + monthDay(first.d),
        a: began ? (soon === 0 ? 'Today' : dayLong(first.d)) + ' ' + when : (many ? capital(numWord(tr.length)) + ' days ' : dayLong(first.d) + ' ') + when,
        b: 'Open to every Downingtown East student. No club experience required.',
        acts: btn(REMIND_URL, 'Join the Remind list') + btn('/events.html#tryouts', 'See tryout dates', 'link'), c: REMIND_SAY };
    }
    if (n) {
      return { t: 'Season opens ' + monthDay(rowDate(n)), a: capital(oppText(n)) + (matchTime(n) ? '<br>' + matchTime(n) : '') + (isScrim(n) ? ', scrimmage' : ''), b: noZip(matchWhere(n)),
        acts: btn('/schedule.html', 'See the schedule') + addCalHTML('Add to calendar', [calFromMatch(n)], 'link') };
    }
    return e ? leadEvent(y, e) : null;
  }

  /** "Open gym January 4", then when and where. The calendar right below has the dates after it. */
  function leadEvent(y, e) {
    var wait = daysBetween(today0(), e.d), start = eventTimes(e).start, end = eventTimes(e).end, on = eventPhase(e) === 'on';
    var more = y.events.some(function(x) { return x.key === e.key && x.name === e.name && x.d > e.d; });
    var when = on ? (end == null ? 'Started at ' + fmtClock(start) : 'Until ' + fmtClock(end)).replace(/ (?=[AP]M)/g, '\u00a0') : [wait > 1 ? _DOWL[e.d.getDay()] : dayLong(e.d), esc(eventTimeText(e)).replace(/ (?=[AP]M)/g, '\u00a0')].filter(Boolean).join(wait > 1 ? ', ' : '<br>');
    return {
      // Hard spaces keep "Open gym" and "January 4" whole when the line wraps
      t: (e.key === 'opengym' ? e.name.replace(/ /g, '\u00a0') : e.name) + ' ' + (on ? 'is\u00a0on\u00a0now' : wait === 0 ? (start >= 1020 ? 'tonight' : 'today') : wait === 1 ? 'tomorrow' : monthDay(e.d).replace(' ', '\u00a0')),
      dated: true,
      a: when + (e.place ? ' ' + esc(placeText(e.place)) : ''),
      b: [eventWho(e), e.notes ? e.notes.replace(/\s*[.!]*\s*$/, '') + '.' : ''].filter(Boolean).join(' '),
      c: REMIND_SAY,
      acts: btn(REMIND_URL, 'Join the Remind list') + (e.key === 'opengym' ? btn('/events.html#open-gym', more ? 'See every open gym' : 'See open gym details', 'link') : btn('/events.html', 'See all events', 'link'))
    };
  }

  function drawLead(y) {
    var x = lead(y), off = y.off.filter(function(e) { return daysBetween(today0(), e.d) <= 7; });
    // Someone may be planning on it, so say it's off as well as moving on to what's next
    $('now-off').textContent = offSay(off);
    $('now-off').hidden = !off.length;
    if (!x) {
      // Nothing on the calendar right after tryouts: the page's own line would still invite people to them
      if (tryoutsOver(y)) $('now-b').querySelector('.now-2').textContent = 'Tryouts are done. The first match goes here as soon as it\'s set.';
      return;
    }
    $('now-t').textContent = x.t;
    $('now-t').classList.toggle('is-long', x.t.length > 21);
    $('now-t').classList.toggle('is-dated', !!x.dated);
    $('now-t').classList.toggle('is-wide', !!x.dated && x.t.length - x.t.lastIndexOf(' ') > 11);
    $('now-b').innerHTML = '<p class="now-1">' + x.a + '</p>' + (x.b ? '<p class="now-2">' + esc(x.b) + '</p>' : '') + '<div class="acts">' + x.acts + '</div>' + (x.c ? '<p class="now-3">' + x.c + '</p>' : '');
  }

  // ── In season ───────────────────────────────────────────────────────────────
  function drawRecord(y) {
    if (!y.played.length) { hide('gym'); return; }
    var rec = schedRecord(y.rows), run = 0;
    while (y.played[run] && resultOf(y.played[run]) === 'W') run++;
    var home = y.upcoming.filter(isHomeRow)[0];
    show('gym');
    $('gym-t').innerHTML = '<p class="gym-n">' + rec.w + '–' + rec.l + '</p><h2 class="h3">' + (run > 1 ? capital(numWord(run)) + ' straight wins' : 'Our ' + y.year + ' record') + '</h2>' +
      '<p class="note">' + (home ? (home === y.next ? 'Next one\'s in our gym: ' + esc(at(home)) + ' against ' + esc(home.Opponent) + '.' : 'We\'re back in our gym on ' + esc(at(home)) + ' against ' + esc(home.Opponent) + '.')
        : y.next ? 'The last matches of the regular season are on the road.' : 'Thanks for filling the gym this season.') + '</p>' +
      '<div class="acts"><a class="link link-gold" href="/schedule.html">See the full schedule</a><a class="link" href="/events.html">Team events</a></div>';
  }

  function drawLeaders(rows) {
    var ps = rows.map(csvRowToPlayer).filter(function(p) { return p.stats && p.team === 'varsity'; });
    var top = [['kills', 'Kills'], ['assists', 'Assists'], ['digs', 'Digs']].map(function(k) {
      var best = null;
      ps.forEach(function(p) { if (p.stats[k[0]] > (best ? best.stats[k[0]] : 0)) best = p; });
      return best && { p: best, n: best.stats[k[0]], what: k[1] };
    }).filter(Boolean);
    if (!top.length) { hide('leaders'); return; }
    var gp = Math.max.apply(null, ps.map(function(p) { return p.stats.gp; }));
    $('leaders-list').innerHTML = top.map(function(x) {
      return '<li><div class="jersey" aria-hidden="true">' + esc(x.p.jersey) + '</div><div><b>' + x.n + '</b><p class="leaders-w"><strong>' + x.what + '</strong>' + esc(x.p.name) + '</p></div></li>';
    }).join('');
    $('leaders-n').textContent = 'Totals through ' + numWord(gp) + (gp === 1 ? ' match.' : ' matches.');
    show('leaders');
  }

  // ── News ────────────────────────────────────────────────────────────────────
  function dateOf(r, f) { var d = newsDate(r); return d ? f(d) : ''; }
  function drawNews(rows) {
    var posts = newsSorted(rows).filter(function(r) { return (r.ShowOnHome || '').toLowerCase() === 'yes'; });
    hide('recap'); hide('heads'); hide('posts');
    if (!YEAR.inSeason) {
      if (!posts.length) return;
      show('posts');
      $('posts-in').innerHTML = posts.slice(0, 2).map(function(r) {
        var full = paras(r.Body), text = String(r.Body || '').replace(/\s+/g, ' '), long = text.length > 380;
        return '<article><h3>' + esc(newsTitle(r)) + '</h3><small>' + dateOf(r, dayLong) + '</small>' +
          (long ? '<p>' + esc(text.slice(0, text.lastIndexOf(' ', 340))) + '…</p><p><a class="link" href="/news.html#' + postId(r) + '">Read the rest</a></p>' : full) + '</article>';
      }).join('');
      return;
    }
    // The card is about the last match played, the same one the page leads with.
    // Until its recap is up, the result comes from the schedule.
    var top = posts.filter(hasScore)[0], day = top && newsDate(top), m = YEAR.played[0], score = m && /(\d)\D+(\d)/.exec(m.Score || ''), result = false;
    if (score && !(day && daysBetween(rowDate(m), day) > 2)) {
      var own = recapOf(m);
      day = rowDate(m);
      result = posts.indexOf(own) < 0;
      top = result ? { Title: (resultOf(m) === 'W' ? 'Win ' : 'Loss ') + oppText(m), Opponent: m.Opponent, SetsDE: score[1], SetsOpp: score[2] } : own;
    }
    if (top) {
      $('recap-card').innerHTML = '<h2 class="h3">' + esc(newsTitle(top)) + '</h2>' + (day ? '<p class="recap-d">' + dayLong(day) + '</p>' : '') + setsHTML(top) +
        '<p><a class="link" href="' + (result ? '/schedule.html">See every result' : top.Body ? '/news.html#' + postId(top) + '">Read the full recap' : '/news.html">All team news') + '</a></p>';
      show('recap');
    }
    var rest = posts.filter(function(r) { return r !== top; }).slice(0, 3);
    if (rest.length) {
      show('heads', '<ul>' + rest.map(function(r) {
        var t = newsType(r), has = t !== 'info' && r.SetsDE !== '', d = newsDate(r);
        return '<li><a href="/news.html#' + postId(r) + '"><b class="' + (has ? (t === 'win' ? 'won' : '') : 'is-date') + '">' +
          (has ? esc(r.SetsDE) + '–' + esc(r.SetsOpp) : d ? _MONS[d.getMonth()] + ' ' + d.getDate() : 'News') + '</b><strong>' + esc(newsTitle(r)) + '</strong><small>' + (has ? dateOf(r, dayLong) : 'Team news') + '</small></a></li>';
      }).join('') + '</ul>');
    }
  }

  // ── Between seasons: the calendar ───────────────────────────────────────────
  function drawAhead(y) {
    var list = eventsSorted(y.events.concat(y.upcoming.map(eventFromMatch).filter(Boolean), y.off));
    // Five weeks with something on are enough here; Events has the rest
    var weeks = [];
    list = list.filter(function(e) {
      var w = _monday(e.d).getTime();
      if (weeks.indexOf(w) < 0) { if (weeks.length === 5) return false; weeks.push(w); }
      return true;
    });
    if (!list.length) { hide('ahead'); return; }
    var looks = {}; list.forEach(function(e) { if (!e.off) looks[e.key] = true; });
    var keys = [[looks.opengym && looks.clinic ? 'Open gyms and clinics' : looks.clinic ? 'Clinic' : 'Open gym', 'royal', looks.opengym || looks.clinic], ['Tryouts', 'gold', looks.tryouts],
      [looks.practice && looks.meeting ? 'Practice and meetings' : looks.practice ? 'Practice' : looks.meeting ? 'Meetings' : 'Other dates', 'line', looks.practice || looks.meeting || looks.fundraiser || looks.other]];
    var html = '<div class="keys">' + keys.map(function(k) { return k[2] ? '<span><i class="k-' + k[1] + '"></i>' + k[0] + '</span>' : ''; }).join('') + '</div>' +
      calendarHTML(list.map(function(e) { return { d: e.d, name: e.name, look: eventLook(e), sub: '<span>' + esc(e.off || eventStartText(e)) + '</span>' }; }), { onlyBusy: true });

    // Phones: day tiles, grouped by month and kind
    var phone = '', month = null, prev = null, set = [];
    function flush() {
      if (!set.length) return;
      var days = [];
      set.forEach(function(e) { if (!days.length || days[days.length - 1] - e.d !== 0) days.push(e.d); });
      phone += '<div class="tiles-g"><div class="tiles">' + days.map(function(d) { return tileHTML(d, eventLook(set[0])); }).join('') + '</div>' +
        '<p>' + eventGroups(set).map(function(g) {
          var e = g[0], name = e.key === 'tryouts' && g.length > 1 ? 'Tryouts' : e.name, on = g.length < days.length ? ', ' + monthDay(e.d) : '';
          return '<strong>' + esc(name + on) + '</strong>' + esc(e.off || [eventTimeText(e), placeText(e.place)].filter(Boolean).join(' ')) + (e.notes ? '. ' + esc(e.notes) : '');
        }).join('</p><p>') + '</p></div>';
      set = [];
    }
    list.forEach(function(e) {
      if (set.length && (e.d.getMonth() !== month || eventLook(e) !== eventLook(set[0]))) flush();
      if (prev) {
        var from = addDays(_monday(prev), 7), to = _monday(e.d);
        if (daysBetween(from, to) >= 14) { flush(); phone += '<p class="ag-gap">' + monthDay(from) + ' to ' + monthDay(addDays(to, -2)) + ': more dates go here as soon as they\'re set.</p>'; }
      }
      if (e.d.getMonth() !== month) { month = e.d.getMonth(); phone += '<h3 class="ag-m">' + _MONL[month] + '</h3>'; }
      set.push(e); prev = e.d;
    });
    flush();
    $('ahead-in').innerHTML = html + '<div class="agenda">' + phone + '</div>';
    $('ahead-cal').innerHTML = addCalHTML('Add to calendar', list.filter(function(e) { return !e.off; }).map(calFromEvent), 'btn btn-line');
    show('ahead');
  }

  // ── Between seasons: last season, match by match ────────────────────────────
  function drawSeason(y) {
    var s = y.last;
    if (!s || !(s.record.w + s.record.l)) { hide('season'); return; }
    var text = SEASON_TEXT[s.year] || (s.row.Finish ? 'The Cougars finished ' + s.year + ' with ' + s.record.w + ' wins and ' + s.record.l + ' losses. ' + s.row.Finish + '.' : '');
    $('season-t').innerHTML = '<p class="season-n">' + s.record.w + '–' + s.record.l + '</p><h2 class="h2">' + esc(s.row.Notes || 'The ' + s.year + ' season') + '</h2>' +
      (text ? '<p class="note">' + esc(text) + '</p>' : '') + '<a class="link link-gold" href="' + (s.live ? '/schedule.html' : '/history.html?season=' + s.year) + '">Look back at ' + s.year + '</a>';
    show('season');

    var ms = s.matches, box = $('chart');
    if (ms.length < 3) { box.hidden = true; return; }
    box.hidden = false;
    function sets(r) { var m = /(\d)\D+(\d)/.exec(r.Score || ''); return m ? Math.min(3, Math.max(1, Math.abs(m[1] - m[2]))) : 1; }
    var months = [];
    ms.forEach(function(r) { var m = rowDate(r).getMonth(), k = months[months.length - 1]; if (k && k[0] === m) k[1]++; else months.push([m, 1]); });
    var arrow = function(d, label, id) { return '<button type="button" class="chart-mv" id="' + id + '" aria-label="' + label + '"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="' + d + '"/></svg></button>'; };
    box.innerHTML = '<div class="chart-w"><h3>Match by match</h3><p>Up is a win and down is a loss. Taller bars mean a wider margin in sets.</p></div>' +
      '<div class="chart-b" role="group" aria-label="Every ' + s.year + ' match, pick one to see the result" style="--n:' + ms.length + '">' + ms.map(function(r, i) {
        var bar = '<i style="--h:' + sets(r) + '"></i>', w = resultOf(r) === 'W', say = monthDay(rowDate(r)) + ', ' + oppText(r) + ', ' + resultText(r).toLowerCase();
        return '<button type="button" data-m="' + i + '" aria-pressed="false" aria-label="' + esc(say) + '" title="' + esc(say) + '"><span class="up">' + (w ? bar : '') + '</span><span class="dn">' + (w ? '' : bar) + '</span></button>';
      }).join('') + months.map(function(m) { return '<em style="grid-column:span ' + m[1] + '">' + (m[1] > 1 ? _MONL[m[0]] : _MONS[m[0]]) + '</em>'; }).join('') + '</div>' +
      '<div class="chart-p">' + arrow('M15 5l-7 7 7 7', 'Match before', 'm-prev') + '<div aria-live="polite"><b></b><strong></strong><span></span></div>' + arrow('M9 5l7 7-7 7', 'Match after', 'm-next') + '</div>';
    var at = ms.length - 1, out = box.querySelector('.chart-p > div').children, bars = box.querySelectorAll('[data-m]');
    for (var i = ms.length - 1; i >= 0; i--) if (resultOf(ms[i]) === 'W') { at = i; break; }
    function pick(n) {
      bars[at].setAttribute('aria-pressed', 'false');
      at = Math.max(0, Math.min(ms.length - 1, n));
      bars[at].setAttribute('aria-pressed', 'true');
      var r = ms[at];
      out[0].textContent = resultText(r); out[1].textContent = oppText(r); out[2].textContent = dayLong(rowDate(r));
      $('m-prev').disabled = at === 0; $('m-next').disabled = at === ms.length - 1;
    }
    pick(at);
    box.querySelector('.chart-b').addEventListener('click', function(e) { var b = e.target.closest('[data-m]'); if (b) pick(+b.getAttribute('data-m')); });
    $('m-prev').addEventListener('click', function() { pick(at - 1); });
    $('m-next').addEventListener('click', function() { pick(at + 1); });
  }

  function drawSeniors(rows, year, live) {
    var list = rows.map(csvRowToPlayer).filter(function(p) { return p.team === 'varsity' && p.year === 'Senior' && p.name; })
      .sort(function(a, b) { return (+a.jersey || 999) - (+b.jersey || 999); });
    if (!list.length) { hide('seniors'); return; }
    $('seniors-n').textContent = list.length === 1 ? 'One varsity senior played a last season for East in ' + year + '.' : capital(numWord(list.length)) + ' varsity seniors played their last season for East in ' + year + '.';
    $('seniors-a').textContent = 'See the ' + year + ' roster';
    $('seniors-a').href = live ? '/roster.html' : '/history.html?season=' + year + '#roster';
    $('seniors-list').innerHTML = list.map(function(p) {
      return '<li><div class="jersey" aria-hidden="true">' + esc(p.jersey) + '</div><strong>' + twoLines(p.name) + '</strong><small>' + esc(p.role) + '</small></li>';
    }).join('');
    show('seniors');
  }

  // ── Put it together ─────────────────────────────────────────────────────────
  var news = null;
  onYear(function(y) {
    heroPicture(y.inSeason ? 'on' : 'off');
    drawLead(y);
    // Ask for players until tryouts are over, then point to the clinics
    var first = y.events.filter(function(e) { return e.key === 'tryouts'; })[0];
    var over = tryoutsOver(y);
    $('cta-play').hidden = over; $('cta-train').hidden = !over;
    if (first) $('cta-when').textContent = tryoutsBegan(y) ? 'Tryouts are on now.' : 'Tryouts start ' + monthDay(first.d) + '.';
    ['gym', 'leaders', 'ahead', 'season', 'seniors'].forEach(hide);
    if (y.inSeason) {
      drawRecord(y);
      fetchSheet('Roster', function(err, rows) { if (!err && YEAR.inSeason) drawLeaders(rows); });
    } else {
      drawAhead(y);
      drawSeason(y);
      if (y.last) {
        var yr = y.last.year, live = y.last.live;
        (live ? function(fn) { fetchSheet('Roster', fn); } : function(fn) { fetchSeasonTab('Roster', yr, fn); })(function(err, rows) {
          if (!err && !YEAR.inSeason) drawSeniors(rows, yr, live);
        });
      }
    }
    if (news) drawNews(news);
    if (y.last && !y.last.live) {
      $('pf-last-season-key').textContent = y.last.year + ' season';
      $('pf-last-season-val').textContent = [y.last.row.Record, y.last.row.Finish].filter(Boolean).join(', ');
      $('pf-last-season').hidden = !$('pf-last-season-val').textContent;
    }
  });
  onSheet('Roster', function(err, rows) { if (YEAR.inSeason) drawLeaders(rows); });
  watchSheet('News', function(err, rows) { if (err) return; news = rows; if (YEAR.ready) { drawLead(YEAR); drawNews(rows); } });

  // ── All photos ──────────────────────────────────────────────────────────────
  // Two shots where gym light turns our bleachers green stay out of the wall
  var OFF_COLOR = /\/(VB1|IMG_1446)\./i;
  $('photos-all').addEventListener('click', function() {
    var b = this, box = $('more-photos'), open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open);
    b.textContent = open ? 'Show fewer photos' : 'See all photos';
    box.hidden = !open;
    if (!open || box.children.length) return;
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/photos/photos.json', true);
    xhr.onload = xhr.onerror = function() {
      var list = [];
      try { list = JSON.parse(xhr.responseText); } catch (e) {}
      list = list.filter(function(p) { return !OFF_COLOR.test(p.src); });
      if (!list.length) { b.outerHTML = '<a class="link link-gold"' + ext('https://instagram.com/deastboysvb') + '>See more photos on Instagram</a>'; return; }
      box.innerHTML = list.map(function(p) { return '<img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" loading="lazy" decoding="async">'; }).join('');
    };
    xhr.send();
  });
}());
