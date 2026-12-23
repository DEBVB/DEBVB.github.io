/* =============================================================================
   Shared by every page: menu, the running bar, calendars, set scores and
   "Add to calendar". Reads the Google Sheet through js/sheets.js.
   ========================================================================== */

var REMIND_URL   = 'https://www.remind.com/join/boysdevb';
var CLINICS_URL  = 'https://debvb.github.io/devbclinics/';
var MAXPREPS_URL = 'https://www.maxpreps.com/pa/exton/downingtown-east-cougars/volleyball/boys/';

/* A sentence about a finished season, for the home page and History. Optional:
   a season without one shows the Finish column of the Seasons tab instead. */
var SEASON_TEXT = {
  2026: 'In 2026 the Cougars finished 16th of 29 teams in District 1 and played their first district playoff match.'
};

function $(id) { return document.getElementById(id); }
function mapsURL(addr) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(addr); }
/** An address without its ZIP code, for reading rather than driving. */
function noZip(a) { return String(a || '').replace(/,?\s*\d{5}(-\d{4})?\s*$/, ''); }
function ext(href) { return ' href="' + esc(href) + '" target="_blank" rel="noopener noreferrer"'; }
/** ['a','b','c'] → "a, b and c" */
function andList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
var _NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
function numWord(n) { return _NUMS[n] || String(n); }
function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
/** Sheet text → paragraphs, one per line. */
function paras(text) {
  return String(text || '').split(/\n+/).map(function(p) { return p.trim(); }).filter(Boolean)
    .map(function(p) { return '<p>' + esc(p) + '</p>'; }).join('');
}
var PLUS = '<svg class="plus" viewBox="0 0 22 22" aria-hidden="true"><path d="M2 11h18"/><path class="v" d="M11 2v18"/></svg>';

// ── Menu ──────────────────────────────────────────────────────────────────────
(function() {
  var y = $('footer-year'), btn = $('menu-btn'), menu = $('menu');
  if (y) y.textContent = new Date().getFullYear();
  function set(open) {
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Close' : 'Menu';
  }
  btn.addEventListener('click', function() { set(!menu.classList.contains('open')); });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); btn.focus(); }
  });
}());

// ── Where we are in the year ──────────────────────────────────────────────────
/*
   YEAR is what the bar and the home page are drawn from:
     rows      the live Schedule tab ([] between seasons)
     events    upcoming rows of the Events tab
     inSeason  true from a week before the first match to a week after the last
     next      the next unplayed match, or null
     last      { year, rows, record, finish, notes }: this season once it has
               results, else the newest archived one; null when there is none
     ready     false until everything needed for the current state has arrived
   onYear(fn) runs fn now if it can, and again whenever fresher data lands.
*/
var YEAR = { rows: null, events: null, seasons: null, archive: null, ready: false };
var _yearFns = [];
function onYear(fn) { _yearFns.push(fn); if (YEAR.ready) fn(YEAR); }

function _setYear() {
  var y = YEAR;
  if (y.rows === null || y.events === null) return;
  var up = schedUpcoming(y.rows), played = schedPlayed(y.rows), today = today0();
  var begun = y.rows.some(function(r) { var d = rowDate(r); return d && d <= today; });
  y.upcoming = up;
  y.next = up[0] || null;
  y.played = played.filter(function(r) { return !isScrim(r); });
  y.year = schedYear(y.rows);
  y.inSeason = y.next ? begun || daysBetween(today, rowDate(y.next)) <= 7
                      : played.length > 0 && daysBetween(rowDate(played[0]), today) <= 7;

  function seasonRow(yr) { return seasonRows(y.seasons).filter(function(s) { return +s.Year === +yr; })[0] || {}; }
  y.last = null;
  if (y.played.length) {
    y.last = { year: y.year, rows: y.rows, row: seasonRow(y.year), live: true };
  } else {
    if (y.seasons === null) return;
    var top = seasonRows(y.seasons)[0];
    if (top) {
      if (y.archive === null) { _loadArchive(top.Year.trim()); return; }
      y.last = { year: +top.Year, rows: y.archive, row: top, live: false };
    }
  }
  if (y.last) {
    var rec = parseRecord(y.last.row.Record);
    y.last.matches = recordMatches(y.last.rows, rec);
    y.last.record = rec || schedRecord(y.last.matches);
  }
  y.ready = true;
  _yearFns.forEach(function(fn) { fn(y); });
}

