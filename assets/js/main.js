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
    var on = root.dataset.theme === 'light';
    switches.forEach(function (b) { b.setAttribute('aria-checked', String(on)); });
    $('meta[name=theme-color]').content = on ? '#F4F5F6' : '#0A0B0D';
  }
  switches.forEach(function (b) {
    b.addEventListener('click', function () {
      if (root.dataset.theme === 'light') delete root.dataset.theme; else root.dataset.theme = 'light';
      try { localStorage.setItem('theme', root.dataset.theme || 'dark'); } catch (e) {}
      paintSwitch();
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
  function watch(els, cls, margin) {
    if (still.matches) { els.forEach(function (el) { el.classList.add(cls); }); return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (x) {
        if (x.isIntersecting || x.boundingClientRect.top < 0) { x.target.classList.add(cls); io.unobserve(x.target); }
      });
    }, { rootMargin: margin });
    els.forEach(function (el) { io.observe(el); });
  }
  watch($$('.rv'), 'in', '0px 0px -10% 0px');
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
    box.addEventListener('pointerdown', function (e) { if (e.button) return; down = true; box.setPointerCapture(e.pointerId); move(e); });
    box.addEventListener('pointermove', function (e) { if (down) move(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { box.addEventListener(n, function () { down = false; }); });
    knob.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: -4, ArrowDown: -4, ArrowRight: 4, ArrowUp: 4, Home: -100, End: 100 }[e.key];
      if (k) { e.preventDefault(); set(x + k); }
    });
  });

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
