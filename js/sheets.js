/* =============================================================================
   DEBVB Google Sheets automation  ·  /js/sheets.js
   =============================================================================

   SETUP (one time):
   1. Go to sheets.google.com and create a new spreadsheet.
   2. Add four tabs named exactly:  Schedule  |  Roster  |  News  |  Events
   3. Click Share → change to "Anyone with the link" → Viewer → Done.
   4. Copy the Sheet ID from the URL:
        https://docs.google.com/spreadsheets/d/[SHEET_ID]/edit
   5. Paste the Sheet ID below, replacing YOUR_GOOGLE_SHEET_ID_HERE.
   6. Save this file and push to GitHub.

   COLUMN HEADERS (copy exactly, including capitalisation):

   ── Schedule tab ────────────────────────────────────────────────────────────
   Date | Opponent | Location | Address | Time | Type | Result | Score

     Date      – YYYY-MM-DD, e.g. 2026-04-07
     Opponent  – name only, e.g. Avon Grove  (no "vs." or "@" prefix)
     Location  – Home  or  Away
     Address   – Google Maps destination, e.g. 10 Waltman Way, West Grove, PA
     Time      – e.g. 5:00 PM
     Type      – Scrim  |  Regular  |  Playoff  (blank = Regular)
     Result    – W  |  L  (leave blank for upcoming games)
     Score     – DE sets–Opp sets, e.g. 3-0  or  3-1  (blank until played)

   ── Roster tab ──────────────────────────────────────────────────────────────
   Team | Jersey | Name | Role | Height | Year | GP | SP | Kills | Errors |
   Attempts | Aces | SvcErr | SvcAtt | SrvRtg | SRRtg | SRAtt | Assists |
   SetAtt | SetPct | Blocks | Digs

     Team   – Varsity  or  JV
     Jersey – number only (leave blank → shows —)
     Height – e.g. 6'2"
     Year   – Fr | So | Jr | Sr
     GP     – games played (0 or blank = no stats card)
     All stat columns accept whole numbers or decimals; blank = 0 / null.

   ── News tab ────────────────────────────────────────────────────────────────
   Date | Title | Type | Opponent | SetsDE | SetsOpp | Kills | Assists |
   Aces | Blocks | Digs | HitEff | Body | ShowOnHome

     Type        – win | loss | info | new
     SetsDE      – DE sets won, e.g. 3
     SetsOpp     – Opponent sets won, e.g. 1
     HitEff      – e.g. +.312 or -.009
     Body        – plain-text body / caption (newlines become <br>)
     ShowOnHome  – yes  (leave blank to hide from homepage)

   Most recent row (by Date) is shown expanded on news.html; older posts
   are in collapsible accordions. Only ShowOnHome=yes rows appear on index.html.

   ── Events tab (events.html + "What's coming up" on the home page) ──────────
   Date | Title | Type | Time | EndTime | Location | Address | Notes

     Date      – YYYY-MM-DD, e.g. 2027-01-12  (1/12/2027 and 1/12 also work;
                 with no year the next occurrence of that date is used)
     Title     – what families see, e.g. Open Gym  or  Spring Parent Meeting
     Type      – Open Gym | Tryouts | Practice | Parent Meeting | Clinic |
                 Fundraiser   (anything else still shows, under "All")
     Time      – start time, e.g. 6:00 PM  (blank = all-day; 7:30 PM, 7:30pm and 19:30 all
                 display as 7:30 PM — include AM/PM to avoid guesswork)
     EndTime   – e.g. 8:00 PM  (optional; blank = 2 hours after Time)
     Location  – short place name, e.g. DE Main Gym
     Address   – optional Google Maps destination → adds a Directions button
     Notes     – optional one-liner, e.g. Bring a water bottle and court shoes

   One row per date — a weekly open gym is one row per week. Rows that are
   identical apart from the date (same Title, Type, Time, EndTime, Location,
   Address and Notes) show on the site as ONE entry, e.g. "Open Gym ·
   Tuesdays · 6:00 PM", with a list of every date. Change a row's time or
   note (or mark it CANCELLED) and that date shows separately. Matches are NOT
   entered here: events.html pulls them from the Schedule tab automatically.
   Past rows drop into the "Past events" list on their own; delete them
   whenever you like. To cancel, delete the row or put CANCELLED in the Title.

   Links for Instagram posts (each opens the page pre-filtered):
     /events.html#open-gym   /events.html#tryouts    /events.html#practice
     /events.html#meetings   /events.html#clinics    /events.html#fundraisers
     /events.html#matches

   ── Season archive (history.html) ───────────────────────────────────────────
   Seasons tab (one row per archived season):
   Year | Record | Finish | Notes

     Year   – 4-digit season year, e.g. 2025
     Record – final record, e.g. 12-4  (shown on the season card)
     Finish – short summary, e.g. "Ches-Mont runner-up · District 1 playoffs"
     Notes  – optional one-liner for the season card

   Per-season data lives in tabs named with the year appended (same column
   formats as the live tabs):  Schedule 2025  |  Roster 2025  |  News 2025
   ("Schedule2025" and "2025 Schedule" spellings also work.)
   Any of the three may be omitted — history.html only shows sections that
   have data. Archived Roster tabs that include stats (GP > 0) get extra
   stat columns (GP/K/Ast/Ace/Blk/Dig) on the history page.

   END-OF-SEASON CHECKLIST (archives the year in ~2 minutes):
   1. Duplicate the live Schedule / Roster / News tabs.
   2. Rename the copies "Schedule YYYY", "Roster YYYY", "News YYYY".
   3. Add a row for YYYY to the Seasons tab.
   4. Clear the data rows (keep the header row) in the live tabs.
      The live pages then show "posted soon" placeholders until the new
      season's data is entered — season-year labels update automatically
      from the new schedule dates.
   =========================================================================== */

