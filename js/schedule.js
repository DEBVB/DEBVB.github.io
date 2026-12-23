/* Schedule: every match on one calendar, a row a week. Between seasons it shows
   the last one. Drawing helpers come from js/site.js. */
(function() {
  $('sched-print').addEventListener('click', function() { window.print(); });

  function draw(rows, archived) {
    $('sched-print').hidden = false;
    var next = archived ? null : schedUpcoming(rows)[0] || null, items = matchItems(rows, next, archived), year = schedYear(rows);
    var open = rows.filter(function(r) { return !rowDate(r) && r.Opponent; });
    if (year) $('sched-year').textContent = year;
    $('sched').innerHTML = calendarHTML(items) + agendaHTML(items) +
      (open.length ? '<h2 class="h3 sched-open">Dates still to be set</h2><ul class="sched-tba">' + open.map(function(r) { return '<li>' + esc(oppText(r)) + '</li>'; }).join('') + '</ul>' : '');
    $('sched-keys').hidden = false;
    $('key-next').hidden = !next;
    var rec = archived && archived.record || schedRecord(rows);
    // Say what the record leaves out once a playoff match is on the calendar
    var out = rows.some(function(r) { return isPlayoff(r) && resultOf(r); }) && !recordMatches(rows, rec).some(isPlayoff);
    $('sched-rec').textContent = rec.w + rec.l ? (out ? 'Regular season ' : 'Record ') + rec.w + '–' + rec.l : '';
    $('sched-cal').innerHTML = archived ? '' : addCalHTML('Add to calendar', schedUpcoming(rows).map(calFromMatch));
  }
  function say(html) {
    $('sched-print').hidden = true;
    $('sched').innerHTML = '<p class="note" role="status">' + html + '</p>'; $('sched-keys').hidden = true; }

  fetchSheet('Schedule', function(err, rows) {
    if (err) { say('Could not load the schedule. Check your connection and try again.'); return; }
    if (rows.length) {
      $('sched-note').hidden = true;
      draw(rows);
      injectEventSchema(rows);
      return;
    }
    onYear(function(y) {
      if (y.rows.length) return;
      if (!y.last || !y.last.rows.length) { say('The schedule will be posted soon.'); return; }
      $('sched-note').innerHTML = 'The ' + (y.last.year + 1) + ' schedule will be posted soon. Until then, here\'s how ' + y.last.year + ' went.';
      $('sched-note').hidden = false;
      draw(y.last.rows, y.last);
    });
  });

  // ── SportsEvent structured data, built from the live schedule ──────────────
  var HOME_VENUE = {
    "@type": "Place",
    "name": "Downingtown East High School",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "50 Devon Dr",
      "addressLocality": "Exton",
      "addressRegion": "PA",
      "postalCode": "19341",
      "addressCountry": "US"
    }
  };
  var DE_TEAM = {
    "@type": "SportsTeam",
    "name": "Downingtown East Boys Volleyball",
    "sport": "Volleyball",
    "url": "https://debvb.github.io/"
  };

  function injectEventSchema(rows) {
    var events = rows.filter(function(r) {
      return /^\d{4}-\d{2}-\d{2}$/.test(r.Date || '') && r.Opponent &&
             !isScrim(r);
    }).map(function(r) {
      var isHome = isHomeRow(r);
      var mins   = matchMins(r), time = mins == null ? null : _pad2(Math.floor(mins / 60)) + ':' + _pad2(mins % 60);
      var opp    = { "@type": "SportsTeam", "name": r.Opponent, "sport": "Volleyball" };
      var played = /^[WL]$/.test((r.Result || '').toUpperCase());

      var ev = {
        "@type": "SportsEvent",
        "name": isHome
          ? "Downingtown East vs. " + r.Opponent + " — Boys Volleyball"
          : "Downingtown East at " + r.Opponent + " — Boys Volleyball",
        "sport": "Volleyball",
        "startDate": r.Date + (time ? 'T' + time : ''),
        "eventStatus": "https://schema.org/EventScheduled",
        "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
        "url": "https://debvb.github.io/schedule.html",
        "organizer": DE_TEAM,
        "homeTeam": isHome ? DE_TEAM : opp,
        "awayTeam": isHome ? opp : DE_TEAM,
        "competitor": [DE_TEAM, opp]
      };

      if (isHome) {
        ev.location = HOME_VENUE;
      } else if (r.Address) {
        ev.location = { "@type": "Place", "name": r.Opponent, "address": r.Address };
      } else {
        ev.location = { "@type": "Place", "name": r.Opponent + " (away)" };
      }

      // Played matches carry their result; upcoming ones stay open.
      if (played && r.Score) {
        ev.description = (r.Result.toUpperCase() === 'W' ? 'Downingtown East won ' : 'Downingtown East lost ') +
                         r.Score + ' ' + (isHome ? 'vs. ' : 'at ') + r.Opponent + '.';
      }
      return ev;
    });

    if (!events.length) return;

    var el = document.getElementById('sched-schema') || (function() {
      var s = document.createElement('script');
      s.type = 'application/ld+json';
      s.id = 'sched-schema';
      document.head.appendChild(s);
      return s;
    }());

    el.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ItemList",
      "name": "Downingtown East Boys Volleyball Schedule",
      "itemListElement": events.map(function(ev, i) {
        return { "@type": "ListItem", "position": i + 1, "item": ev };
      })
    });
  }
}());
