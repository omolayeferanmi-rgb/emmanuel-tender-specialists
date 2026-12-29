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

// Flowing scroll line: a smooth curve the full height of the page,
// drawn in as you scroll so it tails you down.
(function () {
  var svg = document.querySelector('.scroll-line');
  var path = document.getElementById('scroll-path');
  if (!svg || !path) return;
  function build() {
    var W = document.documentElement.clientWidth;
    var H = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.style.height = H + 'px';
    var pts = [];
    var turns = Math.max(4, Math.round(H / 900));
    for (var i = 0; i <= turns; i++) {
      var y = (H / turns) * i;
      var x = i === 0 ? W * 0.82 : (i % 2 === 0 ? W * 0.82 : W * 0.16);
      pts.push([x, y]);
    }
    var d = 'M' + pts[0][0] + ',' + (pts[0][1] - 40);
    for (var j = 1; j < pts.length; j++) {
      var p0 = pts[j - 1], p1 = pts[j];
      var my = (p0[1] + p1[1]) / 2;
      d += ' C' + p0[0] + ',' + my + ' ' + p1[0] + ',' + my + ' ' + p1[0] + ',' + p1[1];
    }
    path.setAttribute('d', d);
    var len = path.getTotalLength();
    path.style.strokeDasharray = len;
    draw(len);
  }
  function draw(len) {
    len = len || path.getTotalLength();
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    path.style.strokeDashoffset = len * (1 - (0.03 + 0.97 * p));
  }
  window.addEventListener('scroll', function () { draw(); }, { passive: true });
  window.addEventListener('resize', build);
  window.addEventListener('load', build);
  build();
})();