function _loadArchive(yr) {
  if (_loadArchive.asked) return;
  _loadArchive.asked = true;
  fetchSeasonTab('Schedule', yr, function(err, rows) { YEAR.archive = err ? [] : rows; _setYear(); });
}

fetchSheet('Schedule', function(err, rows) { YEAR.rows = err ? [] : rows; YEAR.failed = !!err; _setYear(); });
fetchSheet('Events', function(err, rows) {
  YEAR.allEvents = err ? [] : rows.map(eventFromRow).filter(Boolean);
  YEAR.events = eventsUpcoming(YEAR.allEvents);
  _setYear();
});
fetchSheet('Seasons', function(err, rows) { YEAR.seasons = err ? [] : rows; _setYear(); });

// ── Running bar ───────────────────────────────────────────────────────────────
(function() {
  var track = $('bar-track'), prev = $('bar-prev'), next = $('bar-next'), bar = $('bar');

  function cell(o) {
    return '<a class="bar-c' + (o.next ? ' is-next' : '') + '" href="' + o.href + '">' +
      '<span class="bar-d">' + (o.next ? (o.d - today0() === 0 ? 'Today, ' + _MONS[o.d.getMonth()] + ' ' + o.d.getDate() : dayShort(o.d) + ', next') : dayShort(o.d)) + '</span>' +
      '<span class="bar-o">' + esc(o.name) + '</span>' +
      '<span class="bar-r' + (o.won ? ' won' : '') + '">' + (o.line ? esc(o.line) : '&nbsp;') + '</span></a>';
  }
  function matchCell(r, href) {
    return { d: rowDate(r), t: rowDate(r).getTime() + (matchMins(r) || 0) * 60000, name: oppText(r), won: resultOf(r) === 'W', href: href, up: !r.Result && rowDate(r) >= today0(),
      line: resultText(r) || (isScrim(r) ? 'Scrimmage' : [isPlayoff(r) ? 'Playoffs' : '', matchTime(r)].filter(Boolean).join(', ')) };
  }

  onYear(function(y) {
    var dated = function(r) { return !!rowDate(r); }, cells;
    if (y.inSeason) {
      cells = schedSorted(y.rows).filter(dated).map(function(r) { return matchCell(r, '/schedule.html'); });
    } else {
      // Between seasons: only what is coming. Results stay up for the first
      // month after the last match, then live on History.
      var ms = y.last && y.last.live ? y.last.matches : [];
      cells = ms.length && daysBetween(rowDate(ms[ms.length - 1]), today0()) <= 31 ? ms.map(function(r) { return matchCell(r, '/schedule.html'); }) : [];
      var ahead = y.events.map(function(e) {
        return { d: e.d, t: eventSortValue(e), name: e.name, line: eventStartText(e), href: '/events.html', up: true };
      }).concat(y.upcoming.map(function(r) { return matchCell(r, '/schedule.html'); }));
      ahead.sort(function(a, b) { return a.t - b.t; });
      cells = cells.concat(ahead);
    }
    // With little on the calendar, links to the main pages fill the bar
    var links = [['/schedule.html', 'Matches', 'Schedule and scores', 'Home and away'], ['/events.html', 'Coming up', 'Open gyms and tryouts', 'All events'],
      ['/history.html', 'Every season', 'Records and results', 'Program history']].slice(0, cells.length ? Math.max(0, 5 - cells.length) : 3).map(function(l) {
        return '<a class="bar-c" href="' + l[0] + '"><span class="bar-d">' + l[1] + '</span><span class="bar-o">' + l[2] + '</span><span class="bar-r">' + l[3] + '</span></a>';
      }).join('');
    if (!cells.length) {
      track.innerHTML = links;
    } else {
      var n = -1;
      cells.forEach(function(c, i) { if (n < 0 && c.up) { n = i; c.next = true; } });
      track.innerHTML = cells.map(cell).join('') + links;
      // Start with the next date in view and what came just before it
      var at = n < 0 ? cells.length - 1 : Math.max(0, n - (track.clientWidth > 700 ? 2 : 1));
      var el = track.children[at];
      track.style.scrollBehavior = 'auto';
      track.scrollLeft = el.offsetLeft;
      track.style.scrollBehavior = '';
    }
    bar.removeAttribute('aria-busy');
    ends();
  });

  function ends() {
    prev.disabled = track.scrollLeft < 4;
    next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4;
  }
  function move(dir) {
    var smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: dir * Math.max(170, track.clientWidth * .5), behavior: smooth ? 'smooth' : 'auto' });
  }
  prev.addEventListener('click', function() { move(-1); });
  next.addEventListener('click', function() { move(1); });
  track.addEventListener('scroll', ends, { passive: true });
  window.addEventListener('resize', ends);
}());

