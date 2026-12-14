// Portfolio interactions: header, mobile menu, active nav, reveal, counters, tracker preview.
(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header state
  var header = document.querySelector('[data-header]');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var menuBtn = document.querySelector('[data-menu-btn]');
  var mobileNav = document.getElementById('mobile-nav');
  function setMenu(open) {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileNav.hidden = !open;
    if (open && header) header.classList.add('is-scrolled');
    else onScroll();
  }
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  // Active nav link
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav]'));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navObs.observe(s); });
  }

  // Count-up numbers
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce || isNaN(target)) return;
    var start = null;
    var dur = 1200;
    function frame(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Reveal on scroll
  var reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObs = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        entry.target.querySelectorAll('[data-count]').forEach(countUp);
        if (entry.target.hasAttribute('data-count')) countUp(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { revealObs.observe(el); });
  }

  // Procurement tracker preview
  var tracker = document.querySelector('[data-tracker]');
  if (tracker) {
    var steps = Array.prototype.slice.call(tracker.querySelectorAll('[data-step]'));
    var stepper = tracker.querySelector('.stepper');
    var status = tracker.querySelector('[data-tracker-status]');
    var balance = tracker.querySelector('[data-balance]');
    var replay = tracker.querySelector('[data-replay]');
    var labels = ['Justification', 'Purchase requisition', 'Purchase order', 'Goods receipt'];
    var timers = [];

    function show(i) {
      steps.forEach(function (li, n) {
        li.classList.toggle('is-done', n < i || (i === steps.length - 1 && n === i));
        li.classList.toggle('is-current', n === i && i < steps.length - 1);
      });
      stepper.style.setProperty('--progress', String(i / (steps.length - 1)));
      if (i === steps.length - 1) {
        status.textContent = 'Complete';
        status.classList.add('is-complete');
      } else {
        status.textContent = labels[i];
        status.classList.remove('is-complete');
      }
    }

    function run() {
      timers.forEach(clearTimeout);
      timers = [];
      if (reduce) { show(steps.length - 1); balance.style.width = '36%'; return; }
      balance.style.width = '0%';
      show(0);
      steps.forEach(function (_, i) {
        if (i === 0) return;
        timers.push(setTimeout(function () { show(i); }, i * 900));
      });
      timers.push(setTimeout(function () { balance.style.width = '36%'; }, 300));
    }

    if ('IntersectionObserver' in window) {
      var trackObs = new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) { run(); obs.disconnect(); }
      }, { threshold: 0.35 });
      trackObs.observe(tracker);
    } else {
      run();
    }
    if (replay) replay.addEventListener('click', run);
  }
})();
