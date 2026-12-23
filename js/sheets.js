/* =============================================================================
   DEBVB Google Sheets automation: /js/sheets.js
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
     Opponent  – name only, e.g. Avon Grove  (no "vs." or "at" in front)
     Location  – Home  or  Away
     Address   – Google Maps destination, e.g. 10 Waltman Way, West Grove, PA
     Time      – e.g. 5:00 PM  (a match typed as 5:00 AM is read as 5:00 PM)
     Type      – Scrim  |  Regular  |  Playoff  (blank = Regular)
     Result    – W  |  L  (leave blank for upcoming games). Type Postponed (or
                 PPD) or Cancelled here when a match is off: it stays on the
                 schedule, labeled, and the site moves on to the next match
     Score     – DE sets–Opp sets, e.g. 3-0  or  3-1  (blank until played)

   ── Roster tab ──────────────────────────────────────────────────────────────
   Team | Jersey | Name | Role | Height | Year | GP | SP | Kills | Errors |
   Attempts | Aces | SvcErr | SvcAtt | SrvRtg | SRRtg | SRAtt | Assists |
   SetAtt | SetPct | Blocks | Digs

     Team   – Varsity  or  JV
     Jersey – number only (leave blank when a player has none yet)
     Role   – OH, MH, M, RS, S, L or DS, or the full name. Codes show as full
              names on the site, e.g. OH → Outside hitter. S/L also works.
     Height – e.g. 6'2"
     Year   – Fr | So | Jr | Sr, or the full word
     GP     – games played (0 or blank = no stats card)
     All stat columns accept whole numbers or decimals; blank = 0 / null.

   Headshots are not in the sheet. Add a photo to  assets/headshots/  named
   after the player, e.g. parker-laveyra.jpg, and it shows up on its own.
   See the README in that folder.

   ── News tab ────────────────────────────────────────────────────────────────
   Date | Title | Type | Opponent | SetsDE | SetsOpp | Kills | Assists |
   Aces | Blocks | Digs | HitEff | Body | ShowOnHome

     Type        – win | loss | info | new
     SetsDE      – DE sets won, e.g. 3
     SetsOpp     – Opponent sets won, e.g. 1
     HitEff      – e.g. +.312 or -.009
     Body        – the story. Each new line becomes a new paragraph.
     SetScores   – optional extra column with every set, East first, e.g.
                   25-21, 25-23, 22-25, 25-21. Without it the site looks for
                   the set scores in Body, and shows them when they add up.
     ShowOnHome  – yes  (leave blank to hide from homepage)

   The most recent row (by Date) leads news.html; older posts open on click.
   Only ShowOnHome=yes rows appear on the home page.

   ── Events tab (events.html, the home page and the bar at the top) ──────────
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

   Open gyms say "Open to every Downingtown East student" by themselves. For a
   night that isn't, start its note with who it is open to: Open to ...

   One row per date — a weekly open gym is one row per week. Rows that are
   identical apart from the date (same Title, Type, Time, EndTime, Location,
   Address and Notes) show on the site as ONE entry, e.g. "Open
   gym", with a list of every date. Change a row's time or
   note (or mark it CANCELLED) and that date shows separately. Matches are NOT
   entered here: events.html pulls them from the Schedule tab automatically.
   The gold Tryouts band shows while a Type = Tryouts date is still ahead.
   Past rows drop into the "Past events" list on their own; delete them
   whenever you like. To cancel, put CANCELLED in the Title (POSTPONED works
   too). The date stays up, crossed out and labeled, Home says it's off, and the
   next real event leads. Deleting the row takes it down without telling anyone.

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
   Between seasons, Schedule, Roster and Home show the newest of these.
   Any of the three may be omitted — history.html only shows sections that
   have data. Archived Roster tabs that include stats (GP > 0) get extra
   stat columns (GP/K/Ast/Ace/Blk/Dig) on the history page.

   END-OF-SEASON CHECKLIST (archives the year in ~2 minutes):
   1. Duplicate the live Schedule / Roster / News tabs.
   2. Rename the copies "Schedule YYYY", "Roster YYYY", "News YYYY".
   3. Add a row for YYYY to the Seasons tab.
   4. Clear the data rows (keep the header row) in the live tabs.
      The live pages then show the season you just archived, labelled as
      last season, until the new season's data is entered. Season-year
      labels update from the new schedule dates.
   =========================================================================== */

var SHEET_ID = '1pgwjllLVC1JOYkgskhWiZ-Kwgw_klYM2UvbKBf27UO4';

// ── Internal CSV helpers ──────────────────────────────────────────────────────

