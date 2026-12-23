/* Match recaps, drawn the same way on News and on a finished season's page. */

/** An address for one post: /news.html#win-vs-west-chester-rustin-mar-31 */
function postId(r) { return playerSlug(newsTitle(r) + ' ' + r.Date); }
function hasScore(r) { return newsType(r) !== 'info' && r.SetsDE !== '' && r.SetsOpp !== ''; }
function hitText(v) {
  var n = parseFloat(String(v || '').replace(/\s/g, ''));
  return isNaN(n) ? '' : (n < 0 ? '–' : '') + Math.abs(n).toFixed(3).replace(/^0/, '');
}
/** The team's numbers for a match, leaving out any left blank. */
function postStats(r) {
  return [['Kills', r.Kills], ['Assists', r.Assists], ['Aces', r.Aces], ['Blocks', r.Blocks], ['Digs', r.Digs], ['Hitting', hitText(r.HitEff)]]
    .filter(function(x) { return x[1] != null && x[1] !== ''; });
}
function statsHTML(r) {
  var list = postStats(r);
  return list.length ? '<dl class="rc-s">' + list.map(function(x) { return '<div><dd>' + esc(x[1]) + '</dd><dt>' + x[0] + '</dt></div>'; }).join('') + '</dl>' : '';
}

/** One post as a row that opens. `year` is the season of an archived post. */
function recapHTML(r, year) {
  var d = newsDate(r, year), score = hasScore(r), sets = score && setScores(r), more = paras(r.Body) + statsHTML(r);
  if (sets) more = '<p class="rc-sets">Sets ' + sets.map(function(s) { return s[0] + '–' + s[1]; }).join(', ') + '</p>' + more;
  var head = '<span class="rc-n' + (score ? (newsType(r) === 'win' ? ' won' : '') : ' is-date') + '">' + (score ? esc(r.SetsDE) + '–' + esc(r.SetsOpp) : d ? _MONS[d.getMonth()] + ' ' + d.getDate() : 'News') + '</span>' +
    '<span class="rc-t"><strong>' + esc(newsTitle(r)) + '</strong><small>' + (d ? dayLong(d) : esc(r.Date)) + '</small></span>';
  if (!more) return '<div class="rc"><div class="rc-h">' + head + '</div></div>';
  var what = score ? 'recap' : 'more';
  return '<details class="rc" id="' + postId(r) + '"><summary class="rc-h">' + head + '<span class="rc-a"><span class="pl">Read ' + what + '</span><span class="mi">Close</span></span></summary><div class="rc-b">' + more + '</div></details>';
}

/** Open the post named in the address. True if this page has it. */
function openPost() {
  var el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (!el || !el.classList.contains('rc') && !el.classList.contains('nw-lead')) return false;
  el.open = true;
  el.scrollIntoView();
  return true;
}
window.addEventListener('hashchange', openPost);