var SHEET_ID = '1pgwjllLVC1JOYkgskhWiZ-Kwgw_klYM2UvbKBf27UO4';

// ── Internal CSV helpers ──────────────────────────────────────────────────────

function _sheetsURL(tab) {
  return 'https://docs.google.com/spreadsheets/d/' + SHEET_ID +
    '/gviz/tq?tqx=out:csv&sheet=' + encodeURIComponent(tab);
}

function _parseCSV(text) {
  var rows = [], row = [], f = '', q = false;
  for (var i = 0, n = text.length; i < n; i++) {
    var c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
      else f += c;
    } else {
      if      (c === '"')  { q = true; }
      else if (c === ',')  { row.push(f.trim()); f = ''; }
      else if (c === '\n') { row.push(f.trim()); rows.push(row); row = []; f = ''; }
      else if (c !== '\r') { f += c; }
    }
  }
  if (f !== '' || row.length) { row.push(f.trim()); rows.push(row); }
  return rows;
}

function _csvToObjects(rows) {
  if (!rows.length) return [];
  var hdrs = rows[0].map(function(h) { return h.replace(/^\uFEFF/, '').trim(); });
  return rows.slice(1).filter(function(r) {
    return r.some(function(c) { return c !== ''; });
  }).map(function(row) {
    var obj = {};
    hdrs.forEach(function(h, i) { obj[h] = (row[i] || '').trim(); });
    return obj;
  });
}

/** Escape user-editable Sheet text before it is interpolated into HTML. */
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ── localStorage cache (serve last good copy instantly, refresh in background) ─

var _CACHE_MAX_AGE = 24 * 60 * 60 * 1000; // 24h

function _cacheGet(tab) {
  try {
    var obj = JSON.parse(localStorage.getItem('debvb:sheet:' + tab));
    if (obj && obj.d && (Date.now() - obj.t) < _CACHE_MAX_AGE) return obj.d;
  } catch (e) {}
  return null;
}

function _cacheSet(tab, rows) {
  try { localStorage.setItem('debvb:sheet:' + tab, JSON.stringify({ t: Date.now(), d: rows })); }
  catch (e) {}
}

// ── Public fetch API ──────────────────────────────────────────────────────────

/**
 * Fetch a named tab from the Google Sheet and return parsed row objects.
 * callback(err, rows[])  —  rows is an array of {ColumnHeader: value} objects.
 * A cached copy (if any) is delivered immediately; the callback runs a second
 * time only when the live data differs. Errors are suppressed when cached
 * data was already shown.
 */
