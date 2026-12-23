# Navy Out: how the website looks

A reference for adding or changing a page, so new work matches what is there.
Everything below lives in [`assets/css/base.css`](assets/css/base.css). Use the
variables (`var(--gold)`), not raw colors.

## Color

| Variable | Value | Use |
|---|---|---|
| `--navy` | `#0E1B45` | Page background, and text on white or gold |
| `--deep` | `#091234` | Footer and quiet panels |
| `--royal` | `#1E3FAE` | Running bar, home matches, big panels |
| `--gold` | `#FCBD06` | Wins, whatever is next, the main button |
| white | `#FFFFFF` | Text on navy; score cards and guide pages |
| `--soft`, `--pale` | | Second line of text on navy, on royal |
| `--ink2`, `--ink3` | | Second line of text on white |
| `--wood` | `#E2A85C` | Court floors only |
| `--red` | `#B3261E` | Red ink in the score sheet guide only |

- Gold always means something: a win, the next thing on the calendar, or the one
  button that matters. If everything is gold, nothing is.
- Losses are slate or plain white, never red.
- **No teal or green**, photos included. Some gym photos turn the blue bleachers
  green; leave those out or correct the color first.

## Type

- **Big Shoulders Display** for scores, headlines, dates and opponents.
- **Instrument Sans** for everything else, 17px or larger for reading.
- Normal case everywhere. No all-capital labels, no small label above a heading,
  no monospace, no arrows on links.
- One very large thing per screen (a score, a date, a headline). Keep the rest quiet.

## Layout

- Square corners. No shadows on boxes.
- `.wrap` sets the page width and side margins. Leave real space between sections
  (`--gap`).
- Photos fade into the navy page or meet it at a clean edge. White cards may
  overlap a photo; text never sits straight on a busy one.
- The running bar stays at the top of every page.
- Phones: everything stacks in one column at 720px. Calendars turn into lists at
  960px, where their boxes get too narrow for team names. The menu becomes a
  button at 1060px, and from there down the header stays on screen: anything else
  that sticks starts at `var(--stick)`.

## Pieces to reuse

| Class | What it is |
|---|---|
| `.h1` `.h2` `.h3` `.big` | Headline sizes |
| `.btn`, `.btn-line`, `.btn-navy`, `.btn-royal` | Buttons. `.btn` is gold: one per group |
| `.link` | Underlined text link. One that stands alone gets extra room for a thumb on touch screens |
| `.on-royal` `.on-gold` `.on-deep` `.on-white` | Section backgrounds, with text to match |
| `.cal`, `.agenda`, `.tiles` | Calendar, and its phone and tablet versions |
| `.sets` | Set-by-set score table |
| `.jersey` | A sleeveless jersey with a number |
| `.bleachers` | EAST across the bleachers, with the team in front. Short enough that the headline under it is on the first screen. Keep the whole E in view, foot included, or it says FAST |
| `.about` | The closed panel of page text at the foot of a page |

## Results and events

- Home match: royal. Away: outlined. Next up: gold.
- Cancelled or postponed: the name is crossed out in the quiet blue, with the word
  under it. The date itself is never crossed out.
- A win is gold and says "Won 3–1". A loss says "Lost 1–3".
- Season chart: up and gold is a win, down and slate is a loss, white is the one
  picked.

## Photos

- Pictures the design depends on are in `assets/img/`. The Home gallery reads
  `photos/`.
- Headshots go in `assets/headshots/`; see the note in that folder. A team with
  none is a plain numbered list, not a page of blank figures.
- Every photo needs a short description of what is in it (`alt`).

## Logos

| File | Use |
|---|---|
| `downingtown-east-volleyball-mark.png` | The DE monogram on a clear background: menu, print and icons |
| `downingtown-east-volleyball-logo.png` | Search results and structured data |
| `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | The monogram on navy |
| `social-card.jpg` | Link preview, 1200 x 630 |
| `downingtown-east-de-logo.png`, `-print.png` | The pixel DE from the Camcorder Reels. Not used on the website now |

## Page text for search

Put longer text in the closed `<details class="about">` panel at the foot of the
page. Never hide text with `display: none`: search engines treat text no one can
open as spam. Each page has one `<h1>` that includes the program name.

## Print

Pages print black on white with the logo, team name and web address on top. The
bar, menu, footer, photos and About panels are left out. Add `.no-print` to
anything else that shouldn't print.
