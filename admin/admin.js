(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var T = {
    et: {
      login: 'Logi sisse', password: 'Parool', enter: 'Sisene', out: 'Välju', prices: 'Hinnad', showPrices: 'Näita hindu saidil', facts: 'Muu info',
      factsHint: 'Tühja välja saidil ei näidata. Kui vene või inglise tekst puudub, näidatakse eestikeelset.',
      mtr: 'MTR number', certificate: 'Pädevustunnistus', emergency: 'Näita „Avariiabi 24/7“', save: 'Salvesta',
      hours: 'Lahtiolek', response: 'Kui kiiresti saate tulla?', callout: 'Kas kohaletulek maksab?', warranty: 'Kas tööle on garantii?',
      amount: 'Hind, €', unit: 'Ühik', from: 'alates', none: 'Hinda ei näidata', site: 'Saidil: ', units: ['töö', 'tund', 'm²', 'tükk'],
      saving: 'Salvestan…', saved: 'Salvestatud. Saidil näha umbes minuti pärast.', dirty: 'Salvestamata muudatused',
      eprice: 'Hind peab olema arv, näiteks 45 või 45,50.', epassword: 'Vale parool.', ewait: 'Liiga palju katseid. Proovi 15 minuti pärast.',
      esetup: 'Parool pole veel seadistatud (ADMIN_PASSWORD, vähemalt 14 märki).', enostore: 'Andmehoidla pole Vercelis ühendatud, salvestada ei saa.',
      esignin: 'Sessioon lõppes. Logi uuesti sisse.', estore: 'Andmehoidla ei vasta. Proovi uuesti.', eother: 'Midagi läks valesti. Proovi uuesti.'
    },
    ru: {
      login: 'Вход', password: 'Пароль', enter: 'Войти', out: 'Выйти', prices: 'Цены', showPrices: 'Показывать цены на сайте', facts: 'Остальное',
      factsHint: 'Пустое поле на сайте не показывается. Если нет русского или английского текста, показывается эстонский.',
      mtr: 'Номер MTR', certificate: 'Свидетельство о компетентности', emergency: 'Показывать «Аварийный выезд 24/7»', save: 'Сохранить',
      hours: 'Часы работы', response: 'Как быстро приедете?', callout: 'Выезд платный?', warranty: 'Есть гарантия на работу?',
      amount: 'Цена, €', unit: 'За что', from: 'от', none: 'Цена не показывается', site: 'На сайте: ', units: ['работа', 'час', 'м²', 'штука'],
      saving: 'Сохраняем…', saved: 'Сохранено. На сайте появится примерно через минуту.', dirty: 'Есть несохранённые изменения',
      eprice: 'Цена должна быть числом, например 45 или 45,50.', epassword: 'Неверный пароль.', ewait: 'Слишком много попыток. Попробуйте через 15 минут.',
      esetup: 'Пароль ещё не настроен (ADMIN_PASSWORD, не короче 14 символов).', enostore: 'Хранилище в Vercel не подключено, сохранить нельзя.',
      esignin: 'Сессия закончилась. Войдите снова.', estore: 'Хранилище не отвечает. Попробуйте ещё раз.', eother: 'Что-то пошло не так. Попробуйте ещё раз.'
    }
  };
  var NAMES = {
    installation: ['Kaablid ja juhtmed', 'Кабели и проводка'], panel: ['Elektrikilbid', 'Электрощиты'], lighting: ['Valgustus', 'Освещение'],
    floor: ['Põrandaküte', 'Тёплый пол'], fault: ['Rikete kõrvaldamine', 'Поломки'], low: ['Nõrkvool', 'Слаботочка']
  };
  var UNITS = ['', 'h', 'm2', 'pc'], SHOWN = { et: ['', '/h', '/m²', '/tk'], ru: ['', '/ч', '/м²', '/шт'] };
  var TEXTS = { hours: 80, response: 240, callout: 240, warranty: 240 };
  var ui = 'et', dirty = false;
  try { ui = localStorage.getItem('adminLang') === 'ru' ? 'ru' : 'et'; } catch (e) {}
  var t = function (k) { return T[ui][k] || k; };

  function el(tag, props, kids) {
    var e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) { if (k in e) e[k] = props[k]; else e.setAttribute(k, props[k]); });
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }

  /* ---------- build the form once ---------- */
  Object.keys(NAMES).forEach(function (s) {
    var sel = el('select', { id: 'u-' + s }, UNITS.map(function (u) { return el('option', { value: u }); }));
    var from = el('input', { type: 'checkbox', id: 'f-' + s });
    $('#rows').appendChild(el('div', { className: 'row' }, [
      el('b', { id: 'n-' + s }),
      el('input', { id: 'p-' + s, inputMode: 'decimal', maxLength: 12, autocomplete: 'off', placeholder: '€' }), sel,
      el('label', { className: 'tick' }, [from, el('span', { 'data-t': 'from' })]),
      el('small', { id: 'v-' + s })
    ]));
  });
  Object.keys(TEXTS).forEach(function (k) {
    $('#texts').appendChild(el('fieldset', {}, [el('legend', { 'data-t': k }), el('div', { className: 'three' }, ['et', 'ru', 'en'].map(function (l) {
      return el('div', {}, [el('label', { htmlFor: k + '-' + l, textContent: l.toUpperCase() }), el('input', { id: k + '-' + l, maxLength: TEXTS[k], autocomplete: 'off' })]);
    }))]));
  });

  function words() {
    document.documentElement.lang = ui;
    document.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = t(e.getAttribute('data-t')); });
    document.querySelectorAll('[data-ui]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-ui') === ui)); });
    Object.keys(NAMES).forEach(function (s) {
      var name = NAMES[s][ui === 'ru' ? 1 : 0];
      $('#n-' + s).textContent = name;
      $('#p-' + s).setAttribute('aria-label', name + ': ' + t('amount'));
      $('#u-' + s).setAttribute('aria-label', name + ': ' + t('unit'));
      Array.prototype.forEach.call($('#u-' + s).options, function (o, i) { o.textContent = t('units')[i]; });
    });
    preview();
  }
  function preview() {
    Object.keys(NAMES).forEach(function (s) {
      var a = $('#p-' + s).value.trim();
      $('#v-' + s).textContent = a && $('#showPrices').checked
        ? t('site') + ($('#f-' + s).checked ? t('from') + ' ' : '') + a + ' €' + SHOWN[ui][UNITS.indexOf($('#u-' + s).value)] : t('none');
    });
  }

  /* ---------- data in and out ---------- */
  function fill(d) {
    d = d || {};
    $('#showPrices').checked = d.showPrices !== false;
    Object.keys(NAMES).forEach(function (s) {
      var p = (d.prices && d.prices[s]) || {};
      $('#p-' + s).value = p.amount || ''; $('#u-' + s).value = p.unit || ''; $('#f-' + s).checked = p.from !== false;
    });
    Object.keys(TEXTS).forEach(function (k) { ['et', 'ru', 'en'].forEach(function (l) { $('#' + k + '-' + l).value = (d[k] && d[k][l]) || ''; }); });
    $('#mtr').value = d.mtr || ''; $('#certificate').value = d.certificate || ''; $('#emergency').checked = d.emergency === true;
    dirty = false; preview();
  }
  function collect() {
    var d = { showPrices: $('#showPrices').checked, prices: {}, mtr: $('#mtr').value, certificate: $('#certificate').value, emergency: $('#emergency').checked };
    Object.keys(NAMES).forEach(function (s) { d.prices[s] = { amount: $('#p-' + s).value.trim(), unit: $('#u-' + s).value, from: $('#f-' + s).checked }; });
    Object.keys(TEXTS).forEach(function (k) { d[k] = {}; ['et', 'ru', 'en'].forEach(function (l) { d[k][l] = $('#' + k + '-' + l).value; }); });
    return d;
  }
  function call(method, url, body) {
    return fetch(url, { method: method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.error || 'other'); e.field = j.field; throw e; } return j; }); });
  }
  function note(code) { var n = $('#note'); n.hidden = !code; n.textContent = code ? (T[ui]['e' + code] || t('eother')) : ''; }
  function show(which) { $('#login').hidden = which !== 'login'; $('#edit').hidden = which !== 'edit'; $('#out').hidden = which !== 'edit'; if (which === 'login') $('#pw').focus(); }
  function load() { return call('GET', '/api/content?edit=1').then(function (j) { fill(j.data); show('edit'); }); }

  function start() {
    call('GET', '/api/session').then(function (s) {
      note(!s.password ? 'setup' : !s.store ? 'nostore' : '');
      if (s.signedIn) return load();
      show('login');
    }).catch(function (e) { note(e.message); });
  }

  $('#login').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = $('#login .hot'); b.disabled = true; note('');
    call('POST', '/api/session', { password: $('#pw').value }).then(function () { $('#pw').value = ''; return load(); })
      .catch(function (x) { note(x.message); }).then(function () { b.disabled = false; });
  });
  $('#edit').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = $('#edit .hot'), bad = null;
    Object.keys(NAMES).forEach(function (s) {
      var i = $('#p-' + s), ok = /^(\d{1,5}([.,]\d{1,2})?)?$/.test(i.value.trim());
      i.classList.toggle('bad', !ok); i.setAttribute('aria-invalid', String(!ok)); if (!ok && !bad) bad = i;
    });
    if (bad) { $('#state').textContent = t('eprice'); bad.focus(); return; }
    b.disabled = true; $('#state').textContent = t('saving');
    call('PUT', '/api/content', collect()).then(function (j) { note(''); fill(j.data); $('#state').textContent = t('saved'); })
      .catch(function (x) { $('#state').textContent = T[ui]['e' + x.message] || t('eother'); if (x.message === 'signin') { note('signin'); $('#state').textContent = ''; show('login'); } })
      .then(function () { b.disabled = false; });
  });
  $('#edit').addEventListener('input', function () { dirty = true; $('#state').textContent = t('dirty'); preview(); });
  $('#out').addEventListener('click', function () { call('DELETE', '/api/session').then(function () { fill({}); show('login'); $('#state').textContent = ''; }).catch(function (x) { note(x.message); }); });
  document.querySelectorAll('[data-ui]').forEach(function (b) {
    b.addEventListener('click', function () { ui = b.getAttribute('data-ui'); try { localStorage.setItem('adminLang', ui); } catch (e) {} words(); $('#state').textContent = dirty ? t('dirty') : ''; });
  });
  addEventListener('beforeunload', function (e) { if (dirty) e.preventDefault(); });

  words(); start();
})();
