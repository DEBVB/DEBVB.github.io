# Downingtown East Boys Volleyball — Team Website

The official website of the **Downingtown East Cougars Boys Volleyball** program
(PIAA District 1 · Ches-Mont League · Exton, PA), live at
**[debvb.github.io](https://debvb.github.io/)**.

## What's on the site

- **Home** — next match over the photo slideshow, record and last five results,
  latest recap and what's coming up, roster/coaches/guides tiles with a row of
  quick links (Instagram, Remind, Hudl, MaxPreps, Donate), and a
  closed-by-default "About the program" panel
- **Schedule** — full season schedule with results, home/away, and directions
- **Roster** — Varsity & JV player cards with per-player season stats
- **News** — match recaps with scoreboards and team stat lines
- **History** — archives of past seasons: old rosters, schedules/results, and news
- **Coaches / Contact / Donate** — staff bios, email links, Venmo support
- **[Score Sheet Guide](https://debvb.github.io/volleyball-scoring-guide.html)** — interactive scorebook tutorial

## How it works

Static **Jekyll** site hosted on **GitHub Pages**. Shared chrome (head, nav,
footer) lives in `_includes/` and `_layouts/default.html`; per-page styles in
`assets/css/`.
The look follows the team's Camcorder brand: colours, font, shadows and the
rules for new pages are in [`BRAND.md`](BRAND.md).

**Live data comes from a Google Sheet** — no code changes needed for routine
updates. `js/sheets.js` fetches the published sheet's `Schedule`, `Roster`,
`News`, and `Events` tabs as CSV at page load (with a 24-hour localStorage fallback
cache). Column formats for each tab are documented at the top of
[`js/sheets.js`](js/sheets.js).

**Photos come from Google Drive.** Put photos anywhere in the shared
**Volleyball Photos** Drive folder. Every hour a GitHub Action
(`.github/workflows/update-photos.yml`) copies new photos into
`photos/drive/`, shrinks them to 1600px, strips location data, removes ones
deleted from Drive, and rebuilds `photos/photos.json`. That file drives the
homepage slideshow (newest first) and the photos under each News post.

- **Matching photos to a post:** a photo joins the News post with the same
  date. Put the date in the folder name — `2026-11-23 Open Gym`,
  `11-23-2026 vs Avon Grove` or `Nov 23 Open Gym` all work — or the photo's
  camera date is used. To show other photos, fill the News tab's `Photos`
  column with a date (`11/23`), several dates, or a folder name
  (`East vs West`); `none` hides them.
- **Keeping a photo off the site:** start its file or folder name with `_`,
  e.g. a folder `_not on site`.
- **Alt text:** comes from the folder name (`Open Gym: Downingtown East…`);
  a photo's Drive description, if set, is used instead.
- **Run it now:** GitHub → Actions → *Update photos* → *Run workflow*.
  Images committed straight into `photos/` still work and show after the
  Drive photos.

One-time setup: share the Drive folder as *Anyone with the link → Viewer*;
in Google Cloud Console create a project, enable the **Google Drive API**,
and create an API key restricted to that API; then add two repository
secrets (Settings → Secrets and variables → Actions): `DRIVE_API_KEY` (the
key) and `DRIVE_FOLDER_ID` (the ID at the end of the folder's URL). The
folder ID is a secret so the original, full-size photos aren't linked from
this public repo. GitHub turns off hourly runs after 60 days without any
commits to the repo; re-enable on the Actions tab if that happens.

## Updating content

| Task | How |
|---|---|
| Add a game / result | Edit the `Schedule` tab in the Google Sheet |
| Add an open gym, tryout, practice, meeting, clinic, or fundraiser | Add a row to the `Events` tab — it appears on `events.html` and the home page |
| Post news / a recap | Add a row to the `News` tab (`ShowOnHome: yes` to feature it); that day's Drive photos show with it |
| Update player stats | Edit the `Roster` tab |
| Add photos (slideshow + news) | Drop them in the Volleyball Photos Drive folder — date in the folder name puts them with that day's News post |
| Edit bios / pages | Edit the corresponding `.html` file |
| Archive a season | Duplicate the live tabs as `Schedule YYYY` / `Roster YYYY` / `News YYYY` (spacing variants accepted), add a row to the `Seasons` tab, then clear the data rows in the live tabs — the live pages show "posted soon" placeholders until new-season data is entered (details in `js/sheets.js`) |

## Contact

Maintained by **Grant Shieh**, Head Boys Volleyball Coach at Downingtown East
High School.

- Team Instagram: [@deastboysvb](https://instagram.com/deastboysvb)
- Team Twitter/X: [@devbboys](https://x.com/devbboys)
- GitHub: [github.com/DEBVB](https://github.com/DEBVB)
