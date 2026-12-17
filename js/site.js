// Bob's Ink Shop — shared page behaviour: mobile menu, scroll reveal,
// photo carousels and the home page's section tracker. No dependencies.
(function () {
  document.documentElement.classList.add('js');

  // Mobile menu
  var side = document.querySelector('.side');
  var toggle = side && side.querySelector('.side-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = side.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    side.querySelectorAll('.side-links a').forEach(function (a) {
      a.addEventListener('click', function () {
        side.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Fade sections up as they come into view
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Carousels: [data-carousel] holding .carousel-slide figures (with data-caption)
  document.querySelectorAll('[data-carousel]').forEach(function (root) {
    var slides = root.querySelectorAll('.carousel-slide');
    var cap = root.querySelector('.carousel-cap');
    var cur = root.querySelector('.carousel-count .cur');
    var bar = root.querySelector('.carousel-bar i');
    var total = slides.length, i = 0, timer;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var tot = root.querySelector('.carousel-count .tot');
    if (tot) tot.textContent = pad(total);
    function show(n) {
      i = (n + total) % total;
      slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      if (cap) cap.textContent = slides[i].getAttribute('data-caption') || '';
      if (cur) cur.textContent = pad(i + 1);
      if (bar) bar.style.width = ((i + 1) / total * 100) + '%';
    }
    function auto() {
      clearInterval(timer);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        timer = setInterval(function () { show(i + 1); }, 6000);
      }
    }
    var prev = root.querySelector('[data-prev]'), next = root.querySelector('[data-next]');
    if (prev) prev.addEventListener('click', function () { show(i - 1); auto(); });
    if (next) next.addEventListener('click', function () { show(i + 1); auto(); });
    show(0); auto();
  });

  // "Read more" toggles: a button with data-more="id-of-hidden-block"
  document.querySelectorAll('[data-more]').forEach(function (btn) {
    var target = document.getElementById(btn.getAttribute('data-more'));
    if (!target) return;
    btn.addEventListener('click', function () {
      var opening = target.hidden;
      target.hidden = !opening;
      btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
      btn.firstChild.textContent = opening ? 'Read less ' : 'Read more ';
    });
  });

  // Arriving from another page with a #section in the link: photos and fonts that load
  // after the first jump push the section down, so land on it again once they're in
  // (unless the visitor has already started scrolling).
  if (location.hash.length > 1) {
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) {
      var moved = false;
      ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) {
        window.addEventListener(ev, function () { moved = true; }, { once: true, passive: true });
      });
      var land = function () { if (!moved) target.scrollIntoView({ behavior: 'instant', block: 'start' }); };
      window.addEventListener('load', land);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(land);
      setTimeout(land, 800);
    }
  }

  // Section tracker: highlights the section in view
  var marks = document.querySelectorAll('.tracker a');
  if (marks.length && 'IntersectionObserver' in window) {
    var byId = {};
    marks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        marks.forEach(function (a) { a.classList.remove('is-on'); });
        var a = byId[e.target.id];
        if (a) {
          a.classList.add('is-on');
          var name = document.querySelector('.tracker-name');
          if (name) name.textContent = a.getAttribute('data-name') || '';
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) spy.observe(s);
    });
  }
})();
