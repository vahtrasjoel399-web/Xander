/* One live circuit. No dependencies. */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var wide = matchMedia('(min-width: 1024px)');

  /* Phone links: the visible number can have spaces, the link must not. Skips the [PHONE] placeholder. */
  $$('a[href^="tel:"], a[href^="https://wa.me/"]').forEach(function (a) {
    var h = a.getAttribute('href');
    if (h.indexOf('[') > -1) return;
    if (h.indexOf('tel:') === 0) a.href = 'tel:' + h.slice(4).replace(/[^\d+]/g, '');
    else a.href = 'https://wa.me/' + decodeURIComponent(h.slice(14)).replace(/\D/g, '');
  });

  /* Keep the section when switching language. */
  $$('a[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () { a.hash = location.hash; });
  });

  /* ---------- light switch ---------- */
  var switches = $$('[data-switch]');
  function paintSwitch() {
    var on = root.dataset.theme === 'dark';
    switches.forEach(function (b) { b.setAttribute('aria-checked', String(on)); });
    $('meta[name=theme-color]').content = on ? '#14191E' : '#E6E9EC';
  }
  switches.forEach(function (b) {
    b.addEventListener('click', function () {
      function flip() {
        if (root.dataset.theme === 'dark') delete root.dataset.theme; else root.dataset.theme = 'dark';
        try { localStorage.setItem('xTheme', root.dataset.theme || 'light'); } catch (e) {}
        paintSwitch();
      }
      if (still.matches || !document.startViewTransition) { flip(); return; }
      /* the light spreads from the switch */
      var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      var far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.startViewTransition(flip).ready.then(function () {
        root.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + far + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
      }).catch(function () {});
    });
  });
  paintSwitch();

  /* ---------- menu ---------- */
  var menuBtn = $('.menu-btn'), menu = $('#menu');
  function setMenu(open) { menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- reveals and nodes ---------- */
  function watch(els, cls, margin, stagger, done) {
    if (still.matches) { els.forEach(function (el) { el.classList.add(cls); }); return; }
    var io = new IntersectionObserver(function (list) {
      var n = 0;
      list.forEach(function (x) {
        if (!x.isIntersecting && x.boundingClientRect.top >= 0) return;
        if (stagger) x.target.style.setProperty('--d', n++);
        x.target.classList.add(cls); io.unobserve(x.target);
        if (done) done(x.target);
      });
    }, { rootMargin: margin });
    els.forEach(function (el) { io.observe(el); });
  }
  /* Motion classes are added here, so nothing stays hidden without JS or with reduced motion. */
  var LOW = '0px 0px -12% 0px';
  if (!still.matches) {
    $$('h2.rv').forEach(function (h) {
      var words = h.textContent.trim().split(/\s+/);
      h.classList.remove('rv'); h.classList.add('split'); h.textContent = '';
      words.forEach(function (t, i) {
        var w = document.createElement('span'), s = document.createElement('span');
        w.className = 'w'; s.textContent = t; s.style.setProperty('--i', i); w.appendChild(s);
        if (i) h.appendChild(document.createTextNode(' '));
        h.appendChild(w);
      });
    });
    watch($$('.split'), 'in', LOW);
    watch($$('.sec'), 'on', '0px 0px -30% 0px');
    $$('.svc, .qa, .facts > div, .field, .step > div, .rev').forEach(function (el) { el.classList.add('rise'); });
    watch($$('.rise'), 'in', '0px 0px -6% 0px', true);
    $$('.shot').forEach(function (el) { el.classList.add('cut'); });
    watch($$('.cut'), 'in', LOW, true, function (el) { var b = $('[data-ba]', el); if (b && b.hint) setTimeout(b.hint, 1100); });

    $$('.say').forEach(function (q) {
      var words = q.textContent.split(' ');
      q.textContent = '';
      words.forEach(function (t, i) {
        var s = document.createElement('span');
        s.textContent = t; s.style.setProperty('--i', i);
        if (i) q.appendChild(document.createTextNode(' '));
        q.appendChild(s);
      });
    });
    watch($$('.say'), 'in', '0px 0px -25% 0px');

    /* counties come on from the hub outwards */
    var bus = $('.bus');
    $$('li:not(.hub)', bus).forEach(function (li, i) {
      li.style.setProperty('--d', wide.matches ? Math.round(parseFloat(li.style.getPropertyValue('--l')) * 15) : i * 100);
    });
    bus.classList.add('wait');
    watch([bus], 'in', '0px 0px -25% 0px');

    /* phone number rolls in, then goes back to plain text */
    var tel = $('.big-tel'), num = tel.textContent;
    tel.setAttribute('aria-label', num); tel.textContent = ''; tel.classList.add('roll');
    num.split('').forEach(function (ch, i) {
      var s = document.createElement('span'), c = document.createElement('i');
      c.textContent = ch; c.style.setProperty('--i', i); s.appendChild(c); tel.appendChild(s);
    });
    watch([tel], 'in', LOW, false, function () {
      setTimeout(function () { tel.classList.remove('roll'); tel.textContent = num; tel.removeAttribute('aria-label'); }, 1500);
    });

    watch($$('.spec dd.v'), 'read', LOW, true);

    var mark = $('.foot-logo');
    mark.classList.add('wait');
    watch([mark], 'in', '0px 0px -8% 0px');

    /* the idle current runs only while the hero is visible */
    new IntersectionObserver(function (e) { $('.hero').classList.toggle('on', e[e.length - 1].isIntersecting); }).observe($('.hero .board'));
  }
  watch($$('.rv'), 'in', '0px 0px -10% 0px');

  /* menu shows where you are */
  var spy = new IntersectionObserver(function (list) {
    list.forEach(function (x) {
      var a = $('.nav a[href="#' + x.target.id + '"]');
      if (a) a.classList.toggle('here', x.isIntersecting);
    });
  }, { rootMargin: '-45% 0px -54% 0px' });
  $$('.sec[id]').forEach(function (s) { spy.observe(s); });

  watch($$('[data-node]'), 'lit', '0px 0px -42% 0px');

  /* ---------- the wire ---------- */
  var circuit = $('.circuit'), wire = $('.wire'), live = $('.wire-live'), tip = $('.wire-tip'), earth = $('[data-earth]'), hero = $('.hero');
  var top = 0, len = 1, max = 1, vh = 1, at = 0, raf = 0;
  function measure() {
    var base = circuit.getBoundingClientRect().top + scrollY;
    /* Desktop: the hero feeds the wire from its floor. Mobile: the wire starts under the header. */
    var start = wide.matches ? hero.offsetHeight : 0;
    var end = earth.getBoundingClientRect().top + scrollY - base;
    wire.style.top = start + 'px'; wire.style.bottom = 'auto'; wire.style.height = (end - start) + 'px';
    top = base + start; len = end - start; vh = innerHeight;
    max = Math.max(1, root.scrollHeight - vh);
    kick();
  }
  function target() {
    var y = Math.min(Math.max(scrollY, 0), max);
    var last = Math.max(0, Math.min(1, (y - (max - vh * .8)) / (vh * .8)));   /* catch up with the page end */
    return Math.max(0, Math.min(len, y + vh * (.58 + .42 * last) - top));
  }
  function frame() {
    var t = target(), d = t - at;
    at = Math.abs(d) < .5 ? t : at + d * .16;
    live.style.transform = 'scaleY(' + (at / len) + ')';
    tip.style.transform = 'translateY(' + at + 'px)';
    tip.style.setProperty('--v', Math.max(-1, Math.min(1, d / 260)).toFixed(3));   /* tail grows with scroll speed */
    earth.classList.toggle('lit', at >= len - 1);
    raf = at === t ? 0 : requestAnimationFrame(frame);
  }
  function kick() { if (!still.matches && !raf) raf = requestAnimationFrame(frame); }
  if (still.matches) earth.classList.add('lit');
  measure();
  addEventListener('scroll', kick, { passive: true });
  addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(circuit);
  addEventListener('resize', measure);

  /* ---------- pointer spotlight on the grid ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var ground = $('.ground'), px = 0, py = 0, pr = 0;
    addEventListener('pointermove', function (e) {
      px = e.clientX; py = e.clientY;
      if (!pr) pr = requestAnimationFrame(function () {
        pr = 0; ground.style.setProperty('--mx', px + 'px'); ground.style.setProperty('--my', py + 'px');
      });
    }, { passive: true });
  }

  /* ---------- before / after ---------- */
  $$('[data-ba]').forEach(function (box) {
    var knob = $('.ba-knob', box), x = 50, down = false;
    function set(v) { x = Math.max(4, Math.min(96, v)); box.style.setProperty('--x', x); knob.setAttribute('aria-valuenow', Math.round(x)); }
    function move(e) { var r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
    /* one short swing to show that it moves; any touch stops it */
    var used = false;
    box.hint = function () {
      var t0 = performance.now();
      (function swing(now) {
        var p = Math.min(1, Math.max(0, now - t0) / 1900);
        if (used) return;
        box.style.setProperty('--x', 50 + Math.sin(p * Math.PI * 2) * 20 * (1 - p * .35));
        if (p < 1) requestAnimationFrame(swing); else box.style.setProperty('--x', 50);
      })(t0);
    };
    ['pointerdown', 'keydown'].forEach(function (n) { box.addEventListener(n, function () { used = true; }, true); });
    box.addEventListener('pointerdown', function (e) { if (e.button) return; down = true; box.setPointerCapture(e.pointerId); move(e); });
    box.addEventListener('pointermove', function (e) { if (down) move(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { box.addEventListener(n, function () { down = false; }); });
    knob.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, Home: -100, End: 100 }[e.key];
      if (k) { e.preventDefault(); set(x + k); }
    });
  });

  /* ---------- prices, facts and photos from Sanity Studio. If it cannot be read, the page keeps its own text ---------- */
  function apply(d) {
    var l = root.lang, unit = { et: ['', '/h', '/m²', '/tk'], ru: ['', '/ч', '/м²', '/шт'], en: ['', '/h', '/m²', '/pc'] }[l];
    var from = { et: 'alates ', ru: 'от ', en: 'from ' }[l];
    root.dataset.prices = d.showPrices ? 'show' : 'hide';
    $$('[data-price]').forEach(function (el) {
      var p = d.prices[el.dataset.price] || {};
      el.textContent = p.amount ? (p.from ? from : '') + (l === 'en' ? p.amount.replace(',', '.') : p.amount) + ' €' + (unit[['', 'h', 'm2', 'pc'].indexOf(p.unit)] || '') : '';
    });
    $$('[data-fact]').forEach(function (el) {
      var v = d[el.dataset.fact], txt = typeof v === 'string' ? v : (v && (v[l] || v.et)) || '';
      el.textContent = txt; el.closest('[data-row]').hidden = !txt;
    });
    $$('[data-emergency]').forEach(function (el) { el.hidden = !d.emergency; });
    /* photos set in the Studio replace the files the page came with */
    Object.keys(d.photos || {}).forEach(function (k) {
      var file = '/assets/img/work-' + k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }) + '.webp';
      $$('img[src="' + file + '"]').forEach(function (i) { i.src = d.photos[k]; });
    });
  }
  fetch('/api/content').then(function (r) { return r.ok ? r.json() : {}; })
    .then(function (j) { if (j.data) apply(j.data); }).catch(function () {});

  /* ---------- service row -> form ---------- */
  $$('a[data-type]').forEach(function (a) {
    a.addEventListener('click', function () { $('#f-type').value = a.dataset.type; });
  });

  /* ---------- quote form ---------- */
  var form = $('[data-form]');
  if (!form) return;
  var okBox = $('[data-ok]'), noBox = $('[data-no]'), btn = $('[type=submit]', form), file = $('#f-photo'), fileTxt = $('[data-file]');
  var btnTxt = btn.textContent, fields = $$('input[required], select, textarea', form);
  form.noValidate = true;
  function check(el) {
    var bad = el === file
      ? !!(file.files[0] && (file.files[0].size > 10485760 || !/^image\//.test(file.files[0].type || 'image/')))
      : !el.checkValidity() || !el.value.trim();
    el.closest('.field').classList.toggle('bad', bad);
    el.setAttribute('aria-invalid', String(bad));
    return !bad;
  }
  fields.forEach(function (el) {
    el.addEventListener('input', function () { if (el.closest('.field').classList.contains('bad')) check(el); });
  });
  file.addEventListener('change', function () { fileTxt.textContent = file.files[0] ? file.files[0].name : fileTxt.dataset.file; check(file); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    noBox.hidden = true;
    var bad = fields.concat(file).filter(function (el) { return !check(el); });
    if (bad.length) { bad[0].focus(); return; }
    var url = form.getAttribute('action');
    btn.disabled = true; btn.textContent = form.dataset.sending;
    var sent = url.indexOf('[') > -1
      ? Promise.reject(new Error('form endpoint not set'))
      : fetch(url, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw new Error(r.status); });
    sent.then(function () {
      form.reset(); fileTxt.textContent = fileTxt.dataset.file;
      form.hidden = true; okBox.hidden = false; okBox.focus({ preventScroll: true }); okBox.scrollIntoView({ block: 'center' });
    }).catch(function () { noBox.hidden = false; })
      .then(function () { btn.disabled = false; btn.textContent = btnTxt; });
  });
  $('[data-again]').addEventListener('click', function () { okBox.hidden = true; form.hidden = false; $('#f-name').focus(); });
})();