// ── Calendar ──────────────────────────────────────────────────────────────────
/*
   calendarHTML(items, opts) draws one row a week, Monday to Saturday (Sunday
   joins when something is on it). items: { d, name, look, sub }, where look is
   'home' | 'open' | 'gold' | 'line' and sub is ready-made HTML.
   opts.onlyBusy leaves out empty weeks; opts.maxWeeks stops early.
*/
function _dayKey(d) { return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate(); }
function _monday(d) { return addDays(d, -((d.getDay() + 6) % 7)); }

function calendarHTML(items, opts) {
  opts = opts || {};
  if (!items.length) return '';
  var by = {}, sunday = false, first = items[0].d, last = items[0].d;
  items.forEach(function(x) {
    (by[_dayKey(x.d)] = by[_dayKey(x.d)] || []).push(x);
    if (x.d.getDay() === 0) sunday = true;
    if (x.d < first) first = x.d;
    if (x.d > last) last = x.d;
  });
  var cols = sunday ? 7 : 6, today = today0(), html = '', shown = 0, gapFrom = null, named = null;
  for (var w = _monday(first); w <= last; w = addDays(w, 7)) {
    var busy = false, k;
    for (k = 0; k < cols; k++) if (by[_dayKey(addDays(w, k))]) busy = true;
    if (!busy && opts.onlyBusy) { gapFrom = gapFrom || w; continue; }
    if (opts.maxWeeks && shown >= opts.maxWeeks) break;
    if (gapFrom) {
      if (daysBetween(gapFrom, w) >= 14) {
        html += '<tr><td colspan="' + cols + '" class="cal-gap">' + monthDay(gapFrom) + ' to ' + monthDay(addDays(w, -2)) +
          ': more dates go here as soon as they\'re set.</td></tr>';
      }
      gapFrom = null; named = null;
    }
    html += '<tr>';
    for (k = 0; k < cols; k++) {
      var d = addDays(w, k), list = by[_dayKey(d)], num = d.getDate();
      // Name the month on the first box of the calendar and of each new month
      if (named !== d.getMonth()) { num = _MONL[d.getMonth()] + ' ' + num; named = d.getMonth(); }
      var cls = (_dayKey(d) === _dayKey(today) ? ' is-today' : '');
      if (!list) { html += '<td' + (cls ? ' class="' + cls.trim() + '"' : '') + '><span class="cal-n">' + num + '</span></td>'; continue; }
      cls = 'is-on is-' + list[0].look + cls + (list.length > 1 ? ' cal-many' : '');
      html += '<td class="' + cls + '"><div class="cal-in"><span class="cal-n">' + num + '</span><span>' + list.map(function(x) {
        return '<span class="cal-e"><span class="cal-t">' + esc(x.name) + '</span><span class="cal-s">' + x.sub + '</span></span>';
      }).join('') + '</span></div></td>';
    }
    html += '</tr>';
    shown++;
  }
  return '<div class="cal-box"><table class="cal"><thead><tr>' +
    ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].slice(0, cols).map(function(n) { return '<th scope="col">' + n + '</th>'; }).join('') +
    '</tr></thead><tbody>' + html + '</tbody></table></div>';
}

