/* Saves the team's Google Sheet to data/sheet.json, the copy pages show when
   Google is slow or down. Run every hour by .github/workflows/backup-sheet.yml.
   It reads the sheet with the site's own code (js/sheets.js), and leaves the
   file alone when nothing in the sheet has changed. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..', '..'), file = path.join(root, 'data', 'sheet.json');
const site = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'sheets.js'), 'utf8'), site);

const LIVE = ['Schedule', 'Events', 'Roster', 'News', 'Seasons'], SEASON = ['Schedule', 'Roster', 'News'];
const wait = ms => new Promise(done => setTimeout(done, ms));

/** A tab's rows, or null when the sheet has no tab by that name. Throws when Google can't be read. */
async function read(tab) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(site._sheetsURL(tab), { signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      // A sheet that is no longer shared answers with a sign-in page
      if (!/text\/csv/.test(res.headers.get('content-type') || '')) throw new Error('not a CSV; is the sheet still shared with "Anyone with the link"?');
      const rows = site._csvToObjects(site._parseCSV(await res.text()));
      const right = site._isRightTab(tab, rows);
      console.log(tab + ': ' + (right ? rows.length + ' rows' : 'no such tab') + ' [' + res.headers.get('cache-control') + ']');
      return right ? rows : null;
    } catch (e) {
      if (i === 3) throw new Error('Could not read the "' + tab + '" tab: ' + e.message);
      await wait(i * 5000);
    }
  }
}

(async function() {
  const tabs = {};
  for (const tab of LIVE) {
    const rows = await read(tab);
    if (rows) tabs[tab] = rows;
  }
  for (const s of site.seasonRows(tabs.Seasons)) {
    const yr = s.Year.trim();
    for (const base of SEASON) {
      for (const name of [base + ' ' + yr, base + yr, yr + ' ' + base]) {
        const rows = await read(name);
        if (rows && rows.length) { tabs[name] = rows; break; }
      }
    }
  }
  if (!Object.values(tabs).some(rows => rows.length)) throw new Error('Every tab came back empty, so the last copy stays.');

  let old = null;
  try { old = JSON.parse(fs.readFileSync(file, 'utf8')).tabs; } catch (e) {}
  if (JSON.stringify(old) === JSON.stringify(tabs)) { console.log('Nothing has changed.'); return; }
  // One row a line, so the file's history shows what changed
  const body = Object.keys(tabs).map(t => JSON.stringify(t) + ': [' + tabs[t].map(r => '\n' + JSON.stringify(r)).join(',') + ']').join(',\n');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, '{"saved": ' + JSON.stringify(new Date().toISOString()) + ', "tabs": {\n' + body + '\n}}\n');
  console.log('Saved ' + Object.keys(tabs).map(t => t + ' (' + tabs[t].length + ')').join(', '));
}()).catch(e => { console.error(e.message); process.exit(1); });
