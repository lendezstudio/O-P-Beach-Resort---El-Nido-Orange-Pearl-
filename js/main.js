(function () {
  'use strict';
  var WA = '639985388230';
  var EMAIL = 'rovie_matt@yahoo.com';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Header: logo scrolls away, MENU bar sticks and gains a shadow */
  var header = $('.site-header');
  var logoRow = $('.logo-row');
  function onScroll() { header.classList.toggle('is-stuck', window.scrollY >= logoRow.offsetHeight); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* MENU dropdown */
  var toggle = $('.menu-toggle');
  function closeMenu() { document.body.classList.remove('menu-open'); toggle.setAttribute('aria-expanded', 'false'); }
  toggle.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = document.body.classList.toggle('menu-open');
    toggle.setAttribute('aria-expanded', open);
  });
  $$('.site-menu a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.menu-bar')) closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* Hero slider: fade, dots, autoplay */
  var slides = $$('.slide'), dotsWrap = $('.dots'), cur = 0, timer;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(i) {
    slides[cur].classList.remove('is-active'); dots[cur].removeAttribute('aria-current');
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add('is-active'); dots[cur].setAttribute('aria-current', 'true');
  }
  var dots = slides.map(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', 'Show photo ' + (i + 1));
    b.addEventListener('click', function () { show(i); restart(); });
    dotsWrap.appendChild(b); return b;
  });
  dots[0].setAttribute('aria-current', 'true');
  function restart() { clearInterval(timer); if (!reduce) timer = setInterval(function () { show(cur + 1); }, 5500); }
  slides.forEach(function (s) { s.loading = 'eager'; });
  restart();

  /* Dates: no past dates, check-out after check-in */
  var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  var iso = today.toISOString().slice(0, 10);
  [['#bb-in', '#bb-out'], ['#iq-in', '#iq-out']].forEach(function (p) {
    var a = $(p[0]), b = $(p[1]);
    a.min = iso; b.min = iso;
    a.addEventListener('change', function () {
      if (!a.value) return;
      var d = new Date(a.value); d.setDate(d.getDate() + 1);
      var next = d.toISOString().slice(0, 10);
      b.min = next;
      if (!b.value || b.value < next) b.value = next;
    });
  });

  function fmt(v) {
    if (!v) return 'not set yet';
    var d = new Date(v + 'T00:00:00');
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }
  function openWA(text) { window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener'); }
  function openMail(subject, text) { window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text); }

  /* Booking bar */
  function barMsg() {
    return 'Hi Orange Pearl! I\'d like to check availability.\n\n' +
      'Check-in: ' + fmt($('#bb-in').value) + '\n' +
      'Check-out: ' + fmt($('#bb-out').value) + '\n' +
      'Guests: ' + $('#bb-guests').value + '\n' +
      'Room: ' + $('#bb-room').value + '\n\nThank you!';
  }
  $('#booking-bar').addEventListener('submit', function (e) { e.preventDefault(); openWA(barMsg()); });
  $('#bb-email').addEventListener('click', function (e) { e.preventDefault(); openMail('Availability request', barMsg()); });

  /* Inquiry form */
  var form = $('#inquiry'), err = $('#iq-error');
  function formMsg() {
    var extras = $$('input[name="extras"]:checked', form).map(function (c) { return c.value; });
    var msg = $('#iq-msg').value.trim();
    return 'Hi Orange Pearl! Booking inquiry from ' + $('#iq-name').value.trim() + '.\n\n' +
      'Check-in: ' + fmt($('#iq-in').value) + '\n' +
      'Check-out: ' + fmt($('#iq-out').value) + '\n' +
      'Guests: ' + ($('#iq-guests').value || '-') + '\n' +
      'Room: ' + $('#iq-room').value + '\n' +
      'Tours & extras: ' + (extras.length ? extras.join(', ') : 'none for now') +
      (msg ? '\n\nNote: ' + msg : '') + '\n\nThank you!';
  }
  function valid() {
    var ok = $('#iq-name').value.trim().length > 0;
    err.hidden = ok;
    if (!ok) $('#iq-name').focus();
    return ok;
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); if (valid()) openWA(formMsg()); });
  $('#iq-email').addEventListener('click', function () { if (valid()) openMail('Booking inquiry: ' + $('#iq-name').value.trim(), formMsg()); });

  /* Shortcut buttons pre-fill the form */
  $$('[data-wa-room]').forEach(function (b) {
    b.addEventListener('click', function () { $('#iq-room').value = b.getAttribute('data-wa-room'); });
  });
  $$('[data-wa-tour]').forEach(function (b) {
    b.addEventListener('click', function () { var c = $('input[value="Island hopping tour"]', form); if (c) c.checked = true; });
  });
  $$('[data-wa-dine]').forEach(function (b) {
    b.addEventListener('click', function () { var c = $('input[value="Beach dinner table"]', form); if (c) c.checked = true; });
  });

  /* Fade-in on scroll */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Gallery lightbox */
  var lb = $('#lightbox');
  if (lb && lb.showModal) {
    var lbImg = $('img', lb);
    $$('.g-item').forEach(function (g) {
      g.addEventListener('click', function () {
        var img = $('img', g);
        lbImg.src = g.getAttribute('data-full'); lbImg.alt = img.alt;
        lb.showModal();
      });
    });
    $('.lb-close', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }

  $('#year').textContent = new Date().getFullYear();
})();