/** How an event is colored: gold tryouts, royal home matches and gyms, outlined for the rest. */
function eventLook(e) {
  return e.key === 'tryouts' ? 'gold' : e.key === 'opengym' || e.key === 'clinic' ? 'open' : e.key === 'match' && isHomeRow(e.row) ? 'home' : 'line';
}

/** The matches of a season as calendar items. `next` is highlighted. */
function matchItems(rows, next, archived) {
  return schedSorted(rows).filter(function(r) { return rowDate(r); }).map(function(r) {
    var res = resultText(r), isNext = r === next, sub;
    // Matches outside the regular-season record say so, or the results don't add up to it
    if (res) sub = '<span class="cal-r' + (resultOf(r) === 'W' ? ' won' : '') + '">' + esc(res) + '</span>' + (isPlayoff(r) ? '<span>Playoffs</span>' : isScrim(r) ? '<span>Scrimmage</span>' : '');
    else {
      sub = '<span>' + esc([isScrim(r) ? 'Scrimmage' : isPlayoff(r) ? 'Playoffs' : '', matchTime(r)].filter(Boolean).join(', ') || 'Time not set') + '</span>';
      if (isNext) sub += '<a' + ext(DE_HUDL_URL) + '>Watch on Hudl</a>';
      if (!archived && !isHomeRow(r) && r.Address && rowDate(r) >= today0()) sub += '<a' + ext(mapsURL(r.Address)) + '>Directions</a>';
    }
    return { d: rowDate(r), name: oppText(r), sub: sub, look: isNext ? 'gold' : isHomeRow(r) ? 'home' : 'line' };
  });
}

/** The same items as a list for phones and tablets: a day tile and a line each, month by month.
    `past` holds matches already played, which fold up under the rest. */
function agendaHTML(items, past) {
  function months(list) {
    var html = '', m = null;
    list.forEach(function(x) {
      if (x.d.getMonth() !== m) {
        m = x.d.getMonth();
        html += (html ? '</ul>' : '') + '<h3 class="ag-m">' + _MONL[m] + '</h3><ul>';
      }
      html += '<li class="ag">' + tileHTML(x.d, x.look, true) + '<span><span class="ag-t">' + esc(x.name) + '</span><span class="ag-s">' + x.sub + '</span></span></li>';
    });
    return html && html + '</ul>';
  }
  return '<div class="agenda">' + months(items) +
    (past && past.length ? '<details class="ag-past"><summary>Results so far' + PLUS + '</summary>' + months(past) + '</details>' : '') + '</div>';
}
function tileHTML(d, look, short) {
  return '<span class="tile is-' + look + '"><span>' + (short ? _DOWS : _DOWL)[d.getDay()] + '</span><b>' + d.getDate() + '</b></span>';
}

// ── Set scores ────────────────────────────────────────────────────────────────
/** A news post's match as a table on white: every set when known, else just the final. */
function setsHTML(r) {
  if (r.SetsDE === '' || r.SetsOpp === '' || r.SetsDE == null || r.SetsOpp == null) return '';
  var sets = setScores(r), won = +r.SetsDE > +r.SetsOpp;
  function row(name, i, total, win) {
    return '<tr><th scope="row">' + esc(name) + '</th>' + (sets || []).map(function(s) {
      return '<td' + (s[i] > s[1 - i] ? ' class="hi"' : '') + '>' + s[i] + '</td>';
    }).join('') + '<td' + (win ? ' class="win"' : '') + '>' + esc(total) + '</td></tr>';
  }
  var first = !sets ? 66 : sets.length > 4 ? 27 : sets.length > 3 ? 30 : 36, n = (sets ? sets.length : 0) + 1;
  return '<table class="sets' + (sets ? '' : ' is-final') + '"><caption class="sr">Score by set</caption><colgroup><col style="width:' + first + '%"><col span="' + n + '"></colgroup><thead><tr><th scope="col">' + (sets ? 'Set' : 'Final score') + '</th>' +
    (sets || []).map(function(s, i) { return '<th scope="col">' + (i + 1) + '</th>'; }).join('') + '<th scope="col">' + (sets ? 'Final' : 'Sets') + '</th></tr></thead><tbody>' +
    row('Downingtown East', 0, r.SetsDE, won) + row(r.Opponent || 'Opponent', 1, r.SetsOpp, !won) + '</tbody></table>';
}