function fetchSheet(tab, callback) {
  if (!SHEET_ID || SHEET_ID === 'YOUR_GOOGLE_SHEET_ID_HERE') {
    callback(new Error('SHEET_ID not configured in /js/sheets.js'), null);
    return;
  }
  var cached = _cacheGet(tab);
  if (cached) { callback(null, cached); }

  var xhr = new XMLHttpRequest();
  xhr.open('GET', _sheetsURL(tab), true);
  xhr.onload = function() {
    if (xhr.status === 200) {
      try {
        var rows = _csvToObjects(_parseCSV(xhr.responseText));
        var changed = !cached || JSON.stringify(rows) !== JSON.stringify(cached);
        _cacheSet(tab, rows);
        if (changed) { callback(null, rows); }
      } catch (e) {
        if (!cached) { callback(e, null); }
      }
    } else if (!cached) {
      callback(new Error('HTTP ' + xhr.status + ' fetching tab "' + tab + '"'), null);
    }
  };
  xhr.onerror = function() { if (!cached) { callback(new Error('Network error'), null); } };
  xhr.send();
}

// ── Date utilities ────────────────────────────────────────────────────────────

var _MONS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var _MONL = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function parseISODate(iso) {
  var p = (iso || '').split('-');
  return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null;
}

function fmtDateShort(iso) {   // "2026-03-10" → "Mar 10, 2026"
  var p = (iso || '').split('-');
  return p.length === 3 ? _MONS[+p[1] - 1] + ' ' + +p[2] + ', ' + p[0] : iso || '';
}

function fmtDateLong(iso) {    // "2026-03-10" → "March 10, 2026"
  var p = (iso || '').split('-');
  return p.length === 3 ? _MONL[+p[1] - 1] + ' ' + +p[2] + ', ' + p[0] : iso || '';
}

// ── Schedule helpers ──────────────────────────────────────────────────────────

function schedRecord(rows) {
  var w = 0, l = 0;
  rows.forEach(function(r) {
    if ((r.Type || '').toLowerCase() === 'scrim') return;
    var res = (r.Result || '').toUpperCase();
    if (res === 'W') w++;
    else if (res === 'L') l++;
  });
  return { w: w, l: l };
}

/** Unplayed games from today on, earliest first. */
function schedUpcoming(rows) {
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var upcoming = [];
  rows.forEach(function(r) {
    if (r.Result) return;               // already played
    var d = parseISODate(r.Date) || (r.Date ? new Date(r.Date) : null);
    if (d && !isNaN(d) && d >= today) upcoming.push({ row: r, d: d });
  });
  upcoming.sort(function(a, b) { return a.d - b.d; }); // earliest first
  return upcoming.map(function(u) { return u.row; });
}

function schedNextGame(rows) {
  return schedUpcoming(rows)[0] || null;
}

/** Games with a W or L result, most recent first. */
function schedPlayed(rows) {
  var played = [];
  rows.forEach(function(r) {
    var res = (r.Result || '').toUpperCase();
    if (res !== 'W' && res !== 'L') return;
    var d = parseISODate(r.Date) || (r.Date ? new Date(r.Date) : null);
    if (d && !isNaN(d)) played.push({ row: r, d: d });
  });
  played.sort(function(a, b) { return b.d - a.d; }); // most recent first
  return played.map(function(p) { return p.row; });
}

function schedLastResult(rows) {
  return schedPlayed(rows)[0] || null;
}

var _dirSVG = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">' +
  '<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>' +
  '<circle cx="12" cy="9" r="2.5"/></svg>';

function resultBadge(row) {
  var type = (row.Type || '').toLowerCase();
  var res  = (row.Result || '').toUpperCase();
  var sc   = esc(row.Score || '').replace('-', '&ndash;');
  if (type === 'scrim') return '<span class="badge badge-scrim">Scrim</span>';
  if (res === 'W') return '<span class="badge badge-win">W ' + sc + '</span>';
  if (res === 'L') return '<span class="badge badge-loss">L ' + sc + '</span>';
  return '<span class="badge-upcoming">Upcoming</span>';
}

var _schedLastMonth = null;

