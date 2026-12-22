/* Rotations: win the serve back and everyone moves one spot clockwise. */
(function() {
  var players = [].slice.call(document.querySelectorAll('.rot-p')), turns = 0;
  document.getElementById('rot-go').addEventListener('click', function() {
    turns++;
    players.forEach(function(p, i) {
      var spot = ((i - turns) % 6 + 6) % 6 + 1;        // 2 → 1, 1 → 6, 6 → 5 …
      p.className = 'rot-p is-' + spot;
      if (spot === 1) document.getElementById('rot-say').textContent = p.textContent + ' serves from position 1';
    });
  });
}());
