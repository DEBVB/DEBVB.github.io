# Downingtown East Boys Volleyball — Team Website

The official website of the **Downingtown East Cougars Boys Volleyball** program
(PIAA District 1 · Ches-Mont League · Exton, PA), live at
**[debvb.github.io](https://debvb.github.io/)**.

## What's on the site

- **Home**: changes with the calendar. In season it leads with the next match or
  last night's result, the record and team leaders. It knows when a match or an
  open gym is on now, and when it's over. Between seasons it leads with
  the next open gym, then tryouts from a week before they start (or once the
  open gyms are done), with a look back at last season and the seniors. The gold
  panel asks for players until tryouts are over, then points to the clinics
- **Schedule**: the next match, then every match on one calendar, with results,
  directions and an "Add to calendar" button. Prints on one page
- **Events**: open gyms, tryouts, practices, meetings and matches. Past ones drop
  off by themselves
- **Roster**: both teams, with headshots once a team has one; pick a varsity
  player for season stats
- **News**: match recaps with set scores and team stats
- **History**: a banner for every season, each with its schedule, rosters and
  recaps. A season with only a record links to MaxPreps instead
- **Coaches, Contact, Donate**
- **Guides**: [score sheet](https://debvb.github.io/volleyball-scoring-guide.html)
  (with an 11-step trainer), rotations, libero rules, and PIAA rules

The bar across the top of every page runs through the season's matches. Between
seasons it shows only what's coming up; results stay for a month after the last
match, then live on History.

## How it works

Static **Jekyll** site hosted on **GitHub Pages**.

| Where | What |
|---|---|
| `_layouts/default.html`, `_includes/` | The parts every page shares: running bar, menu, footer |
| `assets/css/base.css` | Colors, type and shared pieces. Each page adds its own file, named in its `css:` line |
| `js/sheets.js` | Reads the Google Sheet and makes sense of dates, scores and names |
| `js/site.js` | The running bar, menu, calendar, score tables and player pictures |
| `js/<page>.js` | What one page does, named in its `js:` line |

The look is called **Navy Out**. Colors, type and rules for new pages are in
[`BRAND.md`](BRAND.md).

**Live data comes from a Google Sheet**, so routine updates need no code changes.
The `Schedule`, `Roster`, `News` and `Events` tabs are read each time a page opens,
and checked again while it stays open: when someone comes back to the tab, every 15
minutes, and every minute from the start of a match until its result is in. The columns
for each tab are listed at the top of [`js/sheets.js`](js/sheets.js).

**If Google is slow or down**, pages show a saved copy and say so. A GitHub Action
([`backup-sheet.yml`](.github/workflows/backup-sheet.yml)) checks the sheet every hour
and saves it to `data/sheet.json` when something has changed. Don't edit that file by
hand. If the Action starts failing, check that the sheet is still shared with "Anyone
with the link". Every version of the file stays in this repository's history, so keep
anything private out of the sheet.

## Updating content

| Task | How |
|---|---|
| Add a match or result | Edit the `Schedule` tab in the Google Sheet |
| Add an open gym, tryout, practice, meeting, clinic or fundraiser | Add a row to the `Events` tab. It shows on Events, Home and the running bar. Open gyms say "Open to every Downingtown East student" by themselves; for a night that's different, start its note with "Open to ..." |
| Call off an event | Put `CANCELLED` or `POSTPONED` in its Title on the `Events` tab. It stays up, crossed out, Home says it's off, and the next event leads. Deleting the row takes it down without telling anyone |
| Call off a match | Type `Cancelled` or `Postponed` (or `PPD`) in its Result on the `Schedule` tab. Add a new row once there's a new date |
| Post news or a recap | Add a row to the `News` tab (`ShowOnHome: yes` puts it on Home) |
| Show set scores with a recap | Put them in the recap ("25-18, 25-12, 25-16") or in a `SetScores` column |
| Update player stats | Edit the `Roster` tab |
| Add a headshot | Upload a photo named after the player to [`assets/headshots/`](assets/headshots/) |
| Add photos to the Home gallery | Upload them to `photos/`, 1600px or less on the long side. A GitHub Action updates `photos/photos.json`; write a short description there for each new one |
| Edit bios and other pages | Edit that page's `.html` file |
| Archive a season | Duplicate the live tabs as `Schedule YYYY`, `Roster YYYY` and `News YYYY`, add a row to the `Seasons` tab, then clear the rows in the live tabs. Until the new season is entered, Schedule, Roster and Home show the archived one, labeled as last season (details in `js/sheets.js`) |

The record on the site covers the regular season: scrimmages and playoff matches
are left out, the same way the `Seasons` tab counts it. Both are labeled on the
schedule, so the results and the record add up.

## Contact

Maintained by **Grant Shieh**, Head Boys Volleyball Coach at Downingtown East
High School.

- Team Instagram: [@deastboysvb](https://instagram.com/deastboysvb)
- Team Twitter/X: [@devbboys](https://x.com/devbboys)
- GitHub: [github.com/DEBVB](https://github.com/DEBVB)
