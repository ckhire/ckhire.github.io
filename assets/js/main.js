(function () {
  // Theme toggle
  var root = document.documentElement;
  var toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  // Reveal on scroll
  var revealables = document.querySelectorAll('.section .card, .about__list li, .timeline li');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -40px 0px' });
    revealables.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }

  // Blog topic filter
  var filters = document.querySelectorAll('.filter');
  if (filters.length) {
    var cards = document.querySelectorAll('#posts .post-card');
    var empty = document.querySelector('.empty');
    var apply = function (topic) {
      var shown = 0;
      filters.forEach(function (f) { f.classList.toggle('is-active', f.dataset.filter === topic); });
      cards.forEach(function (c) {
        var match = topic === 'all' || c.dataset.topic === topic;
        c.classList.toggle('is-hidden', !match);
        if (match) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    };
    filters.forEach(function (f) {
      f.addEventListener('click', function () {
        apply(f.dataset.filter);
        var url = new URL(window.location);
        if (f.dataset.filter === 'all') url.searchParams.delete('topic'); else url.searchParams.set('topic', f.dataset.filter);
        history.replaceState(null, '', url);
      });
    });
    var initial = new URLSearchParams(window.location.search).get('topic');
    if (initial && document.querySelector('.filter[data-filter="' + initial + '"]')) apply(initial);
  }

  // Reading progress
  var bar = document.querySelector('.read-progress span');
  if (bar) {
    var onScroll = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    };
    document.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Enquiry form
  var form = document.getElementById('enquiry');
  if (form) {
    var status = form.querySelector('.form__status');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (form.querySelector('[name="_gotcha"]').value) return;
      var data = new FormData(form);
      if (form.dataset.mode === 'formspree') {
        status.className = 'form__status';
        status.textContent = 'Sending…';
        fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
          .then(function (r) {
            if (!r.ok) throw new Error();
            form.reset();
            status.className = 'form__status is-ok';
            status.textContent = "Thanks! Your message is on its way. I'll get back to you soon.";
          })
          .catch(function () {
            status.className = 'form__status is-err';
            status.textContent = "Something went wrong. Please email me directly instead.";
          });
      } else {
        var subject = '[' + data.get('topic') + '] from ' + data.get('name');
        var body = data.get('message') + '\n\n— ' + data.get('name') + ' (' + data.get('email') + ')';
        window.location.href = 'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        status.className = 'form__status is-ok';
        status.textContent = 'Opening your email app…';
      }
    });
  }
})();
