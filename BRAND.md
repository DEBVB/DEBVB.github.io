# Camcorder brand: website reference

The site uses the web version of the team's Camcorder Reels brand. It is softer
than the Reels so pages stay easy to read. Use this page when you add or change
a page, so new work matches what is already there.

The values below live in [`assets/css/camcorder.css`](assets/css/camcorder.css)
(`:root`). Use the variables (`var(--gold)`), not raw colours.

## Which pages use it

- **Camcorder:** home, schedule, events, roster, coaches, news, history, contact,
  donate, 404. Shared menu and footer: `_includes/cc-nav.html` and
  `_includes/cc-footer.html`.
- **Original design (do not restyle):** the guide pages (Score Sheet Guide,
  Rotations Explained, Libero Rules, PIAA Rules). Guides set `classic: true` in
  their front matter and load `site.css`. The Score Sheet Guide is a standalone
  page.

A new team page gets the Camcorder look automatically. A new guide page should
set `classic: true`.

## Colour

| Variable | Value | Use |
|---|---|---|
| `--royal` | `#004696` | Page background |
| `--tape` | `#0057CB` | **Highlight bands only:** the blue title band at the top of each page, the record strip, the open gym band. Never a full page. |
| `--night` | `#00346F` | Footer |
| `--gold` | `#FCBD06` | Big titles, labels, ▶ markers, wins, the main link |
| `--white` | `#FFFFFF` | Main text |
| `--dim` | 80% white | Secondary text: dates, places, notes |
| `--rule` | 22% white | Thin dividers between rows |
| `--rule-strong` | 80% white | Lines under section headings |
| `--box` | 85% black | Text boxes over photos (home hero, events "Next up", roster cards) |

## Type

- **One font: VT323.** It is the only web font loaded. If it can't load, a
  size-matched monospace font stands in. Do not add other fonts.
- **Capitals** for headings, the menu, labels and buttons.
  **Normal case** for details and paragraphs (dates, places, notes, body text).
- Big gold page titles use the `.page-header` pattern:
  `<h1>Program name <em>Page</em></h1>`. The `<em>` becomes the big gold word,
  and the full text stays in the heading for search engines.
- Sizes are in `rem`. The root size is 100% on phones and eases down to 85% from
  about 1280px wide, so desktop doesn't look zoomed in. Write new sizes in
  `rem` (16px = 1rem); borders and shadows stay in `px`.

## Shadows

Hard drop shadows, no blur.

| Variable | Size | Use |
|---|---|---|
| `--sh1` | 1px, soft black | Body text (set on `body`) |
| `--sh2` | 2px black | Medium labels, menu, buttons |
| `--sh3` | 3px black | Section headings |
| `--sh4` | 4px black | **Only** the big gold titles |

Paragraphs and text inside black boxes have no shadow.

## Marks and links

- **▶ in gold** marks the current page in the menu, the current filter, the
  next match on the schedule and the main link in a row. Use it once per group,
  not on every link.
- Links in paragraphs are underlined. Links in menus and rows are plain
  capitals.
- Results: a win (W) is gold; a loss stays white.

## Photos

- Photos get a light grain overlay with the `.cc-grain` class. The photo files
  themselves are not edited.
- Text over a photo always sits in a `--box` black box, never directly on the
  photo.

## Logos

| File | Use |
|---|---|
| `downingtown-east-de-logo.png` | **The Camcorder mark:** pixel-art DE in gold, tape blue and royal, with a hard black shadow. Menu bar, roster cards, tryouts band. Always add `image-rendering: pixelated` so it stays crisp when scaled. |
| `downingtown-east-de-logo-print.png` | Black-ink version of the same mark, used only in print |
| `downingtown-east-volleyball-mark.png` | Original DE monogram, used by the guide pages' menu and footer |
| `downingtown-east-volleyball-logo.png` | Search results and structured data |
| `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | The pixel DE mark on royal, scaled by whole pixels (1×, 3× and 9×) so it stays sharp. The 16px and 32px favicon sizes are shrunk smoothly because the mark can't fit whole pixels at those sizes. |
| `social-card.jpg` | Link preview (1200×630): the lineup photo with grain, the mark and title in a black box, and a tape-blue band with the web address |

The word VOLLEYBALL is not part of the mark on the website; the menu bar already
says "Boys Volleyball" next to it.

## States and small touches

- **Loading:** add the `cc-loading` class to a "Loading …" message (no "…").
  It shows dim text with a blinking gold block cursor.
- **Selected text:** gold highlight with black text (site-wide).
- **Long page text for search:** put it in the closed
  `<details class="page-about">` panel at the foot of the page, with a short
  `<summary>` such as "About the season". Never hide text with `display: none`
  or screen-reader-only styles: search engines treat text no one can open as
  spam.

## Print

Every Camcorder page prints on white paper with black text and no shadows.
Menus, footer, photos and the About panels are left out. The black pixel DE mark,
the team name and the web address are printed at the top. Use `.no-print` on anything else that should
not print.

## What stays out of the website

These belong to the Reels only:

- REC dot, SP/LP, timecode, battery or other camcorder readouts
- Tape blue as a full page background
- All-capital paragraphs or details
- 4px shadows on anything but the big gold titles
