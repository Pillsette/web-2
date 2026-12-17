/* Pillsette site script: menu, consent, waitlist (Loops), path progress, event filters. */
(function () {
  'use strict';
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    sget: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    sset: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };
  var params = new URLSearchParams(location.search);

  /* Mobile menu */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.toggle');
  if (header && toggle) {
    var setOpen = function (open) {
      header.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open);
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', function () { setOpen(!header.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    header.querySelectorAll('.menu a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  }

  /* Cookie consent */
  var consent = document.getElementById('consent');
  if (consent && !store.get('ps_consent')) {
    consent.hidden = false;
    consent.addEventListener('click', function (e) {
      var v = e.target.getAttribute('data-consent');
      if (!v) return;
      store.set('ps_consent', v);
      consent.hidden = true;
      if (v === 'yes' && window.psLoadTracking) window.psLoadTracking();
    });
  }

  /* Remember which path a reader is on, so signups and path bars know it */
  var pathFromUrl = params.get('path');
  if (pathFromUrl && /^[a-z0-9-]+$/.test(pathFromUrl)) store.sset('ps_path', pathFromUrl);
  var onPath = document.querySelector('.rows[data-path]');
  if (onPath) store.sset('ps_path', onPath.getAttribute('data-path'));

  /* Path bar on posts: show the bar for the path the reader came from */
  var bars = document.querySelectorAll('.js-path-bar');
  if (bars.length > 1) {
    var want = pathFromUrl || store.sget('ps_path');
    var match = Array.prototype.some.call(bars, function (b) { return b.getAttribute('data-path') === want; });
    bars.forEach(function (b, i) {
      b.hidden = match ? b.getAttribute('data-path') !== want : i !== 0;
    });
  }

  /* Reading progress: mark posts as read, tick them on path pages */
  var postSlug = document.querySelector('meta[name="ps:slug"]');
  var read = [];
  try { read = JSON.parse(store.get('ps_read') || '[]'); } catch (e) { read = []; }
  if (postSlug) {
    var slug = postSlug.getAttribute('content');
    if (read.indexOf(slug) === -1) { read.push(slug); store.set('ps_read', JSON.stringify(read)); }
  }
  document.querySelectorAll('.rows a.row[data-slug]').forEach(function (a) {
    if (read.indexOf(a.getAttribute('data-slug')) !== -1) {
      a.classList.add('done');
      var t = a.querySelector('.js-done-text'); if (t) t.textContent = '(read)';
    }
  });

  /* "Other paths" dropdown (used when there are 6+ paths) */
  document.querySelectorAll('.js-path-jump select').forEach(function (sel) {
    sel.insertAdjacentHTML('afterbegin', '<option value="" selected disabled>Pick a path</option>');
    sel.value = '';
    sel.addEventListener('change', function () { if (sel.value) location.href = sel.value; });
  });

  /* Events: hide upcoming items whose date has passed since the last build, and filter chips */
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
  document.querySelectorAll('.js-upcoming [data-date], .tile[data-date], section[data-date]').forEach(function (el) {
    if (el.getAttribute('data-date') < iso) { el.hidden = true; el.setAttribute('data-expired', ''); }
  });
  var filter = document.querySelector('.js-filter');
  if (filter) {
    var items = document.querySelectorAll('[data-cat]');
    var empty = document.querySelector('.js-empty');
    filter.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn) return;
      var f = btn.getAttribute('data-filter');
      filter.querySelectorAll('[data-filter]').forEach(function (b) { b.setAttribute('aria-pressed', b === btn); });
      var shownUpcoming = 0;
      items.forEach(function (el) {
        if (el.hasAttribute('data-expired')) return;
        var show = f === 'all' || el.getAttribute('data-cat') === f;
        el.hidden = !show;
        if (show && el.closest('.js-upcoming')) shownUpcoming++;
      });
      if (empty) empty.hidden = shownUpcoming > 0 || !!document.querySelector('section[data-cat]:not([hidden])');
    });
  }

  /* Waitlist forms (Loops) */
  function track(source) {
    if (window.gtag) gtag('event', 'generate_lead', { lead_source: source });
    if (window.fbq) fbq('track', 'Lead', { content_name: source });
  }
  document.querySelectorAll('form.js-waitlist').forEach(function (form) {
    var msg = form.querySelector('.form-msg') || form.nextElementSibling;
    var email = form.querySelector('input[type="email"]');
    var btn = form.querySelector('button[type="submit"]');
    var widget = form.querySelector('.cf-turnstile');
    var say = function (text) { if (msg) msg.textContent = text; };
    var resetCheck = function () { if (widget && window.turnstile) { try { turnstile.reset(widget); } catch (e) {} } };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.company && form.company.value) return; // spam trap
      if (!email.value || !email.checkValidity()) { say('Please enter a valid email address.'); email.focus(); return; }
      var endpoint = form.getAttribute('data-endpoint');
      // Source: the path the reader came through wins, then the page.
      var source = store.sget('ps_path') ? 'path:' + store.sget('ps_path') : (form.getAttribute('data-source') || location.pathname);
      if (!endpoint) { say('The waitlist is not connected yet. Please email hello@pillsette.com to join.'); return; }
      var last = Number(store.get('ps_wl_time') || 0);
      if (Date.now() - last < 60000) { say('Too many signups. Please try again in a minute.'); return; }
      var tokenInput = form.querySelector('[name="cf-turnstile-response"]');
      var token = tokenInput ? tokenInput.value : '';
      if (widget && !token) { say('Checking you are not a bot. Please try again in a few seconds.'); return; }
      var body = new URLSearchParams();
      body.set('email', email.value.trim());
      var first = form.querySelector('[name="firstName"]');
      if (first && first.value.trim()) body.set('firstName', first.value.trim());
      body.set('source', source);
      body.set('cf-turnstile-response', token);
      btn.disabled = true; say('Sending…');
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            if (!res.ok || !data.success) throw new Error(data.message || 'Something went wrong. Please try again.');
          });
        })
        .then(function () {
          store.set('ps_wl_time', String(Date.now()));
          form.reset();
          say('Thanks! Check your inbox to confirm your email.');
          track(source);
        })
        .catch(function (err) { say(err.message && err.message.indexOf('fetch') === -1 ? err.message : 'Something went wrong. Please try again.'); })
        .then(function () { btn.disabled = false; resetCheck(); });
    });
  });
})();