// ── Add to calendar ───────────────────────────────────────────────────────────
var _CAL = [];
/**
 * A button that opens the choices: Google Calendar, or a file for Apple and
 * Outlook. `list` holds calendar entries (calFromEvent / calFromMatch); with
 * several dates the file holds them all.
 */
function addCalHTML(label, list, cls) {
  list = list.filter(Boolean);
  if (!list.length) return '';
  var at = list.map(function(c) { return _CAL.push(c) - 1; }), many = list.length > 1;
  return '<details class="addcal no-print"><summary class="' + (cls || 'btn') + '">' + label + '</summary><ul>' +
    '<li><button type="button" data-ics="' + at.join(',') + '">Apple or Outlook' + (many ? ', all ' + list.length + ' dates' : '') + '</button></li>' +
    list.slice(0, many ? 4 : 1).map(function(c) {
      return '<li><a' + ext(googleCalURL(c)) + '>Google Calendar' + (many ? ', ' + monthDay(c.d) : '') + '</a></li>';
    }).join('') + '</ul></details>';
}
document.addEventListener('click', function(e) {
  var b = e.target.closest('[data-ics]');
  if (b) {
    var list = b.getAttribute('data-ics').split(',').map(function(i) { return _CAL[+i]; });
    var name = list.length > 1 && list[0].url.indexOf('schedule') !== -1 ? 'de-boys-volleyball-schedule'
      : list[0].title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    downloadICS(icsText(list), name + '.ics');
  }
  Array.prototype.forEach.call(document.querySelectorAll('.addcal[open]'), function(d) {
    if (b || !d.contains(e.target)) d.open = false;
  });
});
// Keep an opened list inside the window, wherever its button sits
document.addEventListener('toggle', function(e) {
  var d = e.target, ul = d.classList && d.classList.contains('addcal') && d.open && d.querySelector('ul');
  if (!ul) return;
  var room = document.documentElement.clientWidth - 12 - ul.offsetWidth - d.getBoundingClientRect().left;
  ul.style.left = Math.min(0, room) + 'px';
}, true);
document.addEventListener('keydown', function(e) {
  if (e.key !== 'Escape') return;
  var d = document.querySelector('.addcal[open]');
  if (d) { d.open = false; d.querySelector('summary').focus(); }
});

// ── Player figures ────────────────────────────────────────────────────────────
/** "Parker LaVeyra" → "parker-laveyra", the name a headshot file goes by. */
function playerSlug(name) {
  return String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
/** A headshot when the site has one, else a plain figure wearing the player's number. */
function shotHTML(p, tone) {
  var file = (window.HEADSHOTS || {})[playerSlug(p.name)];
  if (file) return '<img class="shot" src="' + esc(file) + '" alt="' + esc(p.name) + '" width="400" height="500" loading="lazy" decoding="async">';
  var field = tone === 'navy' ? '#0E1B45' : '#1E3FAE', skin = tone === 'navy' ? '#5A6CB4' : '#6E86DA';
  return '<svg class="shot" viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="background:' + field + '">' +
    '<path fill="' + skin + '" d="M100 44c22 0 36 17 36 42 0 17-7 33-17 42v16c0 9 8 13 22 17 26 7 40 22 44 52l5 37H10l5-37c4-30 18-45 44-52 14-4 22-8 22-17v-16c-10-9-17-25-17-42 0-25 14-42 36-42z"/>' +
    '<path fill="#fff" d="M66 157l-13 5c2 22-4 40-19 50l-2 38h136l-2-38c-15-10-21-28-19-50l-13-5c-4 18-17 27-34 27s-30-9-34-27z"/>' +
    '<text x="100" y="243" text-anchor="middle" fill="#1E3FAE" style="font:900 58px \'Big Shoulders Display\',\'Arial Narrow\',sans-serif">' + esc(p.jersey) + '</text></svg>';
}
/** A name on two lines: first, then the rest. */
function twoLines(name) {
  var p = String(name || '').trim().split(/\s+/), a = p.shift() || '';
  return esc(a) + (p.length ? '<br>' + esc(p.join(' ')) : '');
}