function renderScheduleRow(row) {
  var isHome  = (row.Location || '').toLowerCase() === 'home';
  var addr    = row.Address || '';
  var mapsURL = addr
    ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(addr)
    : '';

  // Month separator row when the month changes between games
  var sepHTML   = '';
  var dateParts = (row.Date || '').split('-');
  var rowMonth  = dateParts.length === 3 ? (+dateParts[1] - 1) : -1;
  if (rowMonth !== -1 && rowMonth !== _schedLastMonth) {
    if (_schedLastMonth !== null) {
      sepHTML = '<tr class="row-month-sep"><td colspan="4">' +
        '&#8212;&nbsp;&nbsp;' + _MONL[rowMonth].toUpperCase() + '&nbsp;&nbsp;&#8212;' +
        '</td></tr>';
    }
    _schedLastMonth = rowMonth;
  }

  // Home/Away pill badge
  var haPill = isHome
    ? '<span class="ha-pill ha-pill-home">Home</span>'
    : '<span class="ha-pill ha-pill-away">Away</span>';

  // Directions link below opponent name (only when address provided)
  var venueHTML = addr
    ? '<span class="opp-venue"><a class="dir-btn" href="' + mapsURL +
      '" target="_blank" rel="noopener noreferrer">' + _dirSVG + 'Directions</a></span>'
    : '';

  var oppInner = (row.Opponent ? esc(row.Opponent) : '&mdash;') + haPill + venueHTML;

  return sepHTML +
    '<tr class="' + (isHome ? 'row-home' : 'row-away') + '">' +
    '<td class="td-date">'     + esc(fmtDateShort(row.Date)) + '</td>' +
    '<td class="td-opponent">' + oppInner + '</td>' +
    '<td class="td-time">'     + (row.Time ? esc(row.Time) : '&mdash;') + '</td>' +
    '<td class="td-result">'   + resultBadge(row) + '</td>' +
    '</tr>';
}

// ── Roster helper ─────────────────────────────────────────────────────────────

function csvRowToPlayer(r) {
  var gp = parseInt(r.GP, 10) || 0;
  var stats = null;
  if (gp > 0) {
    stats = {
      gp:      gp,
      sp:      parseInt(r.SP,       10) || 0,
      kills:   parseInt(r.Kills,    10) || 0,
      errors:  parseInt(r.Errors,   10) || 0,
      attempts:parseInt(r.Attempts, 10) || 0,
      aces:    parseInt(r.Aces,     10) || 0,
      svcErr:  parseInt(r.SvcErr,   10) || 0,
      svcAtt:  parseInt(r.SvcAtt,   10) || 0,
      sRtg:    r.SrvRtg ? parseFloat(r.SrvRtg) : null,
      srRtg:   r.SRRtg  ? parseFloat(r.SRRtg)  : null,
      srAtt:   parseInt(r.SRAtt,    10) || 0,
      assists: parseInt(r.Assists,  10) || 0,
      setAtt:  parseInt(r.SetAtt,   10) || 0,
      setPct:  r.SetPct ? parseFloat(r.SetPct) : null,
      blocks:  parseInt(r.Blocks,   10) || 0,
      digs:    parseInt(r.Digs,     10) || 0
    };
  }
  return {
    jersey: r.Jersey || '—',
    name:   r.Name   || '',
    role:   r.Role   || '',
    height: r.Height || '',
    year:   r.Year   || '',
    stats:  stats
  };
}

// ── News helpers ──────────────────────────────────────────────────────────────

function _newsTag(type) {
  var t = (type || 'info').toLowerCase();
  var cls   = { win:'tag-win', loss:'tag-loss', info:'tag-info', new:'tag-new' };
  var label = { win:'Match Result', loss:'Match Result', info:'Info', new:'New' };
  return '<span class="tag ' + (cls[t] || 'tag-info') + '">' + (label[t] || 'Info') + '</span>';
}

function _newsStats(row) {
  var fields = [
    { val: row.Kills,   key: 'Kills'   },
    { val: row.Assists, key: 'Assists' },
    { val: row.Aces,    key: 'Aces'    },
    { val: row.Blocks,  key: 'Blocks'  },
    { val: row.Digs,    key: 'Digs'    }
  ];
  if (!fields.some(function(s) { return s.val && s.val !== ''; })) return '';
  var html = '<div class="stat-strip">' +
    fields.map(function(s) {
      return '<div class="stat-item"><div class="stat-num">' + (s.val ? esc(s.val) : '&mdash;') +
        '</div><div class="stat-label">' + s.key + '</div></div>';
    }).join('') + '</div>';
  if (row.HitEff) {
    html += '<div class="hit-eff">Hit Eff. <strong style="color:var(--navy)">' + esc(row.HitEff) + '</strong></div>';
  } else {
    html += '<div style="margin-bottom:14px"></div>';
  }
  return html;
}

