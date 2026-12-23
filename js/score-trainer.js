/* The score sheet trainer: 11 steps built around Set 1 of the 2025 NCAA men's
   final. Each function below returns one step. Edit the words here; the look is
   in assets/css/trainer.css. */
(function() {
  function each(list, fn) { return list.map(fn).join(''); }
  function mark(t) { return '<span class="mark">' + t + '</span>'; }
  function lead(t) { return '<p class="tr-lead">' + t + '</p>'; }
  /** A small heading right under a step's title. Under an <h3>, use <h4>: it looks the same. */
  function sub(t) { return '<h3 class="tr-h">' + t + '</h3>'; }
  function tip(t) { return '<div class="tr-tip"><p>' + t + '</p></div>'; }
  function steps(list) { return '<ol class="tr-steps">' + each(list, function(s) { return '<li><div>' + s + '</div></li>'; }) + '</ol>'; }
  var PDF = 'https://dvboc.net/wp-content/uploads/2016/06/NFHS-Score-Sheets.pdf', GMS = 'https://www.goldmedalsquared.com/post/volleyball-scoresheet';
  var ticked = {}, at = 0;

  function intro() {
    return '<h2>Score sheet and libero tracker</h2>' +
      lead('A step-by-step training guide for JV and varsity players. Follow along while watching the 2025 NCAA men\'s volleyball championship match, Long Beach State vs. UCLA on May 12, 2025, to learn NFHS scoring notation from the real thing.') +
      '<div class="tr-two">' + each([
        ['What you need', 'Blank NFHS score sheet, two pens (blue/black + red), this guide.'],
        ['Your goal', 'Accurately fill in Set 1 of the championship match from start to finish.'],
        ['JV players', 'Focus on steps 1–6. Master points, substitutions, and time-outs first.'],
        ['Varsity players', 'Complete all steps including libero tracking and the full live checklist.']
      ], function(c) { return '<div>' + sub(c[0]) + '<p>' + c[1] + '</p></div>'; }) + '</div>' +
      '<h3>Download and print before you watch</h3><div class="tr-acts"><a class="btn btn-royal" href="' + PDF + '" target="_blank" rel="noopener">NFHS score sheet (PDF)</a>' +
      '<a class="btn btn-royal" href="' + GMS + '" target="_blank" rel="noopener">Score sheet and libero tracker</a></div>' +
      '<p class="tr-small">The second one is a free download from Gold Medal Squared. Print one score sheet per set (3 for JV, 5 for varsity). Print at least one libero tracker per match.</p>' +
      '<div class="tr-match"><h3>About this match</h3><ul><li><strong>No. 1 Long Beach State Beach</strong> swept <strong>No. 3 UCLA Bruins</strong> to claim their 4th national title.</li>' +
      '<li><strong>Final score:</strong> LBSU def. UCLA, 25-17, 25-23, 25-21 (3-0 sweep)</li><li><strong>MVP:</strong> Moni Nikolov (LBSU), 27 assists, 6 kills, 4 aces</li><li><strong>Site:</strong> Covelli Center, Columbus, Ohio</li></ul></div>';
  }

  function symbols() {
    return '<h2>Scoring symbol reference</h2>' + lead('These are the only symbols you\'ll ever need.') +
      '<table class="tr-syms"><thead><tr><th scope="col">Mark</th><th scope="col">What it means</th></tr></thead><tbody>' + each([
        ['1 2 3 …', 'Rally point (win)', 'Write the next point number in the current server\'s row.'],
        ['-|', 'End of term (dash-bar)', 'Serving team lost the rally. Server\'s turn is over.', 1],
        ['[ 4 ]', 'Loss of rally point (boxed)', 'Box the receiving team\'s first point when they earn serve.', 1],
        ['/ 5 /', 'Running score slash', 'Slash the matching number in the Running Score column when a point is won.'],
        ['S 7/3', 'Sub (serving team)', 'S + entering player / leaving player'],
        ['Sx 9/4', 'Sub (receiving team)', 'Sx + entering player / leaving player'],
        ['T', 'Time-out (serving)', 'Write \'T\' in current server\'s row; note score in Time-Out box.'],
        ['Tx', 'Time-out (receiving)', 'Write \'Tx\' in current server\'s row; note score in Time-Out box.'],
        ['△ 8 △', 'Libero serve point (NFHS only)', 'NFHS high school only, not used in NCAA men\'s volleyball. The libero cannot serve in NCAA men\'s.'],
        ['△ -| △', 'Libero serve loss (NFHS only)', 'NFHS high school only, not used in NCAA men\'s volleyball.'],
        ['○ 12 ○', 'Penalty point', 'Circle the point number, awarded for opponent\'s penalty.', 1],
        ['RS', 'Re-serve', 'First toss that is caught or dropped is a re-serve. No point change.'],
        ['R', 'Replay', 'Referee interrupts the rally. No point awarded.'],
        ['△ on Roman', 'Libero replacement (NFHS only)', 'NFHS only: triangle around Roman numeral when libero serves. Not used in NCAA men\'s; libero replacements go on the separate libero tracker sheet.']
      ], function(s) { return '<tr><td class="n' + (s[3] ? ' red' : '') + '">' + s[0] + '</td><td><strong>' + s[1] + '</strong>' + s[2] + '</td></tr>'; }) + '</tbody></table>' +
      tip('<strong>Ink tip:</strong> Use <strong>blue or black ink</strong> for the first rotation. Switch to <strong>red ink</strong> when the first server returns for a second turn. Switch back to blue/black for the third rotation.');
  }

  function setup() {
    return '<h2>Before the game: setup steps</h2>' + lead('Do these steps <strong>before</strong> the first whistle. Arrive 20 minutes early!') + steps([
      ['Circle the set number', 'Circle \'1\' for Set 1. Circle \'2\' for Set 2, etc.', 'Set Number: ①  2  3  4  5', 'For JV: best of 3 (circle 1–3). For varsity: best of 5 (all five).'],
      ['Circle the level', 'Circle \'Varsity\' or \'Jr Varsity\' to identify which team is scoring.', 'Level: Varsity  ⓙ Varsity  Middle School', 'You can fill this out on ALL sheets before the match begins.'],
      ['Write in the header', 'Date, Home team, Visitor, Site, and Start Time.', 'Date: 5/12/25  Home: UCLA  Visitor: LBSU\nSite: Covelli Center, Columbus, OH  Start: 7:00 PM ET', 'Fill this in on multiple score sheets before the match. It saves time later!'],
      ['Write team names on correct sides', 'The team on the LEFT side of the court goes on the LEFT side of the sheet. Teams SWITCH sides between sets, so update accordingly!', 'Left side: LONG BEACH STATE  |  Right side: UCLA', 'If you mix up the sides, you\'ll award points to the wrong team. Double-check!'],
      ['Mark first serve with \'X\'', 'After the coin toss, write an \'X\' in the First Serve box for the team serving first.', 'LONG BEACH STATE [X] First Serve  |  UCLA [ ] First Serve', 'Ask the R2 (floor referee) after warmups who won the toss.']
    ].map(function(s) { return sub(s[0]) + '<p>' + s[1] + '</p>' + mark(s[2]) + tip('<strong>Tip:</strong> ' + s[3]); }));
  }

  function lineups() {
    return '<h2>Entering the lineups</h2>' +
      lead('Jersey numbers and names below are <strong>confirmed from the official championship box score</strong>. Serve order (rotation I–VI) is a placeholder. Fill in the actual starting rotation from the lineup card shown on screen before each set.') +
      '<div class="tr-two">' + each([
        ['LBSU', '#11 Kellen Larson', [['I', 1, 'Nikolov, Moni'], ['II', 12, 'Kandev, Alex'], ['III', 18, 'Dickinson, Nato'], ['IV', 5, 'Preuitt, Isaiah'], ['V', 4, 'Varga, Skyler'], ['VI', 19, 'McRaven, DiAeris']], '#10 Bloom, Connor; #20 Binev, Georgi; #25 Peluso, Ryan; #28 Connelly, Chris'],
        ['UCLA', '#14 Aziz, Matthew', [['I', 7, 'Rowan, Andrew'], ['II', 11, 'Robinson, Cooper'], ['III', 21, 'Rama, Zach'], ['IV', 1, 'Thorne, Cameron'], ['V', 10, 'McQuiggan, Sean'], ['VI', 16, 'David, Ido']], '#3 Curci, Luca; #12 Kelly, Sean; #24 Clini, Kahale']
      ], function(t) {
        return '<div>' + sub(t[0] + ' starters') + '<table><thead><tr><th scope="col">Pos*</th><th scope="col">#</th><th scope="col">Name</th></tr></thead><tbody>' +
          each(t[2], function(p) { return '<tr><td class="n">' + p[0] + '</td><td class="n">' + p[1] + '</td><td>' + p[2] + '</td></tr>'; }) + '</tbody></table>' +
          '<p class="tr-small"><strong>Libero:</strong> ' + t[1] + '</p><p class="tr-small"><strong>Substitutes used:</strong> ' + t[3] + '</p></div>';
      }) + '</div><p class="tr-small">*Serve order shown is placeholder only. Get the actual rotation from the R2 lineup card before the set begins.</p>' +
      '<div class="tr-warn"><strong>Check before you write!</strong><ul><li>All numbers entered match the official lineup card given by R2?</li><li>Captain marked with \'c\' after their number?</li><li>Libero (#11 Larson for LBSU, #14 Aziz for UCLA) entered in the Libero box?</li><li>Substitute players cross-referenced with the Player Numbers column when they enter?</li></ul></div>';
  }

  function points() {
    return '<h2>Recording a win (rally point)</h2>' + lead('When the <strong>serving team wins</strong> a rally, do these 2 things:') +
      steps([sub('Write the point number in the current server\'s Individual Scoring row') + mark('Row I (Nikolov): | 1 |'), sub('Slash ( / ) the same number in your Running Score column') + mark('Running Score: /1  /2  /3 ...')]) +
      '<h3>Set 1, opening sequence (LBSU serves first)</h3><ul class="tr-rows">' + each([
        ['Rally 1: Nikolov (#1) serves. SERVICE ACE! Score: LBSU 1 – UCLA 0', 'In Nikolov\'s row, write \'1\'. In the Running Score column, slash \'1\'.', 'Row I: | 1 |\nRunning Score: /1'],
        ['Rally 2: Nikolov serves again. UCLA wins the rally! Score: LBSU 1 – UCLA 1 (side-out)', 'Draw dash-bar (-|) in Nikolov\'s row. Box \'1\' in UCLA\'s Running Score. In UCLA\'s Row I (first server), write boxed \'1\'.', 'Row I (LBSU/Nikolov): | 1  -| |\nUCLA Running Score: [1]\nUCLA Row I: | [1] |'],
        ['Rally 3: UCLA serves. LBSU wins the rally! Score: LBSU 2 – UCLA 1', 'Dash-bar in UCLA Row I. Box \'2\' in LBSU Running Score. In LBSU\'s next server row (Kandev, Row II), write boxed \'2\'.', 'UCLA Row I: | [1]  -| |\nLBSU Running Score: [2]\nLBSU Row II (Kandev): | [2] |'],
        ['Rally 4: Kandev (LBSU Row II) serves. UCLA wins! Score: LBSU 2 – UCLA 2 (tied 2-2)', 'Dash-bar in Kandev\'s row. Box \'2\' in UCLA Running Score. In UCLA\'s next server row, write boxed \'2\'. From here LBSU never gave up the lead!', 'LBSU Row II: | [2]  -| |\nUCLA Running Score: [2]\nUCLA next server: | [2] |']
      ], function(r) { return '<li><h4>' + r[0] + '</h4><p>' + r[1] + '</p>' + mark(r[2]) + '</li>'; }) + '</ul>' +
      tip('<strong>Pro tip:</strong> Use your left pinky to point to the current server\'s number, and your left index finger to point to where you\'ll write the next action. This keeps you from writing in the wrong row!');
  }

  function lossRally() {
    function sheet(team, who, row, run) { return '<div><h4>' + team + '</h4><table><thead><tr><th scope="col">Serve ord.</th><th scope="col">Ind. scoring</th><th scope="col">Run. score</th></tr></thead><tbody><tr><td>' + who + '</td><td class="n">' + row + '</td><td class="n">' + run + '</td></tr></tbody></table></div>'; }
    return '<h2>Loss of rally: side out!</h2>' + lead('When the <strong>serving team loses</strong> a rally, do these 3 things:') + steps([
      sub('Draw a dash-bar ( -| ) in the current server\'s row') + mark('Row I (Nikolov): | 1  2  3  -| |'),
      sub('Box the next point in the RECEIVING team\'s Running Score column') + mark('UCLA Running Score: [1]'),
      sub('Write that boxed point number in the NEXT server\'s Individual Scoring row') + mark('Row I (UCLA: David #2c): | [1] |')
    ]) + '<h3>On the sheet, Set 1: Nikolov ace (1-0), then LBSU loses rally 2, tied 1-1</h3><div class="tr-two">' +
      sheet('LBSU (visitor)', 'I (Nikolov)', '1 &nbsp;<span class="red">-|</span>', '/1') + sheet('UCLA (home)', 'I (David)', '<span class="bx">1</span>', '<span class="bx">1</span>') + '</div>' +
      '<p style="margin-top:22px">Nikolov\'s ace scores point 1 for LBSU (/1 in Running Score). On the very next rally LBSU loses serve, and the dash-bar ends Nikolov\'s term. UCLA earns serve; their Row I shows a boxed 1 (score now tied 1-1). The game would also tie at 2-2 before LBSU pulled ahead for good.</p>';
  }

  function subs() {
    function used(team, list) { return '<h4 style="margin-top:22px">' + team + ' substitutes used</h4><div class="tr-scroll"><table><thead><tr><th scope="col">In</th><th scope="col">Out</th><th scope="col">In the box score</th></tr></thead><tbody>' + each(list, function(s) { return '<tr><td><strong>' + s[0] + '</strong></td><td>? (watch broadcast)</td><td>' + (s[1] || 'Appeared all 3 sets') + '</td></tr>'; }) + '</tbody></table></div>'; }
    return '<h2>Recording substitutions</h2>' + lead('Substitutions are recorded in <strong>3 places</strong> simultaneously.') + steps([
      ['Individual Scoring row', 'Current server\'s row. Write it right after the last point/event.', 'Write S if the serving team is subbing, or Sx if the receiving team is subbing. Then write: entering player # / leaving player #', 'S 20/19  means LBSU (serving) subs Binev #20 IN for McRaven #19'],
      ['Player Numbers column', 'Find the leaving player\'s number in the column.', 'Draw a line through the leaving player\'s number, then write the entering player\'s number immediately beside it', '<s>19</s>  20  (slash 19, write 20 next to it)'],
      ['Substitution Count', 'Bottom of your team\'s side of the sheet.', 'Slash the next available number in the Sub Count row. Each slash = 1 sub used. Max 18 per team per set!', 'Subs: ✗ ✗ 3 4 5 ... (two subs used so far)']
    ].map(function(s) { return sub(s[0]) + '<p><strong>Where:</strong> ' + s[1] + '</p><p>' + s[2] + '</p>' + mark(s[3]); })) +
      '<h3>Real subs from the 2025 championship: watch for these!</h3><p>These players appeared in the match per the official box score. The exact timing and scores of each sub must be filled in from the broadcast. Record them below as you watch.</p>' +
      used('LBSU', [['#10 Bloom, Connor'], ['#20 Binev, Georgi'], ['#25 Peluso, Ryan'], ['#28 Connelly, Chris']]) + used('UCLA', [['#3 Curci, Luca'], ['#12 Kelly, Sean', '3 kills, 1 ace, 2 assists'], ['#24 Clini, Kahale']]) +
      tip('<strong>Your job while watching:</strong> The moment you see a sub signal (referee raises a board or players switch), write it in the current server\'s row immediately, before the next rally starts! Note the score at the time on your score sheet so you can verify later.') +
      '<h3>What a sub looks like on the sheet</h3><p>Example: LBSU subs <strong>Binev #20 IN for McRaven #19</strong> while LBSU is serving at 12–8 in Set 1.</p>' +
      mark('In current LBSU server\'s row: write "S 20/19" after the last point') + mark('In LBSU\'s Player Numbers column: draw a line through #19, write #20 beside it') + mark('In LBSU\'s Sub Count: slash the next number (e.g. if this is sub #1, slash the "1")') +
      '<p style="margin-top:16px">If UCLA had been serving when the sub was signaled, you\'d write <strong>Sx 20/19</strong> instead (lowercase x = receiving team).</p>' +
      '<div class="tr-warn"><p><strong>Remember:</strong> NCAA men\'s volleyball allows only <strong>15 substitutions per team per set</strong> (not 18, that\'s high school). Alert the R2 at the <strong>12th, 13th, 14th, and 15th</strong> substitutions. Never allow a 16th!</p></div>';
  }

  function timeouts() {
    return '<h2>Recording time-outs</h2>' + lead('Each team gets <strong>2 time-outs per set</strong> (max 60 seconds each). Record them in 2 places.') + steps([
      sub('Individual Scoring row') + '<p>Write \'T\' if the serving team called the TO. Write \'Tx\' if the receiving team called it.</p>',
      sub('Time-Out box') + '<p>In the requesting team\'s Time-Out box, write the score with their points FIRST. Example: \'7–15\' means the team that called the TO has 7 points.</p>'
    ]) + '<h3>From the match</h3><ul class="tr-rows">' + each([
      ['UCLA calls a time-out in Set 2 after LBSU\'s Nikolov serves an ace (score: LBSU 19–UCLA 19, Nikolov at the line)', 'In Nikolov\'s Individual Scoring row, write \'Tx\' (receiving team called it; UCLA was not serving). In UCLA\'s Time-Out box, write \'19-19\'.', 'The requesting team\'s score is listed FIRST in the time-out box.'],
      ['LBSU calls a time-out in Set 2 when trailing 13–18 UCLA', 'Write \'T\' in UCLA\'s current server row (LBSU is receiving and calling the TO, so it\'s actually Tx for UCLA\'s scorer; on LBSU\'s sheet, write \'T\'). In LBSU\'s Time-Out box, write \'13-18\'.', 'Each team gets 2 time-outs per set. LBSU burned both TOs in Set 2 during the comeback!']
    ], function(r) { return '<li><h4>' + r[0] + '</h4>' + mark(r[1]) + '<p class="tr-small">' + r[2] + '</p></li>'; }) + '</ul>' +
      tip('<strong>During every time-out:</strong> Tell the R2 how many TOs each team has used. Double-check your score matches the scoreboard. Verify that all the same players who left the court come back on.');
  }

  function libero() {
    return '<h2>Libero tracker</h2><div class="tr-warn" style="margin-top:22px"><p><strong>Critical NCAA men\'s rule:</strong> The libero is <strong>NOT allowed to serve</strong> in NCAA men\'s volleyball, no exceptions. All the "libero serving" triangle notation you may have learned from NFHS/high school does <em>not</em> apply here. The libero only enters as a back-row replacement.</p></div>' +
      '<p style="margin-top:24px"><strong>LBSU libero:</strong> #11 Kellen Larson</p><p style="margin-top:4px"><strong>UCLA libero:</strong> #14 Matthew Aziz</p>' +
      '<h3>What the libero does</h3><p>The libero is a back-row defensive specialist who can freely replace any back-row player without it counting as a substitution. Libero replacements happen in the replacement zone (end of the bench side between the attack line and end line), not the substitution zone. They wear a different color jersey so you can spot them easily.</p>' +
      '<ul class="tr-rows" style="margin-top:24px">' + each([
        ['On the libero tracker sheet', 'The libero tracker (a separate form filled in by a dedicated tracker at the scoring table) records every time the libero enters and exits. As the main scorer, you do NOT record libero replacements on the score sheet; that\'s the tracker\'s job. However, you should be aware of who the libero is so you don\'t confuse their entry with a regular substitution.'],
        ['Libero cannot serve', 'If you ever see the libero step into the serving zone, flag it immediately for the R2. This is an illegal action in NCAA men\'s volleyball and results in a penalty.'],
        ['Libero cannot attack above net height', 'The libero may not attack the ball above the height of the net. If they do, flag it. This is another illegal action.'],
        ['Libero in the front row', 'The libero may only play in back-row positions (positions 1, 6, 5). They cannot rotate to the front row. When the rotation would bring them to the front, the player they replaced returns.'],
        ['What you watch for', 'Watch for the different-colored jersey entering and leaving the court between rallies. If you see #11 (Larson, LBSU) or #14 (Aziz, UCLA), that\'s the libero. If this happens while a substitution is also being signaled at the same time, they are separate actions. The sub goes on the score sheet; the libero replacement goes on the libero tracker.']
      ], function(s) { return '<li><h4>' + s[0] + '</h4><p>' + s[1] + '</p></li>'; }) + '</ul>' +
      '<h3>High school vs. NCAA men\'s: key differences</h3><div class="tr-scroll"><table><thead><tr><th scope="col">Rule</th><th scope="col">NFHS (high school)</th><th scope="col">NCAA men\'s</th></tr></thead><tbody>' +
      each([['Libero serving', 'Allowed', 'Not allowed'], ['Subs per set', '18', '15'], ['Notify R2 at sub #', '15, 16, 17, 18', '12, 13, 14, 15'], ['Libero replacement recorded on', 'Score sheet', 'Libero tracker only']], function(r) { return '<tr><td><strong>' + r[0] + '</strong></td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }) + '</tbody></table></div>';
  }

  function endSet() {
    return '<h2>End of set checklist</h2>' + lead('When the final point is scored, complete these steps quickly.') + steps([
      ['Record the end time', 'Write the time in the header field when the last point is awarded.'],
      ['Fill in set results', 'Write the Winning Team name and their final point total. Then the Losing Team and their points.'],
      ['Wait for R2 to initial the sheet', 'The floor referee checks your sheet and initials it. Sign your own name if there\'s a scorer signature field.'],
      ['Championship set results (Set 1)', 'Winning Team: Long Beach State, 25 pts. Losing Team: UCLA, 17 pts.'],
      ['Switch team sides for Set 2!', 'Teams switch sides between sets. Move team names to the OPPOSITE side on your Set 2 score sheet.']
    ].map(function(s) { return sub(s[0]) + '<p>' + s[1] + '</p>'; })) +
      '<div class="tr-match"><h3>Full match results to record</h3><div class="tr-res">' + each([['Set 1', 25, 17], ['Set 2', 25, 23], ['Set 3', 25, 21]], function(s) { return '<div>' + s[0] + '<b class="gold">LBSU ' + s[1] + '</b><b>UCLA ' + s[2] + '</b></div>'; }) + '</div></div>';
  }

  function live() {
    return '<h2>Live game master checklist</h2>' + lead('Use this as your go-to reference during the match. Check off items as you complete them!') + each([
      ['20 min before', ['Fill in headers on all score sheets', 'Write team names', 'Get officials\' names (R1, R2)', 'Record coin toss result and mark First Serve X']],
      ['5 min before', ['Receive lineups from R2', 'Enter player numbers in Serve Order (I–VI)', 'Write libero number in Libero box', 'Verify captain is marked with \'c\'']],
      ['When R1 beckons first serve', ['Write Start Time in header', 'Watch who serves and confirm it matches Row I on your sheet!']],
      ['Every rally', ['Win: write next point number in current server\'s row + slash Running Score', 'Loss: dash-bar in server\'s row + box opponent\'s point + boxed number in next server\'s row']],
      ['Each substitution', ['Write S or Sx + entering/leaving numbers in current server\'s row', 'Cross out leaving player in Player Numbers column, write entering player', 'Slash next Substitution Count number']],
      ['Each time-out', ['Write T or Tx in current server\'s row', 'Note score (requesting team first) in Time-Out box', 'Tell R2 how many TOs each team has used']],
      ['Libero replacements', ['Libero (#11 Larson / #14 Aziz) enters/exits via the replacement zone, NOT the sub zone', 'This is recorded on the libero tracker, NOT the score sheet', 'Do NOT count libero replacements toward the substitution total', 'Libero CANNOT serve in NCAA men\'s volleyball. Flag immediately if they attempt to']],
      ['End of set', ['Record End Time', 'Fill in Set Results (Winning Team, Points)', 'Watch for R2 to initial the sheet']]
    ].map(function(s, i) {
      return '<fieldset class="tr-check"><legend>' + s[0] + '</legend>' + each(s[1].map(function(t, j) { return [t, i + '-' + j]; }), function(x) {
        return '<label><input type="checkbox" data-k="' + x[1] + '"' + (ticked[x[1]] ? ' checked' : '') + '><span>' + x[0] + '</span></label>';
      }) + '</fieldset>';
    }), String) +
      '<div class="tr-match"><h3>You\'re ready!</h3><p>Watch <strong>Long Beach State vs. UCLA</strong> and fill in every rally, sub, and time-out. Remember: libero replacements go on the tracker sheet, not the score sheet, and the libero cannot serve!</p><p>Compare your completed sheet with a partner and discuss any differences.</p></div>';
  }

  var STEPS = [['Start here', intro], ['Symbol key', symbols], ['Before the game', setup], ['Lineups', lineups], ['Scoring points', points], ['Loss of rally', lossRally], ['Substitutions', subs], ['Time-outs', timeouts], ['Libero rules', libero], ['End of set', endSet], ['Live game guide', live]];
  var $ = function(id) { return document.getElementById(id); }, nav = $('tr-nav'), sel = $('tr-select');
  nav.innerHTML = STEPS.map(function(s, i) { return '<li><button type="button" data-s="' + i + '"><b>' + (i + 1) + '</b>' + s[0] + '</button></li>'; }).join('');
  sel.innerHTML = STEPS.map(function(s, i) { return '<option value="' + i + '">' + (i + 1) + '. ' + s[0] + '</option>'; }).join('');

  function go(i, moved) {
    at = i;
    nav.querySelectorAll('button').forEach(function(b, n) { if (n === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    sel.value = i;
    $('tr-body').innerHTML = STEPS[i][1]();
    $('tr-count').textContent = 'Step ' + (i + 1) + ' of ' + STEPS.length;
    $('tr-prev').disabled = i === 0;
    $('tr-next').disabled = i === STEPS.length - 1;
    if (!moved) return;
    // Start the new step at its top, only if that has scrolled out of view or under the header
    if ($('tr-page').getBoundingClientRect().top < (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)) $('tr-page').scrollIntoView();
    $('tr-body').focus({ preventScroll: true });
  }
  nav.addEventListener('click', function(e) { var b = e.target.closest('button'); if (b) go(+b.getAttribute('data-s'), true); });
  sel.addEventListener('change', function() { go(+sel.value); });
  $('tr-prev').addEventListener('click', function() { go(at - 1, true); });
  $('tr-next').addEventListener('click', function() { go(at + 1, true); });
  $('tr-body').addEventListener('change', function(e) { var k = e.target.getAttribute('data-k'); if (k) ticked[k] = e.target.checked; });
  go(0);
  $('trainer').hidden = false;
}());
