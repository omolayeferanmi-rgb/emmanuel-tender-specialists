document.getElementById('year').textContent = new Date().getFullYear();

var bidCheck = document.getElementById('bid-check');
if (bidCheck) {
  bidCheck.addEventListener('submit', function (e) {
    e.preventDefault();
    var boxes = bidCheck.querySelectorAll('input[type=checkbox]');
    var score = 0, max = 0;
    boxes.forEach(function (b) { max += +b.dataset.w; if (b.checked) score += +b.dataset.w; });
    var pct = Math.round(score / max * 100);
    var msg = pct >= 75 ? 'Worth bidding — provided the price works. Send us the tender and we will confirm.'
      : pct >= 45 ? 'Borderline. The gaps above are where bids die — talk to us before you commit time.'
      : 'Probably walk away, or fix the gaps first. A disciplined no-bid is a saving, not a failure.';
    document.getElementById('bid-result').textContent = pct + '% ready. ' + msg;
  });
}

var scoreCalc = document.getElementById('score-calc');
if (scoreCalc) {
  scoreCalc.addEventListener('submit', function (e) {
    e.preventDefault();
    var w = { method: 30, hs: 15, exp: 15, sv: 10, price: 30 };
    var total = 0, weakest = null, weakestVal = 99;
    Object.keys(w).forEach(function (k) {
      var v = Math.min(5, Math.max(0, parseFloat(scoreCalc.elements[k].value) || 0));
      total += v / 5 * w[k];
      if (v < weakestVal) { weakestVal = v; weakest = k; }
    });
    var names = { method: 'method statement', hs: 'health & safety', exp: 'relevant experience', sv: 'social value', price: 'price competitiveness' };
    document.getElementById('score-result').textContent =
      'Estimated score: ' + Math.round(total) + ' / 100. Your weakest area is ' + names[weakest] +
      ' — that is where marks are being lost.';
  });
}

// Scrolling line: draws itself down the page as you scroll, like a tail.
(function () {
  var path = document.getElementById('scroll-path');
  if (!path) return;
  var len = path.getTotalLength();
  path.style.strokeDasharray = len;
  function draw() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    path.style.strokeDashoffset = len * (1 - (0.04 + 0.96 * p));
  }
  window.addEventListener('scroll', draw, { passive: true });
  window.addEventListener('resize', draw);
  draw();
})();