/** Render as expanded top post */
function renderNewsExpanded(row) {
  var type = (row.Type || 'info').toLowerCase();
  var meta = [fmtDateLong(row.Date)];
  if (row.Opponent) meta.push(esc(row.Opponent));
  if (row.SetsDE && row.SetsOpp) meta.push((type === 'win' ? 'W ' : 'L ') + esc(row.SetsDE) + '&ndash;' + esc(row.SetsOpp));
  var body = esc(row.Body || '').replace(/\n/g, '<br>');
  return '<div class="post">' +
    '<div class="post-top">' + _newsTag(type) + '<div class="post-title">' + esc(row.Title || '') + '</div></div>' +
    '<div class="post-date">' + meta.join(' &middot; ') + '</div>' +
    '<div class="post-body">' + _newsStats(row) + (body ? '<p>' + body + '</p>' : '') + '</div>' +
    '</div>';
}

/** Render as collapsed accordion */
function renderNewsAccordion(row) {
  var type = (row.Type || 'info').toLowerCase();
  var metaShort = esc(fmtDateShort(row.Date)) +
    (row.SetsDE && row.SetsOpp ? ' &middot; ' + esc(row.SetsDE) + '&ndash;' + esc(row.SetsOpp) : '');
  var body = esc(row.Body || '').replace(/\n/g, '<br>');
  var chevron = '<svg class="acc-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg>';
  return '<div class="post-accordion">' +
    '<button class="acc-trigger" aria-expanded="false">' +
    '<div class="acc-tags">' + _newsTag(type) + '</div>' +
    '<div class="acc-title">' + esc(row.Title || '') + '</div>' +
    '<div class="acc-meta">' + metaShort + '</div>' +
    chevron + '</button>' +
    '<div class="acc-body">' +
    '<div class="acc-recap-meta">' + fmtDateLong(row.Date) + (row.Opponent ? ' &middot; ' + esc(row.Opponent) : '') + '</div>' +
    _newsStats(row) +
    (body ? '<div class="acc-body-text"><p>' + body + '</p></div>' : '') +
    '</div></div>';
}

/** Render the most recent post as a full-width navy hero block */
function renderHeroAnnouncement(row) {
  var type     = (row.Type || 'info').toLowerCase();
  var sc       = (row.SetsDE && row.SetsOpp)
    ? (type === 'win' ? 'W ' : 'L ') + esc(row.SetsDE) + '&ndash;' + esc(row.SetsOpp) : '';
  var tagCls   = type === 'win' ? 'tag-win' : type === 'loss' ? 'tag-loss' : type === 'new' ? 'tag-new' : 'tag-info';
  var tagLabel = sc || (type === 'win' ? 'Win' : type === 'loss' ? 'Loss' : 'New');
  var fullBody = (row.Body || '').replace(/\n/g, ' ').trim();
  var snippet  = fullBody.length > 220
    ? esc(fullBody.slice(0, fullBody.lastIndexOf(' ', 220))) + '&hellip;'
    : esc(fullBody);
  return '<div class="fp-eye">' +
      '<span class="fp-live">Latest</span>' +
      '<span class="tag ' + tagCls + '">' + tagLabel + '</span>' +
      '<span class="fp-date">' + fmtDateLong(row.Date) + (row.Opponent ? ' &middot; ' + esc(row.Opponent) : '') + '</span>' +
    '</div>' +
    '<h3 class="fp-title">' + esc(row.Title || '') + '</h3>' +
    (snippet ? '<p class="fp-body">' + snippet + '</p>' : '') +
    '<a href="/news.html" class="fp-link">Full story &rarr;</a>';
}