// headers=1: row 1 is the header. Left to guess, Google folds every row of an
// all-text tab (a roster without stats) into the header and sends no rows.
function _sheetsURL(tab) {
  return 'https://docs.google.com/spreadsheets/d/' + SHEET_ID +
    '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent(tab);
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

/**
 * Misspellings that have turned up in the sheet, put right on the way in.
 * Fixing the sheet itself is still the better fix; these then do nothing.
 */
var _SPELLING = [
  [/\bapperance\b/g, 'appearance'], [/\bRecond\b/g, 'record'], [/\bWissahicken\b/g, 'Wissahickon'],
  [/\bSophmore\b/g, 'Sophomore'], [/\bNovemeber\b/g, 'November'], [/\bAvon Grov\b/g, 'Avon Grove']
];
function _tidy(s) {
  _SPELLING.forEach(function(p) { s = s.replace(p[0], p[1]); });
  return s;
}

function _csvToObjects(rows) {
  if (!rows.length) return [];
  var hdrs = rows[0].map(function(h) { return h.replace(/^\uFEFF/, '').trim(); });
  return rows.slice(1).filter(function(r) {
    return r.some(function(c) { return c !== ''; });
  }).map(function(row) {
    var obj = {};
    hdrs.forEach(function(h, i) { obj[h] = _tidy((row[i] || '').trim()); });
    return obj;
  });
}

/** Escape user-editable Sheet text before it is interpolated into HTML. */
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Google answers a request for a tab that doesn't exist with the FIRST tab in
 * the sheet. Each kind of tab is checked by its own columns, so a missing
 * "Schedule 2025" is reported as missing instead of showing the wrong rows.
 */
function _isRightTab(tab, rows) {
  if (!rows.length) return true;
  var r = rows[0], t = tab.toLowerCase();
  if (t.indexOf('schedule') !== -1) return ('Opponent' in r) && !('Title' in r);
  if (t.indexOf('roster')   !== -1) return ('Jersey' in r);
  if (t.indexOf('news')     !== -1) return ('Title' in r) && ('Body' in r);
  if (t.indexOf('events')   !== -1) return ('Title' in r) && !('Opponent' in r);
  if (t.indexOf('seasons')  !== -1) return ('Record' in r) && !('Opponent' in r);
  return true;
}

// ── Saved copies ─────────────────────────────────────────────────────────────
/*
   The sheet itself always wins. A copy from the last day shows while it loads.
   When Google is slow or down, the page shows the newer of two older copies: the
   one this browser kept from its last visit, and /data/sheet.json, which a
   GitHub Action brings up to date every hour (.github/workflows/backup-sheet.yml).
*/
var _CACHE_MAX_AGE = 24 * 60 * 60 * 1000; // 24h
var _SLOW = 3000;       // wait this long for Google before showing a saved copy
var _GIVE_UP = 15000;   // and this long before calling it down

/** This browser's copy of a tab, however old: { t: when, d: rows }, or null. */
function _cacheGet(tab) {
  try {
    var obj = JSON.parse(localStorage.getItem('debvb:sheet:' + tab));
    if (obj && obj.d && _isRightTab(tab, obj.d)) return obj;
  } catch (e) {}
  return null;
}

function _cacheSet(tab, rows) {
  try { localStorage.setItem('debvb:sheet:' + tab, JSON.stringify({ t: Date.now(), d: rows })); }
  catch (e) {}
}

var _backup = null, _backupFor = null;   // the site's copy, and who is waiting for it
function _getBackup(cb) {
  if (_backup) { cb(_backup); return; }
  if (_backupFor) { _backupFor.push(cb); return; }
  _backupFor = [cb];
  var xhr = new XMLHttpRequest();
  xhr.open('GET', '/data/sheet.json', true);
  xhr.timeout = 10000;
  xhr.onloadend = function() {
    var list = _backupFor;
    _backupFor = null;
    try { var b = xhr.status === 200 && JSON.parse(xhr.responseText); if (b && b.tabs) _backup = b; } catch (e) {}
    list.forEach(function(fn) { fn(_backup); });
  };
  xhr.send();
}

/** The newest saved copy of a tab: cb(err, rows). */
function _saved(tab, cb) {
  _getBackup(function(b) {
    var mine = _cacheGet(tab), site = b && b.tabs[tab];
    if (mine && (!site || mine.t >= Date.parse(b.saved))) cb(null, mine.d);
    else if (site) cb(null, site);
    else cb(new Error(b ? 'No tab named "' + tab + '"' : 'Network error'), null);
  });
}

// ── Public fetch API ──────────────────────────────────────────────────────────

var _live = {};      // tab → rows from Google, loaded on this page
var _held = {};      // tab → rows from a saved copy, used until Google answers
var _waiting = {};   // tab → [{ callback, shown }] sharing one request
var _watch = {};     // tab → callbacks to run again when its rows change
var _asking = {}, _due = {}, _late = false;

/** Google can't be reached and the page is showing a saved copy. onSheetsDown runs when that changes. */
var sheetsDown = false, onSheetsDown = null, _failing = false;
function _reached(ok) {
  _failing = !ok;
  if (ok) _late = false;
  var down = _failing && Object.keys(_held).length > 0;
  if (down !== sheetsDown) { sheetsDown = down; if (onSheetsDown) onSheetsDown(down); }
}

function _ask(tab, done) {
  var xhr = new XMLHttpRequest();
  xhr.open('GET', _sheetsURL(tab), true);
  xhr.timeout = _GIVE_UP;
  xhr.onload = function() {
    if (xhr.status !== 200) { done(new Error('Network error'), null); return; }
    var rows;
    try { rows = _csvToObjects(_parseCSV(xhr.responseText)); } catch (e) { done(e, null); return; }
    if (!_isRightTab(tab, rows)) { done(new Error('No tab named "' + tab + '"'), null); return; }
    done(null, rows);
  };
  xhr.onerror = xhr.ontimeout = function() { done(new Error('Network error'), null); };
  xhr.send();
}

/**
 * Fetch a named tab from the Google Sheet and return parsed row objects.
 * callback(err, rows[])  —  rows is an array of {ColumnHeader: value} objects.
 * A saved copy (if any) may be delivered first; the callback runs a second
 * time only when the live data differs. Errors are suppressed when a saved copy
 * was already shown. Several parts of a page can ask for the same tab:
 * they share one request and one rows array, so never sort or edit it in place.
 */
function fetchSheet(tab, callback) {
  var have = _live[tab] || (_waiting[tab] ? null : _held[tab]);
  if (have) { callback(null, have); return; }
  var copy = _cacheGet(tab), me = { callback: callback, shown: _held[tab] || (copy && Date.now() - copy.t < _CACHE_MAX_AGE ? copy.d : null) };
  if (me.shown) callback(null, me.shown);
  if (_waiting[tab]) { _waiting[tab].push(me); return; }
  _waiting[tab] = [me];

  function each(fn) { var list = _waiting[tab] || []; delete _waiting[tab]; list.forEach(fn); }
  // Google is taking a while: show the saved copy and keep waiting
  var slow = setTimeout(function() {
    _late = true;
    _saved(tab, function(err, rows) {
      if (err || !_waiting[tab]) return;
      _held[tab] = rows;
      _waiting[tab].forEach(function(w) { if (!w.shown) { w.shown = rows; w.callback(null, rows); } });
    });
  }, _late ? 0 : _SLOW);

  _ask(tab, function(err, rows) {
    clearTimeout(slow);
    if (!err) {
      _live[tab] = rows; delete _held[tab]; _cacheSet(tab, rows);
      _reached(true);
      each(function(w) { if (!w.shown || JSON.stringify(rows) !== JSON.stringify(w.shown)) w.callback(null, rows); });
    } else if (err.message !== 'Network error') {
      _reached(true);
      each(function(w) { if (!w.shown) w.callback(err, null); });
    } else {
      _saved(tab, function(none, old) {
        if (old) _held[tab] = old;
        _reached(false);
        each(function(w) { if (!w.shown || old && JSON.stringify(old) !== JSON.stringify(w.shown)) w.callback(old ? null : none, old); });
      });
    }
  });
}

/** Run callback(null, rows) whenever this tab's rows change while the page is open. */
function onSheet(tab, callback) { (_watch[tab] = _watch[tab] || []).push(callback); }
/** fetchSheet, and again on every change. The callback has to be safe to repeat. */
function watchSheet(tab, callback) { onSheet(tab, callback); fetchSheet(tab, callback); }

/** Ask Google again for the tabs this page watches (or just `only`), and redraw what changed. */
function refreshSheets(only) {
  (only || Object.keys(_watch)).forEach(function(tab) {
    if (!_watch[tab] || _waiting[tab] || _asking[tab]) return;
    _asking[tab] = true;
    _ask(tab, function(err, rows) {
      _asking[tab] = false;
      if (err) { if (err.message === 'Network error') _reached(false); return; }
      var had = _live[tab] || _held[tab];
      _live[tab] = rows; delete _held[tab]; _cacheSet(tab, rows);
      _reached(true);
      if (!had || JSON.stringify(rows) !== JSON.stringify(had)) { _due[tab] = true; tellSheets(); }
    });
  });
}

/** site.js says when a redraw would get in someone's way; it then waits for the next try. */
var sheetsBusy = function() { return false; };
/** Redraw from the tabs that changed, or from all of them when only the clock has moved on. */
function tellSheets(all) {
  if (all) Object.keys(_watch).forEach(function(tab) { if (_live[tab] || _held[tab]) _due[tab] = true; });
  if (sheetsBusy()) return false;
  Object.keys(_due).forEach(function(tab) {
    delete _due[tab];
    _watch[tab].forEach(function(fn) { fn(null, _live[tab] || _held[tab]); });
  });
  return true;
}

/** One archived tab, e.g. ('Schedule', '2026'), trying each spelling of its name. */
function fetchSeasonTab(base, yr, callback) {
  var names = [base + ' ' + yr, base + yr, yr + ' ' + base];
  (function tryName(i) {
    if (i >= names.length) { callback(new Error('No "' + names[0] + '" tab'), null); return; }
    fetchSheet(names[i], function(err, rows) {
      if (!err && rows && rows.length) { callback(null, rows); }
      else if (err && err.message === 'Network error') { callback(err, null); }
      else { tryName(i + 1); }
    });
  }(0));
}

// ── Dates and times ───────────────────────────────────────────────────────────

var _MONS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var _MONL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
var _DOWS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var _DOWL = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var DAY_MS = 86400000;

/** The time in Exton, wherever the visitor is, so "today" and "on now" are right for everyone. */
var _EASTERN = null;
try {
  _EASTERN = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
} catch (e) {}
function nowET() {
  var d = new Date(), p = {};
  if (!_EASTERN || !_EASTERN.formatToParts) return d;
  _EASTERN.formatToParts(d).forEach(function(x) { p[x.type] = +x.value; });
  return new Date(p.year, p.month - 1, p.day, p.hour % 24, p.minute);
}
function today0() { var t = nowET(); t.setHours(0, 0, 0, 0); return t; }
/** Whole days from a to b, unaffected by the clocks changing. */
function daysBetween(a, b) { return Math.round((b - a) / DAY_MS); }
function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }

