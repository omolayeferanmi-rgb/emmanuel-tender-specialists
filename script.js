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

// Mobile menu
(function () {
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('site-nav');
  if (!btn || !nav) return;
  document.documentElement.classList.add('js');
  function set(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Close' : 'Menu';
  }
  btn.addEventListener('click', function () { set(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); }
  });
})();

// Flowing line: a fine thread that runs down the side margins, sweeps across
// between sections, and ends at the "Have a tender in mind?" band.
(function () {
  var svg = document.querySelector('.scroll-line');
  var path = document.getElementById('scroll-path');
  var main = document.querySelector('main');
  if (!svg || !path || !main) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var samples = [], len = 0, shown = 0, target = 0, frame = 0;

  function build() {
    var W = document.documentElement.clientWidth;
    var blocks = Array.prototype.filter.call(main.children, function (el) { return !el.classList.contains('cta-band'); });
    if (!blocks.length) return;
    var top = function (el) { return el.getBoundingClientRect().top + window.scrollY; };
    var start = top(blocks[0]);
    var last = blocks[blocks.length - 1];
    var end = top(last) + last.offsetHeight;
    var sway = Math.min(90, W * 0.07);
    var sides = [W * 0.70, W * 0.30]; // weave across the middle of the page
    var side = 0, x = sides[0], y = start, d = 'M' + x + ',' + y;
    var rise = Math.min(84, W * 0.14);
    // Run down one margin for two sections, then glide across to the other.
    blocks.forEach(function (el, i) {
      var bottom = top(el) + el.offsetHeight;
      var isLast = i === blocks.length - 1;
      var cross = !isLast;
      var turn = cross ? bottom - rise : bottom;
      var span = turn - y, bend = x + (side ? sway : -sway);
      d += ' C' + x + ',' + (y + span * 0.2) + ' ' + bend + ',' + (y + span * 0.3) + ' ' + bend + ',' + (y + span * 0.5);
      d += ' C' + bend + ',' + (y + span * 0.7) + ' ' + x + ',' + (y + span * 0.8) + ' ' + x + ',' + turn;
      y = turn;
      if (cross) {
        side = 1 - side;
        var nx = sides[side], ny = bottom + rise;
        d += ' C' + x + ',' + (bottom + 30) + ' ' + nx + ',' + (bottom - 30) + ' ' + nx + ',' + ny;
        x = nx; y = ny;
      }
    });
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + end);
    svg.style.height = end + 'px';
    path.setAttribute('d', d);
    len = path.getTotalLength();
    samples = [];
    for (var s = 0; s <= len; s += 40) samples.push([s, path.getPointAtLength(s).y]);
    samples.push([len, end]);
    path.style.strokeDasharray = len;
    aim();
    shown = target;
    paint();
  }
  // Draw down to about two thirds of the screen, so the tip stays in view.
  function aim() {
    if (still.matches) { target = len; return; }
    var limit = window.scrollY + window.innerHeight * 0.68;
    var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    target = atEnd ? len : 0;
    for (var i = 0; !atEnd && i < samples.length && samples[i][1] <= limit; i++) target = samples[i][0];
  }
  function paint() { path.style.strokeDashoffset = len - shown; }
  function tick() {
    shown += (target - shown) * 0.12;
    if (Math.abs(target - shown) < 0.5) shown = target;
    paint();
    frame = shown === target ? 0 : requestAnimationFrame(tick);
  }
  window.addEventListener('scroll', function () {
    aim();
    if (!frame) frame = requestAnimationFrame(tick);
  }, { passive: true });
  var pending = 0;
  function rebuild() { cancelAnimationFrame(pending); pending = requestAnimationFrame(build); }
  if (window.ResizeObserver) new ResizeObserver(rebuild).observe(main);
  window.addEventListener('resize', rebuild);
  window.addEventListener('load', rebuild);
  build();
})();

// Flipping tender documents: click or wait, the top sheet turns over.
(function () {
  var stack = document.getElementById('docStack');
  if (!stack) return;
  var sheets = Array.prototype.slice.call(stack.children);
  var order = sheets.map(function (_, i) { return i; });
  function layout() {
    order.forEach(function (sheetIdx, pos) {
      var el = sheets[sheetIdx];
      el.style.zIndex = sheets.length - pos;
      el.style.transform = 'rotate(' + (pos * 1.6 - 2) + 'deg) translate(' + pos * 10 + 'px,' + pos * 7 + 'px)';
      el.style.opacity = pos > 3 ? '0.55' : '1';
    });
  }
  var busy = false;
  function turn() {
    if (busy) return; busy = true;
    var top = sheets[order[0]];
    top.style.zIndex = sheets.length + 1;
    top.style.transform = 'rotateY(-168deg) rotate(-3deg)';
    setTimeout(function () {
      order.push(order.shift());
      layout();
      busy = false;
    }, 860);
  }
  layout();
  stack.addEventListener('click', turn);
  var btn = document.getElementById('turnBtn');
  if (btn) btn.addEventListener('click', turn);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(turn, 3400);
  }
})();

/* Lead form -> email via FormSubmit (no backend on GitHub Pages) */
(function(){
  var form=document.getElementById('lead-form');
  if(!form)return;
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var note=document.getElementById('form-note');
    var data={_subject:'New tender enquiry from the website'};
    new FormData(form).forEach(function(v,k){data[k]=v});
    note.textContent='Sending…';
    var ctrl=new AbortController();setTimeout(function(){ctrl.abort()},15000);
    fetch('https://formsubmit.co/ajax/450691fe5c4f93378e57366877f146f7',{
      method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify(data),signal:ctrl.signal
    }).then(function(r){return r.json()}).then(function(){
      form.reset();
      note.innerHTML='Sent. We reply within one working day. Urgent? <a href="https://wa.me/447848497078">WhatsApp us</a>.';
    }).catch(function(){
      note.innerHTML='That did not send. Please <a href="https://wa.me/447848497078">WhatsApp +44 7848 497078</a> or email omolayeferanmi@gmail.com.';
    });
  });
})();