/** Render a compact announcement card for the homepage */
function renderHomeAnnouncement(row) {
  var type = (row.Type || 'info').toLowerCase();
  var sc = (row.SetsDE && row.SetsOpp)
    ? (type === 'win' ? 'W ' : 'L ') + esc(row.SetsDE) + '&ndash;' + esc(row.SetsOpp) : '';
  var tagCls  = type === 'win' ? 'tag-win' : type === 'loss' ? 'tag-loss' : type === 'new' ? 'tag-new' : 'tag-info';
  var cardCls = type === 'win' ? ' post-win' : type === 'loss' ? ' post-loss' : '';
  var tagLabel = sc || (type === 'new' ? 'New' : type === 'info' ? 'Info' : 'New');

  // Truncate body to 120 chars at a word boundary
  var fullBody = (row.Body || '').replace(/\n/g, ' ').trim();
  var snippet  = fullBody.length > 120
    ? esc(fullBody.slice(0, fullBody.lastIndexOf(' ', 120))) + '&hellip;'
    : esc(fullBody);
  var bodyHTML = snippet
    ? snippet + ' <a href="/news.html" style="white-space:nowrap">Full story &rarr;</a>'
    : '<a href="/news.html" style="white-space:nowrap">Full story &rarr;</a>';

  return '<div class="post' + cardCls + '">' +
    '<div class="post-top"><span class="tag ' + tagCls + '">' + tagLabel + '</span>' +
    '<div class="post-title">' + esc(row.Title || '') + '</div></div>' +
    '<div class="post-date">' + fmtDateLong(row.Date) + (row.Opponent ? ' &middot; ' + esc(row.Opponent) : '') + '</div>' +
    '<div class="post-body" style="font-size:13px;color:var(--muted);line-height:1.6;">' + bodyHTML + '</div>' +
    '</div>';
}

// ── Events helpers (events.html + home page "What's coming up") ───────────────

var _DOWS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var _DOWL = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var DE_GYM_ADDRESS = '50 Devon Dr, Exton, PA 19341';

/** Category key → chip label and the #hash used in shareable links. */
var EVENT_TYPES = [
  { key: 'opengym',    label: 'Open Gym',       chip: 'Open Gyms',   hash: 'open-gym'    },
  { key: 'tryouts',    label: 'Tryouts',        chip: 'Tryouts',     hash: 'tryouts'     },
  { key: 'practice',   label: 'Practice',       chip: 'Practices',   hash: 'practice'    },
  { key: 'match',      label: 'Match',          chip: 'Matches',     hash: 'matches'     },
  { key: 'meeting',    label: 'Parent Meeting', chip: 'Meetings',    hash: 'meetings'    },
  { key: 'clinic',     label: 'Clinic / Camp',  chip: 'Clinics',     hash: 'clinics'     },
  { key: 'fundraiser', label: 'Fundraiser',     chip: 'Fundraisers', hash: 'fundraisers' }
];

/** Whatever was typed in the Type column → one of the keys above, or 'other'. */
function eventTypeKey(type) {
  var t = (type || '').toLowerCase();
  if (t.indexOf('open') !== -1)                              return 'opengym';
  if (t.indexOf('tryout') !== -1)                            return 'tryouts';
  if (t.indexOf('practice') !== -1)                          return 'practice';
  if (t.indexOf('meeting') !== -1)                           return 'meeting';
  if (t.indexOf('clinic') !== -1 || t.indexOf('camp') !== -1) return 'clinic';
  if (t.indexOf('fundrais') !== -1)                          return 'fundraiser';
  return 'other';
}

function eventTypeLabel(key, typed) {
  for (var i = 0; i < EVENT_TYPES.length; i++) {
    if (EVENT_TYPES[i].key === key) return EVENT_TYPES[i].label;
  }
  return typed || 'Event';
}

/**
 * Google returns the FIRST tab when the requested tab doesn't exist, so a
 * missing Events tab would otherwise render the schedule as events.
 */
function eventsTabValid(rows) {
  return !rows.length || (('Title' in rows[0]) && !('Opponent' in rows[0]));
}

/**
 * Accepts 2027-01-12, 1/12/2027, 1/12/27 and a bare 1/12. A date typed with
 * no year is taken as its next occurrence (anything up to ~2 months back
 * still counts as this year, so last week's open gym doesn't jump ahead).
 */