function parseISODate(iso) {
  var p = (iso || '').split('-');
  return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null;
}

/** A schedule row's date as a Date, or null. */
function rowDate(r) {
  var d = parseISODate(r.Date) || (r.Date ? _eventDate(r.Date) : null);
  return d && !isNaN(d) ? d : null;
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
      var today = today0();
      if (m[3]) {
        d = new Date(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[1] - 1, +m[2]);
      } else {
        d = new Date(today.getFullYear(), +m[1] - 1, +m[2]);
        if (today - d > 60 * DAY_MS) d.setFullYear(d.getFullYear() + 1);
      }
    } else {
      d = str ? new Date(str) : null;
    }
  }
  if (!d || isNaN(d)) return null;
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * A News row's date. "Mar 10" and "October 15" carry no year: an archived
 * post gets its season's year, a current one its most recent occurrence.
 */
function newsDate(r, year) {
  var s = (r.Date || '').trim(), d = _eventDate(s);
  if (!d) return null;
  if (!/\d{4}|\/\d{2}$/.test(s)) {
    var y = +year || today0().getFullYear();
    d = new Date(y, d.getMonth(), d.getDate());
    if (!year && d - today0() > 7 * DAY_MS) d.setFullYear(y - 1);
  }
  return d;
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

/** Minutes after midnight → "7:30 PM". */
function fmtClock(mins) {
  var h = Math.floor(mins / 60) % 24, m = mins % 60;
  return ((h % 12) || 12) + ':' + _pad2(m) + ' ' + (h < 12 ? 'AM' : 'PM');
}
function _pad2(n) { return (n < 10 ? '0' : '') + n; }

/** "Tuesday, April 7" / "Tue, Apr 7" / "April 7" */
function dayLong(d)  { return _DOWL[d.getDay()] + ', ' + _MONL[d.getMonth()] + ' ' + d.getDate(); }
function dayShort(d) { return _DOWS[d.getDay()] + ', ' + _MONS[d.getMonth()] + ' ' + d.getDate(); }
function monthDay(d) { return _MONL[d.getMonth()] + ' ' + d.getDate(); }

/**
 * Where a date stands by the clock: 'ahead', 'on' or 'over'. Times are minutes
 * after midnight. With no end time it runs for `length`; with no start time it
 * stays ahead all day.
 */
function clockPhase(d, start, end, length) {
  var today = today0(), n = nowET();
  if (d - today !== 0) return d < today ? 'over' : 'ahead';
  if (start == null) return 'ahead';
  n = n.getHours() * 60 + n.getMinutes();
  return n < start ? 'ahead' : n < (end == null ? start + length : end) ? 'on' : 'over';
}

// ── Called off ────────────────────────────────────────────────────────────────

var _OFF = "\\b(?:cancel(?:l?ed)?|canc|cxl'?d?|postponed|ppd)\\b";
/** 'Cancelled', 'Postponed' or '', from however it was typed: CANCELLED, canceled, PPD ... */
function offWord(s) {
  var m = new RegExp(_OFF, 'i').exec(s || '');
  return !m ? '' : /^p/i.test(m[0]) ? 'Postponed' : 'Cancelled';
}
/** The same text without that word: "CANCELLED - Open Gym" → "Open Gym". */
function withoutOff(s) {
  return !offWord(s) ? s || '' : s.replace(new RegExp("[\\s\\-–—:,.!*(\\[]*" + _OFF + "[\\s\\-–—:,.!*)\\]]*", 'ig'), ' ').trim();
}

// ── Matches (Schedule tab) ────────────────────────────────────────────────────

var DE_GYM_ADDRESS = '50 Devon Dr, Exton, PA 19341';
var DE_HUDL_URL = 'https://fan.hudl.com/usa/pa/exton/organization/13507/downingtown-east-high-school/team/730061/boys-varsity-volleyball';

function isHomeRow(r)  { return (r.Location || '').toLowerCase() === 'home'; }
function isScrim(r)    { return (r.Type || '').toLowerCase().indexOf('scrim') === 0; }
function isPlayoff(r)  { return (r.Type || '').toLowerCase().indexOf('playoff') === 0; }
/** 'W', 'L' or '' */
function resultOf(r)   { var x = (r.Result || '').toUpperCase(); return x === 'W' || x === 'L' ? x : ''; }
/** "vs Kennett" at home, "at Kennett" away. */
function oppText(r)    { return (isHomeRow(r) ? 'vs ' : 'at ') + (withoutOff(r.Opponent) || 'TBD'); }
function scoreText(s)  { return String(s || '').replace(/\s*[-–]\s*/, '–'); }
/** "Won 3–0", "Lost 1–3", or '' before the match. */
function resultText(r) {
  var x = resultOf(r);
  return x ? (x === 'W' ? 'Won' : 'Lost') + (r.Score ? ' ' + scoreText(r.Score) : '') : '';
}
/** Start time in minutes. No match starts before 7 in the morning, so 5:00 AM means 5:00 PM. */
function matchMins(r) {
  var c = parseClock(r.Time);
  return c != null && c < 420 ? c + 720 : c;
}
function matchTime(r) { var c = matchMins(r); return c == null ? (r.Time || '') : fmtClock(c); }
function matchWhere(r) { return r.Address || (isHomeRow(r) ? DE_GYM_ADDRESS : ''); }

/** 'Cancelled' or 'Postponed' when a match is off. Result is the place for it; the other columns work too. */
function matchOff(r) { return resultOf(r) ? '' : offWord([r.Result, r.Score, r.Time, r.Type, r.Opponent].join(' ')); }
var MATCH_MINS = 180;   // a match counts as "on now" for three hours, unless its result is in first
function matchClock(r) { var d = rowDate(r); return d ? clockPhase(d, matchMins(r), null, MATCH_MINS) : 'ahead'; }
/** 'ahead', 'on', 'over' (no result yet), 'done' or 'off' */
function matchPhase(r) { return matchOff(r) ? 'off' : r.Result ? 'done' : matchClock(r); }
/** Played in the last three days and still without a result. Scrimmages don't get one. */
function scoreDue(r) { return !isScrim(r) && matchPhase(r) === 'over' && daysBetween(rowDate(r), today0()) <= 3; }

/** Rows in date order, undated ones last. */
function schedSorted(rows) {
  return rows.map(function(r, i) { var d = rowDate(r); return { r: r, t: d ? d.getTime() : Infinity, i: i }; })
    .sort(function(a, b) { return a.t === b.t ? a.i - b.i : a.t - b.t; })
    .map(function(x) { return x.r; });
}

/** Regular season only, the way the Seasons tab counts it: no scrimmages, no playoffs. */
function schedRecord(rows) {
  var w = 0, l = 0;
  rows.forEach(function(r) {
    if (isScrim(r) || isPlayoff(r)) return;
    if (resultOf(r) === 'W') w++;
    else if (resultOf(r) === 'L') l++;
  });
  return { w: w, l: l };
}

/** Matches still to be played or being played now, earliest first. withOff adds the ones called off. */
function schedUpcoming(rows, withOff) {
  return schedSorted(rows).filter(function(r) {
    var p = matchPhase(r);
    return rowDate(r) && (p === 'ahead' || p === 'on' || withOff && p === 'off' && matchClock(r) !== 'over');
  });
}

/** Matches with a W or L, most recent first. */
function schedPlayed(rows) {
  return schedSorted(rows).filter(function(r) { return resultOf(r) && rowDate(r); }).reverse();
}

/** The year the matches fall in, from the first dated row. */
function schedYear(rows) {
  var d = rows.length ? rowDate(schedSorted(rows)[0]) : null;
  return d ? d.getFullYear() : null;
}

// ── Events tab ────────────────────────────────────────────────────────────────

/** Category key → filter label and the #hash used in shareable links. */
var EVENT_TYPES = [
  { key: 'opengym',    label: 'Open gym',       chip: 'Open gyms',   hash: 'open-gym'    },
  { key: 'tryouts',    label: 'Tryouts',        chip: 'Tryouts',     hash: 'tryouts'     },
  { key: 'practice',   label: 'Practice',       chip: 'Practices',   hash: 'practice'    },
  { key: 'match',      label: 'Match',          chip: 'Matches',     hash: 'matches'     },
  { key: 'meeting',    label: 'Meeting',        chip: 'Meetings',    hash: 'meetings'    },
  { key: 'clinic',     label: 'Clinic',         chip: 'Clinics',     hash: 'clinics'     },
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

/** Events-tab row → normalised event (null when the row has no usable date). */
function eventFromRow(r) {
  var d = _eventDate(r.Date);
  if (!d) return null;
  var off = offWord(r.Title) || (/^\W*(cancel|canc\b|cxl|postponed|ppd)/i.test(r.Notes || '') ? offWord(r.Notes) : '');
  var t = withoutOff(r.Title) || r.Type || 'Event';
  return {
    key: eventTypeKey(r.Type), title: t, name: eventName(t), off: off,
    d: d, time: r.Time || '', endTime: r.EndTime || '',
    place: r.Location || '', address: r.Address || '', notes: r.Notes || '', result: ''
  };
}

/** "Tryouts - Day 1" → "Tryouts, day 1"; "Open Gym" → "Open gym". Other titles stay as typed. */
function eventName(t) {
  return t.replace(/\s*[-–—]\s*day\s+(\d+)/i, ', day $1')
    .replace(/^Open Gyms?$/i, 'Open gym').replace(/^Scoring Clinic$/i, 'Scoring clinic');
}

/** Schedule-tab row → normalised event, so matches sit alongside everything else. */
function eventFromMatch(r) {
  var d = rowDate(r);
  if (!d) return null;
  var c = matchMins(r);
  return {
    key: 'match', title: oppText(r), name: oppText(r), row: r, off: matchOff(r),
    d: d, time: c == null ? (r.Time || '') : fmtClock(c), endTime: '',
    place: '', address: matchWhere(r), notes: isScrim(r) ? 'Scrimmage' : isPlayoff(r) ? 'Playoff match' : '',
    result: resultText(r) || (scoreDue(r) ? 'Final score coming' : '')
  };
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

/** "7:30 to 9:30 PM", "11:00 AM to 1:00 PM", "7:30 PM", or '' when no time was entered. */
function eventTimeText(e) {
  var t = eventTimes(e);
  if (t.start == null) return e.time || '';
  if (t.end == null) return fmtClock(t.start);
  var a = fmtClock(t.start), b = fmtClock(t.end);
  return (a.slice(-2) === b.slice(-2) ? a.slice(0, -3) : a) + ' to ' + b;
}

/** Who an event is for, when that's the same every time. A note that says "Open to ..." wins. */
function eventWho(e) {
  return e.key === 'opengym' && !/\bopen to\b/i.test(e.notes || '') ? 'Open to every Downingtown East student.' : '';
}
function eventStartText(e) { var t = eventTimes(e); return t.start == null ? (e.time || '') : fmtClock(t.start); }

/** "Main gym" → "in the main gym"; "Exton Park" → "at Exton Park"; '' stays ''. */
function placeText(p) {
  p = (p || '').trim();
  if (!p) return '';
  if (/^(the )?((main|aux|auxiliary|small|upper|lower|front|back|side|student|school) )*(gym|gymnasium|library|cafeteria|auditorium|weight room|lobby|parking lot|stadium|turf|courtyard)$/i.test(p)) {
    return 'in the ' + p.toLowerCase().replace(/^the /, '');
  }
  return 'at ' + p.replace(/^at /i, '');
}

/** Sort key: date, then start time (all-day first). */
function eventSortValue(e) {
  var c = parseClock(e.time);
  return e.d.getTime() + (c == null ? 0 : c * 60000);
}
function eventsSorted(list) {
  return list.slice().sort(function(a, b) { return eventSortValue(a) - eventSortValue(b); });
}

/** 'ahead', 'on' or 'over'. Two hours when no end time was entered; a match is over once its result is in. */
function eventPhase(e) {
  if (e.row && e.row.Result && !e.off) return 'over';
  var t = eventTimes(e);
  return clockPhase(e.d, t.start, t.end, e.row ? MATCH_MINS : 120);
}

/** Events that haven't finished, earliest first. withOff adds the ones called off. */
function eventsUpcoming(events, withOff) {
  return eventsSorted(events.filter(function(e) { return (withOff || !e.off) && eventPhase(e) !== 'over'; }));
}

/** Rows that differ only by date belong to one entry. Tryout days always do. */
function eventGroupKey(e) {
  if (e.key === 'match') return 'match|' + e.title + '|' + e.d.getTime();
  if (e.key === 'tryouts') return 'tryouts' + e.off;
  return [e.off, e.key, e.title, e.time, e.endTime, e.place, e.address, e.notes].join('|').toLowerCase();
}

/** Upcoming events as [[event, …same event on later dates], …], by first date. */
function eventGroups(list) {
  var out = [], at = {};
  list.forEach(function(e) {
    var k = eventGroupKey(e);
    if (k in at) { out[at[k]].push(e); } else { at[k] = out.length; out.push([e]); }
  });
  return out;
}

// ── Roster ────────────────────────────────────────────────────────────────────

var _ROLES = {
  OH: 'Outside hitter', RS: 'Right side', OPP: 'Right side', MH: 'Middle blocker', MB: 'Middle blocker', M: 'Middle blocker',
  S: 'Setter', L: 'Libero', DS: 'Defensive specialist'
};
var _ROLE_PARTS = {
  OH: 'outside', RS: 'right side', OPP: 'right side', MH: 'middle', MB: 'middle', M: 'middle', S: 'setter', L: 'libero', DS: 'defensive specialist'
};
/** "OH" → "Outside hitter", "S/L" → "Setter and libero". Anything else stays as typed. */
function roleName(role) {
  var t = (role || '').trim(), parts = t.toUpperCase().split(/\s*\/\s*/);
  if (parts.length === 1) return _ROLES[parts[0]] || t;
  if (!parts.every(function(p) { return _ROLE_PARTS[p]; })) return t;
  var s = parts.map(function(p) { return _ROLE_PARTS[p]; }).join(' and ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
var _YEARS = { fr: 'Freshman', so: 'Sophomore', jr: 'Junior', sr: 'Senior' };
function yearName(y) { return _YEARS[(y || '').toLowerCase().replace('.', '')] || y || ''; }

function csvRowToPlayer(r) {
  var gp = parseInt(r.GP, 10) || 0;
  function n(k) { return parseInt(r[k], 10) || 0; }
  function f(k) { var x = parseFloat(r[k]); return isNaN(x) ? null : x; }
  return {
    team: /^j/i.test(r.Team || '') ? 'jv' : /^v/i.test(r.Team || '') ? 'varsity' : '',
    jersey: r.Jersey || '', name: r.Name || '', role: roleName(r.Role), year: yearName(r.Year), height: r.Height || '',
    stats: gp > 0 ? {
      gp: gp, sp: n('SP'), kills: n('Kills'), errors: n('Errors'), attempts: n('Attempts'),
      aces: n('Aces'), svcErr: n('SvcErr'), svcAtt: n('SvcAtt'), sRtg: f('SrvRtg'),
      srRtg: f('SRRtg'), srAtt: n('SRAtt'), assists: n('Assists'), setAtt: n('SetAtt'), setPct: f('SetPct'),
      blocks: n('Blocks'), digs: n('Digs')
    } : null
  };
}

// ── News ──────────────────────────────────────────────────────────────────────

function newsType(r) { var t = (r.Type || '').toLowerCase(); return t === 'win' || t === 'loss' ? t : 'info'; }
/** The title without a trailing "(W 3-0)": the score is always shown beside it. */
function newsTitle(r) { return (r.Title || '').replace(/\s*\([WL]\s*\d+\s*[-–]\s*\d+\)\s*$/i, ''); }

/** Posts newest first, exact repeats dropped. `year` is the season for archived posts. */
function newsSorted(rows, year) {
  var seen = {};
  return rows.filter(function(r) {
    var k = [r.Date, r.Title, r.Body].join('|');
    if (seen[k] || !(r.Title || r.Body)) return false;
    return (seen[k] = true);
  }).map(function(r) { var d = newsDate(r, year); return { r: r, t: d ? d.getTime() : 0 }; })
    .sort(function(a, b) { return b.t - a.t; }).map(function(x) { return x.r; });
}

/**
 * Every set of a match as [[East, them], …], or null. They come from an
 * optional SetScores column, else from the recap text ("25-18, 25-12, 25-16"),
 * and are only used when they add up to the match score.
 */
function setScores(r) {
  var de = parseInt(r.SetsDE, 10), op = parseInt(r.SetsOpp, 10);
  if (isNaN(de) || isNaN(op) || de + op < 2 || de + op > 5) return null;
  var re = /(\d{1,2})\s*[-–]\s*(\d{1,2})/g, text = r.SetScores || r.Body || '', out = [], m;
  while ((m = re.exec(text))) {
    var a = +m[1], b = +m[2], hi = Math.max(a, b), gap = Math.abs(a - b);
    if (gap >= 2 && (hi >= 25 || hi === 15 || (hi > 15 && gap === 2))) out.push([a, b]);
  }
  if (out.length !== de + op) return null;
  var won = out.filter(function(s) { return s[0] > s[1]; }).length;
  if (won === de) return out;
  return out.length - won === de ? out.map(function(s) { return [s[1], s[0]]; }) : null;
}

// ── Seasons tab ───────────────────────────────────────────────────────────────

/** Archived seasons, newest first. */
function seasonRows(rows) {
  return (rows || []).filter(function(r) { return /^(19|20)\d{2}$/.test((r.Year || '').trim()); })
    .sort(function(a, b) { return +b.Year - +a.Year; });
}
function parseRecord(s) {
  var m = /^\s*(\d+)\s*[-–]\s*(\d+)\s*$/.exec(s || '');
  return m ? { w: +m[1], l: +m[2] } : null;
}
/**
 * The matches a season's record is made of: the regular season, unless the
 * record in the Seasons tab only adds up with the playoffs counted in.
 */
function recordMatches(rows, record) {
  var all = schedSorted(rows).filter(function(r) { return resultOf(r) && !isScrim(r) && rowDate(r); });
  var regular = all.filter(function(r) { return !isPlayoff(r); });
  function fits(list) {
    return record && list.length === record.w + record.l && list.filter(function(r) { return resultOf(r) === 'W'; }).length === record.w;
  }
  return !fits(regular) && fits(all) ? all : regular;
}

// ── Calendar entries: one shape for matches and events ────────────────────────

function _ymd(d) { return d.getFullYear() + _pad2(d.getMonth() + 1) + _pad2(d.getDate()); }
function _icsEscape(s) { return String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n'); }

/** Two hours when no end time is known, all day when no start is. Eastern wall-clock time. */
function _calEntry(title, d, start, end, where, notes, page, uid) {
  var a, b;
  if (start == null) { a = _ymd(d); b = _ymd(addDays(d, 1)); }
  else {
    var at = function(mins) { var x = new Date(d); x.setMinutes(mins); return _ymd(x) + 'T' + _pad2(x.getHours()) + _pad2(x.getMinutes()) + '00'; };
    a = at(start); b = at(end == null ? start + 120 : end);
  }
  return { title: title, d: d, allDay: start == null, start: a, end: b, where: where, notes: notes, url: 'https://debvb.github.io/' + page, uid: (uid || a) };
}
function calFromMatch(r) {
  var d = rowDate(r);
  return d ? _calEntry('DE Boys Volleyball ' + oppText(r), d, matchMins(r), null, matchWhere(r), '', 'schedule.html',
    r.Date + '-' + (r.Opponent || 'tbd').toLowerCase().replace(/[^a-z0-9]+/g, '-')) : null;
}
function calFromEvent(e) {
  if (e.row) return calFromMatch(e.row);
  var t = eventTimes(e);
  var c = _calEntry(e.name + ', DE Boys Volleyball', e.d, t.start, t.end, e.address || (e.place ? e.place + ', Downingtown East High School' : ''), e.notes, 'events.html');
  c.uid = c.start + '-' + e.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return c;
}

function googleCalURL(c) {
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    '&text=' + encodeURIComponent(c.title) + '&dates=' + c.start + '/' + c.end + (c.allDay ? '' : '&ctz=America/New_York') +
    '&details=' + encodeURIComponent((c.notes ? c.notes + '\n\n' : '') + c.url) + '&location=' + encodeURIComponent(c.where || '');
}

/** Calendar entries → the text of one .ics file. */
function icsText(list) {
  var n = new Date();
  var stamp = n.getUTCFullYear() + _pad2(n.getUTCMonth() + 1) + _pad2(n.getUTCDate()) + 'T' +
              _pad2(n.getUTCHours()) + _pad2(n.getUTCMinutes()) + _pad2(n.getUTCSeconds()) + 'Z';
  var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DEBVB//Calendar//EN', 'CALSCALE:GREGORIAN'];
  list.forEach(function(c) {
    lines.push('BEGIN:VEVENT', 'UID:' + c.uid + '@debvb.github.io', 'DTSTAMP:' + stamp,
      (c.allDay ? 'DTSTART;VALUE=DATE:' : 'DTSTART:') + c.start,
      (c.allDay ? 'DTEND;VALUE=DATE:'   : 'DTEND:')   + c.end,
      'SUMMARY:' + _icsEscape(c.title));
    if (c.where) lines.push('LOCATION:' + _icsEscape(c.where));
    lines.push('DESCRIPTION:' + _icsEscape((c.notes ? c.notes + '\n\n' : '') + c.url), 'END:VEVENT');
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

/** Save `text` as a .ics download. */
function downloadICS(text, filename) {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(function() { URL.revokeObjectURL(a.href); }, 2000);
}