function _eventDate(str) {
  str = (str || '').trim();
  var d = parseISODate(str), m;
  if (!d || isNaN(d)) {
    m = /^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2}|\d{4}))?$/.exec(str);
    if (m) {
      var today = new Date(); today.setHours(0, 0, 0, 0);
      if (m[3]) {
        d = new Date(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[1] - 1, +m[2]);
      } else {
        d = new Date(today.getFullYear(), +m[1] - 1, +m[2]);
        if (today - d > 60 * 86400000) d.setFullYear(d.getFullYear() + 1);
      }
    } else {
      d = str ? new Date(str) : null;
    }
  }
  if (!d || isNaN(d)) return null;
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Events-tab row → normalised event (null when the row has no usable date). */
function eventFromRow(r) {
  var d = _eventDate(r.Date);
  if (!d) return null;
  var key = eventTypeKey(r.Type);
  return {
    key: key, label: eventTypeLabel(key, r.Type), title: r.Title || r.Type || 'Event',
    d: d, time: r.Time || '', endTime: r.EndTime || '',
    place: r.Location || '', address: r.Address || '', notes: r.Notes || '', result: ''
  };
}

/** Schedule-tab row → normalised event, so matches sit alongside everything else. */
function eventFromMatch(r) {
  var d = _eventDate(r.Date);
  if (!d) return null;
  var isHome = (r.Location || '').toLowerCase() === 'home';
  var type   = (r.Type || '').toLowerCase();
  var res    = (r.Result || '').toUpperCase();
  return {
    key: 'match',
    label: type === 'scrim' ? 'Scrimmage' : type === 'playoff' ? 'Playoff' : 'Match',
    title: (isHome ? 'vs. ' : '@ ') + (r.Opponent || 'TBD'),
    d: d, time: r.Time || '', endTime: '',
    place: isHome ? 'Home · DE gym' : 'Away',
    address: r.Address || (isHome ? DE_GYM_ADDRESS : ''), notes: '',
    result: (res === 'W' || res === 'L') ? res + (r.Score ? ' ' + r.Score.replace('-', '–') : '') : ''
  };
}

/** "6:00 PM" / "6pm" / "18:30" → minutes after midnight, or null. */
function parseClock(str) {
  var m = /^\s*(\d{1,2})(?::(\d{2}))?\s*([ap])?\.?m?\.?\s*$/i.exec(str || '');
  if (!m) return null;
  var h = +m[1], min = +(m[2] || 0), ap = (m[3] || '').toLowerCase();
  if (h > 23 || min > 59) return null;
  // No AM/PM typed: 1:00–7:59 can only sensibly be afternoon/evening
  if (!ap && !/m/i.test(str) && h >= 1 && h <= 7) h += 12;
  if (ap === 'p' && h < 12) h += 12;
  if (ap === 'a' && h === 12) h = 0;
  return h * 60 + min;
}

/**
 * An event's start/end as minutes after midnight ({start: null} = all-day).
 * An end time typed without AM/PM that lands before the start (7:30 → 9:30
 * in the evening) is moved to the afternoon. `end` is null when none was given.
 */
function eventTimes(e) {
  var s = parseClock(e.time), en = parseClock(e.endTime);
  if (s == null) return { start: null, end: null };
  if (en != null && en <= s && en + 720 > s && !/[ap]/i.test(e.endTime)) en += 720;
  if (en != null && en <= s) en = null;
  return { start: s, end: en };
}

/** Minutes after midnight → "7:30 PM". */
function fmtClock(mins) {
  var h = Math.floor(mins / 60) % 24, m = mins % 60;
  return ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + (h < 12 ? 'AM' : 'PM');
}

/** "7:30 PM – 9:30 PM", "7:30 PM", or '' when no time was entered. Unreadable text is shown as typed. */
function eventTimeText(e) {
  var t = eventTimes(e);
  if (t.start == null) return e.time || '';
  return fmtClock(t.start) + (t.end != null ? ' – ' + fmtClock(t.end) : '');
}

/** Sort key: date, then start time (all-day first). */
function eventSortValue(e) {
  var c = parseClock(e.time);
  return e.d.getTime() + (c == null ? 0 : c * 60000);
}

/** Events from today on, earliest first. */
function eventsUpcoming(events) {
  var today = new Date(); today.setHours(0, 0, 0, 0);
  return events.filter(function(e) { return e.d >= today; })
    .sort(function(a, b) { return eventSortValue(a) - eventSortValue(b); });
}
